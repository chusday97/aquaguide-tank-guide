/**
 * LOCAL: deterministic Care action source/claim review queue.
 * Candidate reference binding is NOT source quote entailment or action approval.
 */
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {careTopicsData} from '../src/data/careTopicsData';
import {getCareActionEvidence} from '../src/data/careEvidence';
import {careGuideVersionManifest} from '../src/data/careGuideVersionManifest.generated';

const hash=(s:string)=>createHash('sha256').update(s,'utf8').digest('hex');
export type CareClaimAuditRow={
 topicId:string;topicTitle:string;category:string;guideSha256:string;
 actionId:string;kind:string;actionText:string;actionTextSha256:string;
 bindingStatus:'explicit_candidate'|'stale_candidate'|'heuristic_candidate';
 contentReview:'reviewed'|'draft';executionStatus:'executable'|'review_required';
 bindingRefs:Array<{
  sourceId:string;title:string;publisher:string;url:string;
  sourceDescription:string;sourceRecordReview:'reviewed'|'draft';
  originalPassage:string|null;sourceSnapshotSha256:string|null;
  exactQuoteVerified:false;licenseReview:'pending';
 }>;
 decision:'HOLD';
 missing:string[];
};
export const buildCareClaimReviewQueue=():CareClaimAuditRow[]=>{
 const rows:CareClaimAuditRow[]=[];
 for(const topic of careTopicsData){
  const manifest=careGuideVersionManifest[topic.id as keyof typeof careGuideVersionManifest];
  if(!manifest?.textSha256)throw Error('AQUA_CARE_GUIDE_VERSION_MISSING_'+topic.id);
  for(const entry of getCareActionEvidence(topic)){
   if(!entry.id||!entry.text||!entry.citations.length)
    throw Error('AQUA_CARE_ACTION_BINDING_MISSING_'+entry.id);
   const refs=entry.citations.map(ref=>({
    sourceId:ref.id,title:ref.title,publisher:ref.publisher,url:ref.url,
    sourceDescription:ref.supports,sourceRecordReview:ref.reviewStatus,
    originalPassage:null,sourceSnapshotSha256:null,
    exactQuoteVerified:false as const,licenseReview:'pending' as const,
   }));
   rows.push({
    topicId:topic.id,topicTitle:topic.title,category:topic.category,
    guideSha256:manifest.textSha256,actionId:entry.id,kind:entry.kind,
    actionText:entry.text,actionTextSha256:hash(entry.text.trim()),
    bindingStatus:entry.bindingStatus,contentReview:entry.reviewStatus,
    executionStatus:entry.executionStatus,bindingRefs:refs,decision:'HOLD',
    missing:['original_source_passage','passage_entailment_review',
      'license_scope','independent_signoff','source_text_snapshot'],
   });
  }
 }
 return rows.sort((a,b)=>a.topicId.localeCompare(b.topicId)||a.actionId.localeCompare(b.actionId));
};
export const summarizeCareClaimReviewQueue=(rows:CareClaimAuditRow[])=>{
 const count=(check:(row:CareClaimAuditRow)=>boolean)=>rows.filter(check).length;
 return{
  topics:new Set(rows.map(row=>row.topicId)).size,actions:rows.length,
  explicitBindings:count(row=>row.bindingStatus==='explicit_candidate'),
  staleBindings:count(row=>row.bindingStatus==='stale_candidate'),
  heuristicBindings:count(row=>row.bindingStatus==='heuristic_candidate'),
  sourceLinkedActions:count(row=>row.bindingRefs.length>0),
  draftActions:count(row=>row.contentReview==='draft'),
  independentScienceSigned:0,exactPassageClaimsVerified:0,
  extraOperationReviewRequired:count(row=>row.executionStatus==='review_required'),
  directlyPublishableActions:0,
  distinctCandidateSources:new Set(rows.flatMap(row=>row.bindingRefs.map(ref=>ref.sourceId))).size,
 };
};
if(process.argv[1]?.endsWith('aqua-rag-m0-care-claim-review-queue.ts')){
 const rows=buildCareClaimReviewQueue(),summary=summarizeCareClaimReviewQueue(rows);
 const dir='evals/aquarium-qa/';
 writeFileSync(dir+'AQUA_CARE_ACTION_CLAIM_REVIEW_QUEUE_20261111.json',
  JSON.stringify({schema:1,stage:'source_and_claim_audit_not_public_answer',
   independentScientificReview:false,summary,rows},null,2));
 const priority=['care_03','care_07','care_19','care_24'];
 const batch=priority.map(id=>{
  const items=rows.filter(row=>row.topicId===id);
  return {id,title:items[0]?.topicTitle??'not_found',actions:items.length,
   sources:new Set(items.flatMap(item=>item.bindingRefs.map(ref=>ref.sourceId))).size,
   extraApproval:items.filter(item=>item.executionStatus==='review_required').length};
 });
 const markdown=[
  '# Aqua Care 34/203 source-to-claim review queue (2026-11-11)',
  '',
  '**Scientific admission: 0. Source binding does not verify claims or authorize operations.**',
  '',
  '| Gate | Count |','|---|---:|',
  ...Object.entries(summary).map(([key,val])=>'| '+key+' | '+val+' |'),
  '',
  '## Review batches selected from real unanswered domains',
  '| Care | Topic | Actions | Candidate sources | Extra operation approval |',
  '|---|---|---:|---:|---:|',
  ...batch.map(r=>'| '+r.id+' | '+r.title+' | '+r.actions+' | '+r.sources+' | '+r.extraApproval+' |'),
  '',
  '## Exact admission contract',
  '1. Binding source IDs to current action text is a candidate relationship, not proof of passage support.',
  '2. Retrieve immutable original passage and snapshot SHA, then verify wording, applicable species/tank scope, and licensing.',
  '3. Independently decide if each Chinese claim is entailed by its original passage; record reviewer, date, and risk tier.',
  '4. Only after independent review may factual passage claims enter direct RAG. Medication, stocking and wet electrical work require separate deterministic authority.',
  '5. On any guide/content SHA change, fail closed until review is refreshed.',
  '',
  'Complete structured queue: AQUA_CARE_ACTION_CLAIM_REVIEW_QUEUE_20261111.json',
 ].join('\n');
 writeFileSync(dir+'AQUA_CARE_ACTION_CLAIM_REVIEW_QUEUE_20261111.md',markdown+'\n');
 console.log('AQUA_CARE_CLAIM_QUEUE',JSON.stringify({summary,priority:batch}));
}
