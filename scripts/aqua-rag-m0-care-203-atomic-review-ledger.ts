/**
 * Complete inventory / traceability for ALL 34 Care guides and 203 actions.
 * This is a pre-signoff audit queue, NOT scientific verification.
 * Care03 uses pre-existing human-readable 22 atomic claims; other guides are
 * mechanically segmented into draft clauses and require editorial normalization.
 */
import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {buildCareClaimReviewQueue} from './aqua-rag-m0-care-claim-review-queue';
const rows=buildCareClaimReviewQueue();
const availability=JSON.parse(readFileSync(
 'evals/aquarium-qa/AQUA_CARE_ORIGINAL_SOURCE_AVAILABILITY_20261111.json','utf8'
)) as {rows:Array<{sourceId:string;httpStatus:number|null;originalPageSha256:string|null;outcome:string}>};
const proofs=JSON.parse(readFileSync(
 'evals/aquarium-qa/AQUA_CARE03_ATOMIC_ORIGINAL_EXCERPT_PROOFS_20261111.json','utf8'
)) as {rows:Array<{claimId:string;actionId:string;claimZh:string;quotePresentInCurrentOriginal:boolean;
 shortQuote:string|null;reviewDecision:string;scopeWarning:string|null}>};
const triage=JSON.parse(readFileSync(
 'evals/aquarium-qa/AQUA_CARE03_ATOMIC_MACHINE_CLAIM_TRIAGE_20261111.json','utf8'
)) as {rows:Array<{claimId:string;machineVerdict:string;machineReason:string}>};
const sourceMap=new Map(availability.rows.map(s=>[s.sourceId,s]));
const machine=new Map(triage.rows.map(s=>[s.claimId,s]));
const care03=new Map<string,typeof proofs.rows>();
for(const c of proofs.rows){const all=care03.get(c.actionId)??[];all.push(c);care03.set(c.actionId,all);}
const priority=new Set(['care_03','care_07','care_19','care_24']);
const classify=(text:string)=>{
 const reasons:string[]=[];
 if(/(?:用药|抗生素|驱虫|药浴|除藻剂|消毒剂|杀藻|药物|人用药)/u.test(text))
  reasons.push('chemical_or_treatment_permission');
 if(/(?:加鱼|入鱼|放鱼|混养|引入新鱼|新增鱼)/u.test(text))
  reasons.push('stocking_rule_permission');
 if(/(?:电源|通电|断电|插头|滤桶|加热棒|UV|紫外)/iu.test(text))
  reasons.push('electrical_or_equipment_permission');
 if(/(?:水温|升温|降温|固定.*天|[0-9]+%|摄氏|°C|mg\/L|ppm)/iu.test(text))
  reasons.push('quantitative_or_temperature_scope');
 if(/(?:绝对|必须|一律|确保|完全|仅凭|固定)/u.test(text))
  reasons.push('absolute_or_universal_wording_review');
 return reasons.length?reasons:['ordinary_care_scope_review'];
};
const splitDraft=(raw:string)=>{
 const candidate=raw.split(/[：:；;。]/u).map(x=>x.trim()).filter(Boolean);
 // This is a mechanical editorial unit, not a finished clinical claim.
 return candidate.length?candidate:[raw];
};
const out=rows.map(item=>{
 const atomic=care03.get(item.actionId);
 const clauses=atomic&&atomic.length
  ?atomic.map(c=>({
   id:c.claimId,text:c.claimZh,segmentation:'preexisting_editorial_atomic',
   currentOriginalShortQuoteFound:c.quotePresentInCurrentOriginal,
   originalShortQuote:c.shortQuote,
   machineCandidateVerdict:machine.get(c.claimId)?.machineVerdict??'not_run',
   scienceReviewer:null,scienceReviewedAt:null,
   finalDecision:'HOLD' as const,
  }))
  :splitDraft(item.actionText).map((text,i)=>({
    id:item.actionId+':draft-fragment-'+(i+1),text,
    segmentation:'mechanical_draft_requires_editorial_rewrite',
    currentOriginalShortQuoteFound:false,
    originalShortQuote:null,
    machineCandidateVerdict:'not_run',
    scienceReviewer:null,scienceReviewedAt:null,
    finalDecision:'HOLD' as const,
   }));
 return{
  topicId:item.topicId,actionId:item.actionId,kind:item.kind,
  actionTextSha256:item.actionTextSha256,guideSha256:item.guideSha256,
  sourceCandidateIds:item.bindingRefs.map(r=>r.sourceId),
  sourceAvailability:item.bindingRefs.map(ref=>{
   const s=sourceMap.get(ref.sourceId);
   return{sourceId:ref.sourceId,reachable:Boolean(s?.originalPageSha256&&s.httpStatus===200),
    pageSha256:s?.originalPageSha256??null};
  }),
  evidenceRights:'not_approved',scientificSignoff:'not_approved',
  executionApproval:item.executionStatus==='review_required'
   ?'needs_extra_independent_permission':'not_granted_by_care_review',
  priorityBatch:priority.has(item.topicId),
  riskReviewReasons:classify(item.actionText),
  draftAtomicClauses:clauses,
  finalActionDecision:'HOLD' as const,
 };
});
const summary={
 topics:new Set(out.map(r=>r.topicId)).size,
 actions:out.length,
 draftClauses:out.reduce((n,r)=>n+r.draftAtomicClauses.length,0),
 preExistingEditorialAtomicClauses:out.reduce((n,r)=>n+r.draftAtomicClauses
  .filter(c=>c.segmentation==='preexisting_editorial_atomic').length,0),
 mechanicallySplitRequireEditor:out.reduce((n,r)=>n+r.draftAtomicClauses
  .filter(c=>c.segmentation==='mechanical_draft_requires_editorial_rewrite').length,0),
 actionsWithReachableSource:out.filter(r=>r.sourceAvailability.some(s=>s.reachable)).length,
 unreviewedActions:out.filter(r=>r.finalActionDecision==='HOLD').length,
 actionsRequiringChemicalReview:out.filter(r=>r.riskReviewReasons.includes('chemical_or_treatment_permission')).length,
 actionsRequiringStockingReview:out.filter(r=>r.riskReviewReasons.includes('stocking_rule_permission')).length,
 actionsRequiringElectricalReview:out.filter(r=>r.riskReviewReasons.includes('electrical_or_equipment_permission')).length,
 priorityActions:out.filter(r=>r.priorityBatch).length,
 reviewedAndPermittedActions:0,
};
assert.equal(summary.topics,34);assert.equal(summary.actions,203);
assert.equal(summary.preExistingEditorialAtomicClauses,22);
assert.equal(summary.unreviewedActions,203);
const path='evals/aquarium-qa/AQUA_CARE_203_ACTION_ATOMIC_REVIEW_LEDGER_20261111.json';
writeFileSync(path,JSON.stringify({schema:1,
 stage:'complete_claim_inventory_pre_scientific_review',
 sourceVersionNote:'sha256 is original-page availability, not per-claim support',
 perActionStatus:'HOLD',summary,rows:out},null,2));
const md=[
 '# Aqua 34 topics / 203 actions: complete claim-level review ledger (2026-11-11)',
 '',
 '**This inventory is NOT a professional scientific audit or permission to execute a Care step.**',
 '',
 '| Gate | Count |','|---|---:|',
 ...Object.entries(summary).map(([k,v])=>'| '+k+' | '+v+' |'),
 '',
 'Care03 has 22 preexisting editorial atomic claims and fresh original-page short-quote checks.',
 'The remaining subclauses are machine-separated draft fragments and MUST be edited into independent scientific propositions before anyone can sign them.',
 'Unreviewed sources and license-pending external pages must remain non-authoritative; page HTTP200 does not confer source-to-claim entailment.',
 'Every action is still HOLD. Chemical doses, stocking, and electrical maintenance also require independent operation permissions after content signoff.',
 '',
 'Review priorities: care_03 new tank; care_07 green water; care_19 filter; care_24 unusual stool.',
 '',
 'Structured per-action ledger: '+path,
];
writeFileSync('evals/aquarium-qa/AQUA_CARE_203_ACTION_ATOMIC_REVIEW_LEDGER_20261111.md',md.join('\n')+'\n');
console.log('AQUA_CARE_203_ATOMIC_AUDIT_INVENTORY',JSON.stringify(summary));
