import {Router,type RequestHandler} from 'express';
import type {PrismaClient} from '@prisma/client';
import {z} from 'zod';
import {BookingError} from './booking.js';
import {applyEnvelope,enabled,envelopeSchema,sandboxPay,reconcile} from './payments.js';
import {engineCall} from './travel-engine.js';
export function phase6Router(db:PrismaClient,auth:RequestHandler,traveler:RequestHandler,admin:RequestHandler,support:RequestHandler){
 const router=Router();
 const safe=<T>(schema:z.ZodType<T>,value:unknown):T=>{const p=schema.safeParse(value);if(!p.success)throw new BookingError(400,'INVALID_INPUT','Invalid request.');return p.data;};
 const ref=z.string().min(1).max(100);
 const gate:RequestHandler=(_req,_res,next)=>{if(!enabled())throw new BookingError(404,'NOT_FOUND','Local sandbox disabled.');next();};
 router.post('/reservations/:reference/sandbox-payment',gate,auth,traveler,async(req,res)=>{
   const b=safe(z.object({outcome:z.enum(['SUCCEEDED','FAILED'])}).strict(),req.body);
   res.json({data:await sandboxPay(db,res.locals.actor.id,safe(ref,req.params.reference),b.outcome)});
 });
 router.post('/webhooks/sandbox',gate,async(req,res)=>{res.json({data:await applyEnvelope(db,safe(envelopeSchema,req.body),process.env.PHASE6_SECRET??'')});});
 router.get('/reservations/:reference/payments',auth,async(req,res)=>{
   const actor=res.locals.actor;const reference=safe(ref,req.params.reference);
   const r=await db.reservation.findFirst({where:{reference,...(['ADMIN','SUPPORT_AGENT'].includes(actor.role)?{}:{userId:actor.id})},select:{payments:{select:{id:true,amount:true,currency:true,status:true,refunds:{select:{id:true,amount:true,status:true}}}}}});
   if(!r)throw new BookingError(404,'NOT_FOUND','Reservation not found.');res.json({data:r.payments});
 });
 router.get('/notifications',auth,async(_req,res)=>{res.json({data:await db.auditEvent.findMany({where:{actorId:res.locals.actor.id,action:{startsWith:'PHASE6_'}},select:{id:true,action:true,resourceId:true,createdAt:true},orderBy:{createdAt:'desc'},take:50})});});
 router.post('/admin/reconcile',gate,auth,admin,async(_req,res)=>{res.json({data:await reconcile(db)});});
 router.get('/support/payment-mismatches',auth,support,async(_req,res)=>{
   const rows=await db.payment.findMany({where:{providerRef:{startsWith:'phase6-sandbox:'},OR:[{status:'SUCCEEDED',reservation:{status:{in:['PENDING_PAYMENT','FAILED']}}},{status:'PENDING',reservation:{status:{in:['FAILED','CANCELLED']}}}]},select:{id:true,status:true,reservation:{select:{reference:true,status:true}},amount:true,currency:true},take:100});res.json({data:rows});
 });
 router.get('/travel/geocode',async(req,res)=>{
   const q=safe(z.object({destination:z.string().trim().min(1).max(80)}).strict(),req.query);
   try{res.json({data:await engineCall('/v1/sandbox/geocode',q,z.object({latitude:z.number().min(-90).max(90),longitude:z.number().min(-180).max(180),source:z.literal('synthetic-city-center')}).strict())});}catch{throw new BookingError(503,'GEOCODE_UNAVAILABLE','Synthetic destination lookup unavailable.');}
 });
 router.post('/admin/inventory-compare',gate,auth,admin,async(req,res)=>{
   // Compare a supplied mock provider snapshot; never overwrite live held/booked inventory.
   const q=safe(z.object({roomId:z.string().uuid(),stayDate:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),providerAvailable:z.boolean()}).strict(),req.body);
   const date=new Date(q.stayDate+'T00:00:00Z');if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==q.stayDate)throw new BookingError(400,'INVALID_INPUT','Invalid calendar date.');
   const night=await db.inventoryNight.findUnique({where:{roomId_stayDate:{roomId:q.roomId,stayDate:date}},select:{status:true}});if(!night)throw new BookingError(404,'NOT_FOUND','Inventory night not found.');
   res.json({data:{source:'mock-provider-snapshot',localStatus:night.status,providerAvailable:q.providerAvailable,mismatch:(night.status==='AVAILABLE')!==q.providerAvailable}});
 });
 router.use((err:unknown,_req:import('express').Request,res:import('express').Response,next:import('express').NextFunction)=>{if(err instanceof BookingError){res.status(err.status).json({error:{code:err.code,message:err.message},requestId:res.locals.requestId});return;}next(err);});
 return router;
}
