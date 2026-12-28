/**
 * LOCAL ONLY: stage source facts separately from physical-action authority.
 * An original-page exact quote is a fact candidate, not a scientific signoff.
 * There is no runtime website fetch, and expired/mismatched snapshots fail closed.
 */
import {readFileSync,existsSync} from 'node:fs';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {retrieveStagedCareSourceCandidates,type StagedCareSource}
 from './aqua-rag-m0-staged-care-sources';
import type {AquaQuestionIntent} from './aqua-rag-m0-question-intent';

type SnapshotRow={
 stagedSourceId:string;sourceUrl:string;excerpt:string;
 rawSourceSha256:string|null;exactQuoteMatched:boolean;
 responseStatus:number;retrievedAt:string;
 humanScientificSignoff:false;licenseForProduct:false;
 actionPermission:false;
};
type Snapshot={records:SnapshotRow[];expertVerified:false;licensedForProduct:false};
export type LocalStagedFact={
 source:StagedCareSource;excerptStatus:'original_quote_matched_expert_pending';
 originalPageSha256:string;factText:string;readOnlyCheck:string;
 professionalSignoff:false;productLicenseApproved:false;operationAuthorized:false;
};
const snapshotPath=new URL(
 '../evals/aquarium-qa/AQUA_STAGED_CARE_SHORT_QUOTE_AUDIT_20261111.json',import.meta.url,
);// Runtime audit rotates outside the Vite hot-reload workspace. The
// checked-in audit remains only an initial local diagnostic fallback.
const runtimeSnapshotPath=join(homedir(),'Library','Application Support','AquaGuide','rag-care-short-quotes.json');

export const selectLocalStagedCareFact=(
 question:string,intent:AquaQuestionIntent,
 options:{snapshot?:Snapshot;nowMs?:number;maxAgeMs?:number;requireQuestionAnchor?:boolean;requireDirectFactAnchor?:boolean}={},
):LocalStagedFact|null=>{
 let snapshot=options.snapshot;
 if(!snapshot){
  try{
   const current=existsSync(runtimeSnapshotPath)?runtimeSnapshotPath:snapshotPath;
   snapshot=JSON.parse(readFileSync(current,'utf8')) as Snapshot;
  }catch{return null;} // corrupted runtime proof must fail closed
 }
 if(!snapshot||snapshot.expertVerified!==false||snapshot.licensedForProduct!==false
  ||!Array.isArray(snapshot.records))return null;
 const now=options.nowMs??Date.now(),maxAgeMs=options.maxAgeMs??72*60*60*1000;
 for(const source of retrieveStagedCareSourceCandidates(question,intent)){  // Factual follow-ups require a source topic in the CURRENT user text.
  // A Qwen planner can otherwise invent broad targets and make an unrelated
  // stool question look like lighting/cycling evidence (observed live).
  if(options.requireQuestionAnchor
   &&!source.eligibilityTags.some(tag=>tag.length>=2&&question.includes(tag)))continue;  // The zero-model fast path requires a distinctive CURRENT question term
  // in the *source-backed fact*, not merely a broad guide category. A user
  // mentioning '新缸' while asking about fish symptoms must not see a
  // fabricated nitrogen-cycle citation.
  if(options.requireDirectFactAnchor&&!source.eligibilityTags.some(tag=>
   tag.length>=3&&question.includes(tag)&&source.factualStatementZh.includes(tag)))continue;
  const row=snapshot.records.find(x=>x.stagedSourceId===source.id);
  if(!row||row.sourceUrl!==source.url||row.excerpt!==source.excerpt
   ||row.responseStatus!==200||!row.exactQuoteMatched
   ||row.humanScientificSignoff!==false||row.licenseForProduct!==false
   ||row.actionPermission!==false
   ||!row.rawSourceSha256||!/^[a-f0-9]{64}$/u.test(row.rawSourceSha256))continue;
  const fetched=Date.parse(row.retrievedAt);
  if(!Number.isFinite(fetched)||fetched>now||now-fetched>maxAgeMs)continue;
  if(!source.url.startsWith('https://')
   ||!source.factualStatementZh||!source.readOnlyCheckZh
   ||source.actionPermission!==false||source.expertSigned!==false
   ||source.licenseReview!=='pending')continue;
  // Existing source-specific scope (e.g. not_stocking_authority) must be
  // respected. The factual excerpt never licenses any action in any task.
  return{
   source,excerptStatus:'original_quote_matched_expert_pending',
   originalPageSha256:row.rawSourceSha256,
   factText:source.factualStatementZh,readOnlyCheck:source.readOnlyCheckZh,
   professionalSignoff:false,productLicenseApproved:false,operationAuthorized:false,
  };
 }
 return null;
};
