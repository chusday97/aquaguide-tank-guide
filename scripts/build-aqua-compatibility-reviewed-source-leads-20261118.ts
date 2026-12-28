/** Research leads captured from CURRENT ORIGINAL PUBLISHER pages, NOT
 * reviewed scientific claims. The full remote page/PDF could not be fetched
 * from local Mac (timeouts); only exact excerpts observed in public browser
 * retrieval are SHA-pinned. Reviewer and raw-document byte SHA are therefore
 * REQUIRED BEFORE promotion. Never import this into runtime authority. */
import {createHash} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
const sha=(s:string)=>createHash('sha256').update(s,'utf8').digest('hex');
const sourceRecords=[
 {
  sourceId:'source-lead-20261118-sf-agassizii',
  speciesScope:'exact_species',
  scientificName:'Apistogramma agassizii',
  publisher:'Seriously Fish',url:'https://www.seriouslyfish.com/species/apistogramma-agassizii',
  sourceSection:'Aquarium size + Behaviour and compatibility',
  excerpt:'or more are acceptable for a single pair with a group requiring larger quarters.',
  relatedMetricFromPublisherPage:{aquariumBaseCm:[60,30]},
  candidateFields:['tank_size','territoriality','social_behavior'],
  applicability:['single_pair','larger_group_requires_more_space',
   'wild_caught_vs_captive_reared_may_differ'],
  prohibitions:['do_not_project_single_pair_minimum_to_group',
   'do_not_treat_community_aquarium_as_universal_pair_safety'],
 },
 {
  sourceId:'source-lead-20261118-ai-agassizii',
  speciesScope:'exact_species',
  scientificName:'Apistogramma agassizii',
  publisher:'Aquarium Industries',
  url:'https://www.aquariumindustries.com.au/wp-content/uploads/2015/03/Cichlid-Agassizis-Dwarf.pdf',
  sourceSection:'General Information + Compatibility',
  excerpt:'does very well in a heavily planted tank (minimum 90cm).',
  additionalExactExcerpt:'can be very protective of his females and fry',
  candidateFields:['tank_size','territoriality','social_behavior'],
  applicability:['heavily_planted_aquarium','parental_guarding'],
  relatedMetricFromPublisherPage:{minimumLengthCm:90},
  prohibitions:['do_not_replace_60cm_with_90cm_without_independent_conflict_review',
   'no_generalized_breeding_aggression_outside_expressed_conditions']
 },
 {
  sourceId:'source-lead-20261118-sf-guppy',
  speciesScope:'exact_species',
  scientificName:'Poecilia reticulata',
  publisher:'Seriously Fish',
  url:'https://www.seriouslyfish.com/species/poecilia-reticulata/',
  sourceSection:'Maintenance + Behaviour and compatibility + Reproduction',
  excerpt:'long-term maintenance should be in moderately hard or harder water.',
  additionalExactExcerpt:'Adult fish will eat the young',
  thirdExactExcerpt:'Do not keep with fin-nipping species',
  candidateFields:['water','ph','social_behavior','predation'],
  applicability:['long_term_water_hardness','own_fry_life_stage',
    'fin_nipping_tankmate_vulnerability'],
  prohibitions:['adult_eats_own_fry_not_proof_of_other_species_predation',
   'no_guppy_agassizii_pair_verdict_in_this_source']
 },
 {
  sourceId:'source-lead-20261118-coop-apistogramma',
  speciesScope:'genus_only',
  scientificName:'Apistogramma spp.',
  publisher:'Aquarium Co-Op',
  url:'https://www.aquariumcoop.com/blogs/aquarium/apistogramma-dwarf-cichlid',
  sourceSection:'How to Set Up an Aquarium for Apistos',
  excerpt:'they will hunt down your dwarf shrimp, baby fish',
  candidateFields:['predation','social_behavior'],
  applicability:['generic_apistogramma_small_prey_only'],
  prohibitions:['cannot_auto_inherit_to_exact_A_agassizii_without_reviewer',
   'cannot_claim_adult_guppy_is_prey',
   'cannot_upgrade_ornamental_variant_without_identity_approval']
 }
] as const;
const sources=sourceRecords.map(row=>({
 ...row,excerptSha256:sha(row.excerpt),
 ...('additionalExactExcerpt'in row?{
  additionalExcerptSha256:sha(row.additionalExactExcerpt)
 }:{}),
 ...('thirdExactExcerpt'in row?{
  thirdExcerptSha256:sha(row.thirdExactExcerpt)
 }:{}),
 fullOriginalRawBytesSha256:null,
 fullOriginalRawTextSha256:null,
 retrievedExcerptVerifiedWithWebPage:true,
 originalRawBytesDownloadedInProject:false,
 independentReviewer:{status:'NOT_RUN',claimId:null,model:null,
  adjudication:null},
 reviewStatus:'draft' as const,
 eligibleToWriteRuntime:false,
 notes:'Exact source excerpt was read on original public publisher page, SHA applies to excerpt only; full source SHA and independent field-specific Reviewer still missing.'
}));
const riskResolution=[
 {id:'agassizii-space-source-conflict',field:'tank_size',
  speciesId:'sp_0017',sourceIds:[sources[0].sourceId,sources[1].sourceId],
  issue:'Two professional sources differ: Seriously Fish 60×30 cm for a single pair; Aquarium Industries states 90 cm in planted aquarium. Species stage/group, context and source hierarchy require separate independent adjudication; not safe to silently choose one value.',
  status:'CONFLICT_HOLD',autoPromotionAllowed:false},
 {id:'agassizii-guppy-direct-pair-absence',field:'direct_pair_risk',
  speciesIds:['sp_0017','sp_0436'],
  sourceIds:[sources[0].sourceId,sources[2].sourceId],
  issue:'Separate species sources cannot prove a direct Agassizii × Guppy shared-water, stage, space or aggression compatibility verdict. Direct pair source is absent in this packet.',
  status:'MISSING_DIRECT_PAIR_REVIEW',autoPromotionAllowed:false},
 {id:'apistogramma-genus-predation-scoping',field:'predation',
  speciesId:'sp_0017',sourceIds:[sources[3].sourceId],
  issue:'Apistogramma genus-level advice about shrimp and small fry cannot automatically certify this species/variant preys on adult guppies.',
  status:'TAXON_SCOPE_HOLD',autoPromotionAllowed:false},
 {id:'guppy-juvenile-life-stage',field:'life_stage_predation',
  speciesId:'sp_0436',sourceIds:[sources[2].sourceId],
  issue:'Publisher supports adult guppies eating young; must not infer every tankmate species eats guppy fry, and conspecific status must be kept distinct from cross-species predation.',
  status:'FIELD_REVIEW_PENDING',autoPromotionAllowed:false}
];
const packet={
 schema:'aqua.compatibility.publisher-evidence-candidates.v1',
 date:'2026-11-18',purpose:'no-promotion source candidate set',
 fullDirectoryResearchCompleted:false,
 promotionAllowed:false,
 writesAuthority:false,
 sourceCaptureMethod:'public_web_original_publisher_text_excerpt_only',
 publicationSourceIsNotIndependentReview:true,
 sources,
 riskResolution,
 requiredForPromotion:[
  'full_original_raw_document_or_normalized_text_sha256',
  'unchanged_exact_publisher_quote_with_source_locator',
  'independent_model_field_level_subject_scope_condition_relation_conclusion_review',
  'cross_source_conflict_resolution',
  'life_stage_target_and_variant_identity_governance',
  'one_to_one_pair_scope_separate_from_single_species_citations',
  'appropriate_user_tank_facts_and_release_acceptance'
 ]
};
mkdirSync('evaluation/product',{recursive:true});
const path='evaluation/product/aqua-compatibility-publisher-source-candidates-20261118.json';
writeFileSync(path,JSON.stringify(packet,null,2)+'\n');
console.log('AQUA_COMPAT_SOURCE_CANDIDATE_SHA_ONLY_NO_PROMOTION',
 JSON.stringify({path,sources:sources.map(s=>({sourceId:s.sourceId,
 excerptSha256:s.excerptSha256,originalDocumentSha:s.fullOriginalRawBytesSha256,
 reviewStatus:s.reviewStatus,reviewerStatus:s.independentReviewer.status})),
 holds:riskResolution.map(x=>x.id),promotions:0}));
