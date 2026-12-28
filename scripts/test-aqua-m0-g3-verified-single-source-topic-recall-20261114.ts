import assert from 'node:assert/strict';
import {findCheckedGeneralEnvironmentalFacts} from './aqua-rag-m0-checked-general-facts';
import {mapReviewedRemaining23AtomScopes} from './aqua-rag-m0-remaining-23-atomic-audit';
import {assessAquaQuestionFocusCoverage} from './aqua-rag-m0-question-focus-coverage';

const cases=[
 {q:'鱼缸玻璃内侧出现很薄的绿色膜，但缸水仍然清澈，应该先怎么区分？',expected:true},
 {q:'整缸水变绿，隔着缸水看不清后面的东西，是什么原因？',expected:false},
];
for(const c of cases){
 const facts=findCheckedGeneralEnvironmentalFacts(c.q,{task:'observation',
  subjectQuote:c.q,target:c.q,searchTerms:[]});
 const verified=mapReviewedRemaining23AtomScopes(facts);
 const eligible=facts.filter(f=>verified.has(f.id));
 const focus=assessAquaQuestionFocusCoverage(c.q,eligible);
 assert.equal(focus.covered,c.expected,JSON.stringify({
  question:c.q,eligibleFacts:eligible.map(f=>f.id),focus}));
}
console.log('AQUA_G3_VERIFIED_SINGLE_SOURCE_TOPIC_RECALL_PASS');
