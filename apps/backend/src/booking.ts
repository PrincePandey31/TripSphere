import { Prisma, type PrismaClient } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { stayDates } from './security.js';
import { quoteStay, demandFor } from './travel-engine.js';
import { refundQuote } from './payments.js';

type Tx = Prisma.TransactionClient;
export class BookingError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}
const conflict = (message: string) => new BookingError(409, 'BOOKING_CONFLICT', message);
const missing = () => new BookingError(404, 'NOT_FOUND', 'Booking resource not found.');
const audit = (tx: Tx, actorId: string, action: string, resourceId: string) => tx.auditEvent.create({data:{actorId,action,resourceId}});
const holdSelect = {id:true,roomId:true,checkIn:true,checkOut:true,expiresAt:true,status:true,quoteTotal:true,quoteCurrency:true,guestCount:true} as const;
const reservationSelect = {id:true,reference:true,holdId:true,checkIn:true,checkOut:true,status:true,total:true,currency:true} as const;
function localDate(now: Date, timezone: string) {
  const p = new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  return ['year','month','day'].map(k=>p.find(x=>x.type===k)?.value).join('-');
}
// One transaction-scoped lock for all booking writers. Deliberately simple for the capstone.
// The lock is shared across API processes and released automatically on rollback/commit.
export async function locked<T>(db: PrismaClient, work: (tx: Tx, now: Date)=>Promise<T>): Promise<T> {
  return db.$transaction(async tx=>{
    await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(741903, 3)`;
    const [{now}] = await tx.$queryRaw<{now:Date}[]>`SELECT clock_timestamp() AS now`;
    return work(tx,now);
  },{isolationLevel:Prisma.TransactionIsolationLevel.ReadCommitted,maxWait:10000,timeout:20000});
}
export async function release(tx: Tx, holdId: string, status: 'EXPIRED'|'RELEASED') {
  const h=await tx.inventoryHold.findUniqueOrThrow({where:{id:holdId}});
  await tx.inventoryNight.updateMany({where:{holdId,status:'HELD'},data:{status:'AVAILABLE',holdId:null}});
  await tx.inventoryHold.update({where:{id:holdId},data:{status}});
  await tx.reservation.updateMany({where:{holdId,status:'PENDING_PAYMENT'},data:{status:'FAILED'}});
  await audit(tx,h.userId,`HOLD_${status}`,holdId);
}
async function sweep(tx: Tx, now: Date) {
  const rows=await tx.inventoryHold.findMany({where:{status:'ACTIVE',expiresAt:{lte:now}},select:{id:true},orderBy:[{expiresAt:'asc'},{id:'asc'}],take:100});
  for(const h of rows) await release(tx,h.id,'EXPIRED');
  return rows.length;
}
export const expireHolds=(db:PrismaClient)=>locked(db,sweep);
export type HoldInput={roomTypeId:string;checkIn:string;checkOut:string;guests:number;requestId:string};
export async function createHold(db:PrismaClient,userId:string,input:HoldInput) {
  const dates=stayDates(input.checkIn,input.checkOut);
  if(!dates || !Number.isInteger(input.guests)||input.guests<1||input.guests>12) throw new BookingError(400,'INVALID_INPUT','Invalid stay dates or guests.');
  // Sweep commits independently: a rejected request must not roll back expiry cleanup.
  await expireHolds(db);
  return locked(db,async(tx,now)=>{
    const previous=await tx.inventoryHold.findUnique({where:{id:input.requestId},include:{room:{select:{roomTypeId:true}}}});
    if(previous){
      if(previous.userId!==userId) throw missing();
      if(previous.room.roomTypeId!==input.roomTypeId||previous.checkIn.getTime()!==dates.start.getTime()||previous.checkOut.getTime()!==dates.end.getTime()||previous.guestCount!==input.guests) throw conflict('Idempotency key already used for a different stay.');
      return tx.inventoryHold.findUniqueOrThrow({where:{id:previous.id},select:holdSelect});
    }
    const rt=await tx.roomType.findFirst({where:{id:input.roomTypeId,capacity:{gte:input.guests},property:{active:true}},include:{property:{select:{currency:true,timezone:true}}}});
    if(!rt) throw missing();
    if(input.checkIn<localDate(now,rt.property.timezone)) throw new BookingError(400,'INVALID_INPUT','Check-in cannot be in the past.');
    const range={gte:dates.start,lt:dates.end};
    const available=await tx.room.findMany({where:{roomTypeId:rt.id,active:true},orderBy:{id:'asc'},select:{id:true,nights:{where:{stayDate:range,status:'AVAILABLE'},select:{stayDate:true}}}});
    const room=available.find(r=>r.nights.length===dates.nights);
    if(!room) throw conflict('No room is available for the entire stay.');
    let total=rt.baseRate.mul(dates.nights);
    if(process.env.PHASE4_PRICING==='true'){
      try {
        const demand=await demandFor(tx,rt.id,dates.start,dates.end);
        const quote=await quoteStay({check_in:input.checkIn,check_out:input.checkOut,base_rate:rt.baseRate.toFixed(2),currency:rt.property.currency,demand_percent:demand});
        total=new Prisma.Decimal(quote.total);
      }catch{throw new BookingError(503,'ENGINE_UNAVAILABLE','Pricing temporarily unavailable; no inventory was held.');}
    }
    if(total.gt(new Prisma.Decimal("9999999999.99")))throw conflict("Stay total exceeds supported precision.");
    const h=await tx.inventoryHold.create({data:{id:input.requestId,userId,roomId:room.id,checkIn:dates.start,checkOut:dates.end,expiresAt:new Date(now.getTime()+10*60000),guestCount:input.guests,quoteTotal:total,quoteCurrency:rt.property.currency},select:holdSelect});
    const updated=await tx.inventoryNight.updateMany({where:{roomId:room.id,stayDate:range,status:'AVAILABLE'},data:{status:'HELD',holdId:h.id}});
    if(updated.count!==dates.nights) throw conflict('Inventory changed; retry search.');
    await audit(tx,userId,'HOLD_CREATED',h.id);return h;
  });
}
export async function checkout(db:PrismaClient,userId:string,holdId:string) {
  await expireHolds(db);
  return locked(db,async(tx,now)=>{
    const h=await tx.inventoryHold.findFirst({where:{id:holdId,userId}});if(!h)throw missing();
    const existing=await tx.reservation.findUnique({where:{holdId},select:reservationSelect});if(existing)return existing;
    if(h.status!=='ACTIVE'||h.expiresAt<=now||h.quoteTotal===null||!h.quoteCurrency)throw conflict('Hold is no longer valid.');
    const r=await tx.reservation.create({data:{reference:'TS-'+randomUUID(),holdId,userId,roomId:h.roomId,checkIn:h.checkIn,checkOut:h.checkOut,total:h.quoteTotal,currency:h.quoteCurrency},select:reservationSelect});
    await audit(tx,userId,'CHECKOUT_CREATED',r.id);return r;
  });
}
export async function releaseHold(db:PrismaClient,userId:string,holdId:string) {
  await expireHolds(db);
  return locked(db,async(tx)=>{
    const h=await tx.inventoryHold.findFirst({where:{id:holdId,userId}});if(!h)throw missing();
    if(h.status==='CONSUMED')throw conflict('Cancel the reservation instead.');
    if(h.status==='ACTIVE')await release(tx,h.id,'RELEASED');
    return tx.inventoryHold.findUniqueOrThrow({where:{id:holdId},select:holdSelect});
  });
}
// Trusted, explicitly enabled local simulator only. A traveler cannot call this route.
export async function simulatePayment(db:PrismaClient,actorId:string,reference:string,outcome:'SUCCEEDED'|'FAILED') {
  await expireHolds(db);
  return locked(db,async(tx,now)=>{
    const r=await tx.reservation.findUnique({where:{reference},include:{hold:true}});if(!r)throw missing();
    const providerRef='phase3-sandbox:'+r.id;
    const payment=await tx.payment.findUnique({where:{providerRef}});
    if(payment){if(payment.status!==outcome)throw conflict('Payment already recorded with a different outcome.');return tx.reservation.findUniqueOrThrow({where:{id:r.id},select:reservationSelect});}
    if(r.status!=='PENDING_PAYMENT'||r.hold.status!=='ACTIVE'||r.hold.expiresAt<=now)throw conflict('Reservation is no longer payable.');
    if(outcome==='SUCCEEDED'){
      const count=await tx.inventoryNight.updateMany({where:{holdId:r.holdId,roomId:r.roomId,status:'HELD',stayDate:{gte:r.checkIn,lt:r.checkOut}},data:{status:'BOOKED',holdId:null,reservationId:r.id}});
      if(count.count!==(r.checkOut.getTime()-r.checkIn.getTime())/86400000)throw conflict('Hold inventory is inconsistent.');
      await tx.inventoryHold.update({where:{id:r.holdId},data:{status:'CONSUMED'}});
      await tx.reservation.update({where:{id:r.id},data:{status:'CONFIRMED'}});
    }else await release(tx,r.holdId,'RELEASED');
    await tx.payment.create({data:{reservationId:r.id,providerRef,amount:r.total,currency:r.currency,status:outcome}});
    await audit(tx,actorId,`SANDBOX_PAYMENT_${outcome}`,r.id);
    return tx.reservation.findUniqueOrThrow({where:{id:r.id},select:reservationSelect});
  });
}
export async function cancelBooking(db:PrismaClient,userId:string,reference:string) {
  await expireHolds(db);
  return locked(db,async(tx,now)=>{
    const r=await tx.reservation.findFirst({where:{reference,userId},include:{room:{include:{roomType:{include:{property:true}}}}}});if(!r)throw missing();
    if(r.status==='CANCELLED')return tx.reservation.findUniqueOrThrow({where:{id:r.id},select:reservationSelect});
    if(r.status==='FAILED')throw conflict('Reservation is already failed.');
    if(r.checkIn.toISOString().slice(0,10)<=localDate(now,r.room.roomType.property.timezone))throw conflict('Self-service cancellation closes on check-in day.');
    if(r.status==='PENDING_PAYMENT')await release(tx,r.holdId,'RELEASED');
    else {
      await tx.inventoryNight.updateMany({where:{reservationId:r.id,status:'BOOKED'},data:{status:'AVAILABLE',reservationId:null}});
      const payments=await tx.payment.findMany({where:{reservationId:r.id,status:'SUCCEEDED'}});
      // Phase 3 sandbox policy: full refund requested, not issued. Phase 4/6 replace policy/provider.
      for(const p of payments){
        const mock=p.providerRef.startsWith('phase6-sandbox:');
        const amount=mock?await refundQuote(p.amount,r.checkIn,now,r.room.roomType.property.timezone):p.amount;
        const providerRef=(mock?'phase6-refund:':'phase3-refund:')+p.id;
        if(amount.gt(0))await tx.refund.upsert({where:{providerRef},create:{providerRef,paymentId:p.id,amount,status:'PENDING'},update:{}});
      }
    }
    await tx.reservation.update({where:{id:r.id},data:{status:'CANCELLED'}});
    await audit(tx,userId,'BOOKING_CANCELLED',r.id);
    return tx.reservation.findUniqueOrThrow({where:{id:r.id},select:reservationSelect});
  });
}
