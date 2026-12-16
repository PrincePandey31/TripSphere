import {createHmac,timingSafeEqual} from 'node:crypto';
export function verifyEnvelope(payload:string,signature:string,secret:string,now=Date.now()){
  if(!/^[a-f0-9]{64}$/i.test(secret)||!/^[a-f0-9]{64}$/i.test(signature)||!/^[A-Za-z0-9_-]{1,4096}$/.test(payload))throw Error('Invalid envelope');
  const expected=createHmac('sha256',secret).update(payload).digest();
  if(!timingSafeEqual(expected,Buffer.from(signature,'hex')))throw Error('Invalid signature');
  const event=JSON.parse(Buffer.from(payload,'base64url').toString('utf8'));
  if(!Number.isSafeInteger(event.timestamp)||Math.abs(now-event.timestamp)>300000)throw Error('Stale event');
  return event as unknown;
}
