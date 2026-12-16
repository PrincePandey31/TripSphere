import { PrismaClient } from '@prisma/client';
import { Redis } from 'ioredis';
import { phase2Router } from './phase2.js';
import { expireHolds } from './booking.js';
import { runPhase6Worker } from './phase6-worker.js';
import { createApp } from './app.js';
const db=new PrismaClient();
const redis=new Redis(process.env.REDIS_URL ?? 'redis://127.0.0.1:6398',{connectTimeout:2000,commandTimeout:2000,maxRetriesPerRequest:1,enableOfflineQueue:false,retryStrategy:()=>2000});
redis.on('error',()=>{});
const app=createApp({
  mount(app){app.use('/api/v1',phase2Router(db,redis));},
  async ready(){await Promise.all([db.$queryRaw`SELECT 1`,redis.ping()]);},
  async properties({destination,page,limit}){
    return db.property.findMany({where:{active:true,...(destination?{destination:{contains:destination,mode:'insensitive'}}:{})},orderBy:[{name:'asc'},{id:'asc'}],skip:(page-1)*limit,take:limit+1,select:{id:true,slug:true,name:true,destination:true,description:true,currency:true,roomTypes:{orderBy:{name:'asc'},select:{id:true,name:true,capacity:true,baseRate:true}}}});
  }
});
const port=Number(process.env.API_PORT ?? 5206);
const server=app.listen(port,process.env.API_HOST ?? '127.0.0.1',()=>console.log(`Booking API: http://127.0.0.1:${port}`));
let sweeping=false;
const sweepTimer=setInterval(async()=>{
  if(sweeping)return;
  sweeping=true;
  try{await expireHolds(db);}catch{console.error(JSON.stringify({level:'error',event:'hold_expiry_failed'}));}finally{sweeping=false;}
},15000);
sweepTimer.unref();
let paymentWorking=false;
const paymentTimer=setInterval(async()=>{
  if(paymentWorking)return;paymentWorking=true;
  try{await runPhase6Worker(db,redis);}catch{console.error(JSON.stringify({level:'error',event:'phase6_worker_failed'}));}finally{paymentWorking=false;}
},15000);
paymentTimer.unref();
let stopping=false;
function stop(){if(stopping)return;stopping=true;clearInterval(sweepTimer);clearInterval(paymentTimer);const timer=setTimeout(()=>process.exit(1),8000);timer.unref();server.close(async()=>{redis.disconnect();await db.$disconnect();clearTimeout(timer);process.exit(0);});}
process.on('SIGINT',stop);process.on('SIGTERM',stop);
