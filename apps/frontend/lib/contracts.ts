export type Stay = {destination:string;checkIn:string;checkOut:string;guests:number;budget:string};
export function dateOffset(days:number, now=new Date()) {
  const d=new Date(now);d.setDate(d.getDate()+days);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
export function validateStay(s:Stay,today=dateOffset(0)):string|null {
  const valid=(v:string)=>/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
  if(!valid(s.checkIn)||!valid(s.checkOut)||s.checkIn<today)return 'Choose valid dates, starting today or later.';
  const nights=(Date.parse(s.checkOut)-Date.parse(s.checkIn))/86400000;
  if(nights<1||nights>30)return 'Choose a stay of 1–30 nights.';
  if(!Number.isInteger(s.guests)||s.guests<1||s.guests>12)return 'Choose 1–12 guests.';
  if(s.destination.trim().length>80)return 'Destination must be at most 80 characters.';
  if(s.budget&&(!/^\d{1,10}(\.\d{1,2})?$/.test(s.budget)||Number(s.budget)<=0))return 'Enter a positive total budget with up to two decimal places.';
  return null;
}
export function stayQuery(s:Stay) {
  const q=new URLSearchParams({checkIn:s.checkIn,checkOut:s.checkOut,guests:String(s.guests)});
  if(s.destination.trim())q.set('destination',s.destination.trim());if(s.budget)q.set('budget',s.budget);return q.toString();
}
const id='[a-fA-F0-9-]{36}',ref='TS-[a-fA-F0-9-]{36}';
const routes:Record<string,RegExp[]>={GET:[/^properties$/,new RegExp(`^properties/${id}(/availability)?$`),/^travel\/(quote|recommendations)$/,/^auth\/me$/,/^reservations$/,new RegExp(`^reservations/${ref}$`),/^management\/properties$/,/^admin\/audit$/],POST:[/^auth\/(register|login|refresh|logout)$/,/^holds$/,new RegExp(`^holds/${id}/checkout$`),new RegExp(`^reservations/${ref}/cancel$`)],DELETE:[new RegExp(`^holds/${id}$`)],PATCH:[new RegExp(`^management/(properties|room-types)/${id}$`)]};
export function allowedRoute(method:string,segments:string[]):boolean {
  const path=segments.join('/');
  const extra=method==='POST'&&new RegExp(`^reservations/${ref}/sandbox-payment$`).test(path)||method==='GET'&&(new RegExp(`^reservations/${ref}/payments$`).test(path)||['notifications','travel/geocode','support/payment-mismatches'].includes(path));
  return segments.every(s=>/^[a-zA-Z0-9-]+$/.test(s))&&(extra||(routes[method]?.some(r=>r.test(path))??false));
}
