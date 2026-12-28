/** G3 dynamic publisher bridge, deterministic, NO external/model calls.
 * URL relevance labels are not authorization: only a trusted, independently
 * fetched, quote-verified original becomes a CANDIDATE, and an independent
 * four-axis reviewer must still reject its unsupported claim.
 */
import assert from 'node:assert/strict';
import {buildAquaG3DynamicPublisherCandidates}
 from './aqua-rag-m0-dynamic-publisher-corpus';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow}
 from './aqua-rag-m0-document-first-shadow';
import type {AquariumQaNetworkRuntimeResult}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';
const url='https://www.merckvetmanual.com/example-test-article';
const english='Changes in water temperature can cause stress in freshwater fish under certain environmental conditions.';
const one={id:'external-evidence-a1',
 source:{id:'external-source-a1',title:'Example original',
  publisher:'Merck Veterinary Manual',url},
 claim:english,evidenceText:english,
 queryRelevance:'direct',claimSupport:'supports',
 sourceTier:'authoritative',sourceOrigin:'external_ephemeral',
 reviewStatus:'unknown',authorityUse:'citation_only'};
const sourceFetches=[{requestedUrl:url,finalUrl:url,status:'verified',
 httpStatus:200,reason:null,usedNcbiHydration:false}];
const make=(item:Record<string,unknown>=one,
 fetches:unknown[]=sourceFetches,status='completed')=>({
 providerDiagnostics:{status,sourceFetches:fetches,
  extractionAudit:{proposedCount:1,acceptedCount:1},
  errorCode:null},
 runtime:{evidence:[item]}
}) as unknown as AquariumQaNetworkRuntimeResult;
const good=buildAquaG3DynamicPublisherCandidates(make());
assert.equal(good.eligibleCount,1,'independently fetched original excerpt added to candidates');
assert.equal(good.publisherAuthority,
 'independent_fetch_quote_candidate_NOT_four_axis_pass');
assert.equal(good.verifiedSnapshots[0].verification,'independent_publisher_fetch');
const passages=indexAquaOriginalDocuments(good.documents,good.verifiedSnapshots);
assert.equal(passages.length,1);
assert.equal(passages[0].text,english);
for(const [label,invalid] of [
 ['untrusted',{...one,sourceTier:'untrusted'}],
 ['source_trust_leap',{...one,authorityUse:'direct_answer'}],
 ['model_marked_reviewed',{...one,reviewStatus:'approved'}],
 ['weak_evidence',{...one,claimSupport:'context_only'}],
 ['semantic_only',{...one,queryRelevance:'partial'}],
 ['stitch_quote',{...one,evidenceText:english+' … '+english}],
 ['too_short',{...one,evidenceText:'fish move'}],
 ['suspicious_url',{...one,source:{...one.source,url:'http://malicious.invalid'}}],
] as const){
 const rejected=buildAquaG3DynamicPublisherCandidates(make(invalid));
 assert.equal(rejected.eligibleCount,0,label);
}
assert.equal(buildAquaG3DynamicPublisherCandidates(make(one,[])).eligibleCount,0,
 'publisher URL must have an independently verified network fetch');
assert.equal(buildAquaG3DynamicPublisherCandidates(make(one,sourceFetches,'failed'))
 .eligibleCount,0,'network provider failure cannot mint publisher citations');
let reviewerCalled=0;
const result=await runAquaDocumentFirstShadow({
 question:'鱼游泳失去平衡是不是某种病？',historyUser:[],
 documents:good.documents,verifiedSnapshots:good.verifiedSnapshots,
 rank:async()=>[passages[0].id],
 write:async()=>({claims:[{id:'c1',passageId:passages[0].id,
  kind:'cause',text:'这条鱼已经患上某种鱼病。'}],
  nextCheck:'',articlePlan:{leadClaimIds:['c1'],distinctionClaimIds:[]}}),
 review:async({claims})=>{reviewerCalled++;return claims.map(c=>({
  id:c.id,passageId:c.passageId,status:'insufficient',
  verifiedRelation:'none',originalSpan:english,
  supportAxes:{subject:false,condition:false,relation:false,conclusion:false},
  questionRelevance:false,reason:'The original does not claim an individual disease'
 }));},
 requireFourAxis:true,requireTaskEffectProof:true,
 requireEvidenceTaskRelation:true
});
assert.ok(reviewerCalled>=1,'independent four-axis audit remains mandatory');
assert.equal(result.claims.length,0,'unchecked inferred disease MUST NOT be shown');
assert.equal(result.completeForQuestion,false);
console.log('AQUA_DYNAMIC_PUBLISHER_EXTERNAL_QUOTE_NOT_NLI_OR_ACTION_AUTHORITY_PASS');
