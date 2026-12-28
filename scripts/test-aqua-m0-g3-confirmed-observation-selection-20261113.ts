import assert from 'node:assert/strict';
import {findCheckedGeneralEnvironmentalFacts,
 matchUniqueReportedSourceObservation} from './aqua-rag-m0-checked-general-facts';
const first='鱼缸玻璃内侧出现很薄的绿色膜，但缸水仍然清澈，应该先怎么区分？';
const report='补充：绿色只附着在前玻璃上，水本身还是透明的，下一步重点观察什么？';
const intent={task:'observation' as const,target:report,subjectQuote:report,searchTerms:[]};
const facts=findCheckedGeneralEnvironmentalFacts(report,intent,Date.now(),[first]);
assert.equal(facts.length,3);
const selected=matchUniqueReportedSourceObservation(report,facts);
assert.equal(selected?.id,'public:seachem:attached-green-film',
 'new user observation must narrow to the supported attached-film branch');
assert.notEqual(selected?.id,'public:seachem:floating-green-water');
assert.equal(matchUniqueReportedSourceObservation('玻璃有绿色',facts),undefined,
 'no current explicit report may auto-select a branch');
assert.equal(matchUniqueReportedSourceObservation('补充：玻璃有一点绿色',facts),undefined,
 'low-specificity observation must remain ambiguous');
assert.equal(matchUniqueReportedSourceObservation(report,[facts[0],facts[0]]),undefined,
 'two indistinguishable supported facts may not be arbitrarily ranked');
console.log('AQUA_G3_UNIQUE_USER_REPORT_BRANCH_PASS');
