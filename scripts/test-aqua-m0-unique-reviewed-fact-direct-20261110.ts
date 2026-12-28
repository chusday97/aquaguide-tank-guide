import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {convertAquaV2FinalForCareQaPreview} from './aqua-v2-legacy-preview-adapter';
import type{AquaV2ShadowEvent}from'../apps/api/src/aquarium-qa-v2-shadow';
const prior=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
try{
 const question='孔雀鱼成体怎样辨别公母？';
 let calls=0;const events:AquaV2ShadowEvent[]=[];
 const runner=createAquaM0TypedRunner({generate:async messages=>{
  calls++;
  assert.equal(calls,1,'unique canonical fact must not wait for a second citation-writing model');
  assert.match(messages[0].content,/提问理解器/);
  return JSON.stringify({task:'fact',subjectQuote:'孔雀鱼成体怎样辨别公母',
   target:'孔雀鱼公母辨别',searchTerms:['公母辨别','臀鳍形态']});
 }});
 for await(const event of runner({question,history:[]}))events.push(event);
 const result=events.find((e):e is Extract<AquaV2ShadowEvent,{type:'result'}>=>e.type==='result');
 const sources=events.find((e):e is Extract<AquaV2ShadowEvent,{type:'sources'}>=>e.type==='sources');
 assert.ok(result&&sources);
 assert.equal(calls,1);
 assert.deepEqual(result.citedSourceIds,['S1']);
 assert.ok(result.text.includes('[S1]'));
 const adapted=convertAquaV2FinalForCareQaPreview(question,result,sources.sources);
 assert.equal(adapted.answerMode,'kb_answer');
 assert.equal(adapted.sources.length,2);
 assert.ok(adapted.grounding.canonicalUnitIds.includes('species:sp_0436:sexIdentification'));
 console.log('AQUA_UNIQUE_REVIEWED_FACT_PROJECTION_NO_LLM_CITATION_RETRY_PASS',JSON.stringify({
  calls,canonical:adapted.grounding.canonicalUnitIds,links:adapted.sources.length,answer:adapted.answer
 }));
}finally{
 if(prior===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=prior;
}
