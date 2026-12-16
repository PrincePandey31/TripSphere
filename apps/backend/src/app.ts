import express, { type Request, type Response, type NextFunction } from 'express';
import helmet from 'helmet';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
export interface Dependencies {
  mount?(app: express.Express): void;
  ready(): Promise<void>;
  properties(input: { destination?: string; page: number; limit: number }): Promise<unknown[]>;
}
const search = z.object({ destination:z.string().trim().min(1).max(80).optional(), page:z.coerce.number().int().min(1).max(10000).default(1), limit:z.coerce.number().int().min(1).max(50).default(12) }).strict();
export function createApp(deps: Dependencies) {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use((req,res,next)=>{const id=randomUUID(); res.setHeader('X-Request-Id',id); res.locals.requestId=id; const start=Date.now(); res.on('finish',()=>console.log(JSON.stringify({level:'info',requestId:id,method:req.method,path:req.path,status:res.statusCode,durationMs:Date.now()-start})));next();});
  app.use(express.json({limit:'64kb'}));
  app.get('/health',(_req,res)=>{res.json({status:'ok',service:'booking-api'});});
  app.get('/ready',async(_req,res)=>{try {await deps.ready(); res.json({status:'ready'});} catch {res.status(503).json({status:'not_ready',requestId:res.locals.requestId});}});
  app.get('/api/v1/properties',async(req,res)=>{
    const parsed=search.safeParse(req.query);
    if(!parsed.success){res.status(400).json({error:{code:'INVALID_QUERY',message:'Invalid destination or pagination.'},requestId:res.locals.requestId});return;}
    const data=await deps.properties(parsed.data);
    res.json({data:data.slice(0,parsed.data.limit),meta:{page:parsed.data.page,limit:parsed.data.limit,hasMore:data.length>parsed.data.limit}}); 
  });
  deps.mount?.(app);
  // The query returns one extra row to detect another page; never expose that row.
  app.use((_req,res)=>{res.status(404).json({error:{code:'NOT_FOUND',message:'Endpoint not found.'},requestId:res.locals.requestId});});
  app.use((err: unknown,_req:Request,res:Response,_next:NextFunction)=>{
    const status=typeof err==='object' && err!==null && 'status' in err && (err.status===400 || err.status===413) ? Number(err.status):500;
    console.error(JSON.stringify({
    level: 'error',
    requestId: res.locals.requestId,
    status,
    errorType: err instanceof Error ? err.name : 'UnknownError',
    errorCode: typeof err === 'object' && err !== null &&
        'code' in err && typeof err.code === 'string' &&
        /^[A-Z0-9_]{1,60}$/.test(err.code)
        ? err.code : undefined
}));
    res.status(status).json({error:{code:status===500?'INTERNAL_ERROR':'INVALID_BODY',message:status===500?'An unexpected error occurred.':'Invalid request body.'},requestId:res.locals.requestId});
  });
  return app;
}

