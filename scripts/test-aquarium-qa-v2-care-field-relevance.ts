import assert from 'node:assert/strict';
import {runAquariumKeywordBaseline,searchCanonicalAquariumKnowledge} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {selectFieldAwareCareSummaries,careObservationFacets} from '../apps/api/src/aquarium-qa-v2-care-field-relevance';

const getHits=(q:string)=>{
 const seen=new Map();
 for(const h of [...runAquariumKeywordBaseline(q,10).results,...searchCanonicalAquariumKnowledge(q,{},16)]){
  const old=seen.get(h.unit.id);if(!old||old.score<h.score)seen.set(h.unit.id,h);
 }
 return [...seen.values()].sort((a,b)=>b.score-a.score).slice(0,12);
};
const positive=[
 ['鱼缸水面上有一层油膜，怎么回事？','care:care_06:summary'],
 ['水面每天早上出现细泡泡，晚上变少，可能是什么原因？','care:care_06:summary'],
 ['我的过滤器出水变小了还咕噜响，可能是什么原因？','care:care_19:summary'],
 ['我的过滤器出水越来越弱，还咕噜响，是怎么回事？','care:care_19:summary'],
 ['缸水突然有点白浊，不臭，鱼正常，可能是什么原因？','care:care_04:summary'],
 ['水草老叶长黑毛而新叶正常，可能是哪些原因？','care:care_08:summary'],
 ['我缸里的表面像有彩色薄膜，鱼儿都游得很正常，先考虑什么？','care:care_06:summary'],
 ['滤桶越来越没力，但过滤棉并不脏，是什么情况？','care:care_19:summary'],
 ['缸水像牛奶一样发白','care:care_04:summary'],
];
for(const [q,id] of positive){
 const hits=getHits(q),matches=selectFieldAwareCareSummaries(q,hits);
 assert.ok(matches.some(m=>m.knowledgeId===id),'target missing: '+q+' matched '+matches.map(m=>m.knowledgeId));
 assert.ok(matches.every(m=>m.reviewStatus==='pending'&&m.authority==='non_authoritative'));
 console.log('FIELD_POSITIVE '+JSON.stringify({q,match:matches.map(m=>({id:m.knowledgeId,facets:m.facetIds}))}));
}
const negative=[
 {q:'鱼缸过滤器出水太强，把小鱼冲走了',avoid:'care:care_19:summary'},
 {q:'鱼的眼睛发白了，缸水很清澈',avoid:'care:care_04:summary'},
 {q:'我没看到水面有油膜，也没有泡沫',avoid:'care:care_06:summary'},
 {q:'新鱼有白点，药浴用多少盐？',avoid:'care:care_10:summary'},
 {q:'我的水草叶子发黄，但没有长黑毛或者藻',avoid:'care:care_08:summary'},
 {q:'咖啡机过滤器出水变小了',avoid:'care:care_19:summary'},
];
for(const c of negative){
 const matches=selectFieldAwareCareSummaries(c.q,getHits(c.q));
 assert.ok(!matches.some(m=>m.knowledgeId===c.avoid),'false positive: '+c.q);
 console.log('FIELD_NEGATIVE '+JSON.stringify({q:c.q,selected:matches.map(x=>x.knowledgeId)}));
}
assert.equal(new Set(careObservationFacets.map(x=>x.id)).size,careObservationFacets.length);
const missing='水草的叶子上出现黑色毛状的东西';
const lowScore=getHits(missing).find(h=>h.unit.id==='care:care_08:summary');
assert.ok(lowScore&&lowScore.score<6,'record separate lexical low-score recall limit, do not silently drop threshold');
assert.deepEqual(selectFieldAwareCareSummaries(missing,getHits(missing)),[]);
console.log('FIELD_AWARE_PILOT_GOLD_9_POSITIVE_6_NEGATIVE_1_RECALL_MISS_PASS');
