import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';

// Deterministic offline fixture; never access a paid provider.
const previous=Object.fromEntries([
 'AQUARIUM_QA_RESEARCH_AI_API_KEY',
 'AQUARIUM_QA_RESEARCH_AI_BASE_URL',
 'AQUARIUM_QA_RESEARCH_AI_MODEL',
 'AQUARIUM_QA_RESEARCH_AI_FALLBACK_MODELS',
].map(k=>[k,process.env[k]]));
Object.assign(process.env,{
 AQUARIUM_QA_RESEARCH_AI_API_KEY:'unit-test-placeholder',
 AQUARIUM_QA_RESEARCH_AI_BASE_URL:'https://model.example/v1',
 AQUARIUM_QA_RESEARCH_AI_MODEL:'deepseek-v4.1-flash-1017',
 AQUARIUM_QA_RESEARCH_AI_FALLBACK_MODELS:'deepseek-v4-pro-0813',
});
const original=globalThis.fetch;
let calls:string[]=[];
const runner=async(q:string)=>{
 const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[]);
 return {runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,
 requiredTier:runtime.diagnostics.requiredTier,searchModel:null,extractionModel:null,
 discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,
 extractedItemCount:0,sourceFetches:[],errorCode:null}};
};
const mockFor=(code:string,backupSuccess=false)=>async(input:RequestInfo|URL,init?:RequestInit)=>{
 assert.ok(String(input).endsWith('/chat/completions'),'never use external search in offline test');
 const body=JSON.parse(String(init?.body||'{}')) as {model:string};
 calls.push(body.model);
 if(backupSuccess && body.model==='deepseek-v4-pro-0813'){
   return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({
     conclusion:'已根据资料提出可执行的初步排查。',
     reasons:['结合鱼种和鱼缸情况分开判断。'],
     nextSteps:['先核对当前鱼群数量并观察个体之间的追逐。'],
   })}}]}),{status:200,headers:{'content-type':'application/json'}});
 }
 return new Response(JSON.stringify({error:{code,message:'limited to this attempted model'}}),{
   status:403,headers:{'content-type':'application/json'},
 });
};
const ask=()=>answerAquariumQuestion({question:'孔雀鱼适合单养还是群养？'},{
 runtimeRunner:runner,knowledgeGapRecorder:async()=>undefined,
});
try {
 globalThis.fetch=mockFor('insufficient_quota') as typeof fetch;
 const a=await ask();
 assert.deepEqual(calls,['deepseek-v4.1-flash-1017','deepseek-v4-pro-0813'],
   'model-specific exhausted quota may try only the explicitly configured alternate');
 assert.equal(a.answerMode,'kb_answer');
 assert.match(a.answer,/结论：/);
 assert.match(a.answer,/下一步：/);
 console.log('QA_QUOTA_BOUNDED_TWO_MODELS_FAIL_CLOSED=PASS');
 calls=[];
 globalThis.fetch=mockFor('insufficient_quota',true) as typeof fetch;
 const recovered=await ask();
 assert.deepEqual(calls,['deepseek-v4.1-flash-1017','deepseek-v4-pro-0813']);
 assert.match(recovered.answer,/已根据资料提出可执行的初步排查/);
 assert.match(recovered.answer,/先核对当前鱼群数量/);
 console.log('QA_PRIMARY_QUOTA_FALLBACK_RECOVERY=PASS');
 calls=[];
 globalThis.fetch=mockFor('model_not_found') as typeof fetch;
 await ask();
 assert.deepEqual(calls,['deepseek-v4.1-flash-1017','deepseek-v4-pro-0813']);
 console.log('QA_MODEL_SPECIFIC_ERROR_BOUNDED=PASS');
}finally{
 globalThis.fetch=original;
 for(const [key,value] of Object.entries(previous)){
   if(value===undefined)delete process.env[key];else process.env[key]=value;
 }
}

