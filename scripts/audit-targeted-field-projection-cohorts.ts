import fs from 'node:fs';
import { getCatalogCanonicalIdentity, canInheritCompatibilityFact } from '../src/data/catalogCanonicalIdentity';
import { getKnowledgeEvidenceCeiling } from '../src/data/knowledgeEvidenceCeilings';
import { getReviewedSpeciesKnowledge, getReviewedSpeciesKnowledgeByBaseScientificName } from '../src/modules/knowledge/speciesKnowledge';
import { reviewVariantEnvironmentFieldBridge } from '../src/data/compatibilityVariantEnvironmentBridgePolicy';

type Field = 'feeding' | 'environment' | 'space' | 'social';
type DebtRow = { species_id:string; common_name:string; scientific_name:string; lane:string; life_type:string; targeted_fields?:string[]; canonical_relationship?:string|null; };
const queue=JSON.parse(fs.readFileSync('docs/species_authority_debt_queue.json','utf8')) as {all_actionable:DebtRow[]};
const rows=queue.all_actionable.filter(row=>row.lane==='targeted_field_research');

const blockFor=(knowledge:any,field:Field)=> field==='environment'?knowledge?.environment:field==='space'?knowledge?.spaceAndGrowth:field==='social'?knowledge?.socialBehavior:undefined;
const parentKnowledge=(speciesId:string)=>{
  const canonical=getCatalogCanonicalIdentity(speciesId);
  if(!canonical) return undefined;
  return canonical.canonicalRootKind==='catalog_species' && canonical.canonicalSpeciesId
    ? getReviewedSpeciesKnowledge(canonical.canonicalSpeciesId)
    : getReviewedSpeciesKnowledgeByBaseScientificName(canonical.canonicalScientificName);
};
const compatibilityFacts:Record<Exclude<Field,'feeding'>,string[]>={
  environment:['water','temperature','ph'],
  space:['adult_size','tank_size'],
  social:['social_behavior','territoriality','predation'],
};
const hasBridgeableEnvironmentFact=(relation:any,parent:any)=>{
  if(!relation || !parent?.environment) return false;
  const env=parent.environment;
  const water=reviewVariantEnvironmentFieldBridge(relation,'water');
  const temperature=reviewVariantEnvironmentFieldBridge(relation,'temperature');
  const ph=reviewVariantEnvironmentFieldBridge(relation,'ph');
  return Boolean(
    (water.supported && ((env.waterType && env.waterType !== 'unknown') || env.waterTypes?.length))
    || (temperature.supported && env.temperatureRangeC)
    || (ph.supported && env.phRange)
  );
};
const disposition=(relation:string|null,field:Field,lifeType:string,parentReviewed:boolean,hasCeiling:boolean,environmentBridgeable:boolean)=>{
  if(hasCeiling) return 'evidence_ceiling_hold';
  if(!relation) return 'direct_field_research';
  if(lifeType!=='fish') return 'non_fish_object_review';
  if(!parentReviewed) return 'parent_field_authority_gap';
  if(field==='feeding') return 'feeding_policy_separate';
  if(relation==='same_taxon_catalog_alias') return 'same_taxon_field_review_candidate';
  if(relation==='color_morph') return field==='environment'?'color_morph_environment_review_candidate':'color_morph_field_review_candidate';
  if(relation==='longfin_variant') return field==='environment'?(environmentBridgeable?'morphology_environment_review_candidate':'environment_bridge_evidence_hold'):'morphology_sensitive_hold';
  if(relation==='selectively_bred_variant') return field==='environment'?(environmentBridgeable?'selective_environment_review_candidate':'environment_bridge_evidence_hold'):'morphology_sensitive_hold';
  if(relation==='trade_strain') return field==='environment'?(environmentBridgeable?'trade_strain_environment_review_candidate':'environment_bridge_evidence_hold'):'relationship_specific_hold';
  return 'relationship_specific_hold';
};

const mapped=rows.map(row=>{
  const canonical=getCatalogCanonicalIdentity(row.species_id)??null;
  const parent=parentKnowledge(row.species_id);
  const targeted=(row.targeted_fields??[]).filter((f):f is Field=>['feeding','environment','space','social'].includes(f));
  const fields=targeted.map(field=>{
    const parentBlock=blockFor(parent,field);
    const parentReviewed=field==='feeding'?false:parentBlock?.evidence?.reviewStatus==='reviewed';
    const ceiling=getKnowledgeEvidenceCeiling(row.species_id,field);
    const precedent=field==='feeding'||!canonical?[]:compatibilityFacts[field].map(fact=>({fact,allowed:canInheritCompatibilityFact(row.species_id,fact as any)}));
    const relationship=canonical?.relationshipType??row.canonical_relationship??null;
    const environmentBridgeable=field==='environment'?hasBridgeableEnvironmentFact(relationship,parent):false;
    return {field,parentReviewed,parentSourceIds:parentBlock?.evidence?.sourceIds??[],ceiling:ceiling?{code:ceiling.code,disposition:ceiling.researchDisposition??null}:null,compatibilityPrecedentOnly:precedent,environmentBridgeable,disposition:disposition(relationship,field,row.life_type,parentReviewed,Boolean(ceiling),environmentBridgeable),autoPromotionAllowed:false};
  });
  return {speciesId:row.species_id,name:row.common_name,scientificName:row.scientific_name,lifeType:row.life_type,canonicalRelationship:canonical?.relationshipType??row.canonical_relationship??null,canonicalScientificName:canonical?.canonicalScientificName??null,canonicalRegistrySource:canonical?.registrySource??null,targetedFields:targeted,fields};
});
const countBy=<T>(items:T[],key:(x:T)=>string)=>Object.fromEntries([...items.reduce((m,x)=>(m.set(key(x),(m.get(key(x))??0)+1),m),new Map<string,number>())].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])));
const slots=mapped.flatMap(row=>row.fields.map(field=>({...field,speciesId:row.speciesId})));
const candidate=new Set(['same_taxon_field_review_candidate','color_morph_environment_review_candidate','color_morph_field_review_candidate','morphology_environment_review_candidate','selective_environment_review_candidate','trade_strain_environment_review_candidate']);
const result={
  version:1,kind:'targeted_field_projection_cohorts',generatedAt:new Date().toISOString(),generatedFrom:'docs/species_authority_debt_queue.json',
  policy:{unitOfWork:'field_scoped_targeted_research',automaticPromotionAllowed:false,compatibilityPolicyIsPrecedentNotAuthority:true,parentKnowledgeMustBeReviewed:true,evidenceCeilingWins:true,morphologySensitiveSpaceSocialStayBlocked:true,nonFishAutomaticInheritanceAllowed:false},
  summary:{rows:mapped.length,fieldSlots:slots.length,byLifeType:countBy(mapped,x=>x.lifeType),byRelationship:countBy(mapped,x=>x.canonicalRelationship??'none'),byField:countBy(slots,x=>x.field),byDisposition:countBy(slots,x=>x.disposition),reviewCandidateFieldSlots:slots.filter(x=>candidate.has(x.disposition)).length,directFieldResearchSlots:slots.filter(x=>x.disposition==='direct_field_research').length,parentAuthorityGapSlots:slots.filter(x=>x.disposition==='parent_field_authority_gap').length,evidenceCeilingSlots:slots.filter(x=>x.disposition==='evidence_ceiling_hold').length,environmentBridgeEvidenceHoldSlots:slots.filter(x=>x.disposition==='environment_bridge_evidence_hold').length,morphologySensitiveHoldSlots:slots.filter(x=>x.disposition==='morphology_sensitive_hold').length,relationshipSpecificHoldSlots:slots.filter(x=>x.disposition==='relationship_specific_hold').length,nonFishObjectReviewSlots:slots.filter(x=>x.disposition==='non_fish_object_review').length},
  rows:mapped,
};
fs.writeFileSync('evaluation/product/targeted-field-projection-cohorts.v1.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result.summary,null,2));
