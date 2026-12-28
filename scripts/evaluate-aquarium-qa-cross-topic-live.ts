import fs from 'node:fs';
import dotenv from 'dotenv';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';

dotenv.config({path:'.env.local',quiet:true});
// Explicit opt-in to an *independent* second corpus; nothing is treated as
// a gold-standard answer. Existing 15-case invocation is unchanged.
const userOrigin=process.argv[2]==='--user-origin';
const corpus=userOrigin
 ? {cases:(JSON.parse(fs.readFileSync('evals/aquarium-qa/forum-user-questions-v1.json','utf8')) as {cases:Array<{id:string;intent:string;question:string;origin:string}>}).cases.map(x=>({id:x.id,topic:x.intent,cnQuestion:x.question,url:x.origin}))}
 : JSON.parse(fs.readFileSync('evals/aquarium-qa/forum-independent-15-20261031.json','utf8')) as {cases:Array<{id:string;topic:string;cnQuestion:string;url:string}>};
const ids=process.argv.slice(userOrigin?3:2);
if(ids.length===0||ids.length>4)throw Error('Choose 1–4 explicit forum case IDs; no unbounded live runs.');
const selected=ids.map(id=>{
 const row=corpus.cases.find(c=>c.id===id);
 if(!row)throw Error('Unknown forum ID: '+id);
 return row;
});
const native=globalThis.fetch;
const rows=[];
// Preserve each completed case: a long or timed-out later provider call must
// not discard already observed real-model results.
const saveReport=()=>fs.writeFileSync('evaluation/product/aquarium-qa-cross-topic-live-20261031.json',
 JSON.stringify({evaluationMode:'real network; prompt-origin Reddit only, NOT answer authority; human evaluation pending',
  createdAt:new Date().toISOString(),rows},null,2)+'\n');
// The latest-run JSON is convenient for UI inspection but was overwritten
// on every invocation, erasing earlier comparisons. Append completed cases
// to a separate local audit trail; explicit per-case user questions + source
// URLs only, never model credentials or raw provider responses.
const recordRun= (row:unknown)=>fs.appendFileSync(
 'evaluation/product/aquarium-qa-cross-topic-live-history.v1.jsonl',
 JSON.stringify({schemaVersion:1,observedAt:new Date().toISOString(),row})+'\n');

for(const test of selected){
 const t=Date.now();
 const calls:Array<{kind:string;elapsedMs:number;httpStatus:number|null;failureClass?:string}>=[];
 const stages:Array<{stage:string;atMs:number}>=[];
 // Capture the *same* eligible excerpts passed to the actual answer generator.
 // Unlike merely logging a source URL, this lets a human check whether a
 // particular cause/action is entailed. It does NOT certify clinical truth.
 let eligibleEvidence:Array<{id:string;url:string;title:string;claim:string;quote:string;use:'citation_only'}>=[];
 let retrievalAudit:{returned:number;acceptedDirect:number;qualifying:number;rejectedUntrusted:number;contextOnly:number;quoteMismatch:number;providerStatus:string;failureClass:string|null;fetchedSourceCount:number;discoveredCount:number}|null=null;
 // Preserve only a fixed failure category, never a raw message, URL or secret.
 const failureClass=(error:unknown):string=>{
   const e=error as {name?:unknown;message?:unknown;cause?:{code?:unknown}};
   const code=String(e?.cause?.code??'');
   if(/^(?:ENOTFOUND|EAI_AGAIN|ECONNRESET|ECONNREFUSED|ETIMEDOUT|UND_ERR_CONNECT_TIMEOUT|UND_ERR_SOCKET)$/u.test(code))return code;
   if(e?.name==='TimeoutError'||e?.name==='AbortError')return 'timeout_or_abort';
   const msg=String(e?.message??'');
   if(msg==='aquarium_qa_maas_connection_reset_before_http')return 'maas_reset_before_http';
   if(/^aquarium_qa_model_http_\d{3}$/u.test(msg))return msg;
   if(/^aquarium_qa_model_(?:invalid_schema|empty_response)$/u.test(msg))return msg;
   if(/fetch failed|network error/iu.test(msg))return 'fetch_failed_other';
   return 'unclassified';
 };
 const classify=(url:string)=>{
  if(url.endsWith('/chat/completions'))return 'model';
  if(url.endsWith('/responses'))return 'responses';
  if(url.includes('api.tavily.com/search'))return 'tavily';
  if(url.includes('/europepmc/webservices/rest/search'))return 'academic_search';
  if(url.includes('ncbi.nlm.nih.gov'))return 'ncbi_verified_source';
  return 'other_verified_source';
 };
 globalThis.fetch=async (input,init)=>{
  const url=String(input),start=Date.now();
  try{
   const r=await native(input,init);
   calls.push({kind:classify(url),elapsedMs:Date.now()-start,httpStatus:r.status});
   return r;
  }catch(e){
   calls.push({kind:classify(url),elapsedMs:Date.now()-start,httpStatus:null,failureClass:failureClass(e)});
   throw e;
  }
 };
 try{
  const output=await answerAquariumQuestion({question:test.cnQuestion},{
   knowledgeGapRecorder:async()=>undefined,
   onProgress:stage=>stages.push({stage,atMs:Date.now()-t}),
   runtimeRunner:async(query,options)=>{
     const result=await runAquariumQaExternalEvidenceWithBailian(query,options);
     eligibleEvidence=result.runtime.evidence.map(x=>({
       id:x.id,url:x.source.url,title:x.source.title,
       claim:x.claim.slice(0,350),quote:x.evidenceText.slice(0,650),use:'citation_only' as const,
     }));
     retrievalAudit={
       returned:result.runtime.diagnostics.returnedCount,
       acceptedDirect:result.runtime.diagnostics.acceptedDirectSupportCount,
       qualifying:result.runtime.diagnostics.policyQualifyingEvidenceCount,
       rejectedUntrusted:result.runtime.diagnostics.rejectedUntrustedCount,
       contextOnly:result.runtime.diagnostics.contextOnlyCount,
       quoteMismatch:result.providerDiagnostics.extractionAudit?.quoteMismatchCount??0,
       providerStatus:result.providerDiagnostics.status,
       failureClass:result.providerDiagnostics.errorCode ? failureClass(new Error(result.providerDiagnostics.errorCode)) : null,
       fetchedSourceCount:result.providerDiagnostics.fetchedSourceCount,
       discoveredCount:result.providerDiagnostics.discoveredCount,
     };
     return result;
   },
  });
  const result={id:test.id,topic:test.topic,question:test.cnQuestion,sourceQuestionUrl:test.url,
   wallMs:Date.now()-t,risk:output.risk,answerMode:output.answerMode,
   answer:output.answer,sourceUrls:output.sources.map(s=>s.url).filter(Boolean),
   canonicalCount:output.grounding.canonicalUnitIds.length,
   evidenceCount:output.grounding.externalEvidenceIds.length,calls,stages,
   eligibleEvidence, retrievalAudit,
   claimReviewStatus:'human_review_pending',clinicalExpertReviewed:false};
  rows.push(result);
  recordRun(result);
  saveReport();
  console.log('FORUM_LIVE_CASE',JSON.stringify(result));
 }catch(e){rows.push({id:test.id,exception:(e as Error).name||'unknown',wallMs:Date.now()-t});
  recordRun(rows[rows.length-1]);
  saveReport();
  console.log('FORUM_LIVE_EXCEPTION',test.id,(e as Error).name);}
 finally{globalThis.fetch=native;}
}
saveReport();
