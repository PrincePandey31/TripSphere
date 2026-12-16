import { allowedRoute } from '../../../../lib/contracts';
export const runtime='nodejs';
export const dynamic='force-dynamic';
type Context={params:Promise<{path:string[]}>};
function error(status:number,message:string){return Response.json({error:{message}},{status,headers:{'Cache-Control':'no-store'}});}
async function forward(req:Request,{params}:Context){
  const {path}=await params;
  if(!allowedRoute(req.method,path))return error(404,'Endpoint not found.');
  const origin=req.headers.get('origin');
  if(req.method!=='GET'&&(req.headers.get('sec-fetch-site')==='cross-site'||(origin&&origin!==new URL(req.url).origin&&origin!==process.env.WEB_ORIGIN)))return error(403,'Cross-origin request rejected.');
  try{
    const base=new URL(process.env.API_INTERNAL_URL??'http://127.0.0.1:5206');
    if(!['http:','https:'].includes(base.protocol)||base.username||base.password)throw Error('Invalid service configuration');
    const url=new URL('/api/v1/'+path.join('/'),base);url.search=new URL(req.url).search;
    const headers=new Headers({Accept:'application/json'});
    const authorization=req.headers.get('authorization');if(authorization)headers.set('Authorization',authorization);
    let body:string|undefined;
    if(['POST','PATCH'].includes(req.method)){
      if(Number(req.headers.get('content-length')??0)>65536)return error(413,'Request too large.');
      const reader=req.body?.getReader();if(reader){const decoder=new TextDecoder();let bytes=0;body='';while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>65536){await reader.cancel();return error(413,'Request too large.');}body+=decoder.decode(value,{stream:true});}body+=decoder.decode();}
      if(body){if(!req.headers.get('content-type')?.startsWith('application/json'))return error(415,'JSON required.');headers.set('Content-Type','application/json');}
    }
    const upstream=await fetch(url,{method:req.method,headers,body:body||undefined,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(25000)});
    const outgoing=new Headers({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    for(const key of ['content-type','x-request-id','retry-after']){const v=upstream.headers.get(key);if(v)outgoing.set(key,v);}
    return new Response(upstream.status===204?null:upstream.body,{status:upstream.status,headers:outgoing});
  }catch{return error(503,'Booking service unavailable. Please try again.');}
}
export {forward as GET,forward as POST,forward as PATCH,forward as DELETE};
