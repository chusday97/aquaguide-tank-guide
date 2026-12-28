import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {buildReviewedSpeciesFactFromFacet} from './aqua-rag-m0-reviewed-species-fact-answer';
import {convertAquaV2FinalForCareQaPreview} from './aqua-v2-legacy-preview-adapter';
import type {AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';
const prior=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
try{
 const question='孔雀鱼成体怎样辨别公母？';
 const intent={task:'fact' as const,subjectQuote:'孔雀鱼成体怎样辨别公母',
  target:'孔雀鱼性别识别特征',searchTerms:['性别鉴定','生殖孔位置','臀鳍形态']};
 assert.ok(buildReviewedSpeciesFactFromFacet(question,intent,'sexIdentification'));
 assert.equal(buildReviewedSpeciesFactFromFacet('现在它怎么分公母？',intent,'sexIdentification'),null,
  'unnamed fish cannot be granted reviewed species identity');
 assert.equal(buildReviewedSpeciesFactFromFacet(question,{...intent,task:'diagnosis'},'sexIdentification'),null);
 assert.equal(buildReviewedSpeciesFactFromFacet(question,intent,'general'),null);
 let calls=0;const events:AquaV2ShadowEvent[]=[];
 for await(const event of createAquaM0TypedRunner({generate:async messages=>{
  calls++;
  if(messages[0].content.includes('提问理解器'))return JSON.stringify(intent);
  if(messages[0].content.includes('水族知识库的提问字段路由器'))
   return JSON.stringify({field:'sexIdentification',purpose:'fact'});
  throw Error('Do not require LLM to write a citation or hallucinated species answer');
 }})({question,history:[]}))events.push(event);
 const result=events.find((e):e is Extract<AquaV2ShadowEvent,{type:'result'}>=>e.type==='result');
 const sources=events.find((e):e is Extract<AquaV2ShadowEvent,{type:'sources'}>=>e.type==='sources');
 assert.ok(result&&sources);
 assert.equal(calls,2,'intent+field classifier only');
 const output=convertAquaV2FinalForCareQaPreview(question,result,sources.sources);
 assert.equal(output.answerMode,'kb_answer');
 assert.equal(output.sources.length,2);
 assert.ok(output.grounding.canonicalUnitIds.includes('species:sp_0436:sexIdentification'));
 console.log('AQUA_REVIEWED_FACT_FACET_SYNONYM_RETRIEVAL_PASS',JSON.stringify({
  calls,result:output.answer,reviewed:output.grounding.canonicalUnitIds,links:output.sources.length}));
}finally{
 if(prior===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=prior;
}
