import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { fishData } from '../src/data/fishData';
import { getLifeType } from '../src/modules/species/species.service';
import { getCatalogCanonicalIdentity } from '../src/data/catalogCanonicalIdentity';
import { getCatalogIdentityBoundary } from '../src/data/catalogIdentityBoundaries';
import { getApprovedCatalogFieldReviews, getCatalogFieldReviews } from '../src/data/catalogFieldReviews';
import { getCatalogReviewSourceCandidates } from '../src/data/catalogReviewSourceCandidates';
import { getBaseSpeciesScientificName } from '../src/modules/species/speciesTaxonomy';
import { buildCompatibilityCoreFieldCoverage } from '../src/services/compatibility/compatibility-field-coverage.service';

const output = 'evaluation/product/aqua-m2-identity-variant-field-review-20261123.json';
const old = JSON.parse(readFileSync('evaluation/product/aqua-m2-2464-bulk-source-field-diff-20261123.json','utf8'));
const taxonomy = JSON.parse(readFileSync('evaluation/product/aqua-gbif-licensed-taxonomy-308-fish-20261118.json','utf8'));
const nameById = new Map(taxonomy.rows.map((r: any) => [r.speciesId, r]));
const live = buildCompatibilityCoreFieldCoverage();
const byId = new Map(live.rows.map(r => [r.speciesId,r]));
const fish = fishData.filter(f => getLifeType(f) === 'fish');
assert.equal(fish.length,308);
assert.equal(live.summary.coreFields.length,8);
assert.equal(old.coreFields.length,2464);
const fishIds = new Set(fish.map(f=>f.id));
const liveFishRows = live.rows.filter(row=>fishIds.has(row.speciesId));
assert.equal(liveFishRows.length,308);
const statusSet = new Set(['reviewed_supported','reviewed_neutral_or_negative']);
const currentReviewed = liveFishRows.reduce((total,row)=> total + live.summary.coreFields.filter(f=>statusSet.has(row.fields[f].status)).length,0);
assert.equal(currentReviewed,1271,'Review baseline drift, re-audit before altering old queue');
const saved = new Map(old.coreFields.map((r:any)=>[r.speciesId+':'+r.field,r]));
for(const row of liveFishRows)for(const field of live.summary.coreFields){
  assert.equal(row.fields[field].status,(saved.get(row.speciesId+':'+field) as any)?.currentReviewStatus,
    'Source diff no longer equals live field review for '+row.speciesId+':'+field);
}
const clone = <T>(x:T):T => JSON.parse(JSON.stringify(x));
const boundaries = fish.filter(f=>getCatalogIdentityBoundary(f.id)).map(f=>{
  const boundary = getCatalogIdentityBoundary(f.id)!;
  const t = nameById.get(f.id) as any;
  assert.ok(t,'308-fish upstream taxon snapshot missing '+f.id);
  const holes = live.summary.coreFields.filter(field=>!statusSet.has(byId.get(f.id)!.fields[field].status));
  assert.equal(holes.length,8, 'Identity boundary must remain fully held for '+f.id);
  assert.equal(Boolean(getCatalogCanonicalIdentity(f.id)),false,'No identity boundary may coexist with accepted canonical bridge');
  return {
    speciesId:f.id,name:f.name,scientificName:f.scientificName,
    boundaryCode:boundary.code,
    candidateTaxa:clone(boundary.candidateTaxa),existingSourceIds:clone(boundary.sourceIds),
    sourceReviewDisposition:boundary.researchDisposition??null,
    gbifNominalStatus:t.taxonomyStatus,
    gbifAcceptedTaxonHint:t.gbifTaxon?.canonicalName??null,
    holdCoreSlots:holes,
    parentTaxonResearchKey:getBaseSpeciesScientificName(f.scientificName)??null,
    requiresExactCatalogObjectProof:true,
    autoUnlockAllowed:false,fieldInheritanceAuthorized:false
  };
});
assert.equal(boundaries.length,91);
const catalogMap = new Map(fish.map(f=>[f.id,f]));
const variantSlots = old.coreFields.filter((r:any)=>r.disposition==='ornamental_variant_requires_reviewed_bridge');
assert.equal(variantSlots.length,370);
const variantGroups:Record<string,any[]> = {
  no_reviewed_canonical_identity:[],
  reviewed_identity_field_not_allowlisted:[],
  reviewed_identity_allowed_but_field_evidence_missing:[]
};
const variantObjects = new Map<string,{ speciesId:string,scientificName:string,baseName:string|null,group:string,blockedFields:string[],canonicalApproved:boolean,inheritanceAllowedFields:string[],sourceIds:string[],governance:string,
  directIdentityReviewState:string,sourcePacketState:string,exactObjectSourceCandidateIds:string[],nextIdentityAction:string }>();
for(const slot of variantSlots){
  const f = catalogMap.get(slot.speciesId)!;
  assert.ok(f,'Missing fish '+slot.speciesId);
  assert.equal(Boolean(getCatalogIdentityBoundary(f.id)),false,'Cannot route terminal identity boundary as generic variant field');
  const canonical = getCatalogCanonicalIdentity(f.id);
  const group = !canonical
    ? 'no_reviewed_canonical_identity'
    : canonical.inheritancePolicy.inheritedFacts.includes(slot.field)
      ? 'reviewed_identity_allowed_but_field_evidence_missing'
      : 'reviewed_identity_field_not_allowlisted';
  variantGroups[group].push({speciesId:slot.speciesId,field:slot.field});
  const approvedIdentity = getApprovedCatalogFieldReviews(f.id).find(r=>r.field==='identity');
  const priorIdentity = getCatalogFieldReviews(f.id).filter(r=>r.field==='identity').at(-1);
  const identityState = approvedIdentity ? 'approved_direct_identity_without_canonical_bridge'
    : priorIdentity?.status==='reviewed' ? 'reviewed_source_not_qualified_for_runtime'
    : priorIdentity?.status==='draft' ? 'identity_draft_pending_independent_review'
    : 'no_identity_field_review';
  const sourceCandidates = getCatalogReviewSourceCandidates(f.id);
  const packetState = approvedIdentity ? 'already_reviewed_identity_do_not_repeat'
    : sourceCandidates.length ? 'source_candidates_draft_scope_only'
    : 'no_source_packet';
  const nextIdentityAction = approvedIdentity ? 'review_remaining_field_authority_not_taxonomic_identity_again'
    : identityState === 'reviewed_source_not_qualified_for_runtime' ? 'verify_original_source_id_and_current_catalog_authority_scope'
    : identityState === 'identity_draft_pending_independent_review' ? 'obtain_original_source_and_rights_and_independent_object_science_signoff'
    : 'obtain_exact_trade_object_source_not_only_parent_species_taxon';
  const item = variantObjects.get(f.id) ?? {speciesId:f.id,scientificName:f.scientificName,
    baseName:getBaseSpeciesScientificName(f.scientificName)??null,group,
    blockedFields:[],canonicalApproved:Boolean(canonical),
    inheritanceAllowedFields:canonical?.inheritancePolicy.inheritedFacts??[],
    sourceIds:canonical?.identityEvidenceSourceIds??[],
    directIdentityReviewState:identityState,sourcePacketState:packetState,
    exactObjectSourceCandidateIds:sourceCandidates.map(s=>s.id),nextIdentityAction,
    governance:'No rule is approved by the existence of a base taxon or by taxon string equality'};
  item.blockedFields.push(slot.field);
  variantObjects.set(f.id,item);
}
assert.deepEqual(Object.fromEntries(Object.entries(variantGroups).map(([key,v])=>[key,v.length])),{
  no_reviewed_canonical_identity:303,
  reviewed_identity_field_not_allowlisted:63,
  reviewed_identity_allowed_but_field_evidence_missing:4
});
const groups = new Map<string,Set<string>>();
for(const i of [...boundaries,...variantObjects.values()]){
  const key=('parentTaxonResearchKey' in i?i.parentTaxonResearchKey:null)
   ??('baseName' in i?i.baseName:null)??'unresolved:'+i.speciesId;
  const set=groups.get(key)??new Set<string>();
  set.add(i.speciesId);groups.set(key,set);
}
const reviewClusters=[...groups].map(([taxon,ids])=>({taxon,fishIds:[...ids].sort(),objectCount:ids.size,
  mayAutomaticallyMergeOrInherit:false})).sort((a,b)=>b.objectCount-a.objectCount || a.taxon.localeCompare(b.taxon));
const categories=Object.fromEntries([...new Set(boundaries.map(i=>i.boundaryCode))].sort()
  .map(k=>[k,boundaries.filter(x=>x.boundaryCode===k).length]));
const variantObjectList=[...variantObjects.values()].sort((a,b)=>a.speciesId.localeCompare(b.speciesId));
const missingCanonical=variantObjectList.filter(x=>x.group==='no_reviewed_canonical_identity');
const missingCanonicalStateCounts=Object.fromEntries([...new Set(missingCanonical.map(x=>x.directIdentityReviewState))].sort().map(s=>[s,missingCanonical.filter(x=>x.directIdentityReviewState===s).length]));
assert.deepEqual(missingCanonicalStateCounts,{
  approved_direct_identity_without_canonical_bridge:1,
  identity_draft_pending_independent_review:1,
  no_identity_field_review:40,
  reviewed_source_not_qualified_for_runtime:1,
});
assert.equal(missingCanonical.find(x=>x.speciesId==='sp_0201')?.directIdentityReviewState,'approved_direct_identity_without_canonical_bridge');
assert.equal(missingCanonical.find(x=>x.speciesId==='sp_0172')?.directIdentityReviewState,'identity_draft_pending_independent_review');
const result={
  schemaVersion:1,kind:'AQUA_M2_CURRENT_IDENTITY_VARIANT_SAFETY_TRIAGE',
  sourceAuthority:'current compatibility field coverage, existing reviewed canonical registry and terminal identity boundaries',
  sourceSnapshots:['evaluation/product/aqua-m2-2464-bulk-source-field-diff-20261123.json',
                   'evaluation/product/aqua-gbif-licensed-taxonomy-308-fish-20261118.json'],
  summary:{fishCount:308,coreFields:2464,alreadyReviewed:currentReviewed,unready:1193,
    identityBoundaryFish:boundaries.length,identityHeldCoreSlots:boundaries.length*8,
    identityCodeCounts:categories,qualifiedVariantUnreadySlots:variantSlots.length,
    qualifiedVariantFishWithHoles:variantObjects.size,
    variantHoldsByReason:Object.fromEntries(Object.entries(variantGroups).map(([k,v])=>[k,{fields:v.length,
      fish:new Set(v.map(x=>x.speciesId)).size}])),
    otherDirectUnreadyFields:1193-728-370,
    missingCanonicalIdentityStateCounts:missingCanonicalStateCounts,
    alreadyApprovedDirectIdentityNotVariantBridgeSpeciesIds:missingCanonical.filter(x=>x.directIdentityReviewState==='approved_direct_identity_without_canonical_bridge').map(x=>x.speciesId),
    identityDraftSourcePacketSpeciesIds:missingCanonical.filter(x=>x.directIdentityReviewState==='identity_draft_pending_independent_review').map(x=>x.speciesId),
    nominalTaxonomyOnly:boundaries.filter(x=>x.gbifNominalStatus==='exact_species_but_identity_hold').length,
    identityResearchClusters:reviewClusters.length,
    newApprovedIdentityBridges:0,newApprovedFields:0,newPairPermissions:0},
  guard:{noAutomaticPromotion:true,noAutomaticVariantInheritance:true,
    forbiddenToTreatGBIFAcceptedSpeciesAsExactTradeObject:true,
    alreadyReviewedCanonicalIdentityNotResearchedAgain:true,
    sourceSpecificPermissionsRequiredForEveryInheritedFact:true,
    noProductionWrites:true,noPaidModelCalls:true},
  identityBoundaries:boundaries,variantObjects:variantObjectList,reviewClusters
};
assert.equal(result.summary.otherDirectUnreadyFields,95);
assert.equal(result.summary.identityBoundaryFish,91);
assert.equal(result.summary.qualifiedVariantFishWithHoles,57);
assert.equal(result.summary.identityHeldCoreSlots+result.summary.qualifiedVariantUnreadySlots+result.summary.otherDirectUnreadyFields,1193);
mkdirSync('evaluation/product',{recursive:true});
writeFileSync(output,JSON.stringify(result,null,2)+'\n');
console.log('AQUA_M2_IDENTITY_VARIANT_FIELD_HOLD_TRIAGE_PASS',JSON.stringify(result.summary));
