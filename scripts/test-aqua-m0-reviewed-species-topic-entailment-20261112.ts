import assert from 'node:assert/strict';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {buildReviewedSpeciesFactAnswer,buildReviewedSpeciesFactFromFacet} from './aqua-rag-m0-reviewed-species-fact-answer';
import type {AquaQuestionIntent} from './aqua-rag-m0-question-intent';
const fieldId='species:sp_0459:socialBehavior';
const unit=canonicalAquariumRetrievalIndex.find(x=>x.id===fieldId);
assert.ok(unit,'reviewed shrimp behavior exists; use actual source not fabricated fixture');
const dietQ='黑壳虾会吃健康的水草叶片吗？';
const socialQ='黑壳虾为什么适合成群养？';
const getIntent=(q:string):AquaQuestionIntent=>({task:'fact',subjectQuote:q,target:q,searchTerms:[q.slice(0,22)]});
const proposed={
 accepted:true,
 draft:{task:'fact' as const,questionAnchor:dietQ,directAnswer:'需要先核对黑壳虾的摄食资料。',nextCheck:null,followUp:null,evidence:[{id:fieldId,quote:unit.content}]},
 admittedEvidence:[{id:fieldId,quote:unit.content}],
 rejectedReasons:[],
};
assert.equal(buildReviewedSpeciesFactAnswer(dietQ,getIntent(dietQ),proposed),null,
 'Model evidence proposals do not turn social behavior into diet evidence');
assert.equal(buildReviewedSpeciesFactFromFacet(dietQ,getIntent(dietQ),'socialBehavior'),null,
 'An LLM-selected socialBehavior facet cannot answer what a shrimp eats');
const social=buildReviewedSpeciesFactFromFacet(socialQ,getIntent(socialQ),'socialBehavior');
assert.ok(social,'reviewed social facts remain available for a true social question');
assert.match(social.text,/群居|群体|和平/u);
for(const q of [
 '黑壳虾吃什么饲料？',
 '孔雀鱼会啃食水草吗？',
 '金鱼喜欢吃什么食物？',
]){
 assert.equal(buildReviewedSpeciesFactFromFacet(q,getIntent(q),'socialBehavior'),null,
 'Any diet question must reject irrelevant social species fields');
}
console.log('AQUA_SPECIES_QUESTION_FACET_DIRECT_SUPPORT_PASS');
