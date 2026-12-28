/** Isolate the actual R3 independently APPROVED English/Chinese atoms,
 * revalidate the current publisher SHA and call a NEW real independent
 * ModelScope Reviewer for the user's next observation. No first-turn Writer,
 * no answer fixtures, no retries, no action/diagnosis promotion.
 * This is a gate assay, explicitly NOT a completed end-to-end HTTP QA.
 */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
import {assessAquaG3MultiEvidenceUpdate,renderAquaG3MultiEvidenceUpdate} from './aqua-rag-m0-cross-turn-evidence';
import {callAquaModelScope,getAquaModelScopeConfig} from '../apps/api/src/aquarium-qa-modelscope-provider';
const receipt=process.env.AQUA_G3_RECEIPT_REVIEW_ROUND||'R3';
if(!['R3','R5'].includes(receipt))throw Error('UNSUPPORTED_VERIFIED_RECEIPT');
const domain=receipt==='R5'?'WATER_ALT':'WATER';
const file='evals/aquarium-qa/AQUA_G3_REAL_NEW_HOLDOUT_'+domain+'_20261120_'+receipt+'.jsonl';
const rows=readFileSync(file,'utf8').trim().split('\n').map(x=>JSON.parse(x));
const first=rows.find(x=>x.type==='turn'&&x.phase==='first');
const follow=rows.find(x=>x.type==='turn'&&x.phase==='followup');
assert.ok(first&&follow);
assert.equal(first.independentReview.length,1);
assert.equal(first.documentQuality?.admittedClaims,3);
const audit=first.independentReview[0];
const corpus=buildAquaG3DocumentCorpus(),indexed=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const approved=new Set(audit.approved.map(x=>x.id));
const paragraphs=[...first.answer.matchAll(/([^。\n]*?)\s*\[S(\d+)\]/gu)];
assert.equal(paragraphs.length,first.sourceUrls.length,'only actually displayed approved source atoms are eligible');
const sources=paragraphs.map(match=>{
 const index=Number(match[2])-1,expectedUrl=first.sourceUrls[index];
 const source=indexed.find(p=>p.url===expectedUrl);
 const field=audit.fields.find(f=>f.sourceId===source?.id);
 assert.ok(source&&field&&approved.has(field.id)&&field.atomicAccepted===true);
 assert.equal(field.status,'supported');
 assert.ok(source.textSha256&&source.text.length>=50);
 const text=match[1].trim().replace(/^(?:可以先考虑|还可以留意)[:：]\s*/u,'').trim();
 assert.ok(text.length>14,'previous USER-visible reviewed atom');
 return{text,documentId:source.documentId,passageId:source.id,
  url:source.url,publisher:source.publisher,originalEnglish:source.text,
  textSha256:source.textSha256,scope:'related_general' as const};
});
assert.equal(new Set(sources.map(s=>s.documentId)).size,sources.length);
Object.assign(process.env,{
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_ANSWER_PROVIDER:'modelscope',
 AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY:'1',
 AQUA_G3_MODELSCOPE_TRANSPORT_RETRY_CANARY:'0',
 AQUA_G3_MULTI_VISIBLE_OUTCOME_AUDIT_CANARY:'1',
 AQUA_G3_SOURCE_ISOLATED_REVIEW_CANARY:'1',
 AQUA_G3_OUTCOME_RELATION_SECOND_REVIEW_CANARY:'1',
 AQUA_G3_FOLLOWUP_DIAG_CANARY:'1'
});
if(!getAquaModelScopeConfig().apiKey)throw Error('AQUA_MODELSCOPE_KEY_MISSING');
const metrics=[],transport=[],dispositions=[],second=[],reviewerFailures=[];
let modelCalls=0;
const start=Date.now();
const updates=await assessAquaG3MultiEvidenceUpdate({
 currentUser:follow.question,
 causes:sources,
 priorUserObservations:[{text:first.question,decision:'initial',provenance:'user_only_not_publisher'}],
 onReviewerFailure:reason=>reviewerFailures.push(reason),
 onDispositionAudit:entry=>dispositions.push(entry),
 onSecondDispositionAudit:entry=>second.push(entry),
 generate:(messages,signal)=>{
  const role=messages[0]?.content??'';
  if(!role.includes('AQUA_G3_MULTISOURCE_INDEPENDENT_FOLLOWUP_REVIEW')
    &&!role.includes('AQUA_G3_OUTCOME_RELATION_INDEPENDENT_REVIEW'))
   throw Error('UNEXPECTED_REVIEWER_ROLE');
  modelCalls++;
  return callAquaModelScope(messages,signal,{allowTransportRetry:false,
   onMetrics:usage=>metrics.push({independentReviewer:usage.independentReviewer,
    http:usage.httpStatus,ms:usage.durationMs,finish:usage.finishReason,
    completionTokens:usage.completionTokens}),
   onTransportEvent:item=>transport.push(item)
  });
 }
});
const shown=renderAquaG3MultiEvidenceUpdate(updates,{reviewCompleted:reviewerFailures.length===0});
const summary={date:'2026-11-21',mode:'actual_R3_approved_atom_sha_readback_AND_real_independent_followup_only',
 endToEndRagPass:false,firstScientificallyComplete:false,domain:domain.toLowerCase(),receipt,
 sourceDocuments:sources.map(x=>({documentId:x.documentId,passageId:x.passageId,sha:x.textSha256,url:x.url})),
 sourceShaRevalidated:true,realReviewerCalls:modelCalls,
 reviewerMetrics:metrics,transport,reviewerFailures,
 perSource:updates.map(x=>({documentId:x.cause.documentId,status:x.status,
  approval:x.approval,missingEvidence:x.missingEvidence,comparisonProof:x.comparisonProof??null,
  outcomeCoverage:x.outcomeCoverage??null})),
 firstDisposition:dispositions,secondDisposition:second,
 reply:shown.text,elapsedMs:Date.now()-start,
 noUnverifiedClaims:true,noIndividualDiagnosis:true,noPhysicalActionAuthorization:true};
const out='evals/aquarium-qa/AQUA_G3_'+receipt+'_SHA_VERIFIED_REAL_FOLLOWUP_REVIEW_20261121.json';
writeFileSync(out,JSON.stringify(summary,null,2)+'\n',{flag:'wx'});
console.log('AQUA_G3_SHA_VERIFIED_REAL_FOLLOWUP_REVIEW_RESULT',JSON.stringify({modelCalls,sourceCount:sources.length,reviewerFailures,perSource:summary.perSource,dispositionCount:dispositions.length,secondCount:second.length,elapsedMs:summary.elapsedMs,output:out}));
if(modelCalls<1||reviewerFailures.length||dispositions.length!==sources.length)
 process.exitCode=2;
