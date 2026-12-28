import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const q='关于「鱼缸变绿」，我实际观察到的情况：水本身清澈，绿色薄层主要附着在玻璃或缸内表面。请只解释本情况。';
const prior=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
try{
 const events:any[]=[];let calls=0;
 const runner=createAquaM0TypedRunner({generate:async msgs=>{
  calls++;
  if(calls===1)return JSON.stringify({task:'cause',subjectQuote:'鱼缸变绿',
   target:'附着绿膜原因',searchTerms:['绿水','附着藻']});
  if(calls===2)return JSON.stringify({questionAnchor:'鱼缸变绿',selectedFactIds:[
   'public:seachem:attached-green-film','public:aqueon:light-nutrients-algae'],
   readOnlyCheck:'观察玻璃表面薄膜与水体是否浑浊呈绿。'});
  throw Error('unexpected extra call');
 }});
 for await(const e of runner({question:q,history:[]}))events.push(e);
 const answer=events.find(e=>e.type==='result');
 assert.ok(answer,'the selected branch must answer normally');
 assert.match(answer.text,/玻璃|附着/u);
 assert.doesNotMatch(answer.text,/硝酸盐|磷酸盐|绿水藻增多的常见相关条件/u,
  'a general factor about FLOATING green water must not contaminate an attached-film branch');
 assert.equal(answer.conditionalGuidance?.selected,true);
 assert.equal(answer.conditionalGuidance?.branches.length,1);
 assert.equal(calls,2);
 console.log('AQUA_SELECTED_BRANCH_FACT_SCOPE_NO_CROSS_CONTAMINATION_PASS',answer.text);
}finally{
 if(prior===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=prior;
}
