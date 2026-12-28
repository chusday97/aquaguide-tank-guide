/**
 * G3 LOCAL CANARY: dynamic publisher ORIGINAL-EXCERPT discovery reuses the
 * already implemented V2 G2 web search -> safe publisher fetch -> literal
 * quote verification. NO FAQ/topic-based source mapping.
 *
 * The external model's claim, relevance score or trust self-label is NEVER
 * publisher/4-axis authority: only a verbatim fetched excerpt may enter
 * the G3 candidate ranker, and the separate G3 Reviewer must still approve
 * each Chinese claim and user-task relation.
 */
import {createHash} from 'node:crypto';
import {runAquariumQaExternalEvidenceWithBailian,
 buildAquariumQaNetworkProviderConfig,
 type AquariumQaNetworkRuntimeResult}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';
import type {AquaOriginalDocument,AquaVerifiedSnapshot}
 from './aqua-rag-m0-document-first-shadow';

const digest=(text:string)=>createHash('sha256').update(text).digest('hex');
const validHash=(value:string)=>/^[a-f0-9]{64}$/iu.test(value);
const normalize=(value:string)=>value.replace(/\s+/gu,' ').trim();
const officialPmcRepresentation=(sourceUrl:string,representationUrl:string,format:string)=>{
 try{
  const source=new URL(sourceUrl),representation=new URL(representationUrl);
  return source.protocol==='https:'&&source.hostname==='pmc.ncbi.nlm.nih.gov'
   &&representation.protocol==='https:'
   &&(format==='europe_pmc_fulltext_xml'
    ?representation.hostname==='www.ebi.ac.uk'
    :format==='ncbi_pmc_fulltext_xml'&&representation.hostname==='eutils.ncbi.nlm.nih.gov');
 }catch{return false;}
};
const empty=()=>({
 documents:[] as AquaOriginalDocument[],
 verifiedSnapshots:[] as AquaVerifiedSnapshot[],
 eligibleCount:0,rejectedCount:0,
 contextEligibleCount:0,contextRejectedCount:0,contextChars:0,
 /** The original external G2 items remain candidates only until G3 review. */
 publisherAuthority:'independent_fetch_quote_or_ccby_context_candidate_NOT_four_axis_pass' as const,
});
/** No current-query title mapping, no model-written claims, no promotions. */
export const buildAquaG3DynamicPublisherCandidates=(
 external:AquariumQaNetworkRuntimeResult,
):ReturnType<typeof empty>=>{
 const result=empty();
 if(external.providerDiagnostics.status!=='completed')return result;
 const verified=new Map(external.providerDiagnostics.sourceFetches
  .filter(x=>x.status==='verified'&&x.finalUrl)
  .map(x=>[x.finalUrl!,x] as const));
 const seen=new Set<string>();
 const items=external.runtime.evidence.slice(0,3);
 for(const item of items){
  const source=item.source;
  const quote=normalize(item.evidenceText);
  const proof=verified.get(source.url);
  // G2 proves exact source identity, a verified fetch and a direct quote.
  if(item.sourceOrigin!=='external_ephemeral'
   ||item.authorityUse!=='citation_only'||item.reviewStatus!=='unknown'
   ||item.queryRelevance!=='direct'||item.claimSupport!=='supports'
   ||(item.sourceTier!=='trusted'&&item.sourceTier!=='authoritative')
   ||!proof||!source.url.startsWith('https://')||!source.publisher.trim()
   ||quote.length<36||quote.length>1100
   ||(quote.match(/[a-z]/giu)?.length??0)<18
   ||/[\u2026]|\.\.\./u.test(quote)
   ||seen.has(source.url+'\n'+quote)){
   result.rejectedCount++;continue;
  }
  const key=source.url+'\n'+quote;seen.add(key);
  const context=item.sourceContext;
  const contextValid=Boolean(context&&context.licenseId==='CC-BY-4.0'
   &&validHash(context.sourceContentSha256)
   &&context.sourceContentSha256===proof.sourceContentSha256
   &&context.sourceDocumentFormat===proof.sourceDocumentFormat
   &&context.sourceRepresentationUrl===proof.sourceRepresentationUrl
   &&officialPmcRepresentation(source.url,context.sourceRepresentationUrl,context.sourceDocumentFormat)
   &&proof.reason?.includes('license')
   &&proof.sourceRepresentationUrl?.startsWith('https://')
   &&context.windows.length>=1&&context.windows.length<=4
   &&context.windows.every(w=>w.text.length>=200&&w.text.length<=2400
    &&Number.isSafeInteger(w.start)&&Number.isSafeInteger(w.end)
    &&w.end-w.start===w.text.length
    &&validHash(w.textSha256)&&digest(w.text)===w.textSha256)
   &&context.windows.some(w=>normalize(w.text).includes(quote)));
  if(context&&contextValid){
   for(const window of context.windows){
    const metadata={sourceContentSha256:context.sourceContentSha256,
     sourceRepresentationUrl:context.sourceRepresentationUrl,
     contextLicense:'CC-BY-4.0' as const,
     contextWindowStart:window.start,contextWindowEnd:window.end};
    const id='g3-dynamic-original:'+digest(source.url+'|'
     +context.sourceContentSha256+'|'+window.start+':'+window.end).slice(0,24);
    result.documents.push({id,publisher:source.publisher,url:source.url,
     rawText:window.text,textSha256:window.textSha256,...metadata});
    result.verifiedSnapshots.push({documentId:id,url:source.url,
     textSha256:window.textSha256,verification:'independent_publisher_fetch',
     ...metadata});
    result.contextEligibleCount++;
    result.contextChars+=window.text.length;
   }
   continue;
  }
  if(context)result.contextRejectedCount++;
  // Other publishers retain only the already verified exact short quote.
  const id='g3-dynamic-original:'+digest(key).slice(0,24);
  const sha=digest(quote);
  result.documents.push({id,publisher:source.publisher,url:source.url,
   rawText:quote,textSha256:sha});
  result.verifiedSnapshots.push({documentId:id,url:source.url,
   textSha256:sha,verification:'independent_publisher_fetch'});
 }
 result.eligibleCount=result.documents.length;
 return result;
};

export async function discoverAquaG3DynamicPublisherCandidates(
 question:string,options:Readonly<{fetchImpl?:typeof fetch;maxNetworkMs?:number}>={},
){
 const maxNetworkMs=Math.max(5000,Math.min(30000,options.maxNetworkMs??28000));
 const networkController=AbortSignal.timeout(maxNetworkMs);
  const orig=options.fetchImpl??fetch;
  const networkCalls:Array<{route:string;elapsedMs:number;httpStatus:number|null;
   errorClass:string|null}>=[];
  const fetchBound:typeof fetch=async(resource,init)=>{
   // Collect only the destination category and elapsed time. Never URLs
   // with query strings, credential headers, prompts or fetched page text.
   let route='other';
   try{
    const u=new URL(resource instanceof Request?resource.url:String(resource));
    route=/maas\.aliyuncs\.com$/u.test(u.hostname)?'bailian_model'
     :/tavily/u.test(u.hostname)?'search_tavily'
     :/(?:europepmc|ebi\.ac\.uk|ncbi\.nlm\.nih\.gov)/u.test(u.hostname)
      ?'academic_index':'original_publisher_fetch';
   }catch{/* no URL is logged */}
   const started=Date.now();
    try{
     const tavilyBound=route==='search_tavily'
      ?AbortSignal.timeout(2100):null;
     const signals=[networkController,...(init?.signal?[init.signal]:[]),
      ...(tavilyBound?[tavilyBound]:[])];
     const response=await orig(resource,{
      ...init,signal:AbortSignal.any(signals)
     });
    if(networkCalls.length<20)networkCalls.push({
     route,elapsedMs:Date.now()-started,httpStatus:response.status,errorClass:null});
    return response;
   }catch(error){
    if(networkCalls.length<20)networkCalls.push({
     route,elapsedMs:Date.now()-started,httpStatus:null,
     errorClass:error instanceof Error?error.name:'unknown'});
    throw error;
   }
  };
 const baseline=buildAquariumQaNetworkProviderConfig();
  const config={...baseline,searchTimeoutMs:Math.min(11000,baseline.searchTimeoutMs),
   fetchTimeoutMs:Math.min(8500,baseline.fetchTimeoutMs),
   timeoutMs:Math.min(12000,baseline.timeoutMs),
   maxSearchCandidates:Math.min(5,baseline.maxSearchCandidates),
    // G3-local: fetch one verified original first; if its fetch fails, G2
    // replenishes from the next vetted URL. No serial model retries/fallbacks.
    // The extracted quote and all four independent axes remain mandatory.
    maxFetchedSources:1,
    fallbackModels:[],
    preferAcademicFastPath:true,
    exactOriginalAnchorRecoveryForG3:true};

  const at=Date.now();
  const phases:Array<{phase:string;elapsedMs:number}>=[];
  try{
   const external=await runAquariumQaExternalEvidenceWithBailian(
    question,{config,fetchImpl:fetchBound,maxExternalResults:3,
     forceExternalRetrieval:true,
     onKnowledgeSummary:x=>phases.push({phase:'planned:'+String(x.answerMode),
      elapsedMs:Date.now()-at}),
     onProgress:stage=>phases.push({phase:stage,elapsedMs:Date.now()-at})});
  const corpus=buildAquaG3DynamicPublisherCandidates(external);
  return{
   ...corpus,diagnostic:{
    discoveryStatus:external.providerDiagnostics.status,
    fetchVerifiedCount:external.providerDiagnostics.sourceFetches
     .filter(x=>x.status==='verified').length,
    externalEvidenceCount:external.runtime.evidence.length,
    discoveredUrls:external.providerDiagnostics.discoveredCount,
    contextEligibleCount:corpus.contextEligibleCount,
    contextRejectedCount:corpus.contextRejectedCount,
    contextChars:corpus.contextChars,
    trustedUrls:external.providerDiagnostics.trustedCandidateCount,
    fetchedSourceCount:external.providerDiagnostics.fetchedSourceCount,
    sourceFetches:external.providerDiagnostics.sourceFetches.map(s=>({
     host:(()=>{try{return new URL(s.finalUrl??s.requestedUrl).hostname}catch{return'unknown'}})(),
     path:(()=>{try{return new URL(s.finalUrl??s.requestedUrl).pathname}catch{return'unknown'}})(),
     status:s.status,httpStatus:s.httpStatus,reason:s.reason,
     elapsedMs:s.elapsedMs??null,usedNcbiHydration:s.usedNcbiHydration
    })),
    extractionAudit:external.providerDiagnostics.extractionAudit??null,
    extractedCount:external.providerDiagnostics.extractedItemCount,
    semanticGate:external.runtime.diagnostics,

    eligibleCount:corpus.eligibleCount,
    rejectedCount:corpus.rejectedCount,
    elapsedMs:Date.now()-at,
    networkCalls,
    progressPhases:phases,
    errorCode:external.providerDiagnostics.errorCode,
    userTaskProof:false,
   }
  };
 }catch(error){
  const corpus=empty();
  return{
   ...corpus,diagnostic:{
    discoveryStatus:'failed' as const,
    fetchVerifiedCount:0,externalEvidenceCount:0,
    eligibleCount:0,rejectedCount:0,
    elapsedMs:Date.now()-at,
    networkCalls,
    progressPhases:phases,
    errorCode:error instanceof Error?error.name:'unknown',
    userTaskProof:false,
   }
  };
 }
}
