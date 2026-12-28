/**
 * Document-first adapter over Aqua's EXISTING independently audited original
 * publisher excerpt ledger. Unlike per-question fact retrieval, this reads
 * the entire source corpus with no question, species, topic or phrase keys.
 *
 * Authority: a bounded original quote and page snapshot identity is checked;
 * not an expert scientific review, reuse license, or action permission.
 * Entries marked HOLD are never promoted to independently audited passages.
 */
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import type {AquaOriginalDocument,AquaVerifiedSnapshot}
 from './aqua-rag-m0-document-first-shadow';

type RawObject=Record<string,unknown>;
const object=(x:unknown):x is RawObject=>
 Boolean(x&&typeof x==='object'&&!Array.isArray(x));
const sha=(s:string)=>createHash('sha256').update(s).digest('hex');
const exactly=()=>({documents:[] as AquaOriginalDocument[],
 verifiedSnapshots:[] as AquaVerifiedSnapshot[],onHold:0,
 sourceUse:'audited_original_excerpt_expert_and_license_pending' as const});
export const buildAquaAuditedExcerptCorpus=(
 rawStage:string,rawAudit:string,
)=>{
 const out=exactly();
 let stage:RawObject,audit:RawObject;
 try{stage=JSON.parse(rawStage);audit=JSON.parse(rawAudit);}
 catch{return out;}
 if(!object(stage)||!object(audit)
  ||stage.type!=='PROFESSIONAL_PROBLEM_CANDIDATES_NOT_APPROVED'
  ||audit.type!=='ORIGINAL_RELATION_BOUNDED_NOT_EXPERT_SIGNED'
  ||audit.schemaVersion!==1
  ||audit.stageSourceSha256!==sha(rawStage)
  ||!Array.isArray(stage.cases)||!Array.isArray(audit.reviewedCases)
  ||stage.cases.length!==audit.reviewedCases.length
  ||!Array.isArray(stage.sourceSnapshots)
  ||!Array.isArray(audit.sourceSnapshots)
  ||JSON.stringify(stage.sourceSnapshots)!==JSON.stringify(audit.sourceSnapshots)
  ||!object(stage.permissions)
  ||stage.permissions.sourceFacts!=='PENDING_INDEPENDENT_REVIEW'
  ||stage.permissions.physicalActions!=='HOLD'
  ||audit.actionPermission!=='HOLD_INDEPENDENT_AUTHORIZATION'
  ||audit.expertScientificSignoff!==false
  ||audit.copyrightPermission!=='PENDING_REVIEW')return out;
 const sources=new Map<string,string>();
 for(const row of stage.sourceSnapshots){
  if(!object(row)||typeof row.url!=='string'
   ||typeof row.sha256!=='string'||!row.url.startsWith('https://')
   ||!/^[a-f0-9]{64}$/u.test(row.sha256)
   ||sources.has(row.url))return exactly();
  sources.set(row.url,row.sha256);
 }
 const checked=new Map<string,RawObject>();
 for(const row of audit.reviewedCases){
  if(!object(row)||typeof row.caseId!=='string'
   ||checked.has(row.caseId))return exactly();
  checked.set(row.caseId,row);
 }
 const used=new Set<string>();
 for(const raw of stage.cases){
  if(!object(raw)||typeof raw.id!=='string'||used.has(raw.id)
   ||!object(raw.source)||!Array.isArray(raw.candidateCauses)
   ||!Array.isArray(raw.authorizedOperations)
   ||raw.authorizedOperations.length!==0
   ||raw.reviewStatus!=='STAGED_NOT_SCIENTIFICALLY_APPROVED')return exactly();
  used.add(raw.id);
  const report=checked.get(raw.id);
  if(!report||!Array.isArray(report.originalEvidenceDecisions)
   ||report.originalEvidenceDecisions.length!==raw.candidateCauses.length
   ||report.url!==raw.source.url
   ||report.originalHtmlSha256!==raw.source.originalHtmlSha256
   ||report.publisher!==raw.source.publisher
   ||report.expertSigned!==false
   ||report.authorisedPhysicalActions!==false
   ||report.actionCandidatesHold!== (Array.isArray(raw.actionCandidatesHold)?
      raw.actionCandidatesHold.length:NaN)
   ||sources.get(report.url as string)!==report.originalHtmlSha256)return exactly();
  const evidence=new Map<string,RawObject>();
  for(const v of raw.candidateCauses){
   if(!object(v)||typeof v.id!=='string'||evidence.has(v.id)
    ||typeof v.shortOriginalExcerpt!=='string')return exactly();
   evidence.set(v.id,v);
  }
  const reviewIds=new Set<string>();
  for(const d of report.originalEvidenceDecisions){
   if(!object(d)||typeof d.evidenceId!=='string'
    ||reviewIds.has(d.evidenceId))return exactly();
   reviewIds.add(d.evidenceId);
   const e=evidence.get(d.evidenceId);
   if(!e)return exactly();
   if(d.status==='HOLD_UNREVIEWED_OR_NOT_CAUSAL'){
    out.onHold++;continue;
   }
   if(d.status!=='SOURCE_RELATION_BOUNDED_EXPERT_PENDING'
    ||typeof d.originalExcerpt!=='string'
    ||d.originalExcerpt!==e.shortOriginalExcerpt
    ||typeof d.sourceShortQuoteSha256!=='string'
    ||sha(d.originalExcerpt)!==d.sourceShortQuoteSha256
    ||typeof d.originalRelation!=='string'
    ||!d.originalExcerpt.toLowerCase().includes(d.originalRelation.toLowerCase())
    ||typeof d.boundedZh!=='string'
    ||typeof d.visibleCondition!=='string'
    ||d.expertSigned!==false
    ||d.actionPermission!==false||d.licenseReviewed!==false)return exactly();
   // Preserve the English ORIGINAL, not any manually written boundedZh.
   const id='audited-excerpt:'+d.evidenceId;
   const data: AquaOriginalDocument={
    id,publisher:report.publisher as string,url:report.url as string,
    rawText:d.originalExcerpt,textSha256:sha(d.originalExcerpt),
   };
   out.documents.push(data);
   out.verifiedSnapshots.push({
    documentId:id,url:data.url,textSha256:data.textSha256,
    verification:'audited_original_excerpt',
   });
  }
 }
 if(used.size!==checked.size||out.documents.length===0)return exactly();
 return out;
};
export function loadAquaAuditedExcerptCorpus(){
 const base=new URL('../evals/aquarium-qa/',import.meta.url);
 const rawStage=readFileSync(new URL('AQUA_PROFESSIONAL_PROBLEM_GUIDES_STAGED.json',base),'utf8');
 const rawAudit=readFileSync(new URL('AQUA_PROFESSIONAL_CAUSAL_SOURCE_AUDIT.json',base),'utf8');
 return buildAquaAuditedExcerptCorpus(rawStage,rawAudit);
}
