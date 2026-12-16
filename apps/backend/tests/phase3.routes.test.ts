import { describe,it,expect,vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { phase2Router } from '../src/phase2.js';
import { signAccess } from '../src/security.js';
import type { PrismaClient } from '@prisma/client';
import type { Redis } from 'ioredis';
const id='e78e1f88-b091-4d1c-92dd-e7b6f6bb49f9',sid='2382055a-a548-4f7f-a436-82e4c610ae93',secret='a'.repeat(64);
function fixture(role='TRAVELER'){
  process.env.JWT_SECRET=secret;
  const db={authSession:{findFirst:vi.fn().mockResolvedValue({user:{id,email:'test@example.com',role}})}};
  const app=createApp({ready:async()=>{},properties:async()=>[],mount(a){a.use('/api/v1',phase2Router(db as unknown as PrismaClient,{} as Redis));}});
  return {app,token:'Bearer '+signAccess(id,sid,secret)};
}
describe('Phase 3 route boundaries',()=>{
  it('requires an authenticated traveler for holds',async()=>{const {app}=fixture();expect((await request(app).post('/api/v1/holds').send({})).status).toBe(401);});
  it('rejects malformed hold requests',async()=>{const {app,token}=fixture();expect((await request(app).post('/api/v1/holds').set('Authorization',token).send({guests:0})).status).toBe(400);});
  it('denies manager hold creation',async()=>{const {app,token}=fixture('PROPERTY_MANAGER');expect((await request(app).post('/api/v1/holds').set('Authorization',token).send({})).status).toBe(403);});
  it('denies traveler payment simulation',async()=>{const {app,token}=fixture();expect((await request(app).post('/api/v1/sandbox/reservations/test/payment').set('Authorization',token).send({outcome:'SUCCEEDED'})).status).toBe(403);});
  it('disables admin simulation unless explicitly enabled',async()=>{const old=process.env.PHASE3_SANDBOX;delete process.env.PHASE3_SANDBOX;try{const {app,token}=fixture('ADMIN');expect((await request(app).post('/api/v1/sandbox/reservations/test/payment').set('Authorization',token).send({outcome:'SUCCEEDED'})).status).toBe(404);}finally{if(old!==undefined)process.env.PHASE3_SANDBOX=old;}});
});
