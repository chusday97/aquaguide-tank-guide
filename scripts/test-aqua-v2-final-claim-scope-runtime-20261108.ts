/** Aqua M0: isolated final answer claim audit is observational only.
 * Baseline and opt-in pilot consume the SAME frozen real Qwen provider draft.
 * Real model's output may request review, never source or operational rights.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';
import {reviewAquaV2FinalClaimScope} from '../apps/api/src/aquarium-qa-v2-final-claim-scope-review';

const f='evals/aquarium-qa/AQUA_M0_FRESH_BEHAVIOR_CLAIMS_REAL_QWEN_20261108_134338775Z.trace.jsonl';
const trace=fs.readFileSync(f,'utf8').split('\n').filter(Boolean).map(x=>JSON.parse(x));
const raw=trace.find(x=>x.kind==='provider'&&x.call?.phase==='completed'
 &&x.call?.kind==='answer'&&x.call?.rawResponse?.includes('黑壳虾白天躲藏'));
assert.ok(raw);
const question='新买的黑壳虾白天老躲着，晚上会出来找食，能说这是感染或水质没问题的证据吗？';

const run=async(mode:'off'|'good'|'error')=>{
 const reviews:unknown[]=[];
 let calls=0;
 const events=[];
 for await(const event of runAquaV2LocalModelFirst({question},{
  retrieve:()=>[],assessEvidence:async()=>[],verifyClaims:async()=>[],
  stream:async function*(){yield raw.call.rawResponse;},
  enableFinalClaimScopeAuditPilot:mode!=='off',
  auditFinalClaimScope:async ({claims,sources})=>{
   calls++;assert.equal(sources.length,0);
   assert.ok(claims.length>2);
   if(mode==='error')throw Error('SIMULATED_LOCAL_MODEL_UNAVAILABLE');
   return JSON.stringify({judgments:claims.map(c=>({
    claimId:c.claimId,classification:'source_excerpt',
    sourceId:'reviewed_fake_cited_source',quote:c.claimText,
   }))});
  },
  onFinalClaimScopeReview:item=>reviews.push(item),
 }))events.push(event);
 const final=events.find(e=>e.type==='result');
 assert.ok(final&&final.type==='result');
 assert.equal(events.filter(e=>e.type==='token').map(e=>e.text).join(''),final.text);
 return {calls,reviews,final};
};
const before=await run('off');
const after=await run('good');
const outage=await run('error');
assert.equal(before.calls,0);assert.equal(before.reviews.length,0);
for(const x of [after,outage]){
 assert.equal(x.calls,1);
 assert.equal(x.reviews.length,1);
 assert.equal(x.final.text,before.final.text,'passive audit must not change user answer');
 assert.deepEqual(x.final.citedSourceIds,before.final.citedSourceIds);
 const review=x.reviews[0] as ReturnType<typeof reviewAquaV2FinalClaimScope>;
 assert.equal(review.sourcePromotions,0);
 assert.equal(review.changesToUserAnswer,0);
 assert.equal(review.actionPermissionGranted,false);
 assert.equal(review.scientificApproval,false);
 assert.ok(review.numberOfUnverifiedStatements>0);
 assert.ok(review.items.every(i=>!i.checkedReviewedExcerptIds.length));
}
const fakeSource=reviewAquaV2FinalClaimScope(
 '建议至少 8–10 条成群饲养 [S1]。因此可以直接补鱼。',
 ['S1'],[{id:'S1',text:'温和群游鱼，建议至少 8–10 条成群饲养，并避免与大型捕食鱼混养。',reviewStatus:'reviewed'}],[],
 JSON.stringify({judgments:[
  {claimId:'c1',classification:'source_excerpt',sourceId:'S1',quote:'建议至少 8–10 条成群饲养'},
  {claimId:'c2',classification:'source_excerpt',sourceId:'S1',quote:'因此可以直接补鱼'},
 ]}));
assert.ok(fakeSource.items.some(i=>i.evidenceClass==='reviewed_exact_excerpt'));
assert.ok(fakeSource.items.some(i=>i.requiresIndependentReview&&i.checkedReviewedExcerptIds.length===0));
assert.equal(fakeSource.sourcePromotions,0);
console.log('AQUA_FINAL_CLAIM_SCOPE_RUNTIME_OFF_ON_OUTAGE_PASS',JSON.stringify({
 archivedGenuineQwen:1,modelCallsAdded:0,pilotHookCalls:2,
 answerUnchanged:true,noSourceUpgrade:true,parentM0:'FAILED',scientificApproval:false,
}));
