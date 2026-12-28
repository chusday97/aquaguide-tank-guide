/**
 * Isolated LOCAL-ONLY human preview for the unmounted Aqua V2 Shadow RAG.
 * Binds 127.0.0.1, NOT the application's API route or a public Vercel host.
 * Deliberately rate-limits preview inference and refuses cross-origin writes.
 * No Gemini UI, Compatibility source, DB, Git, or Production edits.
 */
import http from 'node:http';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import '../apps/api/src/aquarium-qa-answer-service';
import {runAquaV2Shadow,type AquaV2ShadowInput} from '../apps/api/src/aquarium-qa-v2-shadow';

const host='127.0.0.1';
const port=Number(process.env.AQUA_V2_PREVIEW_PORT??4178);
// Opt-in experimental pending-summary context. ONLY local preview server;
// never user-input-controlled, never enabled on the canonical V2 route.
const pilotEnabled=process.env.AQUA_V2_FIELD_AWARE_PILOT==='1';
if(!Number.isInteger(port)||port<1024||port>65535)throw new Error('invalid local preview port');
const origin='http://'+host+':'+port;
const allowedOrigins=new Set([origin,'http://localhost:'+port,'http://[::1]:'+port]);
const html=readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)),'aqua-v2-preview.html'),'utf8');
const MAX_CALLS=16;
let used=0,active=0;
const sendJson=(res:http.ServerResponse,code:number,data:unknown)=>{
 res.writeHead(code,{'content-type':'application/json; charset=utf-8','cache-control':'no-store',
 'x-content-type-options':'nosniff','referrer-policy':'no-referrer'});
 res.end(JSON.stringify(data));
};
const handler: http.RequestListener=async(req,res)=>{
 res.setHeader('x-content-type-options','nosniff');
 res.setHeader('referrer-policy','no-referrer');
 res.setHeader('cache-control','no-store');
 res.setHeader('content-security-policy',"default-src 'none'; connect-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; form-action 'none'; frame-ancestors 'none'");
 if(req.method==='GET'&&(req.url==='/'||req.url==='/index.html')){
  res.writeHead(200,{'content-type':'text/html; charset=utf-8'});
  res.end(html);return;
 }
 if(req.method==='GET'&&req.url==='/health'){
  return sendJson(res,200,{status:'local_shadow',port,fieldAwarePilot:pilotEnabled,remaining:Math.max(0,MAX_CALLS-used),
   warning:'NOT production; general knowledge is NOT professionally validated'});
 }
 if(req.method!=='POST'||req.url!=='/api/shadow-stream'){
  return sendJson(res,404,{error:'not_found'});
 }
 // Strict same-origin + JSON-only header. Malicious websites cannot POST
 // model queries with ordinary HTML forms; no CORS headers are sent.
 if(!allowedOrigins.has(req.headers.origin??'')||req.headers['x-aqua-local-preview']!=='v2'
   ||!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']??'')){
  return sendJson(res,403,{error:'local_same_origin_only'});
 }
 if(active||used>=MAX_CALLS)return sendJson(res,429,{error:active?'preview_busy':'preview_quota_reached'});
 let payload='';
 try{
  for await(const piece of req){
   payload+=piece.toString('utf8');
   if(Buffer.byteLength(payload,'utf8')>7200)return sendJson(res,413,{error:'too_large'});
  }
  const input=JSON.parse(payload) as AquaV2ShadowInput;
  if(!input||typeof input.question!=='string'||!input.question.trim()
    ||input.question.length>800||!Array.isArray(input.history??[])
    ||(input.history?.length??0)>8){
   return sendJson(res,400,{error:'invalid_input'});
  }
  for(const x of input.history??[]){
   if(!x||!['user','assistant'].includes(x.role)
    ||typeof x.content!=='string'||x.content.length>1200)return sendJson(res,400,{error:'invalid_history'});
  }
  if(input.aquariumSummary!==undefined&&(typeof input.aquariumSummary!=='string'
      ||input.aquariumSummary.length>900))return sendJson(res,400,{error:'invalid_aquarium_context'});
  used++;active++;
  res.writeHead(200,{'content-type':'text/event-stream; charset=utf-8',
    'cache-control':'no-store, no-transform','connection':'keep-alive',
    'x-accel-buffering':'no'});
  let closed=false;
  res.on('close',()=>{closed=true});
  const write=(name:string,data:unknown)=>{
   if(closed||res.writableEnded)return false;
   res.write('event: '+name+'\n');
   res.write('data: '+JSON.stringify(data)+'\n\n');
   return true;
  };
  try{
   for await(const step of runAquaV2Shadow(input,{enableUnreviewedCarePilot:pilotEnabled})){
    if(!write(step.type,step))break;
   }
  }catch{
   write('error',{type:'error',code:'model_stream_failed'});
  }finally{
   active--;
   if(!closed&&!res.writableEnded)res.end();
  }
 }catch{
  if(!res.headersSent)sendJson(res,400,{error:'invalid_json'});
  else if(!res.writableEnded)res.end();
 }
};
const server=http.createServer(handler);
const ipv6Server=http.createServer(handler);
server.on('error',(err)=>{console.error('AQUA_V2_PREVIEW_START_ERROR',err.message);process.exitCode=1});
ipv6Server.on('error',(err)=>{console.warn('AQUA_V2_PREVIEW_IPV6_UNAVAILABLE',err.message)});
server.listen(port,host,()=>{
 console.log('AQUA_V2_LOCAL_PREVIEW_READY '+origin);
 console.log('AQUA_V2_FIELD_AWARE_PILOT '+(pilotEnabled?'TEST_ONLY_UNREVIEWED':'OFF'));
 console.log('AQUA_V2_PREVIEW_POLICY loopback-only IPv4+IPv6, unmounted, capped='+MAX_CALLS);
 ipv6Server.listen({port,host:'::1',ipv6Only:true},()=>{
  console.log('AQUA_V2_LOCAL_PREVIEW_IPV6_READY http://[::1]:'+port);
 });
});
