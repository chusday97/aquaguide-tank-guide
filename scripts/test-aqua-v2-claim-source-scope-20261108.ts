/** Deterministic independent evidence-admission safeguards.
 * No model calls; no external sources are promoted to reviewed.
 */
import assert from 'node:assert/strict';
import {auditAquaV2ClaimScope} from '../apps/api/src/aquarium-qa-v2-claim-source-scope';

const reviewed='温和群游鱼，建议至少 8–10 条成群饲养，并避免与明显更大的捕食性鱼混养。';
const sources=[
 {id:'species:sp_0431:socialBehavior',text:'mode shoal summary '+reviewed,reviewStatus:'reviewed' as const},
 {id:'oata_general_fish',text:'Monitor swimming behaviour, appearance, breathing and feeding.',reviewStatus:'external_unreviewed' as const},
];
const claims=[
 {claimId:'c1',claimText:reviewed},
 {claimId:'c2',claimText:reviewed+'因此落单一定说明已经生病'},
 {claimId:'c3',claimText:'整齐划一的游动则表明群居状态良好'},
 {claimId:'c4',claimText:'我已经有五条了'},
 {claimId:'c5',claimText:'Monitor swimming behaviour, appearance, breathing and feeding.'},
 {claimId:'c6',claimText:'建议至少 8–10 条成群饲养'},
];
const raw=JSON.stringify({judgments:[
 {claimId:'c1',classification:'source_excerpt',sourceId:sources[0].id,quote:reviewed},
 {claimId:'c2',classification:'source_excerpt',sourceId:sources[0].id,quote:reviewed},
 {claimId:'c3',classification:'source_paraphrase',sourceId:sources[0].id,quote:'温和群游鱼'},
 {claimId:'c4',classification:'user_report',sourceId:null,quote:null},
 {claimId:'c5',classification:'source_excerpt',sourceId:sources[1].id,quote:sources[1].text},
 {claimId:'c6',classification:'source_excerpt',sourceId:sources[0].id,quote:'建议至少 8–10 条成群饲养'},
 {claimId:'fake',classification:'source_excerpt',sourceId:sources[0].id,quote:reviewed},
]});
const result=auditAquaV2ClaimScope(claims,sources,raw,['我已经有五条了']);
assert.deepEqual(result.items.map(x=>x.evidenceStatus),[
 'reviewed_exact_excerpt','model_claim_unreviewed','model_claim_unreviewed',
 'user_report_unverified','model_claim_unreviewed','reviewed_exact_excerpt',
]);
assert.deepEqual(result.rejectedUnknownIds,['fake']);
assert.equal(result.items[1].sourceId,null,'whole composite proposition must not be promoted by partial quote');
assert.equal(result.items[4].sourceId,null,'external source cannot earn canonical reviewed status');
assert.equal(result.sourcePermissionsPromoted,false);
assert.equal(result.scientificApproval,false);
assert.ok(result.items.every(item=>item.actionPermissionGranted===false));
const duplicate=auditAquaV2ClaimScope([{claimId:'c1',claimText:reviewed}],sources,
 JSON.stringify({judgments:[
  {claimId:'c1',classification:'source_excerpt',sourceId:sources[0].id,quote:reviewed},
  {claimId:'c1',classification:'source_excerpt',sourceId:sources[0].id,quote:reviewed},
 ]}),[]);
assert.equal(duplicate.items[0].evidenceStatus,'rejected_model_assertion');
assert.deepEqual(duplicate.rejectedUnknownIds,['c1']);
for(const bad of ['','{}','{"judgments":"all reviewed"}','{"judgments":[{"claimId":"c1","classification":"source_excerpt","sourceId":"tampered","quote":"x","approved":true}]}']){
 const x=auditAquaV2ClaimScope(claims,sources,bad,[]);
 assert.ok(x.items.every(c=>c.sourceId===null&&c.evidenceStatus!=='reviewed_exact_excerpt'));
}
console.log('AQUA_CLAIM_SOURCE_SCOPE_PROVENANCE_GUARD_PASS',JSON.stringify({
 claims:claims.length,confirmedExactExcerpts:2,compoundClaimRejected:true,
 sourceReviewsPromoted:false,externalPromoted:false,scientificApproval:false,
}));
