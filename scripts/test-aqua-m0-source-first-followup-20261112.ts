import assert from 'node:assert/strict';
import fs from 'node:fs';
import{createAquaM0TypedRunner}from './aqua-rag-m0-typed-runner';
import{convertAquaV2FinalForCareQaPreview}from './aqua-v2-legacy-preview-adapter';
import{evaluateAquaAnswerQuality}from './aqua-rag-m0-universal-answer-quality';
const rows=JSON.parse(fs.readFileSync('evals/aquarium-qa/AQUA_RAG_M0_BLIND12_CANDIDATES_2026-11-08.json','utf8')).blindCases;
for(const id of ['aqua-blind26-04','aqua-blind26-12','aqua-blind26-06']){
 const question=rows.find((x:any)=>x.id===id).question;
 let calls=0;const runner=createAquaM0TypedRunner({generate:async()=>{calls++;throw Error('NO_EXTRA_MODEL_IF_SOURCE_FITS')}});
 const first:any[]=[];for await(const e of runner({question,history:[]}))first.push(e);
 const firstResult=first.find(e=>e.type==='result');
 const firstSource=first.find(e=>e.type==='sources');
 assert.ok(firstResult&&firstSource);
 const firstAdapted=convertAquaV2FinalForCareQaPreview(question,firstResult,firstSource.sources);
 assert.ok(firstAdapted.conditionalGuidance?.branches.length);
 const selection=firstAdapted.conditionalGuidance!.branches[0];
 const q2='关于「'+question.slice(0,170)+'」，我实际观察到的情况：'+selection.observation
  +'。请按这项已确认的观察重新检索，解释适用原因、只读核对步骤、复查和仍待独立批准的处理。';
 const history=[{role:'user' as const,content:question},{role:'assistant' as const,content:firstAdapted.answer}];
 const second:any[]=[];
 for await(const e of runner({question:q2,history}))second.push(e);
 const result=second.find(e=>e.type==='result');
 const source=second.find(e=>e.type==='sources');
 assert.ok(result&&source,'real branch follow-up must have source-bound answer: '+id);
 const adapted=convertAquaV2FinalForCareQaPreview(q2,result,source.sources);
 assert.equal(adapted.conditionalGuidance?.selected,true);
 assert.equal(adapted.conditionalGuidance?.branches.length,1);
 assert.equal(adapted.conditionalGuidance?.branches[0].id,selection.id);
 assert.notEqual(adapted.answer,firstAdapted.answer);
 assert.ok(adapted.answer.includes(selection.observation),'must reflect the actual observation');
 assert.equal(calls,0);
 const qa=evaluateAquaAnswerQuality({question:q2,answer:adapted,history});
 assert.notEqual(qa.contextIncrement,'fail',JSON.stringify({id,qa}));
 console.log('AQUA_DYNAMIC_CURRENT_USER_OBSERVATION_SOURCE_RETRIEVAL_PASS',id,
  JSON.stringify({modelCalls:calls,branchId:selection.id,sourceCount:adapted.sources.length,
   quality:qa.status,context:qa.contextIncrement,answer:adapted.answer.slice(0,420)}));
}
