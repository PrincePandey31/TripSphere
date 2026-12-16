import { describe,it,expect,vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
const sample={name:'Lakeview Retreat'};
describe('Phase 1 catalog contract',()=>{
  it('returns liveness and request id',async()=>{const r=await request(createApp({ready:async()=>{},properties:async()=>[]})).get('/health');expect(r.status).toBe(200);expect(r.headers['x-request-id']).toBeTruthy();});
  it('returns a paginated catalog and passes validated input',async()=>{const properties=vi.fn(async()=>[sample,sample]);const r=await request(createApp({ready:async()=>{},properties})).get('/api/v1/properties?destination=Bhopal&limit=1');expect(r.status).toBe(200);expect(r.body.data).toEqual([sample]);expect(r.body.meta.hasMore).toBe(true);expect(properties).toHaveBeenCalledWith({destination:'Bhopal',page:1,limit:1});});
  it('rejects bad pagination',async()=>{const properties=vi.fn(async()=>[]);const r=await request(createApp({ready:async()=>{},properties})).get('/api/v1/properties?limit=999');expect(r.status).toBe(400);expect(properties).not.toHaveBeenCalled();});
  it('reports readiness failure without leaking secrets',async()=>{const r=await request(createApp({ready:async()=>{throw Error('secret');},properties:async()=>[]})).get('/ready');expect(r.status).toBe(503);expect(r.text).not.toContain('secret');});
  it('returns a safe error on repository failure',async()=>{const r=await request(createApp({ready:async()=>{},properties:async()=>{throw Error('secret');}})).get('/api/v1/properties');expect(r.status).toBe(500);expect(r.text).not.toContain('secret');});
  it('rejects unknown endpoints',async()=>{const r=await request(createApp({ready:async()=>{},properties:async()=>[]})).get('/api/v1/unknown');expect(r.status).toBe(404);});
});
