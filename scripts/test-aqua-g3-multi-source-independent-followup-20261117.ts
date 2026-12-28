/** P0: reviewed multi-source comparisons are independent per passage,
 * exact USER/source anchored, and cannot hallucinate inverse causation.
 * In-memory facts and source snapshots are REAL; Reviewer is injected for
 * deterministic safety contract only, not claimed live model acceptance. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
import {assessAquaG3MultiEvidenceUpdate,renderAquaG3MultiEvidenceUpdate}
 from './aqua-rag-m0-cross-turn-evidence';
import {parseCareAnswer} from '../src/components/care/care-answer-presentation';
const corpus=buildAquaG3DocumentCorpus();
const origins=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const get=(id:string)=>{
 const p=origins.find(p=>p.documentId===id);assert.ok(p,'verified source '+id);
 return p;
};
const co=get('publisher-capture:coop-cloudy-particles');
const ae=get('publisher-capture:aqueon-old');
const prior='鱼缸水有点浑浊，我看到一些漂浮小颗粒，但没确定是不是乳白色。';
const current='补充：我看到水中更多小点，同时水更浑浊了，而且并未出现均匀乳白色。哪些解释更支持或削弱？';
const make=(p:typeof co,text:string)=>({
 text,passageId:p.id,documentId:p.documentId,
 originalEnglish:p.text,url:p.url,publisher:p.publisher,
 textSha256:p.textSha256,scope:'related_general' as const
});
const causes=[
 make(co,'如果水中有小点或颗粒，水浑可能与鱼便、残饵或底砂粉尘有关。'),
 make(ae,'在成熟鱼缸水变乳白或灰白时，可能与细菌繁殖过多有关。')
];
let calls=0;
const model=async()=>{calls++;
 return JSON.stringify({decisions:[
 {index:0,status:'supports',
  sourceCauseQuote:'specks or particles in the water',
  sourceEffectQuote:'the cloudiness is mostly likely caused by',
  userConditionQuote:'我看到水中更多小点',
  userEffectQuote:'同时水更浑浊了',
  sourceEntailed:true,userExact:true,comparisonEntailed:true,
  newInformationComparedWithPrior:true,
  uncertaintyPreserved:true,noNewMechanism:true,noUnsafeAction:true,
  necessaryConditionContradicted:false,missingConditionQuote:''},
 {index:1,status:'weakens',
  sourceCauseQuote:'milky white or gray',
  sourceEffectQuote:'caused by bacterial overgrowth',
  userConditionQuote:'并未出现均匀乳白色',
  userEffectQuote:'同时水更浑浊了',
  sourceEntailed:true,userExact:true,comparisonEntailed:true,
  newInformationComparedWithPrior:true,
  uncertaintyPreserved:true,noNewMechanism:true,noUnsafeAction:true,
  necessaryConditionContradicted:true,missingConditionQuote:''}
 ]});};
const updates=await assessAquaG3MultiEvidenceUpdate({
 currentUser:current,causes,generate:model,
 priorUserObservations:[{text:prior,decision:'initial',provenance:'user_only_not_publisher'}]
});
assert.equal(calls,1,'one independent batch Reviewer, not repeated or canned');
assert.equal(updates.length,2,'every source receives a disposition');
assert.equal(updates[0].status,'supports');
assert.equal(updates[1].status,'unresolved','missing milky ≠ excludes bacteria absent necessary source proof');
const rendered=renderAquaG3MultiEvidenceUpdate(updates);
assert.match(rendered.text,/PARTIAL · 多来源独立核验/u);
assert.match(rendered.text,/更支持此可能性/u);
assert.match(rendered.text,/尚无法判断支持或削弱/u);
assert.doesNotMatch(rendered.text,/排除细菌|可以确定|必须换水|继续观察/u);
assert.equal(rendered.sources.length,2);
const ui=parseCareAnswer(rendered.text);
assert.match(ui.conclusion,/PARTIAL · 多来源独立核验/u);
assert.equal(ui.distinctions.length,2,
 'the real React parser must not silently swallow source-review comparisons');
assert.match(ui.distinctions[0],/更支持此可能性/u);
assert.match(ui.distinctions[1],/尚无法判断支持或削弱/u);
const failedUI=parseCareAnswer(renderAquaG3MultiEvidenceUpdate(updates,
 {reviewCompleted:false}).text);
assert.match(failedUI.conclusion,/独立审核未完成/u);
assert.equal(failedUI.distinctions.length,2);
const malformed=await assessAquaG3MultiEvidenceUpdate({currentUser:current,causes,
 generate:async()=>JSON.stringify({decisions:[
 {index:0,status:'supports',sourceCauseQuote:'fake original claim',
  sourceEffectQuote:'anything',userConditionQuote:'我看到水中更多小点',
  userEffectQuote:'同时水更浑浊了',sourceEntailed:true,userExact:true,
  comparisonEntailed:true,uncertaintyPreserved:true,
  noNewMechanism:true,noUnsafeAction:true}
 ]})});
assert.deepEqual(malformed.map(x=>x.status),['unresolved','unresolved']);
const failure=await assessAquaG3MultiEvidenceUpdate({currentUser:current,causes,
 generate:async()=>{throw new Error('transport failure');}});
assert.deepEqual(failure.map(x=>x.status),['unresolved','unresolved']);
console.log('AQUA_G3_MULTI_SOURCE_ONE_REVIEWER_PER_CLAIM_AND_FAIL_CLOSED_PASS');
