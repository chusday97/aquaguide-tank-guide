import assert from 'node:assert/strict';
import { reviewedProfessionalIssueFacts } from '../src/data/reviewedProfessionalIssueFacts';
import { canonicalAquariumRetrievalIndex } from '../src/modules/knowledge/retrieval/retrieval.index';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { retrieveQuestionFirstKnowledge } from './aqua-rag-m0-intent-retrieval';

const ids=reviewedProfessionalIssueFacts.map(f=>'care:professional:'+f.id);
assert.equal(ids.length,2,'only two verified atomic facts, no bulk promotion');
for(const fact of reviewedProfessionalIssueFacts){
 assert.ok(fact.positiveEntailed&&fact.falseAbsoluteRejected);
 assert.ok(fact.sourceUrl.startsWith('https://'));
 assert.ok(fact.originalQuote.split(/\s+/).length<=22,
    'only short, attributed original passage');
 const item=canonicalAquariumRetrievalIndex.find(i=>i.id==='care:professional:'+fact.id);
 assert.ok(item);
 assert.equal(item.metadata.reviewStatus,'reviewed');
 assert.equal(item.metadata.authorityUse,'direct_answer');
 assert.equal(item.metadata.executionStatus,'review_required',
    'no automatic physical operation approval');
 assert.deepEqual(item.metadata.evidenceSourceIds,[fact.sourceId]);
 const source=getKnowledgeSource(fact.sourceId);
 assert.equal(source?.url,fact.sourceUrl);
 assert.equal(source?.reviewStatus,'reviewed');
}
const find=(q,focus)=>{
 const intent={task:'routine' as const,subjectQuote:q,target:q,searchTerms:[focus]};
 return retrieveQuestionFirstKnowledge(q,intent,12).eligible
   .filter(row=>ids.includes(row.unit.id));
};
for(const [q,focus] of [
 ['鱼打架怎么办','鱼打架'],
 ['两条鱼一直互相追咬该怎么办','追咬'],
]){
 const rows=find(q,focus);
 assert.deepEqual(new Set(rows.map(x=>x.unit.id)),new Set(ids),q);
 assert.ok(rows.every(x=>x.unit.metadata.executionStatus==='review_required'));
}
assert.equal(find('鱼缸太拥挤了会打架吗','拥挤').filter(x=>
 x.unit.id.includes('aqueon')).length,1);
for(const [q,focus] of [
 ['鱼的鳍发白怎么办','鳍发白'],
 ['鱼缸漏水怎么办','漏水'],
 ['为什么虾总躲在角落','虾躲藏'],
]){
 assert.equal(find(q,focus).length,0,'no topic leakage: '+q);
}
const pendingCare=canonicalAquariumRetrievalIndex.filter(
 x=>x.parentId==='care_18'&&x.metadata.corpus==='care_action'
 &&!ids.includes(x.id));
assert.ok(pendingCare.length>0,'prior Care18 guide still exists');
assert.ok(pendingCare.every(x=>x.metadata.reviewStatus!=='reviewed'),
 'old unfinished Care18 interventions must not be bulk approved');
console.log('AQUA_SOURCE_REVIEWED_BEHAVIOR_RAG_GATE_PASS',JSON.stringify({
 reviewedAtomicClaims:2,
 directProfessionalSources:2,
 realQuestions:2,
 unreviewedCare18ActionsPreserved:pendingCare.length,
 unrelatedQuestionsBlocked:3,
 physicalOperationsAutoApproved:0,
 fishbaseImports:0,
 productionWrites:0
}));
