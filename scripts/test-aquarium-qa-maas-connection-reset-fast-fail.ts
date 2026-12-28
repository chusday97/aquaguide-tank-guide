import assert from 'node:assert/strict';
import {buildAquariumQaNetworkProviderConfig,runAquariumQaExternalEvidenceWithBailian}
  from '../apps/api/src/aquarium-qa-external-evidence-provider';

const base='https://dashscope.cn-beijing.maas.aliyuncs.com/compatible-mode/v1';
const primary='deepseek-v4.1-flash-1017';
const secondary='deepseek-v4-pro-0813';
const question='鱼晚上会睡觉吗，关灯后不动正常吗？';
const makeConfig=(url:string)=>buildAquariumQaNetworkProviderConfig({
 AI_API_KEY:'test-only',AI_BASE_URL:url,AI_MODEL:primary,
 AQUARIUM_QA_RESEARCH_AI_FALLBACK_MODELS:secondary,
});
const run=async (url:string, status?:number,timeoutFirst=false)=>{
 const models:string[]=[];
 const fake:typeof fetch=async(input,init)=>{
  const target=String(input);
  if(target.endsWith('/chat/completions')){
   const payload=JSON.parse(String(init?.body||'{}')) as {model:string};
   models.push(payload.model);
   if(status!==undefined)return new Response(JSON.stringify({error:'simulated'}),{status});
   if(timeoutFirst && models.length===1)throw new DOMException('Timed out','TimeoutError');
   const e=new TypeError('fetch failed') as TypeError & {cause?:Error};
   e.cause=Object.assign(new Error('socket closed'),{code:'ECONNRESET'});
   throw e;
  }
  if(target.includes('europepmc/webservices/rest/search'))return new Response(JSON.stringify({resultList:{result:[]}}),{status:200});
  throw Error('unexpected external URL: '+target);
 };
 const result=await runAquariumQaExternalEvidenceWithBailian(question,{
  config:makeConfig(url),fetchImpl:fake,maxExternalResults:1,
 });
 assert.equal(result.runtime.evidence.length,0);
 assert.equal(result.runtime.resolved.answerMode,null);
 assert.equal(result.providerDiagnostics.status,'failed');
 if(url===base&&status===undefined)
  assert.equal(result.providerDiagnostics.errorCode,'aquarium_qa_maas_connection_reset_before_http',
    'terminal diagnostic must distinguish before-HTTP transport from quota/schema failures');
 return models;
};
const blocked=await run(base);
assert.deepEqual(blocked,[primary,primary],
 'two same-host connection resets before HTTP must stop futile fallback to another model on the exact same Alibaba endpoint');
const mixed=await run(base,undefined,true);
assert.deepEqual(mixed,[primary,primary,secondary,secondary],
 'one timeout then one reset must not falsely claim two consecutive resets; the fallback model remains available');
const other=await run('https://model.example/v1');
assert.deepEqual(other,[primary,primary,secondary,secondary,primary,primary,secondary,secondary],
 'non-Alibaba providers remain unaffected');
const quota=await run(base,403);
assert.deepEqual(quota,[primary,primary,secondary,secondary,primary,primary,secondary,secondary],
 'HTTP quota failure is model-specific: the existing second model must still be tried');
console.log('QA_MAAS_TLS_RESET_FAIL_FAST_PASS two transport resets abort same-host fallback; other providers and HTTP403 unchanged');
