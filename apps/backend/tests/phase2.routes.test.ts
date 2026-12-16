import { describe,expect,it,vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { phase2Router } from '../src/phase2.js';
import { signAccess } from '../src/security.js';
import type { PrismaClient } from '@prisma/client';
import type { Redis } from 'ioredis';
const id='e78e1f88-b091-4d1c-92dd-e7b6f6bb49f9', sid='2382055a-a548-4f7f-a436-82e4c610ae93',secret='a'.repeat(64);
function fixture(role='TRAVELER',rate=1){process.env.JWT_SECRET=secret;const db={authSession:{findFirst:vi.fn().mockResolvedValue({user:{id,email:'a@example.com',role}})},reservation:{findFirst:vi.fn(async (_args: {where:unknown})=>null)},property:{findFirst:vi.fn().mockResolvedValue({currency:'INR',roomTypes:[{id,name:'Standard',rooms:[{nights:[{},{}]},{nights:[{}]}]}]})}};const app=createApp({ready:async()=>{},properties:async()=>[],mount(app){app.use('/api/v1',phase2Router(db as unknown as PrismaClient,{eval:vi.fn().mockResolvedValue(rate)} as unknown as Redis));}});return {app,db,token:'Bearer '+signAccess(id,sid,secret)};}
describe('Phase 2 API contracts (mocked dependencies)',()=>{
 it('denies anonymous access',async()=>{const {app}=fixture();expect((await request(app).get('/api/v1/reservations')).status).toBe(401);});
 it('denies traveler management access',async()=>{const {app,token}=fixture();expect((await request(app).get('/api/v1/management/properties').set('Authorization',token)).status).toBe(403);});
 it('scopes booking reference lookup to traveler',async()=>{const {app,token,db}=fixture();expect((await request(app).get('/api/v1/reservations/UNKNOWN').set('Authorization',token)).status).toBe(404);expect(db.reservation.findFirst.mock.calls[0][0].where).toEqual({reference:'UNKNOWN',userId:id});});
 it('rejects role escalation at registration',async()=>{const {app}=fixture();expect((await request(app).post('/api/v1/auth/register').send({email:'a@example.com',password:'password-long-enough',role:'ADMIN'})).status).toBe(400);});
 it('rejects authentication after rate limit',async()=>{const {app}=fixture('TRAVELER',16);expect((await request(app).post('/api/v1/auth/login').send({})).status).toBe(429);});
 it('counts only complete room stays',async()=>{const {app}=fixture();const r=await request(app).get(`/api/v1/properties/${id}/availability?checkIn=2027-01-01&checkOut=2027-01-03`);expect(r.status).toBe(200);expect(r.body.data[0].availableRooms).toBe(1);});
 it('rejects invalid calendar dates',async()=>{const {app}=fixture();expect((await request(app).get(`/api/v1/properties/${id}/availability?checkIn=2027-02-30&checkOut=2027-03-03`)).status).toBe(400);});
});
