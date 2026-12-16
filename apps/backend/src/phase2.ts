import { Router, type Request, type Response, type NextFunction } from 'express';
import { phase3Router } from './phase3.js';
import { phase4Router } from './phase4.js';
import { phase6Router } from './phase6.js';
import { Prisma, type PrismaClient, type Role } from '@prisma/client';
import type { Redis } from 'ioredis';
import { z } from 'zod';
import { digest, hashPassword, verifyPassword, refreshToken, signAccess, readAccess, stayDates } from './security.js';
const userSelect = {id:true,email:true,role:true} as const;
type Actor = {id:string;email:string;role:Role};
const credentials = z.object({email:z.string().trim().email().max(254).transform(v=>v.toLowerCase()),password:z.string().min(12).max(128)}).strict();
const tokenBody = z.object({refreshToken:z.string().regex(/^[A-Za-z0-9_-]{43}$/)}).strict();
const uuid = z.string().uuid();
const pagination = z.object({page:z.coerce.number().int().min(1).max(1000).default(1),limit:z.coerce.number().int().min(1).max(50).default(20)}).strict();
function fail(res:Response,status:number,code:string,message:string){res.status(status).json({error:{code,message},requestId:res.locals.requestId});}
function unauthorized(res:Response){fail(res,401,'UNAUTHORIZED','Invalid credentials or session.');}
function invalid(res:Response){fail(res,400,'INVALID_INPUT','Invalid request parameters or body.');}
function missing(res:Response){fail(res,404,'NOT_FOUND','Resource not found.');}
const summary = {id:true,reference:true,status:true,checkIn:true,checkOut:true,total:true,currency:true,createdAt:true,room:{select:{roomType:{select:{name:true,property:{select:{id:true,name:true,destination:true}}}}}}} satisfies Prisma.ReservationSelect;
export function bookingScope(actor:Actor):Prisma.ReservationWhereInput {
  switch(actor.role){case 'ADMIN':case 'SUPPORT_AGENT':return {};case 'PROPERTY_MANAGER':return {room:{roomType:{property:{staff:{some:{userId:actor.id}}}}}};default:return {userId:actor.id};}
}
export function propertyScope(actor:Actor):Prisma.PropertyWhereInput {return actor.role==='ADMIN'?{}:{staff:{some:{userId:actor.id}}};}
export function phase2Router(db:PrismaClient,redis:Redis){
  const router=Router();
  const secret=process.env.JWT_SECRET ?? '';
  if(!/^[a-f0-9]{64,}$/i.test(secret)) throw new Error('JWT_SECRET must be at least 32 random bytes encoded as hex. Run Phase 2 setup.');
  const rate=async(req:Request,res:Response,next:NextFunction)=>{
    // Fixed window shared across API processes. Fail closed when Redis is unavailable.
    const key='tripsphere:auth-rate:'+digest(req.ip??'unknown')+':'+Math.floor(Date.now()/60000);
    try {const n=await redis.eval('local n=redis.call("INCR",KEYS[1]); if n==1 then redis.call("EXPIRE",KEYS[1],120) end; return n',1,key);
      if(Number(n)>15){res.setHeader('Retry-After','60');fail(res,429,'RATE_LIMIT','Too many authentication requests. Retry shortly.');return;} next();
    }catch{fail(res,503,'AUTH_UNAVAILABLE','Authentication temporarily unavailable.');}
  };
  const auth=async(req:Request,res:Response,next:NextFunction)=>{
    const value=req.get('authorization'); const c=value?.startsWith('Bearer ')?readAccess(value.slice(7),secret):null;
    if(!c){unauthorized(res);return;}
    const session=await db.authSession.findFirst({where:{id:c.sid,userId:c.sub,revokedAt:null,expiresAt:{gt:new Date()}},select:{user:{select:userSelect}}});
    if(!session){unauthorized(res);return;} res.locals.actor=session.user;res.locals.sessionId=c.sid;next();
  };
  const roles=(...allowed:Role[])=>(_req:Request,res:Response,next:NextFunction)=>{if(!allowed.includes((res.locals.actor as Actor).role)){fail(res,403,'FORBIDDEN','Insufficient permissions.');return;}next();};
  const audit=(tx:Prisma.TransactionClient,actorId:string,action:string,resourceId:string)=>tx.auditEvent.create({data:{actorId,action,resourceId}});
  const issue=async(user:Actor)=>{const token=refreshToken();const session=await db.$transaction(async tx=>{const s=await tx.authSession.create({data:{userId:user.id,refreshHash:digest(token),expiresAt:new Date(Date.now()+7*86400000)}});await audit(tx,user.id,'LOGIN',s.id);return s;});return {user,accessToken:signAccess(user.id,session.id,secret),refreshToken:token,expiresIn:900};};
  router.use((_req,res,next)=>{res.setHeader('Cache-Control','no-store');next();});
  router.post('/auth/register',rate,async(req,res)=>{
    const p=credentials.safeParse(req.body);if(!p.success){invalid(res);return;}
    if(p.data.email.endsWith('@tripsphere.example')){fail(res,400,'RESERVED_EMAIL','Use a non-demo email address.');return;}
    const passwordHash=await hashPassword(p.data.password);
    try{const user=await db.$transaction(async tx=>{const u=await tx.user.create({data:{email:p.data.email,passwordHash,role:'TRAVELER'},select:userSelect});await audit(tx,u.id,'REGISTER',u.id);return u;});res.status(201).json({data:user});}
    catch(e){if(e instanceof Prisma.PrismaClientKnownRequestError&&e.code==='P2002'){fail(res,409,'ACCOUNT_EXISTS','Account cannot be registered.');return;}throw e;}
  });
  router.post('/auth/login',rate,async(req,res)=>{const p=credentials.safeParse(req.body);if(!p.success){invalid(res);return;}const u=await db.user.findUnique({where:{email:p.data.email}});if(!await verifyPassword(p.data.password,u?.passwordHash??null)||!u){unauthorized(res);return;}res.json({data:await issue({id:u.id,email:u.email,role:u.role})});});
  router.post('/auth/refresh',rate,async(req,res)=>{
    const p=tokenBody.safeParse(req.body);if(!p.success){invalid(res);return;}
    const old=digest(p.data.refreshToken),token=refreshToken(),now=new Date();
    const s=await db.$transaction(async tx=>{const current=await tx.authSession.findUnique({where:{refreshHash:old},include:{user:{select:userSelect}}});if(!current)return null;
      const updated=await tx.authSession.updateMany({where:{id:current.id,refreshHash:old,revokedAt:null,expiresAt:{gt:now}},data:{refreshHash:digest(token)}});if(updated.count!==1)return null;await audit(tx,current.userId,'REFRESH',current.id);return current;});
    if(!s){unauthorized(res);return;}res.json({data:{user:s.user,accessToken:signAccess(s.userId,s.id,secret),refreshToken:token,expiresIn:900}});
  });
  router.get('/auth/me',auth,(_req,res)=>res.json({data:res.locals.actor}));
  router.post('/auth/logout',auth,async(_req,res)=>{const actor=res.locals.actor as Actor;await db.$transaction(async tx=>{const result=await tx.authSession.updateMany({where:{id:res.locals.sessionId,userId:actor.id,revokedAt:null},data:{revokedAt:new Date()}});if(result.count)await audit(tx,actor.id,'LOGOUT',res.locals.sessionId);});res.status(204).end();});
  router.get('/properties/:id',async(req,res)=>{const id=uuid.safeParse(req.params.id);if(!id.success){invalid(res);return;}const p=await db.property.findFirst({where:{id:id.data,active:true},select:{id:true,name:true,slug:true,destination:true,description:true,timezone:true,currency:true,roomTypes:{select:{id:true,name:true,capacity:true,baseRate:true}}}});if(!p){missing(res);return;}res.json({data:p});});
  router.get('/properties/:id/availability',async(req,res)=>{
    const id=uuid.safeParse(req.params.id),q=z.object({checkIn:z.string(),checkOut:z.string(),guests:z.coerce.number().int().min(1).max(12).default(1)}).strict().safeParse(req.query);
    if(!id.success||!q.success){invalid(res);return;}const dates=stayDates(q.data.checkIn,q.data.checkOut);if(!dates){invalid(res);return;}
    const p=await db.property.findFirst({where:{id:id.data,active:true},select:{currency:true,roomTypes:{where:{capacity:{gte:q.data.guests}},select:{id:true,name:true,baseRate:true,capacity:true,rooms:{where:{active:true},select:{nights:{where:{stayDate:{gte:dates.start,lt:dates.end},status:'AVAILABLE'},select:{stayDate:true}}}}}}}});if(!p){missing(res);return;}
    res.json({data:p.roomTypes.map(({rooms,...r})=>({...r,availableRooms:rooms.filter(room=>room.nights.length===dates.nights).length,currency:p.currency})),meta:{nights:dates.nights,indicative:true}});
  });
  router.get('/management/properties',auth,roles('ADMIN','PROPERTY_MANAGER'),async(req,res)=>{const q=pagination.safeParse(req.query);if(!q.success){invalid(res);return;}const {page,limit}=q.data;const data=await db.property.findMany({where:propertyScope(res.locals.actor),orderBy:{id:'asc'},skip:(page-1)*limit,take:limit});res.json({data,meta:{page,limit}});});
  router.patch('/management/properties/:id',auth,roles('ADMIN','PROPERTY_MANAGER'),async(req,res)=>{
    const id=uuid.safeParse(req.params.id),p=z.object({name:z.string().trim().min(2).max(100).optional(),description:z.string().trim().min(1).max(2000).optional()}).strict().refine(v=>Object.keys(v).length>0).safeParse(req.body);
    if(!id.success||!p.success){invalid(res);return;}const a=res.locals.actor as Actor;
    const updated=await db.$transaction(async tx=>{const result=await tx.property.updateMany({where:{id:id.data,...propertyScope(a)},data:p.data});if(!result.count)return null;await audit(tx,a.id,'PROPERTY_UPDATE',id.data);return tx.property.findUnique({where:{id:id.data}});});if(!updated){missing(res);return;}res.json({data:updated});
  });
  router.patch('/management/room-types/:id',auth,roles('ADMIN','PROPERTY_MANAGER'),async(req,res)=>{
    const id=uuid.safeParse(req.params.id),p=z.object({name:z.string().trim().min(2).max(100).optional(),baseRate:z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).refine(v=>Number(v)>0).optional()}).strict().refine(v=>Object.keys(v).length>0).safeParse(req.body);
    if(!id.success||!p.success){invalid(res);return;}const a=res.locals.actor as Actor;
    try{const updated=await db.$transaction(async tx=>{const result=await tx.roomType.updateMany({where:{id:id.data,property:propertyScope(a)},data:p.data});if(!result.count)return null;await audit(tx,a.id,'ROOM_TYPE_UPDATE',id.data);return tx.roomType.findUnique({where:{id:id.data}});});if(!updated){missing(res);return;}res.json({data:updated});}catch(e){if(e instanceof Prisma.PrismaClientKnownRequestError&&e.code==='P2002'){fail(res,409,'CONFLICT','Room type name already exists.');return;}throw e;}
  });
  router.get('/reservations',auth,async(req,res)=>{const q=pagination.safeParse(req.query);if(!q.success){invalid(res);return;}const {page,limit}=q.data;const data=await db.reservation.findMany({where:bookingScope(res.locals.actor),select:summary,orderBy:[{createdAt:'desc'},{id:'asc'}],skip:(page-1)*limit,take:limit});res.json({data,meta:{page,limit}});});
  router.get('/reservations/:reference',auth,async(req,res)=>{const ref=z.string().min(1).max(100).safeParse(req.params.reference);if(!ref.success){invalid(res);return;}const data=await db.reservation.findFirst({where:{reference:ref.data,...bookingScope(res.locals.actor)},select:summary});if(!data){missing(res);return;}res.json({data});});
  router.get('/admin/audit',auth,roles('ADMIN'),async(req,res)=>{const q=pagination.safeParse(req.query);if(!q.success){invalid(res);return;}const {page,limit}=q.data;res.json({data:await db.auditEvent.findMany({orderBy:[{createdAt:'desc'},{id:'asc'}],skip:(page-1)*limit,take:limit}),meta:{page,limit}});});
  router.use(phase6Router(db,auth,roles('TRAVELER'),roles('ADMIN'),roles('ADMIN','SUPPORT_AGENT')));
  router.use(phase4Router(db));
  router.use(phase3Router(db,auth,roles('TRAVELER'),roles('ADMIN')));
  return router;
}
