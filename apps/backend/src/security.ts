import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const derive = (password: string, salt: Buffer) => new Promise<Buffer>((resolve, reject) => {
  scrypt(password, salt, 64, options, (err, key) => err ? reject(err) : resolve(key));
});
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString('hex')}$${(await derive(password, salt)).toString('hex')}`;
}
export async function verifyPassword(password: string, stored: string | null) {
  const match = /^scrypt\$([a-f0-9]{32})\$([a-f0-9]{128})$/.exec(stored ?? '');
  const key = await derive(password, match ? Buffer.from(match[1], 'hex') : Buffer.alloc(16));
  return !!match && timingSafeEqual(key, Buffer.from(match[2], 'hex'));
}
export const refreshToken = () => randomBytes(32).toString('base64url');
export const digest = (value: string) => createHash('sha256').update(value).digest('hex');
const header = Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url');
const claims = z.object({sub:z.string().uuid(),sid:z.string().uuid(),iss:z.literal('tripsphere'),aud:z.literal('tripsphere-api'),iat:z.number().int(),exp:z.number().int()}).strict();
export function signAccess(sub: string, sid: string, secret: string, now = Math.floor(Date.now()/1000)) {
  const body = Buffer.from(JSON.stringify({sub,sid,iss:'tripsphere',aud:'tripsphere-api',iat:now,exp:now+900})).toString('base64url');
  const data = `${header}.${body}`;
  return `${data}.${createHmac('sha256',secret).update(data).digest('base64url')}`;
}
export function readAccess(token: string, secret: string, now = Math.floor(Date.now()/1000)) {
  try {
    if (token.length > 2048) return null;
    const [h,b,s,...extra] = token.split('.');
    if(extra.length || h!==header || !b || !s || !/^[A-Za-z0-9_-]+$/.test(b) || !/^[A-Za-z0-9_-]{43}$/.test(s)) return null;
    const expected = createHmac('sha256',secret).update(`${h}.${b}`).digest();
    const actual = Buffer.from(s,'base64url');
    if(actual.length!==expected.length || actual.toString('base64url')!==s || !timingSafeEqual(actual,expected)) return null;
    const c = claims.parse(JSON.parse(Buffer.from(b,'base64url').toString('utf8')));
    return c.exp>now && c.iat<=now && c.exp-c.iat===900 ? c : null;
  } catch { return null; }
}
export function stayDates(checkIn: string, checkOut: string) {
  const parse = (s:string) => { if(!/^\d{4}-\d{2}-\d{2}$/.test(s)) return NaN; const t=Date.parse(s+'T00:00:00Z'); return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===s?t:NaN; };
  const start=parse(checkIn), end=parse(checkOut), nights=(end-start)/86400000;
  if(!Number.isInteger(nights)||nights<1||nights>30) return null;
  return {start:new Date(start),end:new Date(end),nights};
}
