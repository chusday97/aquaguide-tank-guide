import assert from 'node:assert/strict';
import {findCheckedGeneralEnvironmentalFacts,parseCheckedGeneralFactSelection,
 renderCheckedGeneralFactAnswer} from './aqua-rag-m0-checked-general-facts';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
// This legacy fixture intentionally tests the 2-call selector fallback.
// Production source-first fast path is tested independently.
process.env.AQUA_M0_SOURCE_OBSERVATION_FASTPATH='0';
const q='水草叶片出现黄斑，可能是什么原因？';
const intent={task:'cause' as const,subjectQuote:'水草叶片出现黄斑',
 target:'黄斑原因与形态',searchTerms:['黄叶','新叶','旧叶','斑点']};
const facts=findCheckedGeneralEnvironmentalFacts(q,intent,Date.parse('2026-11-11T20:11:00+08:00'));
assert.equal(facts.length,3,'a second topical domain must be retrieved from atomic facts');
assert.ok(facts.every(f=>f.topic==='yellowing_plants'
 &&f.actionPermission===false&&f.expertSigned===false&&f.licenseReviewed===false));
assert.equal(new Set(facts.map(f=>f.sourceId)).size,2);
const green=findCheckedGeneralEnvironmentalFacts('鱼缸变绿',{...intent,subjectQuote:'鱼缸变绿'});
assert.ok(green.every(f=>f.topic==='green_algae'),'separate subjects may not cross-contaminate citations');
assert.deepEqual(findCheckedGeneralEnvironmentalFacts('孔雀鱼身体变黄了',intent),[]);
const selection={questionAnchor:'水草叶片出现黄斑',
 selectedFactIds:facts.map(f=>f.id),
 readOnlyCheck:'观察黄化是发生在新叶还是老叶，是否同时出现针孔或透明叶片。'};
const v=parseCheckedGeneralFactSelection(JSON.stringify(selection),q,facts);
assert.ok(v);
const result=renderCheckedGeneralFactAnswer(facts,v!);
assert.match(result.text,/新环境下的叶片适应/u);
assert.match(result.text,/氮供应不足/u);
assert.match(result.text,/钾供应/u);
assert.doesNotMatch(result.text,/立即施肥|马上加液肥|直接补钾/u);
assert.equal(result.sourceIds.length,2);
const danger={...selection,readOnlyCheck:'观察黄斑位置后立即加液肥进行治疗。'};
assert.equal(parseCheckedGeneralFactSelection(JSON.stringify(danger),q,facts),null);
const before=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
try{
 let calls=0;const events:any[]=[];
 const runner=createAquaM0TypedRunner({generate:async msgs=>{
  calls++;
  if(calls===1)return JSON.stringify(intent);
  if(calls===2){
   const payload=JSON.parse(msgs[1].content);
   assert.ok(payload.facts.every((f:any)=>f.actionPermission===false));
   return JSON.stringify(selection);
  }
  throw Error('no more calls');
 }});
 for await(const e of runner({question:q,history:[]}))events.push(e);
 const answer=events.find(x=>x.type==='result');
 assert.ok(answer,'plant topic must produce an answer');
 assert.equal(calls,2,'single selection call after intent');
 assert.match(answer.text,/氮供应不足/u);
 assert.equal(answer.citedSourceIds.length,2);
 assert.ok(events.find(x=>x.type==='sources')?.sources.every((s:any)=>s.reviewStatus!=='reviewed'));
 console.log('AQUA_PLANTS_PUBLIC_SOURCE_RETRIEVAL_AND_REVIEW_GATE_PASS',answer.text);
}finally{
 if(before===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=before;
}
