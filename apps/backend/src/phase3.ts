import { Router, type RequestHandler } from 'express';
import type { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { BookingError, createHold, checkout, releaseHold, simulatePayment, cancelBooking } from './booking.js';
const uuid=z.string().uuid();
const ref=z.string().min(1).max(100);
const holdBody=z.object({roomTypeId:uuid,checkIn:z.string(),checkOut:z.string(),guests:z.number().int().min(1).max(12),requestId:uuid}).strict();
export function phase3Router(db:PrismaClient,auth:RequestHandler,traveler:RequestHandler,admin:RequestHandler) {
  const router=Router();
  const safe=<T>(schema:z.ZodType<T>,input:unknown):T=>{const r=schema.safeParse(input);if(!r.success)throw new BookingError(400,'INVALID_INPUT','Invalid request.');return r.data;};
  router.post('/holds',auth,traveler,async(req,res)=>{res.status(201).json({data:await createHold(db,res.locals.actor.id,safe(holdBody,req.body))});});
  router.delete('/holds/:id',auth,traveler,async(req,res)=>{res.json({data:await releaseHold(db,res.locals.actor.id,safe(uuid,req.params.id))});});
  router.post('/holds/:id/checkout',auth,traveler,async(req,res)=>{res.status(201).json({data:await checkout(db,res.locals.actor.id,safe(uuid,req.params.id))});});
  router.post('/reservations/:reference/cancel',auth,traveler,async(req,res)=>{res.json({data:await cancelBooking(db,res.locals.actor.id,safe(ref,req.params.reference))});});
  router.post('/sandbox/reservations/:reference/payment',auth,admin,async(req,res)=>{
    if(process.env.PHASE6_SANDBOX==='true'||process.env.PHASE3_SANDBOX!=='true'||process.env.NODE_ENV==='production')throw new BookingError(404,'NOT_FOUND','Sandbox disabled.');
    const body=safe(z.object({outcome:z.enum(['SUCCEEDED','FAILED'])}).strict(),req.body);
    res.json({data:await simulatePayment(db,res.locals.actor.id,safe(ref,req.params.reference),body.outcome)});
  });
  router.use((err:unknown,_req:import('express').Request,res:import('express').Response,next:import('express').NextFunction)=>{
    if(err instanceof BookingError){res.status(err.status).json({error:{code:err.code,message:err.message},requestId:res.locals.requestId});return;}next(err);
  });
  return router;
}
