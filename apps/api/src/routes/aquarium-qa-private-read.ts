/** Separate authenticated Aqua private-data read endpoint.
 * Deliberately NOT mounted into public /aquarium-qa/ask or G3 scientific
 * RAG. Never use request.body.userId, query.userId, or model tool calls.
 * Local opt-in is disabled by default in all environments. */
import { Router,type RequestHandler } from 'express';
import { requireAuth } from '../auth';
import { authenticatedRequest,userClientFor } from '../data-utils';
import { ApiError,asyncRoute,sendData } from '../http';
import { aquaPrivateReadQuerySchema,readAquaPrivateData } from '../aquarium-qa-private-read';

type Client=ReturnType<typeof userClientFor>;
type Dependencies={
 authorize:RequestHandler;
 getVerifiedContext:(req:Parameters<typeof userClientFor>[0])=>{
  userId:string;client:Client;
 };
 enabled:boolean;
};
export const createAquaPrivateReadRouter=(deps:Dependencies)=>{
 const router=Router();
 router.get('/aquarium-qa/my-data', (request,response,next)=>{
  response.setHeader('Cache-Control','private, no-store');
  response.setHeader('Vary','Authorization');
  if(!deps.enabled) return next(new ApiError(404,'NOT_FOUND','此功能尚未启用。'));
  return deps.authorize(request,response,next);
 },asyncRoute(async(request,response)=>{
  const parsed=aquaPrivateReadQuerySchema.safeParse(request.query);
  if(!parsed.success)throw new ApiError(400,'VALIDATION_ERROR','请选择允许的私人数据查询范围。');
  const context=deps.getVerifiedContext(request);
  const result=await readAquaPrivateData({
   client:context.client,authenticatedUserId:context.userId,query:parsed.data,
  });
  return sendData(request,response,result);
 }));
 return router;
};
export const aquaPrivateReadRouter=createAquaPrivateReadRouter({
 enabled:process.env.AQUA_PRIVATE_ASSISTANT_READ_ENABLED==='1',
 authorize:requireAuth,
 getVerifiedContext:(request)=>({
  userId:authenticatedRequest(request).authUser.id,
  client:userClientFor(request),
 }),
});
