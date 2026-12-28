import assert from 'node:assert/strict';
import {findCheckedGeneralEnvironmentalFacts,parseCheckedGeneralFactSelection} from './aqua-rag-m0-checked-general-facts';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
// This legacy fixture intentionally tests the 2-call selector fallback.
// Production source-first fast path is tested independently.
process.env.AQUA_M0_SOURCE_OBSERVATION_FASTPATH='0';
const question='水草叶片出现黄斑并且生长变慢，该怎么看？';
const intent={task:'diagnosis' as const,subjectQuote:'水草叶片出现黄斑并且生长变慢',
 target:'水草黄斑与生长缓慢原因',searchTerms:['水草黄斑']};
const facts=findCheckedGeneralEnvironmentalFacts(question,intent);
assert.ok(facts.length>=2,'plant observation/diagnosis must use source-checked GENERAL environmental facts');
assert.equal(findCheckedGeneralEnvironmentalFacts('鱼身白点感染了怎么办',intent).length,0,'clinical fish cannot inherit plant facts');
let calls=0,events:any[]=[];
const previous=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
try{
 const runner=createAquaM0TypedRunner({generate:async messages=>{
  calls++;
  if(calls===1)return JSON.stringify(intent);
  if(calls===2)return JSON.stringify({questionAnchor:'水草叶片出现黄斑并且生长变慢',
   selectedFactIds:facts.filter(f=>f.observationWhen).slice(0,3).map(f=>f.id),
   readOnlyCheck:'观察水草是新入缸黄化、整株黄化，还是叶片出现针孔伴黄化。'});
  throw Error('unexpected extra model call');
 }});
 for await(const e of runner({question,history:[]}))events.push(e);
 const final=events.find(e=>e.type==='result');
 assert.ok(final,'must not fall back to a source-free fish disease diagnosis');
 assert.ok(final.citedSourceIds.length>=1);
 assert.ok(final.conditionalGuidance?.branches.length>=2,
  'plant should offer multiple actual visible hypotheses');
 assert.equal(events.some(e=>e.type==='error'),false);
 assert.ok(final.conditionalGuidance.branches.every((b:any)=>b.steps.every((s:any)=>s.kind!=='approved_action')));
 assert.equal(calls,2);
 console.log('AQUA_PLANT_DIAGNOSIS_TO_SOURCE_BRANCH_PASS',final.text);
}finally{
 if(previous===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=previous;
}
