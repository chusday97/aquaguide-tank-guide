import assert from 'node:assert/strict';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
import {runAquariumKeywordBaseline,searchCanonicalAquariumKnowledge} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {selectFieldAwareCareSummaries} from '../apps/api/src/aquarium-qa-v2-care-field-relevance';
const q='鱼缸有彩色水面膜，但鱼游得挺正常也没浮头，是否就证明氧气足够，不需要再关注？';
const map=new Map();
for(const h of [...runAquariumKeywordBaseline(q,10).results,...searchCanonicalAquariumKnowledge(q,{},16)]){
 const old=map.get(h.unit.id);if(!old||old.score<h.score)map.set(h.unit.id,h);
}
const initial=[...map.values()].sort((a,b)=>b.score-a.score).slice(0,12);
assert.ok(!initial.some(h=>h.unit.id==='care:care_06:summary'),'fixture must reproduce loss before secondary evidence filter');
assert.deepEqual(selectFieldAwareCareSummaries(q,initial),[],'source not present in initial hits');
const ask=async(question:string)=>{
 const events=[];
 for await(const e of runAquaV2Shadow({question},{enableUnreviewedCarePilot:true,
  stream:async function*(){yield '这些是观察线索，需要结合实际水质和鱼的状态判断。';},
  assessEvidence:async()=>[],
 })) events.push(e);
 return {context:events.find(e=>e.type==='context')?.guides??[],result:events.find(e=>e.type==='result')};
};
const recovered=await ask(q);
assert.ok(recovered.context.some(g=>g.knowledgeId==='care:care_06:summary'),'correct canonical guide is lost before field-aware rescue');
assert.ok(recovered.context.every(g=>g.reviewStatus==='pending'&&g.authority==='non_authoritative'));
assert.ok(recovered.result?.citedSourceIds.length===0,'pending source must not acquire formal citations');
for(const negative of ['我没看到水面有油膜，也没有泡沫，鱼都正常','咖啡机的表面有彩色薄膜','鱼眼睛表面有彩色薄膜，是得病了吗？','鱼鳍表面有油膜，怎么办？']){
 const actual=await ask(negative);
 assert.ok(!actual.context.some(g=>g.knowledgeId==='care:care_06:summary'),'false guide promoted from negative case: '+negative);
}
console.log('CARE06_CANONICAL_FACET_RESCUE_PASS missing lexical candidate recovered without review promotion');
