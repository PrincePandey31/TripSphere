export type Role='TRAVELER'|'PROPERTY_MANAGER'|'SUPPORT_AGENT'|'ADMIN';
export type User={id:string;email:string;role:Role};
export type Session={user:User;accessToken:string;refreshToken:string;expiresIn:number};
export class ApiError extends Error {constructor(public status:number,message:string){super(message);}}
export async function api<T>(path:string,method='GET',body?:unknown,token?:string):Promise<T>{
  const response=await fetch('/api/travel/'+path,{method,headers:{...(body!==undefined?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(30000)});
  if(response.status===204)return undefined as T;
  const json=await response.json().catch(()=>null);
  if(!response.ok)throw new ApiError(response.status,(typeof json?.error?.message==='string'?json.error.message:'Request failed.')+(response.status===429?' Wait a minute before retrying.':''));
  if(!json||!('data' in json))throw new Error('Invalid service response.');
  return json.data as T;
}
