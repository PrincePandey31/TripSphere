import assert from 'node:assert/strict';
import {randomUUID,createHmac} from 'node:crypto';
import {PrismaClient} from '@prisma/client';
import {createHold,checkout,cancelBooking,expireHolds,BookingError} from '../src/booking.js';
import {createIntent,applyEnvelope,reconcile} from '../src/payments.js';
const url=new URL(process.env.DATABASE_URL??'');
if(!['127.0.0.1','localhost'].includes(url.hostname)||url.port!=='5548'||url.pathname!=='/tripsphere'||process.env.NODE_ENV==='production')throw Error('Local test database only.');
const db=new PrismaClient();const secret='a'.repeat(64),tag=randomUUID(),userId=randomUUID(),otherId=randomUUID(),propertyId=randomUUID(),roomTypeId=randomUUID(),roomId=randomUUID();
const date=(n:number)=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
const sign=(intent:{reference:string;providerRef:string;amount:string;currency:string},outcome='SUCCEEDED',timestamp=Date.now())=>{const payload=Buffer.from(JSON.stringify({reference:intent.reference,providerRef:intent.providerRef,amount:intent.amount,currency:intent.currency,outcome,timestamp})).toString('base64url');return {payload,signature:createHmac('sha256',secret).update(payload).digest('hex')};};
const rejects=(f:()=>Promise<unknown>,status:number)=>assert.rejects(f,e=>e instanceof BookingError&&e.status===status);
try{
 await db.$transaction(async tx=>{
  await tx.user.createMany({data:[{id:userId,email:`${tag}@test.tripsphere.example`},{id:otherId,email:`${tag}-other@test.tripsphere.example`}]});
  await tx.property.create({data:{id:propertyId,slug:`phase6-${tag}`,name:'Payment test fixture',destination:'Test',description:'Synthetic local integration test'}});
  await tx.roomType.create({data:{id:roomTypeId,propertyId,name:'Test room',capacity:2,baseRate:1000}});
  await tx.room.create({data:{id:roomId,roomTypeId,code:'01'}});
  await tx.inventoryNight.createMany({data:Array.from({length:6},(_,i)=>({roomId,stayDate:new Date(date(i+3)+'T00:00:00Z')}))});
 });
 const next=async()=>{const h=await createHold(db,userId,{roomTypeId,checkIn:date(3),checkOut:date(5),guests:2,requestId:randomUUID()});return {h,r:await checkout(db,userId,h.id)};};
 const {h,r}=await next();await rejects(()=>createIntent(db,otherId,r.reference),404);
 const intent=await createIntent(db,userId,r.reference);assert.deepEqual(await createIntent(db,userId,r.reference),intent);
 await rejects(()=>applyEnvelope(db,sign({...intent,amount:'0.01'}),secret),409);
 await rejects(()=>applyEnvelope(db,sign(intent,'SUCCEEDED',Date.now()-600000),secret),401);
 assert.equal((await db.reservation.findUniqueOrThrow({where:{id:r.id}})).status,'PENDING_PAYMENT');
 const envelope=sign(intent);const results=await Promise.all([applyEnvelope(db,envelope,secret),applyEnvelope(db,envelope,secret)]);
 assert.equal(results.filter(v=>v.duplicate).length,1);assert.equal(await db.payment.count({where:{reservationId:r.id}}),1);
 assert.equal(await db.inventoryNight.count({where:{reservationId:r.id,status:'BOOKED'}}),2);
 await rejects(()=>applyEnvelope(db,sign(intent,'FAILED'),secret),409);
 assert.equal((await cancelBooking(db,userId,r.reference)).status,'CANCELLED');
 const refund=await db.refund.findFirstOrThrow({where:{payment:{reservationId:r.id}}});assert.equal(refund.amount.toFixed(2),intent.amount);
 await reconcile(db,r.id);await reconcile(db,r.id);assert.equal((await db.refund.findUniqueOrThrow({where:{id:refund.id}})).status,'SUCCEEDED');
 assert.equal(await db.auditEvent.count({where:{actorId:userId,resourceId:r.id,action:'PHASE6_REFUND_SUCCEEDED'}}),1);
 const b=await next();const p=await createIntent(db,userId,b.r.reference);assert.equal((await applyEnvelope(db,sign(p,'FAILED'),secret)).status,'FAILED');
 assert.equal(await db.inventoryNight.count({where:{holdId:b.h.id}}),0);
 const c=await next();const late=await createIntent(db,userId,c.r.reference);await db.inventoryHold.update({where:{id:c.h.id},data:{expiresAt:new Date(Date.now()-1000)}});await expireHolds(db);
 assert.equal((await applyEnvelope(db,sign(late),secret)).status,'FAILED');assert.equal(await db.inventoryNight.count({where:{reservationId:c.r.id}}),0);
 assert.equal(await db.inventoryNight.count({where:{roomId,status:'AVAILABLE'}}),6);
 console.log('Phase 6 DB checks passed: ownership, signed amount mismatch, stale event, concurrent duplicate callback, conflicting event, refund, decline and late payment.');
}finally{
 try{await db.$transaction(async tx=>{await tx.refund.deleteMany({where:{payment:{reservation:{roomId}}}});await tx.payment.deleteMany({where:{reservation:{roomId}}});await tx.inventoryNight.deleteMany({where:{roomId}});await tx.reservation.deleteMany({where:{roomId}});await tx.inventoryHold.deleteMany({where:{roomId}});await tx.auditEvent.deleteMany({where:{actorId:{in:[userId,otherId]}}});await tx.room.deleteMany({where:{id:roomId}});await tx.roomType.deleteMany({where:{id:roomTypeId}});await tx.property.deleteMany({where:{id:propertyId}});await tx.user.deleteMany({where:{id:{in:[userId,otherId]}}});});}finally{await db.$disconnect();}
}
