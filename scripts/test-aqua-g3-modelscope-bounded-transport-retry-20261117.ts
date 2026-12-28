/** ModelScope transport: one deadline, at most one narrow retry; nothing unreviewed published. */
import assert from 'node:assert/strict';
import {callAquaModelScope} from '../apps/api/src/aquarium-qa-modelscope-provider';
const before={token:process.env.AQUA_MODELSCOPE_TOKEN,provider:process.env.AQUA_G3_ANSWER_PROVIDER,
 retry:process.env.AQUA_G3_MODELSCOPE_TRANSPORT_RETRY_CANARY};
const messages=[
 {role:'system' as const,content:'AQUA_G3_DOC_FUSED test transport'},
 {role:'user' as const,content:JSON.stringify({candidates:[]})}
];
const good=()=>new Response(JSON.stringify({
 choices:[{message:{content:JSON.stringify({ids:[],claims:[],
   nextCheck:'',articlePlan:{leadClaimIds:[],distinctionClaimIds:[]}})},finish_reason:'stop'}]
}),{status:200,headers:{'content-type':'application/json'}});
const network=(code:string)=>{
 const error=new TypeError('fetch failed');
 (error as TypeError&{cause?:{code:string}}).cause={code};
 return error;
};
try{
 process.env.AQUA_MODELSCOPE_TOKEN='test-token-never-sent';
 process.env.AQUA_G3_ANSWER_PROVIDER='modelscope';
 delete process.env.AQUA_G3_MODELSCOPE_TRANSPORT_RETRY_CANARY;
 let attempts=0;
 await assert.rejects(()=>callAquaModelScope(messages,undefined,{
  fetcher:(async()=>{attempts++;throw network('ECONNRESET')}) as typeof fetch
 }),/AQUA_MODELSCOPE_TRANSPORT_FAILURE_ECONNRESET/);
 assert.equal(attempts,1,'no implicit retry without explicit local canary');
 process.env.AQUA_G3_MODELSCOPE_TRANSPORT_RETRY_CANARY='1';
 attempts=0;
 const events:Array<{attempt:number;causeCode:string;retrying:boolean}>=[];
 const result=await callAquaModelScope(messages,undefined,{
  fetcher:(async()=>{
   attempts++;
   if(attempts===1)throw network('ECONNRESET');
   return good();
  }) as typeof fetch,
  onTransportEvent:event=>events.push(event)
 });
 assert.equal(attempts,2,'single transient ECONNRESET gets exactly one retry');
 assert.equal(events.length,1);
 assert.equal(events[0].retrying,true);
 assert.equal(events[0].causeCode,'ECONNRESET');
 assert.deepEqual(JSON.parse(result).claims,[]);
 attempts=0;
 const permanent=[] as Array<{attempt:number;retrying:boolean}>;
 await assert.rejects(()=>callAquaModelScope(messages,undefined,{
  fetcher:(async()=>{attempts++;throw network('ETIMEDOUT')}) as typeof fetch,
  onTransportEvent:e=>permanent.push(e),
 }),/AQUA_MODELSCOPE_TRANSPORT_FAILURE_ETIMEDOUT/);
 assert.equal(attempts,2,'failed second transport never loops unbounded');
 assert.deepEqual(permanent.map(x=>x.retrying),[true,false]);
 attempts=0;
 await assert.rejects(()=>callAquaModelScope(messages,undefined,{
  fetcher:(async()=>{attempts++;throw network('UNAPPROVED_CODE')}) as typeof fetch
 }),/AQUA_MODELSCOPE_TRANSPORT_FAILURE_UNKNOWN/);
 assert.equal(attempts,1,'unknown transport class must not retry');
 attempts=0;
 await assert.rejects(()=>callAquaModelScope(messages,undefined,{
  fetcher:(async()=>{attempts++;return new Response(
   JSON.stringify({error:{code:'INVALID_API_KEY'}}),{status:401})
  }) as typeof fetch
 }),/AQUA_MODELSCOPE_HTTP_401/);
 assert.equal(attempts,1,'auth failure never retried');
 attempts=0;
 const abort=new AbortController();abort.abort();
 await assert.rejects(()=>callAquaModelScope(messages,abort.signal,{
  fetcher:(async()=>{attempts++;throw new DOMException('Aborted','AbortError')}) as typeof fetch
 }),/AbortError/);
 assert.equal(attempts,1,'abort must not restart');
 console.log('AQUA_MODELSCOPE_TRANSPORT_SINGLE_BOUNDED_RETRY_AND_FAIL_CLOSED_PASS');
}finally{
 for(const [key,value] of Object.entries({
  AQUA_MODELSCOPE_TOKEN:before.token,
  AQUA_G3_ANSWER_PROVIDER:before.provider,
  AQUA_G3_MODELSCOPE_TRANSPORT_RETRY_CANARY:before.retry
 })){
  if(value===undefined)delete process.env[key];
  else process.env[key]=value;
 }
}
