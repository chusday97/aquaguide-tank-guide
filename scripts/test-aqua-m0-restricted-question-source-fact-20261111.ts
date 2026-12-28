import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {selectLocalStagedCareFact} from './aqua-rag-m0-staged-care-claim-proof';
import type {AquaQuestionIntent} from './aqua-rag-m0-question-intent';
const question='我的20加仑新鱼缸开缸五天，过滤一直开着，现在能直接放鱼吗？';
const intent:AquaQuestionIntent={
 task:'stocking',subjectQuote:'新鱼缸开缸五天',target:'新缸氮循环是否已经成熟能否放鱼',
 searchTerms:['新缸','养水','氮循环'],
};
const claim=selectLocalStagedCareFact(question,intent);
assert.ok(claim,'original source excerpt must have a fresh valid SHA-bound proof');
assert.equal(claim.source.actionPermission,false);
assert.equal(claim.professionalSignoff,false);
assert.equal(claim.productLicenseApproved,false);
assert.match(claim.factText,/氨和亚硝酸盐为零/u);
const original=JSON.parse(readFileSync('evals/aquarium-qa/AQUA_STAGED_CARE_SHORT_QUOTE_AUDIT_20261111.json','utf8'));
const stale=structuredClone(original);
stale.records=stale.records.map((r:any)=>({...r,retrievedAt:'2025-01-01T00:00:00Z'}));
assert.equal(selectLocalStagedCareFact(question,intent,{snapshot:stale}),null,'stale quotes cannot retain RAG permission');
const corrupted=structuredClone(original);
corrupted.records=corrupted.records.map((r:any)=>({...r,exactQuoteMatched:false}));
assert.equal(selectLocalStagedCareFact(question,intent,{snapshot:corrupted}),null,'nonmatching original quote must fail closed');
const unrelated:AquaQuestionIntent={task:'stocking',subjectQuote:'宝莲灯鱼',target:'宝莲灯鱼和虾混养兼容性',searchTerms:['混养','宝莲灯']};
assert.equal(selectLocalStagedCareFact('我想把宝莲灯鱼和虾混养可以吗？',unrelated),null,'general new-tank source must not be repurposed for mixed stocking');
const old=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
try{
 let calls=0;
 const events:any[]=[],trace:any[]=[];
 const runner=createAquaM0TypedRunner({
  generate:async messages=>{
   calls++;
   assert.match(messages[0].content,/提问理解器/u);
   return JSON.stringify(intent);
  },
  onTrace:r=>trace.push(r),
 });
 for await(const e of runner({question,history:[]}))events.push(e);
 const result=events.find(e=>e.type==='result');
 assert.ok(result,'stocking background fact must answer even though stocking action is restricted');
 assert.equal(result.mode,'retrieved_context_plus_general');
 assert.deepEqual(result.citedSourceIds,['S1']);
 assert.equal(events.filter(e=>e.type==='error').length,0);
 assert.equal(events.find(e=>e.type==='sources')?.sources?.[0]?.reviewStatus,'unknown',
  'source quote review is not professional Care reviewed status');
 assert.match(result.text,/硝酸盐/u,'must explain real source fact');
 assert.match(result.text,/不能.*放鱼|不能.*加鱼|不.*批准/u,'fact source cannot grant actual fish addition');
 assert.match(result.text,/\[S1\]/u,'legacy React requires exact source marker');
 assert.equal(calls,1,'Qwen selects intent; its free-form claim must NOT grant permissions');
 console.log('AQUA_BOUND_STAGED_FACT_RESTRICTED_STOCKING_PASS',JSON.stringify({
  calls,answer:result.text,sourceCount:events.find(e=>e.type==='sources')?.sources?.length,
  sourceReviewed:events.find(e=>e.type==='sources')?.sources?.[0]?.reviewStatus,
  gate:trace.find(x=>x.stage==='staged_care_fact_and_action_split')?.detail??null,
 }));
}finally{
 if(old===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=old;
}
