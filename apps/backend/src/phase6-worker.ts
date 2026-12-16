import type {PrismaClient} from '@prisma/client';
import type {Redis} from 'ioredis';
import {randomUUID} from 'node:crypto';
import {mkdir,writeFile,rename,rm,access} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {enabled,reconcile} from './payments.js';
// DB audit events are durable; a local .eml spool is an explicit email mock, not SMTP delivery.
export async function runPhase6Worker(db:PrismaClient,redis:Redis){
 if(!enabled())return;
 const key='tripsphere:phase6:worker', token=randomUUID();
 if(await redis.set(key,token,'PX',60000,'NX')!=='OK')return;
 try{
   await reconcile(db);
   const root=resolve(process.env.PHASE6_MAIL_DIR??'../../.phase6-mail');await mkdir(root,{recursive:true});
   let cursor:string|undefined;
   do {
   const events=await db.auditEvent.findMany({where:{action:{in:['PHASE6_PAYMENT_SUCCEEDED','PHASE6_PAYMENT_FAILED','PHASE6_REFUND_SUCCEEDED','PHASE6_LATE_EVENT']}},orderBy:{id:'asc'},take:100,...(cursor?{cursor:{id:cursor},skip:1}:{})});
   for(const event of events){
     const path=join(root,event.id+'.eml');try{await access(path);continue;}catch{}
     const temp=path+'.'+token+'.tmp';
     try{await writeFile(temp,`From: notifications@tripsphere.example\r\nTo: demo-inbox@tripsphere.example\r\nMessage-ID: <${event.id}@tripsphere.example>\r\nSubject: TripSphere synthetic notification\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n${event.action}\r\nNo real email was sent.\r\n`,{flag:'wx'});await rename(temp,path);}finally{await rm(temp,{force:true});}
   }
   cursor=events.length===100?events[events.length-1].id:undefined;
   }while(cursor);
 }finally{await redis.eval('if redis.call("GET",KEYS[1])==ARGV[1] then return redis.call("DEL",KEYS[1]) else return 0 end',1,key,token);}
}
