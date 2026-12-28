/** Bounded exact-object identity evidence pre-approval: 43 no-bridge Aqua variants.
 * Sources: existing 308 review and previously audited FDA/GloFish public register.
 * No live request, no implicit approval or new schema.
 */
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { getCatalogCanonicalIdentity } from '../src/data/catalogCanonicalIdentity';
import { getCatalogIdentityBoundary } from '../src/data/catalogIdentityBoundaries';
const input='evaluation/product/aqua-m2-identity-variant-field-review-20261123.json';
const output='evaluation/product/aqua-m2-first-43-variant-exact-object-review-gate-20261123.json';
const report=JSON.parse(readFileSync(input,'utf8'));
const pending=report.variantObjects.filter((x:any)=>x.group==='no_reviewed_canonical_identity');
assert.equal(pending.length,43);assert.equal(pending.reduce((s:number,x:any)=>s+x.blockedFields.length,0),303);
const fda='https://www.fda.gov/animal-veterinary/intentional-genomic-alterations-igas-animals/intentional-genomic-alterations-igas-animals-risk-reviewed-igas';
const canada='https://www.canada.ca/en/environment-climate-change/services/managing-pollution/evaluating-new-substances/voluntary-public-engagement-initiative.html';
const focus=['sp_0152','sp_0364','sp_0419'];
const clauses:Record<string,{registryEvidence:string[],exactObjectOutcome:string,rejectedInference:string}> = {
 sp_0152: {registryEvidence:['FDA GloFish Red/Purple/Blue/Orange/Green Danio: Danio rerio','Canada GloFish blue/purple danios: Danio rerio'],
  exactObjectOutcome:'species_level_parent_supported_but_generic_GloFish_lineage_not_uniquely_determined',
  rejectedInference:'FDA register lists several separate lines; catalog GloFish without a specific registered line is not uniquely one lineage'},
 sp_0364:{registryEvidence:['FDA enumerates red, purple, blue, orange and green GloFish Danio lines, all Danio rerio'],
  exactObjectOutcome:'species_level_parent_supported_but_pink_named_lineage_not_in_specific_Danio_FDA_list',
  rejectedInference:'Pink Glo Danio is not the same as FDA Pink Tetra or Pink Betta'},
 sp_0419:{registryEvidence:['FDA GloFish Orange Danio YZF2010 RDNA in Danio rerio','Canada Sunburst Orange Danio: Danio rerio genetically modified'],
  exactObjectOutcome:'orange_danio_parent_supported_but_longfin_characteristic_not_authenticated',
  rejectedInference:'Official orange Danio record does not itself establish ornamental Longfin strain identity or inherited husbandry facts'}
};
const firstBatch=pending.filter((x:any)=>focus.includes(x.speciesId)).map((x:any)=>{
 assert.equal(x.baseName,'Danio rerio');assert.ok(getCatalogCanonicalIdentity(x.speciesId)===undefined);
 assert.ok(!getCatalogIdentityBoundary(x.speciesId));
 return {...x, evidence:{sourceUrls:[fda,canada],originalWebsiteDataFetchedOnMac:false,
  humanVerifiedRegistryFacts:clauses[x.speciesId].registryEvidence,
  exactObjectOutcome:clauses[x.speciesId].exactObjectOutcome,
  rejectedInference:clauses[x.speciesId].rejectedInference,
  providerReuse:'official government brief referential facts; not a full copied dataset',
  provenanceContentHash:null},
  stage:'taxon_only_historical_source_fact_no_exact_lineage_approval',independentTaxonReviewerApproved:false,
  scientificFieldReviewerApproved:false,rightsFinalVerified:false,canPromoteIdentity:false,
  canInheritFields:false,canGrantPairPermission:false};
});
assert.equal(firstBatch.length,3);
const rest=pending.filter((x:any)=>!focus.includes(x.speciesId));
const grouped=new Map<string,typeof rest>();
for(const row of rest){
 const key=row.baseName??'unknown';
 const rows=grouped.get(key)??[];
 rows.push(row);grouped.set(key,rows);
}
const groups=[...grouped.entries()]
 .map(([base,rows])=>({base,objectCount:rows.length,ids:rows.map(x=>x.speciesId),
  next:'recheck exact ornamental object evidence and reviewed parent, not parent GBIF alone',
  noAutomaticPromotion:true}))
 .sort((a,b)=>b.objectCount-a.objectCount||a.base.localeCompare(b.base));
const out={schemaVersion:1,kind:'AQUA_M2_FIRST_43_EXACT_VARIANT_OBJECT_REVIEW_GATE',
 baseline:{missingIdentityBridgeVariants:43,identityBridgeHeldCoreFields:303},
 sourceBoundary:'FDA and Canada government published taxon descriptions only; no actual original web byte hash from Mac due TLS error',
 reviewBatch:firstBatch,remainingVariantGroups:groups,
 summary:{exactObjectsScreened:3,registeredParentSpeciesLinksSupported:3,
  exactVariantLineagesApproved:0,newCanonicalIdentitiesApproved:0,
  fieldInheritanceReleased:0,fieldsApproved:0,pairPermissionsGranted:0,
  unreviewedVariantsRemaining:43,unreviewedFieldsRemaining:303,
  taxonOnlyEvidenceCandidates:3,stillNeedExactObjectProof:3,
  requiresSeparateReviewerAndRightsApproval:true},
 policy:{reusingExistingAuthority:true,noBulkFishBaseReingest:true,
  noGroupWiseVariantAutoInheritance:true,noPublicSchemaWrites:true,noPaidRequests:true}
};
writeFileSync(output,JSON.stringify(out,null,2)+'\n');
console.log('AQUA_FIRST_43_VARIANT_EXACT_OBJECT_SOURCE_BATCH',JSON.stringify(out.summary));
