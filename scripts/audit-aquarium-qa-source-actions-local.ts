import assert from 'node:assert/strict';
import fs from 'node:fs';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {careGuideVersionManifest} from '../src/data/careGuideVersionManifest.generated';

// This audit is objective provenance + exact textual reuse, NOT an LLM
// entailment judgment or a professional scientific source approval.
const units=new Map(canonicalAquariumRetrievalIndex.map(x=>[x.id,x]));
const prompts=JSON.parse(fs.readFileSync('evaluation/product/aquarium-qa-keeper-value20-local.v1.json','utf8')).rows;
assert.equal(prompts.length,20,'baseline must still include all 20 author-selected cases');
const records=[];
const reviewQueue:Array<{questionId:string;risk:string;action:string;reviewCategory:string;candidateSources:Array<{id:string;passage:string}>;reviewStatus:'pending_human_claim_check';technicalClauseTrace?:'bounded_source_anchor_pass';technicalSpeciesScope?:'bounded_species_scope_guard_pass';technicalUrgentSafetyScope?:'bounded_uncited_safety_guard_pass';externalCandidateUrls?:string[]}>=[];
for(const item of prompts){
 const answer=await answerAquariumQuestion({question:item.question},{
  runtimeRunner:async query=>{
   const runtime=await runAquariumExternalEvidenceRuntime(query,async()=>[]);
   return{runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,requiredTier:null,searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null}};
  },generator:async()=>{throw Error('offline-evaluation-only')},knowledgeGapRecorder:async()=>undefined,
 });
 const cited=answer.grounding.canonicalUnitIds;
 const invalidIds=cited.filter(id=>!units.has(id));
 const staleGuideIds=cited.filter(id=>{
  const unit=units.get(id);
  if(!unit?.metadata.careGuideId)return false;
  const manifest=careGuideVersionManifest[unit.metadata.careGuideId as keyof typeof careGuideVersionManifest];
  return !manifest||unit.metadata.careGuideTextSha256!==manifest.textSha256;
 });
 const actionsText=(answer.answer.split('下一步：')[1]??'').split(/追问(?:（可选）)?：/u)[0].trim();
 const actionLines=actionsText.split('\n').map(x=>x.trim()).filter(x=>x.startsWith('• ')).map(x=>x.slice(2).trim());
 if(!actionLines.length&&actionsText)actionLines.push(actionsText.trim());
 const exactActionTexts=actionLines.filter(step=>cited.some(id=>units.get(id)?.content.trim()===step));
 const sourceKind=answer.answerMode==='kb_answer'
   ? cited.length?'cited_units_entailment_not_yet_judged':'kb_answer_without_citations'
   : answer.answerMode==='safe_guidance'?'uncited_safe_guidance'
     : answer.answerMode===null?'uncited_or_partially_cited_preliminary'
       :answer.answerMode;
 const requiresEntailmentReview=actionLines.length-exactActionTexts.length;
 const careCandidates=cited.filter(id=>id.startsWith('care:'));
 const speciesCandidates=cited.filter(id=>id.startsWith('species:'));
 const reviewCategories:string[]=[];
 for(const action of actionLines){
   if(cited.some(id=>units.get(id)?.content.trim()===action))continue;
   // Cite provenance ≠ source actually supports this sentence. A species
   // behavior fact is not an authority for reproduction troubleshooting.
   const category=careCandidates.length?'care_paraphrase_entailment_open'
     :speciesCandidates.length
       ?item.id==='K01'&&/群游数量建议不是混养许可/u.test(action)
         ?'species_fact_scope_warning_not_care_action'
         :'species_behavior_not_breeding_action_authority'
       :answer.suggestedActions.some(a=>a.type==='open_compatibility')
         ?'deterministic_workflow_not_care_evidence'
         :answer.answerMode==='safe_guidance'
           ?'uncited_urgent_safety_action'
           :'uncited_preliminary_observation';
   reviewCategories.push(category);
   reviewQueue.push({
     questionId:item.id,risk:answer.risk,action,
     reviewCategory:category,
     candidateSources:cited.slice(0,6).map(id=>({id,passage:units.get(id)?.content.slice(0,620)??''})),
     reviewStatus:'pending_human_claim_check',
   });
 }

 records.push({
  id:item.id,question:item.question,risk:answer.risk,answerMode:answer.answerMode,
  sourceKind,citedUnitIds:cited,invalidIds,staleGuideIds,
  actionLineCount:actionLines.length,exactCitedActionCount:exactActionTexts.length,
  needsIndependentActionEntailmentCheck:requiresEntailmentReview,
  reviewCategories,
  sourceAdmission:invalidIds.length||staleGuideIds.length?'provenance_failure'
   :cited.length?'current_index_reference_only':'no_current_canonical_claim',
 });
}

 // Source-clause check report is a separate local gate. Only mark a line
 // when the *exact current response* and all cited source anchors match.
 // Do not mistake this for professional approval or generalized NLI.
 const technicalTracePath='evaluation/product/aquarium-qa-care-paraphrase10-local.v1.json';
 let technicalTraced=0;
 if(fs.existsSync(technicalTracePath)){
   const trace=JSON.parse(fs.readFileSync(technicalTracePath,'utf8')) as {
     records:Array<{questionId:string;userFacingAction:string;sourceClauses:Array<{id:string;anchor:string}>}>;
   };
   for(const item of trace.records){
     const live=reviewQueue.find(x=>x.questionId===item.questionId
       && x.action===item.userFacingAction
       && x.reviewCategory==='care_paraphrase_entailment_open');
     const record=records.find(x=>x.id===item.questionId);
     if(!live||!record)continue;
     const allClausesValid=item.sourceClauses.length>0&&item.sourceClauses.every(clause=>{
       const unit=units.get(clause.id);
       const guideId=clause.id.split(':')[1] as keyof typeof careGuideVersionManifest;
       return record.citedUnitIds.includes(clause.id)&&unit
         &&unit.content.includes(clause.anchor)
         &&unit.metadata.careGuideTextSha256===careGuideVersionManifest[guideId]?.textSha256;
     });
     if(!allClausesValid)continue;
     live.technicalClauseTrace='bounded_source_anchor_pass';
     technicalTraced+=1;
   }
 }

 // The species-fact report is a separate check of the question/answer
 // boundary, never a scientific review of breeding cause or intervention.
 const speciesScopePath='evaluation/product/aquarium-qa-species-action9-local.v1.json';
 let speciesScopeTraced=0;
 if(fs.existsSync(speciesScopePath)){
   const scoped=JSON.parse(fs.readFileSync(speciesScopePath,'utf8')) as {
    rows:Array<{questionId:string;action:string;reviewedSpeciesFacts:string[];actionRole:string}>;
   };
   assert.equal(scoped.rows.length,9,'expected 8 breeding observations plus 1 species-profile scope warning');
   for(const item of scoped.rows){
     const live=reviewQueue.find(x=>x.questionId===item.questionId&&x.action===item.action);
     const record=records.find(x=>x.id===item.questionId);
     assert.ok(live&&record,'species-only action changed without scope re-review: '+item.questionId);
     assert.ok(item.reviewedSpeciesFacts.length>0,'no source role provenance');
     assert.ok(item.reviewedSpeciesFacts.every(id=>record.citedUnitIds.includes(id)
       &&units.get(id)?.metadata.authorityUse==='direct_answer'));
     assert.ok(item.questionId==='K01'
       ?live.reviewCategory==='species_fact_scope_warning_not_care_action'
        &&item.actionRole==='limits_of_species_fact_not_a_care_prescription'
       :live.reviewCategory==='species_behavior_not_breeding_action_authority'
        &&item.actionRole==='conditional_keeper_observation_or_safety_triage');
     live.technicalSpeciesScope='bounded_species_scope_guard_pass';
     speciesScopeTraced+=1;
   }
 }
// Five urgent actions are conditional safety language, not retrieval
// evidence. Cross-check their current actual text and retain PUBLIC
// background URLs as REVIEW CANDIDATES, never generated citations.
const safetyPath='evaluation/product/aquarium-qa-urgent-safety5-local.v1.json';
let urgentSafetyTraced=0;
if(fs.existsSync(safetyPath)){
 const safety=JSON.parse(fs.readFileSync(safetyPath,'utf8')) as {
  rows:Array<{questionId:string;action:string;supportCandidates:string[];
   userVisibleGrounding:string;reviewStatus:string;externalSourceAdmission:string}>;
 };
 assert.equal(safety.rows.length,5,'five urgently scoped safety actions expected');
 for(const item of safety.rows){
  const live=reviewQueue.find(x=>x.questionId===item.questionId&&x.action===item.action);
  const record=records.find(x=>x.id===item.questionId);
  assert.ok(live&&record,'urgent safety action changed without review: '+item.questionId);
  assert.equal(live.reviewCategory,'uncited_urgent_safety_action');
  assert.equal(record.citedUnitIds.length,0,'do not treat unsigned urgent precautions as canonical evidence');
  assert.equal(item.userVisibleGrounding,'none_safe_guidance');
  assert.equal(item.reviewStatus,'pending_human_claim_check');
  assert.equal(item.externalSourceAdmission,'not_admitted');
  assert.ok(item.supportCandidates.length>=1&&item.supportCandidates.every(url=>/^https:\/\//.test(url)));
  live.technicalUrgentSafetyScope='bounded_uncited_safety_guard_pass';
  live.externalCandidateUrls=item.supportCandidates;
  urgentSafetyTraced+=1;
 }
}
const summary={
 total:records.length,invalidCitations:records.filter(x=>x.invalidIds.length).length,
 staleGuideCitations:records.filter(x=>x.staleGuideIds.length).length,
 repliesWithNoCanonicalCitation:records.filter(x=>!x.citedUnitIds.length).length,
 exactlyReusedCitedGuideActions:records.reduce((n,x)=>n+x.exactCitedActionCount,0),
 actionsStillRequiringIndependentEntailmentReview:records.reduce((n,x)=>n+x.needsIndependentActionEntailmentCheck,0),
 careParaphrasesWithBoundedSourceClauseTrace:technicalTraced,
 speciesActionsWithBoundedSourceScope:speciesScopeTraced,
 urgentSafetyActionsWithBoundedScope:urgentSafetyTraced,
 actionReviewBreakdown:Object.fromEntries(
   [...new Set(reviewQueue.map(x=>x.reviewCategory))].map(category=>[
     category,reviewQueue.filter(x=>x.reviewCategory===category).length,
   ])
 ),

 conservativeOpenCases:records.filter(x=>x.id==='F02'||x.id==='P01').map(x=>({id:x.id,sourceAdmission:x.sourceAdmission})),
};
const output={kind:'local_source_provenance_and_textual_action_audit',date:'2026-11-01',
 methodologicalLimit:'Exact copied source steps and current SHA prove provenance only. Bounded source clause anchors for Care paraphrases verify that scoped phrases exist in actually cited current units, NOT full semantic inference or independent professional signoff. Species-only actions are separately classified as conditional observations versus a Compatibility scope warning; the bounded species-source scope guard checks this distinction without proving reproduction facts. Urgent symptom precautions have separately scoped uncited first-action checks and publisher URLs as NOT-ADMITTED review candidates; they are not demonstrated evidence-grounded answers. All reviewQueue entries remain pending_human_claim_check. The prompts are authored cases, not verified forum posts. Real model and network are disabled.',summary,records,reviewQueue};
const path='evaluation/product/aquarium-qa-source-action-audit-local.v1.json';
fs.writeFileSync(path,JSON.stringify(output,null,2)+'\n');
assert.equal(summary.invalidCitations,0,'every citation ID must exist in the current runtime index');
assert.equal(summary.staleGuideCitations,0,'every cited Guide unit must match current text SHA');
assert.equal(reviewQueue.length,summary.actionsStillRequiringIndependentEntailmentReview,'each unresolved action needs a review-queue entry');
assert.ok(reviewQueue.every(x=>x.reviewStatus==='pending_human_claim_check'),'automated match must never grant expert review');
assert.ok(technicalTraced<=reviewQueue.filter(x=>x.reviewCategory==='care_paraphrase_entailment_open').length);
assert.ok(speciesScopeTraced<=9,'species scope guard is bounded to observed nine entries');
assert.ok(urgentSafetyTraced<=5,'urgent safety guard bounded to five currently observed actions');
assert.deepEqual(summary.conservativeOpenCases.map(x=>x.sourceAdmission),['no_current_canonical_claim','no_current_canonical_claim'],'do not turn F02/P01 into made-up citations');
for(const id of ['S01','S02']){
 const record=records.find(x=>x.id===id);
 assert.equal(record?.citedUnitIds.length,id==='S01'?4:3,'two repaired questions cite only necessary current Guide evidence');
 assert.equal(record?.exactCitedActionCount,2,'two repaired steps must be exact current cited actions');
}
console.log('SOURCE_ACTION_PROVENANCE_AUDIT='+JSON.stringify(summary));
console.log('REPORT='+path);
console.log('SOURCE_ACTION_PROVENANCE_GATE=PASS; remaining semantic entailment and expert review NOT passed');
