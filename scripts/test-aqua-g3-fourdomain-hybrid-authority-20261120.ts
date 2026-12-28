/**
 * Offline acceptance of the shared retrieval entry and actual DocumentFirst
 * handoff. Injected vectors are ONLY a unit-test contract, never a claim that
 * the local Qwen embedding model is installed or the Top5 target is met.
 */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,runAquaG3DocumentFirst}
 from './aqua-rag-m0-document-first-runtime';
import {createAquaG3UnifiedRetrieval} from './aqua-rag-g3-hybrid-reviewed-federation';
import {indexAquaOriginalDocuments}
 from './aqua-rag-m0-document-first-shadow';
import type {AquaG3VectorIndex}
 from './aqua-rag-g3-hybrid-original-retrieval';

const corpus=buildAquaG3DocumentCorpus();
const original=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
assert.equal(original.length,30);
const target=original.find(p=>p.id==='publisher-capture:aqueon-old#0');
assert.ok(target,'the candidate must exist in existing publisher corpus');
const model='SYNTHETIC_UNIT_TEST_ONLY_NOT_REAL_EMBEDDING';
const vectorIndex:AquaG3VectorIndex={
 modelId:model,
 vectors:new Map(original.map(p=>[p.id,{
  sourceSha256:p.textSha256,
  values:p.id===target.id?[0,1,0]:[1,0,0]
 }])),
 embedQuery:async()=>[0,1,0]
};
const question='成熟鱼缸里水变乳白色，已有专业原文能解释哪种可能原因？';
const traces=[];
const retriever=await createAquaG3UnifiedRetrieval({
 question,historyUser:[],corpus,vectorIndex,
 onDiagnostic:t=>traces.push(t)
});
const retrieval=await retriever.select({
 question,historyUser:[],candidates:retriever.verifiedOriginalPassages,
 excludeIds:[],topK:5
});
assert.equal(retrieval.trace.stage,'g3_unified_retrieval');
assert.equal(retrieval.trace.realEmbeddingConfirmed,false);
assert.equal(retrieval.trace.physicalActionPermission,false);
assert.equal(retrieval.trace.compatibilityVerdictPermission,false);
assert.equal(retrieval.trace.sourceAuthority,
 'candidate_only_independent_four_axis_required');
assert.equal(retrieval.details.mode,'hybrid_vector_and_lexical');
assert.equal(retrieval.ids[0],target.id);
assert.equal(traces.length,1);
const excluded=await retriever.select({
 question,historyUser:[],candidates:retriever.verifiedOriginalPassages,
 excludeIds:[target.id],topK:5
});
assert.ok(!excluded.ids.includes(target.id));

const originalFused=process.env.AQUA_G3_FUSED_RANK_WRITE_CANARY;
process.env.AQUA_G3_FUSED_RANK_WRITE_CANARY='1';
let writerCalls=0,reviewerCalls=0,rankModelCalls=0;
let result:Awaited<ReturnType<typeof runAquaG3DocumentFirst>>;
try{
 result=await runAquaG3DocumentFirst({
  question,historyUser:[],corpus,
  unifiedHybridRetrieval:true,unifiedVectorIndex:vectorIndex,
  shouldContinueAfterAuditedAttempt:()=>false,
  generate:async messages=>{
   const sys=messages[0]?.content??'';
   if(sys.includes('AQUA_G3_DOC_RANK')||sys.includes('AQUA_G3_DOC_FUSED')){
    rankModelCalls++;
    throw Error('RANK_MODEL_SHOULD_NOT_BE_CALLED');
   }
   if(sys.includes('AQUA_G3_DOC_WRITE')){
    writerCalls++;
    const details=JSON.parse(messages[1].content) as {
     passages:Array<{id:string}>
    };
    const candidate=details.passages.find(p=>p.id===target.id);
    assert.ok(candidate,'Writer must receive the ranked existing original');
    return JSON.stringify({claims:[{
     id:'c-water',passageId:target.id,kind:'cause',
     text:'在已建立的鱼缸中，乳白色浑浊可能由细菌过度增殖引起。'
    }],articlePlan:{leadClaimIds:['c-water'],distinctionClaimIds:[]},
    nextCheck:''});
   }
   if(sys.includes('AQUA_G3_DOC_REVIEW')){
    reviewerCalls++;
    const details=JSON.parse(messages[1].content) as {
     claims:Array<{id:string}>;passages:Array<{id:string;originalEnglish:string}>
    };
    assert.ok(details.passages.some(p=>p.id===target.id
     &&p.originalEnglish===target.text),
     'Independent Reviewer receives the exact verified original');
    return JSON.stringify({decisions:[{
     id:'c-water',passageId:target.id,status:'supported',
     verifiedRelation:'cause',originalSpan:target.text,
     supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
     questionRelevance:true,reason:'Existing tank cloudiness cause is literal in source.'
    }]});
   }
   throw Error('UNEXPECTED_MODEL_STAGE:'+sys.slice(0,60));
  }
 });
}finally{
 if(originalFused===undefined)delete process.env.AQUA_G3_FUSED_RANK_WRITE_CANARY;
 else process.env.AQUA_G3_FUSED_RANK_WRITE_CANARY=originalFused;
}
assert.equal(rankModelCalls,0,'Unified rank does not call an extra Qwen model');
assert.ok(writerCalls>=1,'existing Writer still executes');
assert.ok(reviewerCalls>=1,'independent Reviewer must not be bypassed');
assert.ok(result.sourcePassages.every(p=>original.some(x=>x.id===p.id)),
 'source IDs must exist in independently validated corpus');
console.log('AQUA_G3_UNIFIED_HYBRID_CANARY_CONTRACT_PASS',JSON.stringify({
 sources:original.length,firstSelectedId:retrieval.ids[0],
 sourceAuthority:retrieval.trace.sourceAuthority,
 syntheticVectorsOnly:true,realEmbeddingReady:false,
 reviewedFactsAutoPromoted:false,rankModelCalls,writerCalls,reviewerCalls,
 shadowStatus:result.status,claims:result.claims.length
}));
