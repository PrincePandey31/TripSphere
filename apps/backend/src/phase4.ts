import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { stayDates } from './security.js';
import { demandFor, engineCall, EngineUnavailable, quoteStay, quoteSchema } from './travel-engine.js';
const query=z.object({checkIn:z.string(),checkOut:z.string(),guests:z.coerce.number().int().min(1).max(12).default(2)});
const rankResponse=z.object({results:z.array(z.object({room_type_id:z.string(),property_id:z.string(),property_name:z.string(),destination:z.string(),room_type_name:z.string(),capacity:z.number(),available_rooms:z.number(),score:z.string(),quote:quoteSchema})),matched_room_types:z.number().int().nonnegative(),destinations:z.array(z.object({destination:z.string(),properties:z.number(),room_types:z.number(),available_rooms:z.number(),average_stay_total:z.string()})),ranking:z.string()});
export function phase4Router(db:PrismaClient){
  const router=Router();
  router.get('/travel/quote',async(req,res)=>{
    const p=query.extend({roomTypeId:z.string().uuid()}).strict().safeParse(req.query);
    const dates=p.success?stayDates(p.data.checkIn,p.data.checkOut):null;
    if(!p.success||!dates){res.status(400).json({error:{code:'INVALID_INPUT',message:'Invalid room or stay.'}});return;}
    const rt=await db.roomType.findFirst({where:{id:p.data.roomTypeId,capacity:{gte:p.data.guests},property:{active:true,currency:'INR'}},include:{property:{select:{currency:true}}}});
    if(!rt){res.status(404).json({error:{code:'NOT_FOUND',message:'Room type not found.'}});return;}
    const demand=await demandFor(db,rt.id,dates.start,dates.end);
    const data=await quoteStay({check_in:p.data.checkIn,check_out:p.data.checkOut,base_rate:rt.baseRate.toFixed(2),currency:rt.property.currency,demand_percent:demand});
    res.json({data,meta:{indicative:true,availabilityGuaranteed:false,holdPricingEnabled:process.env.PHASE4_PRICING==='true'}});
  });
  router.get('/travel/recommendations',async(req,res)=>{
    const p=query.extend({destination:z.string().trim().min(1).max(80).optional(),budget:z.string().regex(/^\d{1,10}(\.\d{1,2})?$/).optional(),limit:z.coerce.number().int().min(1).max(50).default(20)}).strict().safeParse(req.query);
    const dates=p.success?stayDates(p.data.checkIn,p.data.checkOut):null;
    if(!p.success||!dates){res.status(400).json({error:{code:'INVALID_INPUT',message:'Invalid search.'}});return;}
    const rows=await db.roomType.findMany({where:{capacity:{gte:p.data.guests},property:{active:true,currency:'INR',...(p.data.destination?{destination:{contains:p.data.destination,mode:'insensitive'}}:{})}},orderBy:{id:'asc'},take:101,include:{property:{select:{id:true,name:true,destination:true,currency:true}},rooms:{where:{active:true},select:{nights:{where:{stayDate:{gte:dates.start,lt:dates.end}},select:{status:true}}}}}});
    const params=p.data;
    const candidates=rows.slice(0,100).map(rt=>{
      const nights=rt.rooms.flatMap(r=>r.nights).filter(n=>n.status!=='BLOCKED');
      const used=nights.filter(n=>n.status!=='AVAILABLE').length;
      return {room_type_id:rt.id,property_id:rt.property.id,property_name:rt.property.name,destination:rt.property.destination,room_type_name:rt.name,capacity:rt.capacity,available_rooms:rt.rooms.filter(r=>r.nights.length===dates.nights&&r.nights.every(n=>n.status==='AVAILABLE')).length,stay:{check_in:params.checkIn,check_out:params.checkOut,base_rate:rt.baseRate.toFixed(2),currency:rt.property.currency,demand_percent:nights.length?(100*used/nights.length).toFixed(2):'0.00'}};
    });
    const data=await engineCall('/v1/search/rank',{guests:p.data.guests,budget:p.data.budget??null,limit:p.data.limit,candidates},rankResponse);
    res.json({data,meta:{indicative:true,candidatesScanned:candidates.length,truncated:rows.length>100}});
  });
  router.use((err:unknown,_req:import('express').Request,res:import('express').Response,next:import('express').NextFunction)=>{
    if(err instanceof EngineUnavailable){res.status(503).json({error:{code:'ENGINE_UNAVAILABLE',message:err.message},requestId:res.locals.requestId});return;}next(err);
  });
  return router;
}
