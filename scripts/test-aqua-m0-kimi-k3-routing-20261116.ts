/** Local contract: user-facing Aqua uses BaiLian Kimi-K3, while the
 * existing external web retrieval/extraction remains on its previous model.
 * All provider calls below are mocked; no token spend, source promotion or
 * production operation. */
import assert from 'node:assert/strict';
import {buildAquariumQaNetworkProviderConfig}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {resolveAquaG3Model} from './aqua-rag-m0-bailian-kimi-k3';
import {streamAquaV2DefaultModel,completeAquaV2DefaultModel}
 from '../apps/api/src/aquarium-qa-v2-shadow';

process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
// Frozen old-provider regression, isolated from current ModelScope selection.
process.env.AQUA_G3_ANSWER_PROVIDER='bailian';
process.env.AQUA_V2_ANSWER_PROVIDER='bailian';
process.env.AQUA_G3_ANSWER_MODEL='kimi-k3';
process.env.AQUA_V2_ANSWER_MODEL='kimi-k3';

assert.equal(resolveAquaG3Model(),'kimi-k3');
const sourceProvider=buildAquariumQaNetworkProviderConfig();
assert.equal(sourceProvider.model,'qwen3.8-max-0902');
assert.equal(process.env.AQUA_V2_ANSWER_MODEL,'kimi-k3');
const events:Array<{stage:string;detail?:unknown}>=[];
createAquaM0TypedRunner({onTrace:e=>events.push(e)});
assert.deepEqual(events.find(e=>e.stage==='aqua_model_backend_selected')?.detail,{
 provider:'aliyun_bailian',modelId:'kimi-k3',onlyLocalCanary:true
});
const bodies:Array<Record<string,unknown>>=[];
const mockFetch:typeof fetch=async (_url,init)=>{
 const body=JSON.parse(String(init?.body)) as Record<string,unknown>;
 bodies.push(body);
 if(body.stream===true){
  return new Response(
   'data: {"choices":[{"delta":{"content":"ok"}}]}\n\n'
   +'data: [DONE]\n\n',
   {status:200,headers:{'content-type':'text/event-stream'}});
 }
 return new Response(JSON.stringify({choices:[{
  message:{content:'{"ok":true}'}
 }]}),{status:200,headers:{'content-type':'application/json'}});
};
const msgs=[{role:'system' as const,content:'Return JSON.'},
 {role:'user' as const,content:'测试模型'}];
const completion=await completeAquaV2DefaultModel(msgs,mockFetch);
assert.equal(JSON.parse(completion).ok,true);
const tokens:string[]=[];
for await(const token of streamAquaV2DefaultModel(msgs,mockFetch))
 tokens.push(token);
assert.equal(tokens.join(''),'ok');
assert.equal(bodies.length,2);
assert.ok(bodies.every(x=>x.model==='kimi-k3'));
assert.ok(bodies.every(x=>!('enable_thinking' in x)
 &&!('temperature' in x)));
assert.ok(bodies.every(x=>typeof x.max_tokens==='number'
 &&x.max_tokens>=2500));
assert.equal((bodies[0].response_format as {type:string})?.type,'json_object');
console.log('AQUA_G3_KIMI_K3_ANSWER_PROVIDER_SEARCH_SEPARATION_PASS');
