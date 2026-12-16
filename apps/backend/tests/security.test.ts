import { describe, expect, it } from 'vitest';
import { hashPassword,verifyPassword,signAccess,readAccess,refreshToken,digest,stayDates } from '../src/security.js';
import { bookingScope,propertyScope } from '../src/phase2.js';
const id='e78e1f88-b091-4d1c-92dd-e7b6f6bb49f9', sid='2382055a-a548-4f7f-a436-82e4c610ae93', secret='a'.repeat(64);
describe('Phase 2 security primitives',()=>{
 it('hashes with random salts and rejects wrong passwords',async()=>{const a=await hashPassword('correct demo password');const b=await hashPassword('correct demo password');expect(a).not.toBe(b);expect(await verifyPassword('correct demo password',a)).toBe(true);expect(await verifyPassword('wrong demo password',a)).toBe(false);expect(await verifyPassword('wrong demo password',null)).toBe(false);},15000);
 it('accepts only valid signed access tokens',()=>{const t=signAccess(id,sid,secret,1000);expect(readAccess(t,secret,1001)?.sub).toBe(id);expect(readAccess(t,'b'.repeat(64),1001)).toBeNull();expect(readAccess(t,secret,1900)).toBeNull();expect(readAccess(t,secret,999)).toBeNull();expect(readAccess(t+'.extra',secret,1001)).toBeNull();expect(readAccess(t.slice(0,-3)+'AAA',secret,1001)).toBeNull();});
 it('uses random refresh tokens and deterministic digests',()=>{const a=refreshToken();expect(a).toHaveLength(43);expect(a).not.toBe(refreshToken());expect(digest(a)).toHaveLength(64);});
 it('validates checkout-exclusive dates',()=>{expect(stayDates('2027-01-01','2027-01-03')?.nights).toBe(2);expect(stayDates('2027-02-30','2027-03-03')).toBeNull();expect(stayDates('2027-01-01','2027-01-01')).toBeNull();expect(stayDates('2027-01-01','2027-02-02')).toBeNull();});
 it('restricts traveler booking and property manager scopes',()=>{expect(bookingScope({id,email:'a@example.com',role:'TRAVELER'})).toEqual({userId:id});expect(bookingScope({id,email:'a@example.com',role:'PROPERTY_MANAGER'})).toEqual({room:{roomType:{property:{staff:{some:{userId:id}}}}}});expect(propertyScope({id,email:'a@example.com',role:'PROPERTY_MANAGER'})).toEqual({staff:{some:{userId:id}}});expect(propertyScope({id,email:'a@example.com',role:'ADMIN'})).toEqual({});});
});
