import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {getCatalogReviewSourceCandidates} from '../src/data/catalogReviewSourceCandidates';
import {getApprovedCatalogFieldReviews, getCatalogFieldReviews} from '../src/data/catalogFieldReviews';

const data=JSON.parse(readFileSync('evaluation/product/aqua-m2-focus60-beckfordi-primary-territoriality-license-scope-20261130.json','utf8'));
const hash=(buf:Buffer)=>createHash('sha256').update(buf).digest('hex');
const validate=(d:typeof data)=>{
 assert.equal(d.kind,'AQUA_M2_ORIGINAL_CC_BY_PRIMARY_TERRITORIALITY_SCOPE_AND_TABLE_RIGHTS_REVIEW_PACKET');
 assert.equal(d.status,'PRIMARY_ORIGINAL_PDF_AND_PUBLISHER_LICENSE_HASH_VERIFIED_BUT_SCIENCE_REVIEW_HOLD');
 assert.equal(d.sourceDiscoveryDelta.originalFocusDirectFieldGaps,26);
 assert.equal(d.sourceDiscoveryDelta.previouslyNoExactOriginalSources,19);
 assert.equal(d.sourceDiscoveryDelta.nowWithoutAnyKnownScopedCandidate,18);
 assert.equal(d.sourceDiscoveryDelta.newlyRegisteredScopedPrimaryScientificSourceCandidates,1);
 assert.equal(d.sourceDiscoveryDelta.formalOriginalReviewerEligibleGapsStill,0);
 assert.equal(d.sourceDiscoveryDelta.scientificFieldCoverageApprovedByThisWork,0);
 const x=d.primaryEvidence;
 assert.equal(x.fieldKey,'sp_0473/territoriality');
 assert.equal(x.canonicalTaxon,'Nannostomus beckfordi');
 assert.equal(x.historicalStudyTaxon,'Nannostomus beckfordi aripirangensis');
 assert.equal(x.acceptedTaxonomyFromITIS.tsn,'163100');
 assert.equal(x.acceptedTaxonomyFromITIS.validName,'Nannostomus beckfordi Günther, 1872');
 assert.equal(x.acceptedTaxonomyFromITIS.standing,'invalid junior synonym');
 assert.equal(x.acceptedTaxonomyFromITIS.scientificExtensionToAllPopulationsApproved,false);
 assert.equal(x.publisherRights.declaration,'CC BY 4.0');
 assert.equal(x.publisherRights.finalRecordRightsSignoff,false);
 assert.equal(x.originalPages,18);
 assert.equal(x.observedHabitat,'800-L, 75-cm-deep planted aquarium with other characins, at about 24°C');
 assert.equal(hash(readFileSync('/tmp/aqua-m2-naturalis-504704-wickler1957.pdf')),x.originalPdfSha256);
 assert.equal(hash(readFileSync('/tmp/aqua-m2-naturalis-504704-landing.html')),x.originalRepositoryMetadataSha256);
 assert.equal(x.cannotEstablish.length,5);
 const y=d.independentReference;
 assert.equal(y.exactStudiedSpecies,'Nannostomus beckfordi');
 assert.equal(y.groupCountIsExperimentalNotMinimum,true);
 assert.equal(y.sourceReusePermissionUnverified,true);
 assert.equal(y.copyrightedArticleTextImported,false);
 assert.equal(y.role,'reference_only_comparison_not_Field_Authority_fact');
 const group=d.groupSizeRightsScope;
 assert.equal(group.declaredLicense,'CC BY 4.0 for own species table and pair verdicts');
 assert.equal(group.publisherTableFieldsMatch,true);
 assert.equal(group.faqProseAutomaticallyLicensed,false);
 assert.equal(group.independentlyProvenUpstreamRights,false);
 assert.equal(group.scientificallyProvenMinimumGroupNumber,false);
 const sources=getCatalogReviewSourceCandidates('sp_0473').filter(r=>r.id===x.sourceRegistryId);
 assert.equal(sources.length,1);
 assert.equal(sources[0].reviewStatus,'draft');
 assert.equal(sources[0].sourceType,'peer_reviewed');
 assert.equal(sources[0].url,x.sourcePage);
 assert.equal(getCatalogFieldReviews('sp_0473').filter(r=>r.field==='territoriality').length,0);
 assert.equal(getApprovedCatalogFieldReviews('sp_0473').some(r=>r.field==='territoriality'),false);
 const a=d.reviewerAuthority;
 assert.equal(a.newCatalogFieldReviewsApproved,0);
 assert.equal(a.originalReviewerPaidCalls,0);
 assert.equal(a.independentTerritorialityScienceSignoff,false);
 assert.equal(a.finalRightsSignoff,false);
 assert.equal(a.originalReviewerReadyForNewFields,0);
 assert.equal(a.proposedMinimumGroupSize,null);
 assert.equal(a.mayChangePairRules,false);
 assert.equal(a.mayAuthorizeNewFish,false);
 assert.equal(a.currentStatus,'DRAFT_SOURCE_CONTEXT_CONFLICT_HOLD');
};
validate(data);
for(const [name,mutate] of [
 ['FORGE_ALL_SUBSPECIES_TRANSFER',(d:any)=>d.primaryEvidence.acceptedTaxonomyFromITIS.scientificExtensionToAllPopulationsApproved=true],
 ['FORGE_TERRITORIALITY_FIELD_APPROVAL',(d:any)=>d.reviewerAuthority.newCatalogFieldReviewsApproved=1],
 ['FORGE_RIGHTS_SIGNOFF',(d:any)=>d.reviewerAuthority.finalRightsSignoff=true],
 ['TURN_PDF_EXPERIMENT_GROUP_INTO_MIN',(d:any)=>d.reviewerAuthority.proposedMinimumGroupSize=10],
 ['FORGE_POSITIVE_PAIR',(d:any)=>d.reviewerAuthority.mayChangePairRules=true],
 ['FALSIFY_1957_SCOPE',(d:any)=>d.primaryEvidence.observedHabitat='30-L home aquarium all year'],
 ['FALSE_WILEY_RIGHTS',(d:any)=>d.independentReference.sourceReusePermissionUnverified=false],
 ['COPY_RESTRICTED_WILEY_PROSE',(d:any)=>d.independentReference.copyrightedArticleTextImported=true],
 ['FORGE_FAQ_RIGHTS',(d:any)=>d.groupSizeRightsScope.faqProseAutomaticallyLicensed=true],
 ['SUPPRESS_UPSTREAM_COPYRIGHT',(d:any)=>d.groupSizeRightsScope.independentlyProvenUpstreamRights=true],
 ['REWRITE_ORIGINAL_PDF_HASH',(d:any)=>d.primaryEvidence.originalPdfSha256='0'.repeat(64)],
 ['CLAIM_FIELD_EXACT_NOT_DRAFT',(d:any)=>d.reviewerAuthority.currentStatus='APPROVED_TERRITORIALITY_RULE'],
] as Array<[string,(d:any)=>void]>){
 const mutation=structuredClone(data);mutate(mutation);
 assert.throws(()=>validate(mutation),undefined,'reject '+name);
 console.log('AQUA_M2_BECKFORDI_TERRITORIALITY_SCOPE_NEGATIVE_REJECT',name);
}
console.log('AQUA_M2_BECKFORDI_CC_BY_PRIMARY_SCIENCE_SOURCE_SCOPE_PASS',
 JSON.stringify({originalPdfSha:data.primaryEvidence.originalPdfSha256,
   candidate:'sp_0473/territoriality',experimentalMinNotApproved:true,
   wikipediaFallback:false,scientificFieldApprovals:0,
   negativeMutations:12,originalFieldAuthorityNotMutated:true}));
