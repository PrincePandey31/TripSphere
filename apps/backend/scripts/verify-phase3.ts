import assert from 'node:assert/strict';
import { quoteStay } from '../src/travel-engine.js';
import { randomUUID } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { createHold, checkout, releaseHold, simulatePayment, cancelBooking, expireHolds, BookingError } from '../src/booking.js';
const url=new URL(process.env.DATABASE_URL??'');
if(!['127.0.0.1','localhost'].includes(url.hostname)||url.port!=='5548'||url.pathname!=='/tripsphere'||process.env.NODE_ENV==='production')throw new Error('This test is restricted to the Phase 1 local development database.');
const db=new PrismaClient();
const tag=randomUUID(), pId=randomUUID(), rtId=randomUUID(), roomId=randomUUID(), a=randomUUID(), b=randomUUID();
const date=(days:number)=>new Date(Date.now()+days*86400000).toISOString().slice(0,10);
const input=(start=3,end=5)=>({roomTypeId:rtId,checkIn:date(start),checkOut:date(end),guests:2,requestId:randomUUID()});
const reject=(f:()=>Promise<unknown>,status:number)=>assert.rejects(f,e=>e instanceof BookingError&&e.status===status);
try{
  await db.$transaction(async tx=>{
    await tx.user.createMany({data:[{id:a,email:`${tag}-a@test.tripsphere.example`},{id:b,email:`${tag}-b@test.tripsphere.example`}]});
    await tx.property.create({data:{id:pId,slug:`test-${tag}`,name:'Concurrency fixture',destination:'Test',description:'Synthetic temporary test property'}});
    await tx.roomType.create({data:{id:rtId,propertyId:pId,name:'One room',capacity:2,baseRate:1000}});
    await tx.room.create({data:{id:roomId,roomTypeId:rtId,code:'01'}});
    await tx.inventoryNight.createMany({data:Array.from({length:10},(_,i)=>({roomId,stayDate:new Date(date(i+2)+'T00:00:00Z')}))});
  });
  const i1=input(),i2=input(4,6);
  const results=await Promise.allSettled([createHold(db,a,i1),createHold(db,b,i2)]);
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      console.log(`Hold ${index + 1}: SUCCESS`);
    } else {
      const e = result.reason;
      console.error(`Hold ${index + 1}: FAILED`, {
        name: e?.name,
        code: e?.code,
        status: e?.status,
        message: e instanceof BookingError
          ? e.message
          : 'Unexpected database or runtime error'
      });
    }
  });

  const winner=results[0].status==='fulfilled'?0:1;
  assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
  const loser=results[1-winner];assert.ok(loser.status==='rejected'&&loser.reason instanceof BookingError&&loser.reason.status===409);
  const uid=winner===0?a:b,other=winner===0?b:a, winning=winner===0?i1:i2;
  const h=await createHold(db,uid,winning);assert.equal(h.id,winning.requestId);const expected=process.env.PHASE4_PRICING==='true' ? (await quoteStay({check_in:winning.checkIn,check_out:winning.checkOut,base_rate:'1000.00',currency:'INR',demand_percent:'0.00'})).total : '2000';assert.equal(h.quoteTotal?.equals(expected),true);
  await reject(()=>createHold(db,uid,{...winning,guests:1}),409);
  await reject(()=>checkout(db,other,h.id),404);
  const [r,r2]=await Promise.all([checkout(db,uid,h.id),checkout(db,uid,h.id)]);assert.equal(r.id,r2.id);assert.equal(r.status,'PENDING_PAYMENT');
  console.log('PASS concurrent overlapping holds, ownership, quote and idempotent checkout');
  const confirmed=await simulatePayment(db,a,r.reference,'SUCCEEDED');assert.equal(confirmed.status,'CONFIRMED');
  await simulatePayment(db,a,r.reference,'SUCCEEDED');assert.equal(await db.payment.count({where:{reservationId:r.id}}),1);
  assert.equal(await db.inventoryNight.count({where:{reservationId:r.id,status:'BOOKED'}}),2);
  await reject(()=>createHold(db,other,input(4,5)),409);
  await reject(()=>simulatePayment(db,a,r.reference,'FAILED'),409);
  const cancelled=await cancelBooking(db,uid,r.reference);assert.equal(cancelled.status,'CANCELLED');
  await cancelBooking(db,uid,r.reference);assert.equal(await db.refund.count({where:{payment:{reservationId:r.id},status:'PENDING'}}),1);
  assert.equal(await db.inventoryNight.count({where:{reservationId:r.id}}),0);
  console.log('PASS successful payment, duplicate event, conflicting event, cancellation and refund request');
  const h2=await createHold(db,other,input());const r3=await checkout(db,other,h2.id);
  assert.equal((await simulatePayment(db,a,r3.reference,'FAILED')).status,'FAILED');
  assert.equal(await db.inventoryNight.count({where:{holdId:h2.id}}),0);
  console.log('PASS failed payment never confirms booking and releases nights');
  const h3=await createHold(db,uid,input());const r4=await checkout(db,uid,h3.id);
  await db.inventoryHold.update({where:{id:h3.id},data:{expiresAt:new Date(Date.now()-60000)}});
  // Exercise real expiry transaction without sleeping ten minutes.
  await expireHolds(db);assert.equal((await db.inventoryHold.findUniqueOrThrow({where:{id:h3.id}})).status,'EXPIRED');
  assert.equal((await db.reservation.findUniqueOrThrow({where:{id:r4.id}})).status,'FAILED');
  await reject(()=>simulatePayment(db,a,r4.reference,'SUCCEEDED'),409);
  assert.equal(await db.inventoryNight.count({where:{holdId:h3.id}}),0);
  console.log('PASS expiry, late payment rejection and pending booking failure');
  const h4=await createHold(db,uid,input());const h5=await createHold(db,other,input(5,7));
  await releaseHold(db,uid,h4.id);await releaseHold(db,other,h5.id);
  assert.equal(await db.inventoryNight.count({where:{roomId,status:'AVAILABLE'}}),10);
  console.log('PASS adjacent stays and explicit release; all test nights restored');
}finally{
  // Only rows belonging to the generated fixture are removed. No truncate/reset.
  try{await db.$transaction(async tx=>{
    await tx.refund.deleteMany({where:{payment:{reservation:{roomId}}}});
    await tx.payment.deleteMany({where:{reservation:{roomId}}});
    await tx.guest.deleteMany({where:{reservation:{roomId}}});
    await tx.inventoryNight.deleteMany({where:{roomId}});
    await tx.reservation.deleteMany({where:{roomId}});
    await tx.inventoryHold.deleteMany({where:{roomId}});
    await tx.auditEvent.deleteMany({where:{actorId:{in:[a,b]}}});
    await tx.room.deleteMany({where:{id:roomId}});
    await tx.roomType.deleteMany({where:{id:rtId}});
    await tx.property.deleteMany({where:{id:pId}});
    await tx.user.deleteMany({where:{id:{in:[a,b]}}});
  });}finally{await db.$disconnect();}
}

