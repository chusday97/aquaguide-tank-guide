import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import { catalogContentVerifiedSourceIds, catalogFieldReviewSchema, getApprovedCatalogFieldReviews, getCatalogFieldReviews } from '../src/data/catalogFieldReviews';
import { getCatalogReviewSourceCandidates } from '../src/data/catalogReviewSourceCandidates';
import { getCatalogCanonicalIdentity, canInheritCompatibilityFact } from '../src/data/catalogCanonicalIdentity';
import { buildCompatibilityCoreFieldCoverage } from '../src/services/compatibility/compatibility-field-coverage.service';

const l240 = 'sp_0201';
const directApproved = getApprovedCatalogFieldReviews(l240);
assert.equal(directApproved.filter(r => r.field === 'identity').length, 1,
  'Do not repeat an already approved L240 exact-object identity review');
assert.equal(getCatalogCanonicalIdentity(l240), undefined,
  'Direct identity support must not silently become blanket canonical variant inheritance');
const pending = getCatalogFieldReviews(l240).filter(r => r.field === 'territoriality');
assert.equal(pending.length,1,'Expected one L240 exact-object territoriality review candidate');
const claim=pending[0]!;
assert.equal(claim.status,'draft');
assert.equal(claim.resolution,null);
assert.equal(claim.reviewedAt,null);
assert.ok(catalogFieldReviewSchema.safeParse(claim).success);
assert.deepEqual(claim.proposedValue,{traits:['conspecific_territoriality_possible']});
assert.deepEqual(claim.citationIds,['risk-candidate-l240-samekind-territoriality-20261118']);
const source=getCatalogReviewSourceCandidates(l240).find(s=>s.id===claim.citationIds[0]);
assert.ok(source);
assert.equal(source.reviewStatus,'draft');
assert.ok(source.url.endsWith('/leporacanthicus_sp_l240.htm'));
assert.equal(catalogContentVerifiedSourceIds.has(source.id),false);
assert.equal(directApproved.filter(r=>r.field==='territoriality').length,0);
const coverage=buildCompatibilityCoreFieldCoverage();
const l240Coverage=coverage.rows.find(r=>r.speciesId===l240);
assert.ok(l240Coverage);
assert.equal(l240Coverage.fields.territoriality.status,'needs_research');
assert.equal(canInheritCompatibilityFact(l240,'territoriality'),false);
assert.ok(claim.conflictNotes.some(note=>note.includes('not generalized aggression')));
assert.ok(claim.conflictNotes.some(note=>note.includes('do not inherit tank length 150 cm')));

const longfin = 'sp_0172';
const longfinApproved=getApprovedCatalogFieldReviews(longfin);
assert.equal(longfinApproved.length,0);
assert.equal(getCatalogCanonicalIdentity(longfin),undefined);
const longfinDrafts=getCatalogFieldReviews(longfin).filter(r=>r.status==='draft');
assert.deepEqual(longfinDrafts.map(r=>r.field).sort(),['identity','social_behavior']);
assert.ok(longfinDrafts.find(r=>r.field==='identity')?.conflictNotes.some(note=>note.includes('different wild lineage')));
for(const field of ['water','temperature','ph','adult_size','tank_size','social_behavior','territoriality','predation'] as const)
  assert.equal(canInheritCompatibilityFact(longfin,field),false,'No longfin inheritance before review: '+field);
assert.equal(coverage.rows.find(r=>r.speciesId===longfin)?.authoritativeFieldCount,0);
const sourceScope=JSON.parse(readFileSync('evals/AQUA_M2_LONGFIN_L240_SECOND_SOURCE_QA_20261123.json','utf8'));
assert.equal(sourceScope.state,'SCOPE_QA_PASS_NO_FINAL_APPROVAL');
assert.equal(sourceScope.provider,'local_ollama');
const scopeFlags=JSON.parse(sourceScope.raw);
assert.equal(scopeFlags.originalPublisherByteShaVerified,false);
assert.equal(scopeFlags.legalRightsSigned,false);
assert.equal(scopeFlags.scientificFieldApproved,false);
assert.equal(scopeFlags.positivePairPermission,false);
assert.deepEqual(scopeFlags.fieldVerdicts.map((x:any)=>x.id+':'+x.field).sort(),[
 'sp_0172:identity','sp_0172:social_behavior','sp_0201:territoriality'
]);
const modern=JSON.parse(readFileSync('evaluation/product/aqua-m2-six-modern-social-licensed-source-screen-20261123.json','utf8'));
assert.equal(modern.allSixModernSourcePagesLocated,6);
assert.equal(modern.scientificApproval,0);
assert.equal(modern.rightsApproval,0);
assert.equal(modern.sourceRecordsCopiedIntoSupabase,0);
assert.equal(modern.sourcePagesBulkDownloaded,0);
assert.equal(modern.sources.filter((x:any)=>x.commercialReuseLicensed).length,0);
assert.deepEqual(new Set(modern.sources.map((x:any)=>x.speciesId)),new Set([
 'sp_0132','sp_0467','sp_0470','sp_0471','sp_0472','sp_0473'
]));
assert.ok(modern.sources.filter((x:any)=>x.taxonBridge!=='EXACT_NAME').length>=3,
 'New genus aliases need separate approved taxon review, not blind matching');
console.log('PASS L240 exact identity already approved: one direct territoriality DRAFT, no L. galaxias size inheritance, no broad aggression');
console.log('PASS Longfin direct genomic wild-lineage caveat: identity and group DRAFT only, zero runtime inheritance');
