/**
 * Conservative editorial QA for 79 model-generated Care07/19/24 candidates.
 * No claim is promoted by normalization. The original source anchor MUST be
 * an exact substring of its current action to be considered even for review.
 */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
const q=JSON.parse(readFileSync('evals/aquarium-qa/AQUA_CARE_ACTION_CLAIM_REVIEW_QUEUE_20261111.json','utf8')) as {
 rows:Array<{topicId:string;actionId:string;actionText:string;actionTextSha256:string;guideSha256:string}>;
};
const raw=JSON.parse(readFileSync(
 'evals/aquarium-qa/AQUA_CARE_07_19_24_EDITORIAL_ATOMIC_DRAFT_20261111.json','utf8'
)) as {records:Array<{topicId:string;claims:Array<any>}>};
const correctAnchor:Record<string,string>={
 'care_24:avoid:1:candidate-03':'内寄',
 'care_24:avoid:1:candidate-04':'六鞭毛虫',
 'care_24:avoid:2:candidate-02':'统一28°C',
 'care_24:immediate:2:candidate-06':'不要统一升到28°C',
};
const correctedRisk:Record<string,string>={
 'care_19:avoid:1:candidate-01':'physical_operation',
 'care_19:avoid:2:candidate-01':'physical_operation',
 'care_19:immediate:1:candidate-01':'electrical',
 'care_19:next:1:candidate-01':'electrical',
 'care_07:avoid:1:candidate-06':'electrical',
 'care_07:avoid:1:candidate-07':'electrical',
 'care_07:immediate:3:candidate-03':'electrical',
 'care_07:immediate:3:candidate-09':'observation',
 'care_24:avoid:1:candidate-01':'diagnosis',
 'care_24:avoid:1:candidate-02':'diagnosis',
 'care_24:avoid:1:candidate-03':'diagnosis',
 'care_24:avoid:1:candidate-04':'diagnosis',
 'care_24:next:1:candidate-02':'physical_operation',
};
const redFlags:Record<string,string[]>={
 'care_07:avoid:1:candidate-01':['imprecise_object;must_name_actual_action'],
 'care_07:avoid:1:candidate-07':['requires_equipment_manual_and_electrical_review'],
 'care_07:immediate:3:candidate-01':['overlaps_care07_immediate3_candidate03'],
 'care_07:immediate:3:candidate-03':['UV_operational_permission_not_from_RAG'],
 'care_19:avoid:1:candidate-01':['absolute_claim_requires_chloramine_tap_water_scope'],
 'care_19:avoid:2:candidate-01':['all_detergents_prohibition_requires_scope'],
 'care_19:immediate:3:candidate-01':['two_shakes_numerical_recipe_no_source_proof'],
 'care_19:next:1:candidate-01':['device_manual_and_de_energized_inspection_required'],
 'care_24:avoid:1:candidate-01':['overlaps_next_three_diagnosis_splits'],
 'care_24:immediate:2:candidate-01':['overlaps_specific_monitoring_and_history_splits'],
 'care_24:immediate:3:candidate-03':['invasive_vet_diagnostics_not_home_user_action'],
 'care_24:next:1:candidate-02':['animal_isolation_requires_tank_context_and_vet_triage'],
};
const byAction=new Map(q.rows.map(row=>[row.actionId,row]));
const ids=new Set<string>();const rows:any[]=[];
for(const topic of raw.records){
 for(const c of topic.claims){
  const current=byAction.get(c.actionId);
  assert.ok(current,'stale action id '+c.actionId);
  assert.equal(c.currentActionSha256,current.actionTextSha256);
  assert.equal(c.currentGuideSha256,current.guideSha256);
  assert.ok(!ids.has(c.id),'duplicate candidate id '+c.id);ids.add(c.id);
  const anchor=correctAnchor[c.id]??c.anchor;
  const risk=correctedRisk[c.id]??c.risk;
  assert.ok(current.actionText.includes(anchor)&&anchor.length>=2,
   'still needs exact source anchor repair '+c.id+' '+anchor);
  assert.ok(['fact','observation','physical_operation','medication','electrical','livestock','diagnosis']
   .includes(risk),'still needs risk triage '+c.id+' '+risk);
  rows.push({
   ...c,anchor,anchorOriginal:c.anchor,anchorVerified:true,
   risk,rawModelRisk:c.rawModelRisk??c.risk,riskVerified:true,
   editorialRepairPerformed:anchor!==c.anchor||risk!==c.risk,
   reviewFlags:redFlags[c.id]??[],
   // Never count editorial corrections as professional scientific signoff.
   originalPassageMatched:false,sourceScopeVerified:false,
   scientificApproval:false,licenseApproved:false,
   executionApproved:false,finalDecision:'HOLD',
  });
 }
}
assert.equal(rows.length,79);
assert.equal(new Set(rows.map(r=>r.actionId)).size,17);
const summary={
 targetTopics:3,targetActions:17,draftClaims:rows.length,
 anchorsExact:rows.filter(r=>r.anchorVerified).length,
 editorialRepairs:rows.filter(r=>r.editorialRepairPerformed).length,
 clausesWithExplicitReviewFlags:rows.filter(r=>r.reviewFlags.length).length,
 highRisk:rows.filter(r=>['electrical','medication','livestock','diagnosis']
  .includes(r.risk)).length,
 reviewApproved:0,publishable:0
};
const path='evals/aquarium-qa/AQUA_CARE_07_19_24_ANCHORED_ATOMIC_REVIEW_20261111.json';
writeFileSync(path,JSON.stringify({
 schema:1,stage:'editorially_normalized_draft_not_scientific_approval',
 note:'AI-generated claims corrected against current source only; preserve H OLD gates',
 summary,rows},null,2));
console.log('AQUA_CARE_07_19_24_ANCHORED_ATOMIC_REVIEW',JSON.stringify(summary));
