/** G3 evidence disposition and user-visible "why" are separate from the
 * scientific claim review. Sources: existing SHA-verified Publisher excerpts.
 * Here the independent model output is INJECTED for adversarial contract tests:
 * these tests do NOT count as live ModelScope or expert review. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
import {assessAquaG3MultiEvidenceUpdate,renderAquaG3MultiEvidenceUpdate}
 from './aqua-rag-m0-cross-turn-evidence';
import {parseCareAnswer} from '../src/components/care/care-answer-presentation';
const corpus=buildAquaG3DocumentCorpus();
const verified=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const get=(id:string)=>{const x=verified.find(p=>p.documentId===id);
 assert.ok(x,'exact verified source '+id);return x};
const specks=get('publisher-capture:coop-cloudy-particles');
const milky=get('publisher-capture:aqueon-old');
const cause=(p:typeof specks,text:string)=>({
 text,passageId:p.id,documentId:p.documentId,originalEnglish:p.text,
 url:p.url,publisher:p.publisher,textSha256:p.textSha256,
 scope:'related_general' as const
});
const causes=[
 cause(specks,'如果水中有斑点或颗粒，水浑浊可能与鱼便、残饵或底砂粉尘有关。'),
 cause(milky,'已经建立的鱼缸出现乳白或灰白水时，可能与细菌繁殖过多有关。')
];
const prior='我的鱼缸水有点浑，但还不清楚是哪种浑浊。';
const current='补充：水里现在能看到一些漂浮小颗粒，同时水变得更浑浊了；我没看到整片均匀乳白色。';
const candidate=(index:number,status:'supports'|'weakens'|'unresolved')=>({
 index,status,sourceCauseQuote:index===0
  ?'specks or particles in the water':'milky white or gray',
 sourceEffectQuote:index===0
  ?'the cloudiness is mostly likely caused by':'caused by bacterial overgrowth',
 userConditionQuote:index===0?'水里现在能看到一些漂浮小颗粒':'没看到整片均匀乳白色',
 userEffectQuote:'同时水变得更浑浊了',
 sourceEntailed:true,userExact:true,comparisonEntailed:true,
 newInformationComparedWithPrior:true,uncertaintyPreserved:true,noNewMechanism:true,noUnsafeAction:true,
 necessaryConditionContradicted:true,missingConditionQuote:''
});
const observation=[{text:prior,decision:'initial' as const,
 provenance:'user_only_not_publisher' as const}];
let calls=0;const audits:unknown[]=[];
const result=await assessAquaG3MultiEvidenceUpdate({
 currentUser:current,causes,priorUserObservations:observation,
 onDispositionAudit:r=>audits.push(r),
 generate:async()=>{calls++;return JSON.stringify({decisions:[
  candidate(0,'supports'),candidate(1,'weakens')
 ]});}
});
assert.equal(calls,1);
assert.equal(result.length,2);
assert.deepEqual(result.map(r=>r.status),['supports','unresolved']);
assert.ok(result[0].comparisonProof,'accepted status has exact evidence anchors');
assert.ok(!result[1].comparisonProof,
 'absence of milky condition is NOT a negative proof without necessity');
assert.equal(audits.length,2);
assert.equal((audits[0] as {final:string}).final,'supports');
assert.equal((audits[1] as {necessaryOriginal:boolean}).necessaryOriginal,false);
const view=renderAquaG3MultiEvidenceUpdate(result);
assert.equal(view.sources.length,2);
assert.match(view.text,/依据：你报告的「水里现在能看到一些漂浮小颗粒」/u);
assert.match(view.text,/新补充的「同时水变得更浑浊了」/u);
assert.match(view.text,/尚无法判断支持或削弱/u);
assert.doesNotMatch(view.text,/已经确认病因|排除了细菌|继续观察|换水|下药|关闭设备/u);
const parsed=parseCareAnswer(view.text);
assert.equal(parsed.distinctions.length,2,
 'new visible explanation survives real React parser');
const forged=await assessAquaG3MultiEvidenceUpdate({
 currentUser:current,causes,priorUserObservations:observation,
 generate:async()=>JSON.stringify({decisions:[{
  ...candidate(0,'supports'),userEffectQuote:'新发现了另一个没发生的症状'
 },candidate(1,'unresolved')]})
});
assert.equal(forged[0].status,'unresolved');
assert.ok(!forged[0].comparisonProof);
assert.doesNotMatch(renderAquaG3MultiEvidenceUpdate(forged).text,/依据：/u);
const duplicate=await assessAquaG3MultiEvidenceUpdate({
 currentUser:current,causes,priorUserObservations:observation,
 generate:async()=>JSON.stringify({decisions:[
  candidate(0,'supports'),candidate(0,'supports')]})
});
assert.equal(duplicate[0].status,'unresolved','duplicated Reviewer rows fail closed');
const priorOnly=await assessAquaG3MultiEvidenceUpdate({
 currentUser:'补充：还是有点浑浊，没有其他新变化。',
 causes,priorUserObservations:observation,
 generate:async()=>JSON.stringify({decisions:[{
  ...candidate(0,'supports'),userConditionQuote:'我的鱼缸水有点浑',
  userEffectQuote:'没有其他新变化'
 }]})
});
assert.equal(priorOnly[0].status,'unresolved',
 'reviewer cannot equate no new outcome with a positive factual update');
// LIVE regression reproduced 2026-11-18: source said particles cause
// cloudiness; Reviewer falsely treated "water is clearer today" as a
// sourced recovery mechanism. The original NEVER says particles subside.
const clearingNow='补充：水里现在仍有小颗粒，但水比昨天清一些。';
const optimistic=await assessAquaG3MultiEvidenceUpdate({
 currentUser:clearingNow,causes,priorUserObservations:observation,
 generate:async()=>JSON.stringify({decisions:[{
  ...candidate(0,'supports'),
  userConditionQuote:'水里现在仍有小颗粒',
  userEffectQuote:'水比昨天清一些'
 }]})
});
assert.equal(optimistic[0].status,'unresolved',
 'observed clearing is not explained by a source about initial cloudiness');
assert.ok(!optimistic[0].comparisonProof);
assert.doesNotMatch(renderAquaG3MultiEvidenceUpdate(optimistic).text,
 /更支持此可能性/u);
// Real water second turn also exposed mis-labeled USER action: a prior
// substrate adjustment is context, not the source-predicted new OUTCOME.
const intervention='补充：我能分辨出水里一些细小颗粒，昨天调整过底砂，现在想比较原因。';
const actionAsEffect=await assessAquaG3MultiEvidenceUpdate({
 currentUser:intervention,causes,priorUserObservations:observation,
 generate:async()=>JSON.stringify({decisions:[{
  ...candidate(0,'supports'),
  userConditionQuote:'我能分辨出水里一些细小颗粒',
  userEffectQuote:'调整过底砂'
 }]})
});
assert.equal(actionAsEffect[0].status,'unresolved',
 'an intervention or action is not a visible outcome matching source effect');
assert.ok(!actionAsEffect[0].comparisonProof);
assert.doesNotMatch(renderAquaG3MultiEvidenceUpdate(actionAsEffect).text,
 /依据：|更支持此可能性/u);
// Independent reviewer must separately confirm REAL novelty relative to
// prior user wording. A rephrased observation alone cannot increase support.
const staleParaphrase=await assessAquaG3MultiEvidenceUpdate({
 currentUser:current,causes,priorUserObservations:observation,
 generate:async()=>JSON.stringify({decisions:[{
  ...candidate(0,'supports'),newInformationComparedWithPrior:false
 }]})
});
assert.equal(staleParaphrase[0].status,'unresolved');
assert.ok(!staleParaphrase[0].comparisonProof);
console.log('AQUA_G3_REAL_PUBLISHER_LITERAL_TWO_OUTCOMES_WHY_AND_NEGATIVE_TEST_PASS');
