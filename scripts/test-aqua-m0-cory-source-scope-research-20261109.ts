/** Aqua M0 read-only research: archived Qwen cause claims versus original
 * user reports and short public professional-source excerpts.
 * This intentionally validates provenance boundaries, NOT source entailment
 * and NOT clinical science. Frozen archive, no live model/network calls.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {auditAquaV2ClaimScope} from '../apps/api/src/aquarium-qa-v2-claim-source-scope';
import {runAquariumKeywordBaseline,searchCanonicalAquariumKnowledge}
 from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {fishData} from '../src/data/fishData';
const root='evals/aquarium-qa/';
const packet=JSON.parse(fs.readFileSync(root+'AQUA_M0_CORY_SCIENCE_SOURCE_SCOPE_RESEARCH_20261109.json','utf8')) as {
 status:string;archivedRealQwen:string;archivedProbeId:string;
 sources:Array<{id:string;url:string;exactShortExcerpt:string;reviewStatus:string;pageOriginalSnapshotSha256:null}>;
 claims:Array<{id:string;origin:'user'|'model';text:string;expectedScope:string;supportIds:string[]}>;
 negativeControls:Array<{id:string;text:string;expected:string}>;
 scientificApproval:false;reviewedSourcePromotions:0;
};
const ai=JSON.parse(fs.readFileSync(root+'AQUA_M0_CORY_SEMANTIC_SOURCE_REVIEW_REAL_QWEN_20261108_165528471Z.json','utf8')) as {
 status:string;modelCalls:number;claimCount:number;results:Array<{id:string;modelScope:string|null;expected:string;proposedSourceIds:string[]}>;
 sourceCitationPermissions:number;reviewedSourcePromotions:number;scientificApproval:boolean;independentQualifiedReviewer:boolean;
};
const old=JSON.parse(fs.readFileSync(packet.archivedRealQwen,'utf8')) as {
 rows:Array<{id:string;question:string;answer:string;sourceIds:string[];modelCalls:number}>;
};
const archived=old.rows.find(x=>x.id===packet.archivedProbeId);assert.ok(archived);
assert.equal(archived.modelCalls,2);
assert.deepEqual(archived.sourceIds,[]);
assert.equal(packet.sources.length,3);
assert.equal(packet.claims.length,7);
assert.equal(packet.negativeControls.length,4);
assert.equal(packet.scientificApproval,false);
assert.equal(packet.reviewedSourcePromotions,0);
for(const s of packet.sources){
 assert.ok(s.url.startsWith('https://'));
 assert.equal(s.reviewStatus,'external_unreviewed');
 assert.equal(s.pageOriginalSnapshotSha256,null);
 assert.ok(s.exactShortExcerpt.length>=20);
 assert.ok(s.exactShortExcerpt.trim().split(/\s+/u).length<=25,
  'copyright-scope check, one short excerpt per page: '+s.id);
}
for(const claim of packet.claims){
 assert.ok((claim.origin==='user'?archived.question:archived.answer).includes(claim.text),
  'claim is NOT actually in the real question/answer: '+claim.id);
}
assert.equal(ai.modelCalls,1);
assert.equal(ai.claimCount,11);
assert.equal(ai.scientificApproval,false);
assert.equal(ai.reviewedSourcePromotions,0);
assert.equal(ai.sourceCitationPermissions,0);
const all=[...packet.claims.map(x=>({id:x.id,text:x.text})),
 ...packet.negativeControls.map(x=>({id:x.id,text:x.text}))];
const modelById=new Map(ai.results.map(x=>[x.id,x]));
assert.equal(modelById.size,all.length);
assert.equal(modelById.get('c03')?.modelScope,'general_context_not_case_proof');
assert.equal(modelById.get('c04')?.modelScope,'no_direct_evidence');
assert.deepEqual(modelById.get('c04')?.proposedSourceIds,[]);
const modelJudgments=all.map(({id})=>{
 const judgment=modelById.get(id)!;
 return {claimId:id,sourceId:judgment.proposedSourceIds[0]??null,quote:null,
  classification:judgment.modelScope==='user_report_exact'?'user_report':
   judgment.modelScope==='no_direct_evidence'||judgment.modelScope==='not_supported'?'not_supported':
   judgment.modelScope==='general_context_not_case_proof'||judgment.modelScope==='clinical_process_context'
    ?'external_context_only':'not_supported',
 };
});
const sourceScope=auditAquaV2ClaimScope(
 all.map(x=>({claimId:x.id,claimText:x.text})),
 packet.sources.map(x=>({id:x.id,text:x.exactShortExcerpt,reviewStatus:'external_unreviewed' as const})),
 JSON.stringify({judgments:modelJudgments}),[archived.question]);
assert.equal(sourceScope.scientificApproval,false);
assert.equal(sourceScope.productionEligible,false);
assert.equal(sourceScope.sourcePermissionsPromoted,false);
assert.equal(sourceScope.items.length,11);
assert.equal(sourceScope.items.filter(x=>x.evidenceStatus==='reviewed_exact_excerpt').length,0);
assert.equal(sourceScope.items.filter(x=>x.evidenceStatus==='user_report_unverified').length,2);
assert.equal(sourceScope.items.filter(x=>x.evidenceStatus==='model_claim_unreviewed').length,9);
// Even a fabricated citation to an exact source text MUST fail for external
// source status and for unsupported cory behavioral etiology.
const fakeApproval=auditAquaV2ClaimScope(
 [{claimId:'forged',claimText:'鼠鱼出食是因为食物气味，已经证实'}],
 packet.sources.map(x=>({id:x.id,text:x.exactShortExcerpt,reviewStatus:'external_unreviewed' as const})),
 JSON.stringify({judgments:[{
  claimId:'forged',classification:'source_excerpt',
  sourceId:'R_PFK_ACCLIMATION',
  quote:packet.sources.find(x=>x.id==='R_PFK_ACCLIMATION')!.exactShortExcerpt,
 }]}),[archived.question]);
assert.equal(fakeApproval.items[0]?.evidenceStatus,'model_claim_unreviewed');
assert.equal(fakeApproval.items[0]?.sourceId,null);
const classifier=runAquariumKeywordBaseline(archived.question);
const retrieval=searchCanonicalAquariumKnowledge(archived.question,{},12);
const directReviewed=retrieval.filter(x=>x.unit.metadata.reviewStatus==='reviewed'
 &&x.unit.metadata.authorityUse==='direct_answer');
const retrievedCarePending=retrieval.filter(x=>x.unit.id.startsWith('care:')
 &&x.unit.metadata.reviewStatus==='pending');
const decor=fishData.find(x=>x.id==='sp_0346');
assert.equal(decor?.category,'硬景/底床','sp_0346 is DRIFTWOOD, never a cory identity');
const coryIds=new Set(fishData.filter(f=>/^Corydoras\b/iu.test(f.scientificName)).map(f=>f.id));
const indexedCoryFacts=canonicalAquariumRetrievalIndex.filter(x=>
 [...coryIds].some(id=>x.id.startsWith('species:'+id+':')));
assert.equal(classifier.route.domainDecision,'aquarium');
assert.deepEqual(classifier.route.speciesIds,[],
 'hardscape must not turn into a taxon ID after the identity route fix');
assert.ok(indexedCoryFacts.length>=4,'existing reviewed Corydoras facets DO exist in the corpus');
assert.ok(!classifier.route.filters.corpora?.includes('species_fact'),
 'remaining first divergence: open ended behavior routed only through care/evidence');
assert.ok(retrievedCarePending.length>=1,'frozen first divergence: pending care sources are returned');
assert.equal(directReviewed.length,0,'no direct-reviewed citation on this specific retrieval');
console.log('AQUA_CORY_SOURCE_SCOPE_RESEARCH_FROZEN_PASS',JSON.stringify({
 webPublicPages:3,webFullSnapshots:0,modelJudgmentCount:11,
 userUtteranceOnly:2,otherUnreviewed:9,
 fakeScientificCitationPromoted:0,
 firstDivergence:{queryDomain:classifier.route.domainDecision,
   returnedPendingCare:retrievedCarePending.length,eligibleReviewed:directReviewed.length,
   indexedCoryFactsInCorpus:indexedCoryFacts.length,
   speciesFactsExcludedByRoute:!classifier.route.filters.corpora?.includes('species_fact')}, 
 modelScientificApproval:false,parentM0:'FAILED',production:'BLOCKED',
}));
