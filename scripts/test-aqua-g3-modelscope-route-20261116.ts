/**
 * Aqua local ModelScope integration contract, no paid calls.
 * Generic Writer selection and independent Reviewer must use ModelScope
 * without changing external source retrieval, 4-axis audit or action rights.
 */
import assert from 'node:assert/strict';
import {getAquaModelScopeConfig,callAquaModelScope}
 from '../apps/api/src/aquarium-qa-modelscope-provider';
import {buildAquariumQaNetworkProviderConfig}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {streamAquaV2DefaultModel,completeAquaV2DefaultModel}
 from '../apps/api/src/aquarium-qa-v2-shadow';
Object.assign(process.env,{
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',AQUA_G3_ANSWER_PROVIDER:'modelscope',
 AQUA_V2_ANSWER_PROVIDER:'modelscope',
 AQUA_MODELSCOPE_MODEL:'Qwen/Qwen3.5-35B-A3B',
 AQUA_MODELSCOPE_BASE_URL:'https://api-inference.modelscope.cn/v1',
 AQUA_MODELSCOPE_TOKEN:'unit-test-only-NOT_REAL',
 AQUA_G3_ANSWER_MODEL:'Qwen/Qwen3.5-35B-A3B',
 AQUA_V2_ANSWER_MODEL:'Qwen/Qwen3.5-35B-A3B',
 AI_API_KEY:'unit-test-bailian-no-network',
 AI_BASE_URL:'https://test.cn-beijing.maas.aliyuncs.com/compatible-mode/v1',
 AQUARIUM_QA_RESEARCH_AI_MODEL:'qwen3.8-max-0902'
});
const provider=getAquaModelScopeConfig();
assert.equal(provider.model,'Qwen/Qwen3.5-35B-A3B');
assert.equal(provider.baseUrl,'https://api-inference.modelscope.cn/v1');
assert.equal(buildAquariumQaNetworkProviderConfig().model,'qwen3.8-max-0902',
 'external source discovery must remain on its existing independent model');
const traces:Array<{stage:string;detail?:unknown}>=[];
createAquaM0TypedRunner({onTrace:e=>traces.push(e)});
const selected=traces.find(t=>t.stage==='aqua_model_backend_selected');
assert.equal((selected?.detail as {provider?:string})?.provider,'modelscope');
const observed:Array<{url:string;body:Record<string,unknown>;authorization?:string}>=[];
const fake:typeof fetch=async (input,init)=>{
 const body=JSON.parse(String(init?.body)) as Record<string,unknown>;
 const url=String(input);
 observed.push({url,body,authorization:(init?.headers as Record<string,string>)?.authorization});
 if(body.stream===true)return new Response(
  'data: {"choices":[{"delta":{"content":"ready"}}]}\n\n'
  +'data: [DONE]\n\n',{status:200,headers:{'content-type':'text/event-stream'}});
 return new Response(JSON.stringify({model:'Qwen/Qwen3.5-35B-A3B',
  choices:[{message:{content:JSON.stringify(
   body.messages instanceof Array&&body.messages[0]?.content?.includes('AQUA_G3_DOC_REVIEW')
     ?{decisions:[]}:{ids:[],claims:[],nextCheck:'',
       articlePlan:{leadClaimIds:[],distinctionClaimIds:[]}}
  )},finish_reason:'stop'}],
  usage:{prompt_tokens:40,completion_tokens:20}}),{
  status:200,headers:{'content-type':'application/json'}});
};
const writerMsgs=[
 {role:'system' as const,content:'AQUA_G3_DOC_FUSED strictly source-bound JSON'},
 {role:'user' as const,content:'{"question":"novel source selection task"}'}
];
const auditMsgs=[
 {role:'system' as const,content:'AQUA_G3_DOC_REVIEW independently assess all 4 source axes'},
 {role:'user' as const,content:'{"claims":[],"passages":[]}'}
];
const metrics:Array<Record<string,unknown>>=[];
const a=await callAquaModelScope(writerMsgs,undefined,{fetcher:fake,
 onMetrics:m=>metrics.push(m)});
const b=await callAquaModelScope(auditMsgs,undefined,{fetcher:fake,
 onMetrics:m=>metrics.push(m)});
assert.ok(Array.isArray(JSON.parse(a).claims));
assert.ok(Array.isArray(JSON.parse(b).decisions));
assert.equal(metrics.length,2);
const writer=observed[0]?.body,auditor=observed[1]?.body;
assert.equal(writer?.model,'Qwen/Qwen3.5-35B-A3B');
assert.equal(auditor?.model,'Qwen/Qwen3.5-35B-A3B');
assert.deepEqual(writer?.chat_template_kwargs,{enable_thinking:false});
assert.deepEqual(auditor?.chat_template_kwargs,{enable_thinking:true});
assert.equal((writer?.response_format as {type?:string})?.type,'json_object');
assert.equal((auditor?.response_format as {type?:string})?.type,'json_object');
assert.ok(observed.every(x=>x.url==='https://api-inference.modelscope.cn/v1/chat/completions'
 &&x.authorization==='Bearer unit-test-only-NOT_REAL'));
const v2Msgs=[{role:'system' as const,content:'Return a JSON object'},
 {role:'user' as const,content:'aqua test'}];
await completeAquaV2DefaultModel(v2Msgs,fake);
const stream:string[]=[];
for await(const token of streamAquaV2DefaultModel(v2Msgs,fake))stream.push(token);
assert.equal(stream.join(''),'ready');
assert.equal(observed.length,4);
assert.ok(observed.slice(2).every(x=>x.body.model==='Qwen/Qwen3.5-35B-A3B'
 &&x.url.includes('api-inference.modelscope.cn')
 &&JSON.stringify(x.body).includes('enable_thinking')));
const invalid:typeof fetch=async()=>new Response(JSON.stringify({
 choices:[{message:{content:'not-json'},finish_reason:'stop'}]}),{status:200});
await assert.rejects(()=>callAquaModelScope(writerMsgs,undefined,{fetcher:invalid}),
 /AQUA_MODELSCOPE_INVALID_JSON/);
const trunc:typeof fetch=async()=>new Response(JSON.stringify({
 choices:[{message:{content:'{"ids":[]}'},finish_reason:'length'}]}),{status:200});
await assert.rejects(()=>callAquaModelScope(writerMsgs,undefined,{fetcher:trunc}),
 /AQUA_MODELSCOPE_TRUNCATED_RESPONSE/);
const denied:typeof fetch=async()=>new Response(JSON.stringify({
 error:{code:'denied'}}),{status:401});
await assert.rejects(()=>callAquaModelScope(writerMsgs,undefined,{fetcher:denied}),
 /AQUA_MODELSCOPE_HTTP_401/);
const prior=process.env.AQUA_MODELSCOPE_BASE_URL;
process.env.AQUA_MODELSCOPE_BASE_URL='https://example.com/v1';
assert.throws(getAquaModelScopeConfig,/AQUA_MODELSCOPE_UNAPPROVED_ENDPOINT/);
process.env.AQUA_MODELSCOPE_BASE_URL=prior;
console.log('AQUA_MODELSCOPE_G3_V2_PROVIDER_ROUTING_SOURCE_ISOLATION_NEGATIVE_PASS');
