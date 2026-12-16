import {describe,it,expect} from 'vitest';
import {createHmac} from 'node:crypto';
import {verifyEnvelope} from '../src/payment-signature.js';
const secret='a'.repeat(64),now=1700000000000;
const make=(timestamp=now)=>{const payload=Buffer.from(JSON.stringify({timestamp,outcome:'SUCCEEDED'})).toString('base64url');return {payload,signature:createHmac('sha256',secret).update(payload).digest('hex')};};
describe('Phase 6 signed provider envelopes',()=>{
 it('accepts a valid event',()=>{const e=make();expect(verifyEnvelope(e.payload,e.signature,secret,now)).toMatchObject({outcome:'SUCCEEDED'});});
 it('rejects altered payload',()=>{const e=make();expect(()=>verifyEnvelope(e.payload+'a',e.signature,secret,now)).toThrow();});
 it('rejects a wrong key',()=>{const e=make();expect(()=>verifyEnvelope(e.payload,e.signature,'b'.repeat(64),now)).toThrow();});
 it('rejects stale events',()=>{const e=make(now-300001);expect(()=>verifyEnvelope(e.payload,e.signature,secret,now)).toThrow();});
 it('rejects malformed signature',()=>{const e=make();expect(()=>verifyEnvelope(e.payload,'x',secret,now)).toThrow();});
});
