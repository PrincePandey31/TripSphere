import { Prisma } from '@prisma/client';
import { z } from 'zod';

const amount=z.string().regex(/^\d{1,10}(\.\d{1,2})?$/);
export const quoteSchema=z.object({currency:z.literal('INR'),nights:z.number().int().min(1).max(30),room_subtotal:amount,seasonal_surcharge:amount,demand_surcharge:amount,discount:amount,tax:amount,total:amount,policy_version:z.string().max(100)}).strict().refine(q=>{
  const d=(s:string)=>new Prisma.Decimal(s);
  return d(q.total).gt(0)&&d(q.room_subtotal).plus(q.seasonal_surcharge).plus(q.demand_surcharge).minus(q.discount).plus(q.tax).eq(q.total);
},'Inconsistent quote');
export type StayInput={check_in:string;check_out:string;base_rate:string;currency:string;demand_percent:string};
export class EngineUnavailable extends Error {constructor(){super('Travel pricing service temporarily unavailable.');}}
export async function engineCall<T>(path:string,body:unknown,schema:z.ZodType<T>):Promise<T>{
  try {
    const url=new URL(process.env.TRAVEL_ENGINE_URL??'http://127.0.0.1:8206');
    if(!['http:','https:'].includes(url.protocol)||url.username||url.password)throw new Error('Invalid service URL');
    const response=await fetch(new URL(path,url),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(2500),redirect:'error'});
    if(!response.ok)throw new Error('Engine rejected request');
    return schema.parse(await response.json());
  }catch{throw new EngineUnavailable();}
}
export async function quoteStay(input:StayInput){
  const q=await engineCall('/v1/pricing/quote',input,quoteSchema);
  const expected=(Date.parse(input.check_out)-Date.parse(input.check_in))/86400000;
  if(q.nights!==expected||q.currency!==input.currency||!new Prisma.Decimal(q.room_subtotal).eq(new Prisma.Decimal(input.base_rate).mul(expected)))throw new EngineUnavailable();
  return q;
}
// Demand is the fraction of sellable recorded nights already held or booked, not actual hotel occupancy.
export async function demandFor(tx:Prisma.TransactionClient,roomTypeId:string,start:Date,end:Date){
  const groups=await tx.inventoryNight.groupBy({by:['status'],where:{room:{active:true,roomTypeId},stayDate:{gte:start,lt:end},status:{in:['AVAILABLE','HELD','BOOKED']}},_count:{_all:true}});
  const total=groups.reduce((n,g)=>n+g._count._all,0);
  const used=groups.filter(g=>g.status!=='AVAILABLE').reduce((n,g)=>n+g._count._all,0);
  return total?new Prisma.Decimal(used).mul(100).div(total).toFixed(2):'0.00';
}
