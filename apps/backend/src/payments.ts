import {Prisma,type PrismaClient} from '@prisma/client';
import {z} from 'zod';
import {BookingError,locked,release,expireHolds} from './booking.js';
import {verifyEnvelope} from './payment-signature.js';
import {engineCall} from './travel-engine.js';
const fail=(message:string)=>new BookingError(409,'PAYMENT_CONFLICT',message);
const missing=()=>new BookingError(404,'NOT_FOUND','Reservation not found.');
export const enabled=()=>process.env.PHASE6_SANDBOX==='true'&&process.env.NODE_ENV!=='production';
export const envelopeSchema=z.object({payload:z.string().max(4096),signature:z.string().length(64)}).strict();
const eventSchema=z.object({reference:z.string().min(1).max(100),providerRef:z.string().regex(/^phase6-sandbox:[a-f0-9-]{36}$/),amount:z.string().regex(/^\d{1,10}\.\d{2}$/),currency:z.literal('INR'),outcome:z.enum(['SUCCEEDED','FAILED']),timestamp:z.number().int()}).strict();
export type Envelope=z.infer<typeof envelopeSchema>;
export async function createIntent(db:PrismaClient,userId:string,reference:string){
  await expireHolds(db);
  return locked(db,async(tx,now)=>{
    const r=await tx.reservation.findFirst({where:{reference,userId},include:{hold:true}});if(!r)throw missing();
    const providerRef='phase6-sandbox:'+r.id;
    const prior=await tx.payment.findUnique({where:{providerRef}});
    if(prior&&prior.status!=='PENDING')return {reference,providerRef,amount:prior.amount.toFixed(2),currency:prior.currency,status:prior.status};
    if(r.status!=='PENDING_PAYMENT'||r.hold.status!=='ACTIVE'||r.hold.expiresAt<=now||r.currency!=='INR')throw fail('Reservation is no longer payable.');
    const p=prior??await tx.payment.create({data:{reservationId:r.id,providerRef,amount:r.total,currency:r.currency,status:'PENDING'}});
    return {reference,providerRef,amount:p.amount.toFixed(2),currency:p.currency,status:p.status};
  });
}
export async function applyEnvelope(db:PrismaClient,envelope:Envelope,secret:string){
  let e:z.infer<typeof eventSchema>;
  try{e=eventSchema.parse(verifyEnvelope(envelope.payload,envelope.signature,secret));}catch{throw new BookingError(401,'INVALID_SIGNATURE','Invalid or expired provider event.');}
  await expireHolds(db);
  return locked(db,async(tx,now)=>{
    const p=await tx.payment.findUnique({where:{providerRef:e.providerRef},include:{reservation:{include:{hold:true}}}});if(!p)throw missing();
    const r=p.reservation;
    if(r.reference!==e.reference||p.currency!==e.currency||!p.amount.eq(e.amount)||!r.total.eq(e.amount))throw fail('Payment amount, currency or reference mismatch.');
    if(p.status!=='PENDING'){
      if(p.status!==e.outcome)throw fail('Conflicting provider outcome.');
      return {reference:r.reference,status:r.status,paymentStatus:p.status,duplicate:true};
    }
    if(r.status!=='PENDING_PAYMENT'||r.hold.status!=='ACTIVE'||r.hold.expiresAt<=now){
      // A mock late success never books inventory or records a real charge.
      await tx.payment.update({where:{id:p.id},data:{status:'FAILED'}});
      await tx.auditEvent.create({data:{actorId:r.userId,action:'PHASE6_LATE_EVENT',resourceId:r.id}});
      return {reference:r.reference,status:r.status,paymentStatus:'FAILED',duplicate:false};
    }
    if(e.outcome==='SUCCEEDED'){
      const n=await tx.inventoryNight.updateMany({where:{holdId:r.holdId,roomId:r.roomId,status:'HELD',stayDate:{gte:r.checkIn,lt:r.checkOut}},data:{status:'BOOKED',holdId:null,reservationId:r.id}});
      if(n.count!==(r.checkOut.getTime()-r.checkIn.getTime())/86400000)throw fail('Hold inventory is inconsistent.');
      await tx.inventoryHold.update({where:{id:r.holdId},data:{status:'CONSUMED'}});
      await tx.reservation.update({where:{id:r.id},data:{status:'CONFIRMED'}});
    }else await release(tx,r.holdId,'RELEASED');
    await tx.payment.update({where:{id:p.id},data:{status:e.outcome}});
    await tx.auditEvent.create({data:{actorId:r.userId,action:'PHASE6_PAYMENT_'+e.outcome,resourceId:r.id}});
    return {reference:r.reference,status:e.outcome==='SUCCEEDED'?'CONFIRMED':'FAILED',paymentStatus:e.outcome,duplicate:false};
  });
}
export async function sandboxPay(db:PrismaClient,userId:string,reference:string,outcome:'SUCCEEDED'|'FAILED'){
  if(!enabled())throw new BookingError(404,'NOT_FOUND','Local sandbox disabled.');
  const intent=await createIntent(db,userId,reference);
  if(intent.status!=='PENDING'){if(intent.status!==outcome)throw fail('Conflicting provider outcome.');return {reference,status:(await db.reservation.findUniqueOrThrow({where:{reference},select:{status:true}})).status,paymentStatus:intent.status,duplicate:true};}
  const secret=process.env.PHASE6_SECRET??'';
  if(!/^[a-f0-9]{64}$/i.test(secret))throw new BookingError(503,'PROVIDER_UNAVAILABLE','Configure Phase 6 first.');
  try{
    const envelope=await engineCall('/v1/sandbox/payment',{reference:intent.reference,providerRef:intent.providerRef,amount:intent.amount,currency:intent.currency,outcome,credential:secret},envelopeSchema);
    return await applyEnvelope(db,envelope,secret);
  }catch(e){if(e instanceof BookingError)throw e;throw new BookingError(503,'PROVIDER_UNAVAILABLE','Sandbox provider unavailable. Retry the same booking.');}
}
// Use the same property-local date as the cancellation gate. Midnight is the demo check-in time.
export function hoursBefore(date:Date,now:Date,timezone:string){
  const f=new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  let t=date.getTime();for(let i=0;i<3;i++){const p=Object.fromEntries(f.formatToParts(new Date(t)).map(v=>[v.type,v.value]));const local=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);t+=date.getTime()-local;}
  return Math.max(0,Math.floor((t-now.getTime())/3600000));
}
export async function refundQuote(amount:Prisma.Decimal,date:Date,now:Date,timezone:string){
  const money=z.string().regex(/^\d{1,10}(\.\d{1,2})?$/);
  try{const q=await engineCall('/v1/pricing/cancellation',{total:amount.toFixed(2),hours_before_check_in:Math.min(87600,hoursBefore(date,now,timezone))},z.object({currency:z.literal('INR'),fee:money,refund:money}).strict());
    if(!new Prisma.Decimal(q.fee).plus(q.refund).eq(amount))throw Error('Invalid quote');return new Prisma.Decimal(q.refund);
  }catch{throw new BookingError(503,'ENGINE_UNAVAILABLE','Cancellation pricing unavailable; booking unchanged.');}
}
export async function reconcile(db:PrismaClient,reservationId?:string){
  return locked(db,async(tx,now)=>{
    const pending=await tx.payment.findMany({where:{...(reservationId?{reservationId}:{}),providerRef:{startsWith:'phase6-sandbox:'},status:'PENDING',reservation:{OR:[{status:{in:['FAILED','CANCELLED']}},{hold:{expiresAt:{lte:now}}}]}},take:100});
    for(const p of pending)await tx.payment.updateMany({where:{id:p.id,status:'PENDING'},data:{status:'FAILED'}});
    const refunds=await tx.refund.findMany({where:{providerRef:{startsWith:'phase6-refund:'},status:'PENDING',payment:{...(reservationId?{reservationId}:{}),status:'SUCCEEDED',providerRef:{startsWith:'phase6-sandbox:'},reservation:{status:'CANCELLED'}}},include:{payment:{include:{reservation:true}}},take:100});
    for(const r of refunds){if(r.amount.lte(0)||r.amount.gt(r.payment.amount))continue;await tx.refund.update({where:{id:r.id},data:{status:'SUCCEEDED'}});await tx.auditEvent.create({data:{actorId:r.payment.reservation.userId,action:'PHASE6_REFUND_SUCCEEDED',resourceId:r.payment.reservationId}});}
    return {expiredPayments:pending.length,refundsProcessed:refunds.filter(r=>r.amount.gt(0)&&r.amount.lte(r.payment.amount)).length};
  });
}
