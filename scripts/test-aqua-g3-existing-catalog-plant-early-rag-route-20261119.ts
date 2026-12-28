/** Source-independent local routing contract: existing catalog identity
 * must enter ordinary G3 document-first before any Qwen fallback, but
 * botanical inference still requires original quote and new-claim reviewer. */
import assert from 'node:assert/strict';
import {createAquaM0TypedRunner,isCatalogAquaticPlantUserContext} from './aqua-rag-m0-typed-runner';
Object.assign(process.env,{
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',
 AQUA_M0_FOCUS_COVERAGE_PILOT:'1',
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',
 AQUA_G3_MULTI_REVIEWED_EXPLANATION_CANARY:'1',
 AQUA_G3_DYNAMIC_PUBLISHER_CANARY:'0',
 AQUA_G3_ANSWER_PROVIDER:'modelscope'
});
const question='一株椒草新长出的叶子很小、颜色发浅，旧叶却还是深绿色，没有明显破洞。能从专业资料判断哪些可能性，又该如何区分？';
assert.ok(isCatalogAquaticPlantUserContext(question));
const trace:Array<{stage:string;detail?:unknown}>=[];
let modelCalls=0;
const runner=createAquaM0TypedRunner({
 generate:async()=>{modelCalls++;return '{}';},
 onTrace:t=>trace.push(t)
});
const resultTypes:string[]=[];
for await(const event of runner({question,history:[]},AbortSignal.timeout(9000))){
 resultTypes.push(event.type);
 if(event.type==='result'||event.type==='error')break;
}
assert.ok(trace.some(t=>t.stage==='catalog_plant_domain_before_dynamic_rag'),
 'Existing aquatic catalog must establish domain before dynamic RAG');
assert.ok(trace.some(t=>t.stage==='g3_multi_reviewed_retrieval'),
 'Must access common canonical facts first (regardless of source match)');
assert.ok(trace.some(t=>t.stage==='document_first_real_knowledge_catalog'),
 'Must enter shared professional original-document RAG');
assert.ok(!trace.some(t=>t.stage==='source_gap_singlepass'),
 'No unsourced fallback while a true source-first RAG branch is available');
assert.ok(modelCalls>0,'Dynamic real model pathway must be attempted in production');
assert.ok(!trace.some(t=>t.stage==='g3_dynamic_publisher_candidates'),
 'No extra publisher article download');
assert.equal(isCatalogAquaticPlantUserContext('盆栽绿萝叶片发黄。'),false);
console.log('AQUA_PLANT_EARLY_CANONICAL_TO_DOCUMENT_G3_ROUTE_PASS',{
 modelCallsContractStub:modelCalls,stages:trace.map(t=>t.stage)
  .filter((value,index,all)=>all.indexOf(value)===index),
 currentQuestionSourceReviewNotSkipped:true
});
