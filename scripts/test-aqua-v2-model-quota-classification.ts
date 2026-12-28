import assert from 'node:assert/strict';
import '../apps/api/src/aquarium-qa-answer-service';
import {streamAquaV2DefaultModel,runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';

const messages=[{role:'user' as const,content:'测试'}];
const quotaFetch:typeof fetch=async()=>new Response(JSON.stringify({
 error:{code:'insufficient_quota',type:'insufficient_quota',message:'Free quota exhausted'},
}),{status:403,headers:{'content-type':'text/plain'}});
let quotaError='';
try{for await(const token of streamAquaV2DefaultModel(messages,quotaFetch))void token}
catch(err){quotaError=err instanceof Error?err.message:String(err)}
assert.equal(quotaError,'model_quota_exhausted',
 'RED: a known server-side exhausted quota must not be misclassified as a generic stream/network failure');
const deniedFetch:typeof fetch=async()=>new Response('{"error":{"code":"invalid_api_key"}}',{status:401});
let invalidError='';
try{for await(const token of streamAquaV2DefaultModel(messages,deniedFetch))void token}
catch(err){invalidError=err instanceof Error?err.message:String(err)}
assert.equal(invalidError,'model_auth_failed','keep credential-wide authentication errors distinct from quota and stream failures');
const successSse='data: '+JSON.stringify({choices:[{delta:{content:'正常'}}]})+'\n\n'+'data: [DONE]\n\n';
const okFetch:typeof fetch=async()=>new Response(successSse,{status:200,headers:{'content-type':'text/event-stream'}});
let content='';
for await(const token of streamAquaV2DefaultModel(messages,okFetch))content+=token;
assert.equal(content,'正常');
const triedModels:string[]=[],requestBodies:Array<{model:string;temperature?:number}> = [];
const fallbackFetch:typeof fetch=async(_input,init)=>{
 const body=JSON.parse(String(init?.body)) as {model:string;temperature?:number};
 triedModels.push(body.model);requestBodies.push(body);
 if(body.model==='qwen3.8-max-0902')
  return new Response(JSON.stringify({error:{code:'insufficient_quota'}}),{status:403});
 if(body.model==='kimi-k3')
  return new Response(successSse.replace('正常','Kimi备用成功'),{status:200,headers:{'content-type':'text/event-stream'}});
 return new Response(successSse.replace('正常','备用模型成功'),{status:200,headers:{'content-type':'text/event-stream'}});
};
let fallbackText='';
for await(const token of streamAquaV2DefaultModel(messages,fallbackFetch))fallbackText+=token;
assert.deepEqual(triedModels,['qwen3.8-max-0902','kimi-k3']);
assert.equal(requestBodies[0].temperature,0.35);
assert.equal(requestBodies[1].temperature,undefined,'Kimi K3 rejects temperature; omit this model-specific parameter');
assert.equal(fallbackText,'Kimi备用成功');const deepseekTried:string[]=[];
const deepseekFallbackFetch:typeof fetch=async(_input,init)=>{
 const body=JSON.parse(String(init?.body)) as {model:string};deepseekTried.push(body.model);
 if(body.model!=='deepseek-v4-pro-0813')
  return new Response(JSON.stringify({error:{code:'insufficient_quota'}}),{status:403});
 return new Response(successSse.replace('正常','DeepSeek备用成功'),{status:200,headers:{'content-type':'text/event-stream'}});
};
let deepseekText='';
for await(const token of streamAquaV2DefaultModel(messages,deepseekFallbackFetch))deepseekText+=token;
assert.deepEqual(deepseekTried,['qwen3.8-max-0902','kimi-k3','deepseek-v4-pro-0813']);
assert.equal(deepseekText,'DeepSeek备用成功');
const events=[];
for await(const event of runAquaV2Shadow({question:'鱼缸水为什么会发白？'},{
 stream:async function*(){throw new Error('model_quota_exhausted')},
 assessEvidence:async()=>[],
})){events.push(event)}
assert.ok(events.some(x=>x.type==='error'&&x.code==='model_quota_exhausted'),
 'Quota error must survive the V2 event boundary to QA instead of getting downgraded to stream_failed');
assert.equal(events.filter(x=>x.type==='result').length,0);
console.log('AQUA_V2_MODEL_QUOTA_CLASSIFICATION_PASS 403 insufficient_quota distinct from 401, successful SSE and Shadow event');
