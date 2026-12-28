import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {
 queryFocusedContextWindows,
 type AquariumQaNetworkRuntimeResult,
} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {buildAquaG3DynamicPublisherCandidates}
 from './aqua-rag-m0-dynamic-publisher-corpus';
import {runAquariumExternalEvidenceRuntime}
 from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {indexAquaOriginalDocuments,auditAquaDocumentDecisions,
 type AquaDocumentClaim} from './aqua-rag-m0-document-first-shadow';
import {rankAquaG3HybridOriginalPassages}
 from './aqua-rag-g3-hybrid-original-retrieval';
import {reviewAquaG3RealWriterAtoms}
 from './aqua-g3-real-writer-single-atomic-review-20261117';

const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
const prefix=Array.from({length:34},(_,i)=>
 'Background aquarium observation '+i+': stable environmental conditions can vary between day and night.').join(' ');
const quote='Low dissolved oxygen can cause fish to increase surface breathing at night.';
const suffix=Array.from({length:12},(_,i)=>
 'The surrounding observation window records general aquarium conditions after interval '+i+'.').join(' ');
const fullText=prefix+' '+quote+' '+suffix;
const windows=queryFocusedContextWindows(fullText,
 ['low dissolved oxygen','surface breathing','night'],7000);
assert.ok(windows.length>=1&&windows.length<=4);
for(const w of windows){
 assert.equal(fullText.slice(w.start,w.end),w.text,'window must be contiguous literal source text');
 assert.equal(w.end-w.start,w.text.length,'source-text offsets must match');
 assert.equal(digest(w.text),w.textSha256,'window SHA must match exact context');
}
assert.ok(windows.some(w=>w.text.includes(quote)),'query-focused window must contain the exact quote');

const sourceUrl='https://pmc.ncbi.nlm.nih.gov/articles/PMC1234567/';
const representationUrl='https://www.ebi.ac.uk/europepmc/webservices/rest/PMC1234567/fullTextXML';
const sourceContentSha256=digest('raw JATS XML bytes with verified CC-BY-4.0 license');
const sourceContext={
 licenseId:'CC-BY-4.0' as const,sourceContentSha256,
 sourceDocumentFormat:'europe_pmc_fulltext_xml' as const,
 sourceRepresentationUrl:representationUrl,windows,
};
const quoteItem={
 id:'external-evidence-context-test',
 source:{id:'external-source-context-test',title:'Verified PMC full text',
  publisher:'Europe PMC',url:sourceUrl},
 claim:quote,evidenceText:quote,queryRelevance:'direct' as const,
 claimSupport:'supports' as const,sourceOrigin:'external_ephemeral' as const,
 reviewStatus:'unknown' as const,authorityUse:'citation_only' as const,
 sourceTier:'authoritative' as const,sourceContext,
};
const normalizedRuntime=await runAquariumExternalEvidenceRuntime(
 '为什么鱼缸低溶氧时鱼会增加水面呼吸？',
 async()=>[quoteItem],{
  forceExternalRetrieval:true,
  trustResolver:()=>({sourceType:'government',tier:'authoritative'})
 });
assert.equal(normalizedRuntime.evidence.length,1);
assert.ok(normalizedRuntime.evidence[0].sourceContext,
 'normalized server evidence must retain licensed context for the internal G3 consumer');
assert.equal(Object.keys(normalizedRuntime.evidence[0]).includes('sourceContext'),false,
 'full context must not be enumerable or leak through ordinary API serialization');
assert.equal(JSON.stringify(normalizedRuntime.evidence[0]).includes('sourceContext'),false);
const makeExternal=(item:typeof quoteItem,proofOverrides:Record<string,unknown>={})=>
 ({
  providerDiagnostics:{status:'completed',discoveredCount:1,
   sourceFetches:[{status:'verified',finalUrl:sourceUrl,
    reason:'europe_pmc_xml_id_license_raw_sha_verified',
    sourceContentSha256,sourceDocumentFormat:'europe_pmc_fulltext_xml',
    sourceRepresentationUrl:representationUrl,...proofOverrides}]},
  runtime:{evidence:[item]},
 } as unknown as AquariumQaNetworkRuntimeResult);

const externalWithNormalizedRuntime={
 ...makeExternal(quoteItem),runtime:normalizedRuntime
} as unknown as AquariumQaNetworkRuntimeResult;
const corpus=buildAquaG3DynamicPublisherCandidates(externalWithNormalizedRuntime);
assert.equal(corpus.contextRejectedCount,0);
assert.equal(corpus.contextEligibleCount,windows.length);
assert.equal(corpus.documents.length,windows.length);
assert.ok(corpus.contextChars>=windows[0].text.length);
const passages=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
assert.ok(passages.length>1,'a full context window should index multiple auditable child passages');
assert.ok(passages.every(p=>p.contextPermission==='cc_by_4_0_fulltext_window'));
assert.ok(passages.every(p=>p.sourceContentSha256===sourceContentSha256));
const first=passages[0];
assert.ok((first.contextText??'').length>first.text.length,
 'the child passage must retain its complete licensed parent window');
assert.ok((first.contextText??'').includes(quote));
assert.ok(!first.text.includes('dissolved oxygen'),
 'test fixture must force retrieval to use parent context, not only the child chunk');
assert.equal(first.sourceTextOffset,(first.contextWindowStart??0)+first.offset);

const contextOnly={...first,id:'context-only#0',documentId:'context-only',
 text:'A short aquarium observation without the query terms.',offset:0};
const ranked=await rankAquaG3HybridOriginalPassages(
 'low dissolved oxygen at night',[contextOnly],{topK:3});
assert.equal(ranked.hits.length,1);
assert.equal(ranked.hits[0].text,contextOnly.text);
assert.ok(ranked.hits[0].contextText.includes('dissolved oxygen'),
 'retrieval must match the parent context even when the child text has no query terms');
assert.ok(ranked.diagnostic.contextualPassageCount>0);
assert.ok(ranked.diagnostic.licensedContextPassageCount>0);
assert.ok(ranked.diagnostic.medianContextChars>ranked.hits[0].text.length);
const unlicensedParent={...contextOnly,contextPermission:'excerpt_only' as const,
 contextText:'Low dissolved oxygen can cause fish to increase surface breathing at night.'};
const unlicensedRank=await rankAquaG3HybridOriginalPassages(
 'low dissolved oxygen at night',[unlicensedParent],{topK:3});
assert.equal(unlicensedRank.hits.length,0,
 'unlicensed or excerpt-only sources must not gain retrieval recall from a parent context field');

const claim:AquaDocumentClaim={
 id:'claim-context-1',passageId:first.id,kind:'cause',
 text:'低溶氧可能导致鱼在夜间增加水面呼吸。'
};
let reviewerReceivedContext=false;
const decisions=await reviewAquaG3RealWriterAtoms({
 question:'为什么低溶氧会让鱼在夜间增加水面呼吸？',
 historyUser:[],claims:[claim],passages:[first],
 generate:async messages=>{
  const payload=JSON.parse(messages[1].content) as {
   claims:Array<{originalEnglish:string;sourceContext:string;contextPermission:string}>
  };
  reviewerReceivedContext=payload.claims[0].sourceContext===first.contextText
   &&payload.claims[0].originalEnglish===first.text
   &&payload.claims[0].contextPermission==='cc_by_4_0_fulltext_window';
  return JSON.stringify({sourceClaims:[{
   claimId:claim.id,passageId:first.id,sourceSupported:true,sourceKind:'cause',
   axes:{subject:true,condition:true,relation:true,conclusion:true},
   questionRelevant:true,originalQuote:quote,
   reason:'The licensed parent window contains the exact conditional causal statement.',
   sourceEffect:{sourceSupportsQuestionEffectType:false,
    effectRelation:'generic_background',questionEffectQuote:'',
    originalEffectQuote:'',reason:'No separate user-effect authorization requested.'}
  }]});
 }
});
assert.equal(reviewerReceivedContext,true,'independent Reviewer must receive the complete licensed context');
assert.equal(decisions.length,1);
assert.equal(decisions[0].originalSpan,quote,
 'Reviewer may cite an exact span from the licensed parent context, not only the isolated child chunk');
const audited=auditAquaDocumentDecisions([claim],decisions,[first],true,{
 question:'为什么低溶氧会让鱼在夜间增加水面呼吸？',historyUser:[]
});
assert.equal(audited.accepted.length,1,
 'four-axis source audit must verify the literal span against the same licensed parent window');

// A non-CC-BY or mismatched source must not gain expanded parent context.
const nonCcBy={...quoteItem,sourceContext:{
 ...sourceContext,licenseId:'CC-BY-NC-4.0'
}} as unknown as typeof quoteItem;
const blocked=buildAquaG3DynamicPublisherCandidates(makeExternal(nonCcBy));
assert.equal(blocked.contextEligibleCount,0);
assert.equal(blocked.contextRejectedCount,1);
const blockedPassages=indexAquaOriginalDocuments(blocked.documents,blocked.verifiedSnapshots);
assert.ok(blockedPassages.length>=1);
assert.ok(blockedPassages.every(p=>p.contextPermission==='excerpt_only'
 &&p.contextText===p.text));

const mismatched=buildAquaG3DynamicPublisherCandidates(makeExternal(quoteItem,{
 sourceContentSha256:digest('different original XML')
}));
assert.equal(mismatched.contextEligibleCount,0);
assert.equal(mismatched.contextRejectedCount,1);

const wrongRepresentation={...quoteItem,sourceContext:{
 ...sourceContext,sourceRepresentationUrl:'https://example.com/fake-fulltext.xml'
}} as unknown as typeof quoteItem;
const wrongHost=buildAquaG3DynamicPublisherCandidates(makeExternal(wrongRepresentation,{
 sourceRepresentationUrl:'https://example.com/fake-fulltext.xml'
}));
assert.equal(wrongHost.contextEligibleCount,0);
assert.equal(wrongHost.contextRejectedCount,1);

console.log('AQUA_G3_LICENSED_PARENT_CONTEXT_PASS',{
 contextWindows:windows.length,sourceWindowChars:windows[0].text.length,
 indexedChildPassages:passages.length,
 firstChildChars:first.text.length,parentContextChars:first.contextText?.length,
 exactContextQuoteReviewed:decisions[0].originalSpan===quote,
 fourAxisAuditAccepted:audited.accepted.length,
 nonCcByFallback:'excerpt_only',mismatchedShaRejected:true,
 wrongRepresentationHostRejected:true,realEmbeddingUsed:false,
 realPublisherNetworkFetchUsed:false
});
