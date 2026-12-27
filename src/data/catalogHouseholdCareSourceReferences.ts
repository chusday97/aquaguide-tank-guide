/**
 * T1 household aquarium reference-only presentation projection.
 * Provenance: evals/AQUA_T1_CATALOG12_HOUSEHOLD_CARE_SOURCE_REVIEWER_MATRIX_20261209.json
 *
 * These 14 candidates are NOT published species. Only numeric home-care facts
 * (no copied editorial descriptions or images) are shown with attribution.
 * Original 12 have temperature source support with pH/GH partial; two added
 * candidates have source-page SHA + visible numeric ranges only, with all
 * independent Reviewer statuses pending. All Field Authority fields remain
 * unapproved. Never import these values into SpeciesKnowledge, evaluateCompatibility,
 * fishData, stocking, public published-species catalog, or a positive PairRule.
 */

export type HouseholdReferenceRange = readonly [number, number];

export interface HouseholdCareSourceReference {
  readonly candidateKey: string;
  readonly scientificName: string;
  readonly sourcePublisher: 'Seriously Fish';
  readonly sourceUrl: string;
  readonly sourcePageSha256Observed: string;
  readonly temperatureC: HouseholdReferenceRange;
  readonly pH: HouseholdReferenceRange;
  readonly ghDgh: HouseholdReferenceRange;
  readonly temperatureSourceSupport: 'supported' | 'pending';
  readonly phSourceSupport: 'partial' | 'pending';
  readonly ghSourceSupport: 'partial' | 'pending';
  readonly referenceGrade: 'professional_reference_unapproved';
  readonly fieldAuthorityApproved: false;
  readonly eligibleForCompatibility: false;
  readonly publicCareCardApproved: false;
}

const sourceReferenceRows = Object.freeze(
  [
  {"candidateKey": "aqua_candidate_20261208_01","scientificName": "Boraras brigittae","sourcePublisher": "Seriously Fish","sourceUrl": "https://www.seriouslyfish.com/species/boraras-brigittae/","sourcePageSha256Observed": "86548cac6553711e16932cb4a9a8f9a76801bedb7e9a72ecc6f8c58ed836fa8d","temperatureC": [20,28],"pH": [4,7],"ghDgh": [1,10],"temperatureSourceSupport": "supported","phSourceSupport": "partial","ghSourceSupport": "partial","referenceGrade": "professional_reference_unapproved","fieldAuthorityApproved": false,"eligibleForCompatibility": false,"publicCareCardApproved": false},
  {"candidateKey": "aqua_candidate_20261208_02","scientificName": "Boraras maculatus","sourcePublisher": "Seriously Fish","sourceUrl": "https://www.seriouslyfish.com/species/boraras-maculatus/","sourcePageSha256Observed": "2dd4d2d9d684dd6c90d84df52e5c264a6efd09b9db8bbb9c779b9a3e732cde29","temperatureC": [20,28],"pH": [4,6.5],"ghDgh": [1,5],"temperatureSourceSupport": "supported","phSourceSupport": "partial","ghSourceSupport": "partial","referenceGrade": "professional_reference_unapproved","fieldAuthorityApproved": false,"eligibleForCompatibility": false,"publicCareCardApproved": false},
  {"candidateKey": "aqua_candidate_20261208_03","scientificName": "Boraras urophthalmoides","sourcePublisher": "Seriously Fish","sourceUrl": "https://www.seriouslyfish.com/species/boraras-urophthalmoides/","sourcePageSha256Observed": "6ead228d0aeebc31a6f3c7a2b66701bc680035b2a8ee91942f395cba546de031","temperatureC": [20,28],"pH": [6,7],"ghDgh": [1,10],"temperatureSourceSupport": "supported","phSourceSupport": "partial","ghSourceSupport": "partial","referenceGrade": "professional_reference_unapproved","fieldAuthorityApproved": false,"eligibleForCompatibility": false,"publicCareCardApproved": false},
  {"candidateKey": "aqua_candidate_20261208_04","scientificName": "Boraras merah","sourcePublisher": "Seriously Fish","sourceUrl": "https://www.seriouslyfish.com/species/boraras-merah/","sourcePageSha256Observed": "0096fa7f8d3716d3d35bc7e6431515a8148c2b3bd4f01369fe18611813b110b5","temperatureC": [20,28],"pH": [4,6.5],"ghDgh": [1,5],"temperatureSourceSupport": "supported","phSourceSupport": "partial","ghSourceSupport": "partial","referenceGrade": "professional_reference_unapproved","fieldAuthorityApproved": false,"eligibleForCompatibility": false,"publicCareCardApproved": false},
  {"candidateKey": "aqua_candidate_20261208_05","scientificName": "Trigonostigma espei","sourcePublisher": "Seriously Fish","sourceUrl": "https://www.seriouslyfish.com/species/trigonostigma-espei/","sourcePageSha256Observed": "0e848d8d787d3353cee2b0181f1753fb371f7117ae542464df66040c3463415c","temperatureC": [23,28],"pH": [5.5,7.5],"ghDgh": [1,10],"temperatureSourceSupport": "supported","phSourceSupport": "partial","ghSourceSupport": "partial","referenceGrade": "professional_reference_unapproved","fieldAuthorityApproved": false,"eligibleForCompatibility": false,"publicCareCardApproved": false},
  {"candidateKey": "aqua_candidate_20261208_06","scientificName": "Microdevario kubotai","sourcePublisher": "Seriously Fish","sourceUrl": "https://www.seriouslyfish.com/species/microdevario-kubotai/","sourcePageSha256Observed": "3af7281ca8f1dae8b568c3e1c0740251589dd21bf9c4469289a90cddc4e5f834","temperatureC": [20,27],"pH": [6,7],"ghDgh": [1,10],"temperatureSourceSupport": "supported","phSourceSupport": "partial","ghSourceSupport": "partial","referenceGrade": "professional_reference_unapproved","fieldAuthorityApproved": false,"eligibleForCompatibility": false,"publicCareCardApproved": false},
  {"candidateKey": "aqua_candidate_20261208_07","scientificName": "Danio margaritatus","sourcePublisher": "Seriously Fish","sourceUrl": "https://www.seriouslyfish.com/species/danio-margaritatus/","sourcePageSha256Observed": "60d5b852bbcf11d3c050b1624ecac2a6a8524681d341f7951e49ef3d3c86720b","temperatureC": [20,26],"pH": [6.5,7.5],"ghDgh": [5,15],"temperatureSourceSupport": "supported","phSourceSupport": "partial","ghSourceSupport": "partial","referenceGrade": "professional_reference_unapproved","fieldAuthorityApproved": false,"eligibleForCompatibility": false,"publicCareCardApproved": false},
  {"candidateKey": "aqua_candidate_20261208_08","scientificName": "Danio erythromicron","sourcePublisher": "Seriously Fish","sourceUrl": "https://www.seriouslyfish.com/species/danio-erythromicron/","sourcePageSha256Observed": "d261565a436f4ab91d6646a3720f6680e6e42588e4672e7b140d9af6b83a1780","temperatureC": [20,24],"pH": [7,8],"ghDgh": [12,20],"temperatureSourceSupport": "supported","phSourceSupport": "partial","ghSourceSupport": "partial","referenceGrade": "professional_reference_unapproved","fieldAuthorityApproved": false,"eligibleForCompatibility": false,"publicCareCardApproved": false},
  {"candidateKey": "aqua_candidate_20261208_09","scientificName": "Pseudomugil gertrudae","sourcePublisher": "Seriously Fish","sourceUrl": "https://www.seriouslyfish.com/species/pseudomugil-gertrudae/","sourcePageSha256Observed": "676b8b4556f04bfc700d71f77f220d610667cdb6f76c10bcaeee4f3f45c9ffc4","temperatureC": [21,28],"pH": [4.5,7.5],"ghDgh": [5,12],"temperatureSourceSupport": "supported","phSourceSupport": "partial","ghSourceSupport": "partial","referenceGrade": "professional_reference_unapproved","fieldAuthorityApproved": false,"eligibleForCompatibility": false,"publicCareCardApproved": false},
  {"candidateKey": "aqua_candidate_20261208_10","scientificName": "Hoplisoma habrosum","sourcePublisher": "Seriously Fish","sourceUrl": "https://www.seriouslyfish.com/species/hoplisoma-habrosum/","sourcePageSha256Observed": "e6587391679e3335bfd695a1027510decaf2957373a20622303c8cfba4293a3a","temperatureC": [20,26],"pH": [5.5,7.5],"ghDgh": [2,10],"temperatureSourceSupport": "supported","phSourceSupport": "partial","ghSourceSupport": "partial","referenceGrade": "professional_reference_unapproved","fieldAuthorityApproved": false,"eligibleForCompatibility": false,"publicCareCardApproved": false},
  {"candidateKey": "aqua_candidate_20261208_11","scientificName": "Hoplisoma sterbai","sourcePublisher": "Seriously Fish","sourceUrl": "https://www.seriouslyfish.com/species/hoplisoma-sterbai/","sourcePageSha256Observed": "888d70d8f92c47c935fe81bc4c59a3d9474454e6cd442985b9c1c49996a7f1fd","temperatureC": [24,28],"pH": [6,7.6],"ghDgh": [1,15],"temperatureSourceSupport": "supported","phSourceSupport": "partial","ghSourceSupport": "partial","referenceGrade": "professional_reference_unapproved","fieldAuthorityApproved": false,"eligibleForCompatibility": false,"publicCareCardApproved": false},
  {"candidateKey": "aqua_candidate_20261208_12","scientificName": "Trichopsis pumila","sourcePublisher": "Seriously Fish","sourceUrl": "https://www.seriouslyfish.com/species/trichopsis-pumila/","sourcePageSha256Observed": "6ef83e402a26e602b46d940e82014f3ae2b010b17de8471fa00429944633e8a4","temperatureC": [22,28],"pH": [5,7.5],"ghDgh": [1,12],"temperatureSourceSupport": "supported","phSourceSupport": "partial","ghSourceSupport": "partial","referenceGrade": "professional_reference_unapproved","fieldAuthorityApproved": false,"eligibleForCompatibility": false,"publicCareCardApproved": false},
  {"candidateKey":"aqua_candidate_20261208_13","scientificName":"Poecilia wingei","sourcePublisher":"Seriously Fish","sourceUrl":"https://www.seriouslyfish.com/species/poecilia-wingei/","sourcePageSha256Observed":"c0127b9e9e4ff923b26aa3cde9f7d02a5bf291f9aed832330d3fda445f891476","temperatureC":[24,30],"pH":[7,8.5],"ghDgh":[15,35],"temperatureSourceSupport":"pending","phSourceSupport":"pending","ghSourceSupport":"pending","referenceGrade":"professional_reference_unapproved","fieldAuthorityApproved":false,"eligibleForCompatibility":false,"publicCareCardApproved":false},
  {"candidateKey":"aqua_candidate_20261208_14","scientificName":"Trichogaster lalius","sourcePublisher":"Seriously Fish","sourceUrl":"https://www.seriouslyfish.com/species/trichogaster-lalius/","sourcePageSha256Observed":"994a2079af6f6d34333f5618872aa5e665d67bf837c906db82a66afefd2676f6","temperatureC":[22,27],"pH":[6,7.5],"ghDgh":[2,18],"temperatureSourceSupport":"pending","phSourceSupport":"pending","ghSourceSupport":"pending","referenceGrade":"professional_reference_unapproved","fieldAuthorityApproved":false,"eligibleForCompatibility":false,"publicCareCardApproved":false},
  ] as const satisfies readonly HouseholdCareSourceReference[],
);

/**
 * Source-only additional household care for the same 14 PRIVATE candidates.
 * "Standard length" (SL) is not total length. Base cm measurements and
 * pair/group example liters are NOT approved minimum tank liters. Original
 * observed web pages contain dynamic bytes; SHA below is a dated observation.
 * Never use as SpeciesKnowledge, tank/stocking thresholds or positive PairRule.
 */
export type HouseholdSocialMode = 'schooling'|'shoaling'|'group'|'pair_or_small_group'|'colony'|'pair_caution';
export type HouseholdBehaviorSourceTag = 'peaceful_timid'|'peaceful_community'|'peaceful_small_species'|'shy_males_compete'|'peaceful_group'|'peaceful_pair_or_small_group'|'female_territory_crossbreed_caution'|'territorial_pair_caution';
export interface HouseholdExtraSourceOnlyReference {
  readonly candidateKey:string;
  readonly sourcePageSha256Observed:string;
  readonly adultStandardLengthMm:number|null;
  readonly suggestedTankBaseCm:readonly [number,number]|null;
  readonly publisherExampleTankLiters:number|null;
  readonly publisherExampleContext:'small_group_example'|'colony_example'|'pair_example'|null;
  readonly explicitGroupMinimumCount:number|null;
  readonly suggestedGroupCount:number|null;
  readonly socialMode:HouseholdSocialMode;
  readonly behaviorTag:HouseholdBehaviorSourceTag;
  readonly sourceClaimsObserved:true;
  readonly independentSourceReview:'pending';
  readonly fieldAuthorityApproved:false;
  readonly eligibleForCompatibility:false;
}
const extraHouseholdSourceRows = Object.freeze([
  {candidateKey:'aqua_candidate_20261208_01',sourcePageSha256Observed:'46ef07b9f253538c7eba85a4479e6f5278b8fd8abd9926c490e552ae8c55ccb7',adultStandardLengthMm:20,suggestedTankBaseCm:[45,30],publisherExampleTankLiters:null,publisherExampleContext:null,explicitGroupMinimumCount:8,suggestedGroupCount:10,socialMode:'schooling',behaviorTag:'peaceful_timid',sourceClaimsObserved:true,independentSourceReview:'pending',fieldAuthorityApproved:false,eligibleForCompatibility:false},
  {candidateKey:'aqua_candidate_20261208_02',sourcePageSha256Observed:'0dcb641fee7d986c157c3a9a42e36526bae4b74c183fe9a9a47703d1f2d559e0',adultStandardLengthMm:25,suggestedTankBaseCm:[45,30],publisherExampleTankLiters:null,publisherExampleContext:null,explicitGroupMinimumCount:8,suggestedGroupCount:10,socialMode:'schooling',behaviorTag:'peaceful_timid',sourceClaimsObserved:true,independentSourceReview:'pending',fieldAuthorityApproved:false,eligibleForCompatibility:false},
  {candidateKey:'aqua_candidate_20261208_03',sourcePageSha256Observed:'4e32e092532d67c28474ccd26ebf9c4b98fdf778658012e8100e771894854909',adultStandardLengthMm:16,suggestedTankBaseCm:[45,30],publisherExampleTankLiters:null,publisherExampleContext:null,explicitGroupMinimumCount:8,suggestedGroupCount:10,socialMode:'shoaling',behaviorTag:'peaceful_timid',sourceClaimsObserved:true,independentSourceReview:'pending',fieldAuthorityApproved:false,eligibleForCompatibility:false},
  {candidateKey:'aqua_candidate_20261208_04',sourcePageSha256Observed:'84a857b3e2080520fce8b544ce8c35bf0ec4cb85bea149adaa3c19b6217d1559',adultStandardLengthMm:20,suggestedTankBaseCm:[45,30],publisherExampleTankLiters:null,publisherExampleContext:null,explicitGroupMinimumCount:8,suggestedGroupCount:10,socialMode:'schooling',behaviorTag:'peaceful_timid',sourceClaimsObserved:true,independentSourceReview:'pending',fieldAuthorityApproved:false,eligibleForCompatibility:false},
  {candidateKey:'aqua_candidate_20261208_05',sourcePageSha256Observed:'ffb911d31cfcaba3979e716baea7087db38a21ab32829a50f36df783590d6857',adultStandardLengthMm:30,suggestedTankBaseCm:[60,30],publisherExampleTankLiters:null,publisherExampleContext:null,explicitGroupMinimumCount:8,suggestedGroupCount:10,socialMode:'schooling',behaviorTag:'peaceful_community',sourceClaimsObserved:true,independentSourceReview:'pending',fieldAuthorityApproved:false,eligibleForCompatibility:false},
  {candidateKey:'aqua_candidate_20261208_06',sourcePageSha256Observed:'d9ab3e6e5d03572c27a35f41baa925172a498c1de8ac982401931c7427609245',adultStandardLengthMm:20,suggestedTankBaseCm:[60,30],publisherExampleTankLiters:null,publisherExampleContext:null,explicitGroupMinimumCount:8,suggestedGroupCount:10,socialMode:'schooling',behaviorTag:'peaceful_small_species',sourceClaimsObserved:true,independentSourceReview:'pending',fieldAuthorityApproved:false,eligibleForCompatibility:false},
  {candidateKey:'aqua_candidate_20261208_07',sourcePageSha256Observed:'3560043f58dcdd5920aa229bdc11c257a4600e546130c99942c647efeaebad2a',adultStandardLengthMm:21,suggestedTankBaseCm:[45,30],publisherExampleTankLiters:null,publisherExampleContext:null,explicitGroupMinimumCount:null,suggestedGroupCount:null,socialMode:'shoaling',behaviorTag:'shy_males_compete',sourceClaimsObserved:true,independentSourceReview:'pending',fieldAuthorityApproved:false,eligibleForCompatibility:false},
  {candidateKey:'aqua_candidate_20261208_08',sourcePageSha256Observed:'02ca8f2994fb3bcdc4070c43b4092a2e93905d5fc25734cb31bf980cb5210c07',adultStandardLengthMm:20,suggestedTankBaseCm:[60,30],publisherExampleTankLiters:null,publisherExampleContext:null,explicitGroupMinimumCount:null,suggestedGroupCount:null,socialMode:'shoaling',behaviorTag:'shy_males_compete',sourceClaimsObserved:true,independentSourceReview:'pending',fieldAuthorityApproved:false,eligibleForCompatibility:false},
  {candidateKey:'aqua_candidate_20261208_09',sourcePageSha256Observed:'9b8ba9cf22a5e2ec9fe1a0a6741e55f09488896752eb3c1810c446cc6f5b016e',adultStandardLengthMm:38,suggestedTankBaseCm:[45,30],publisherExampleTankLiters:null,publisherExampleContext:null,explicitGroupMinimumCount:8,suggestedGroupCount:10,socialMode:'shoaling',behaviorTag:'peaceful_timid',sourceClaimsObserved:true,independentSourceReview:'pending',fieldAuthorityApproved:false,eligibleForCompatibility:false},
  {candidateKey:'aqua_candidate_20261208_10',sourcePageSha256Observed:'3adaed7c4e90fee58642c6ec566c25703fca423121a301f3b27a5bd79c176e60',adultStandardLengthMm:35,suggestedTankBaseCm:[60,30],publisherExampleTankLiters:null,publisherExampleContext:null,explicitGroupMinimumCount:4,suggestedGroupCount:10,socialMode:'group',behaviorTag:'peaceful_group',sourceClaimsObserved:true,independentSourceReview:'pending',fieldAuthorityApproved:false,eligibleForCompatibility:false},
  {candidateKey:'aqua_candidate_20261208_11',sourcePageSha256Observed:'5d85f911327e947b4f32ff59179cf5b9cf618a5284f0ef55dd746b512c667d6a',adultStandardLengthMm:65,suggestedTankBaseCm:[45,30],publisherExampleTankLiters:41,publisherExampleContext:'small_group_example',explicitGroupMinimumCount:6,suggestedGroupCount:null,socialMode:'group',behaviorTag:'peaceful_community',sourceClaimsObserved:true,independentSourceReview:'pending',fieldAuthorityApproved:false,eligibleForCompatibility:false},
  {candidateKey:'aqua_candidate_20261208_12',sourcePageSha256Observed:'aae3bd1fb955140389794260deb6b4602c317e1bc7d14c3b85dff4c5cda4af22',adultStandardLengthMm:40,suggestedTankBaseCm:[45,30],publisherExampleTankLiters:null,publisherExampleContext:null,explicitGroupMinimumCount:null,suggestedGroupCount:null,socialMode:'pair_or_small_group',behaviorTag:'peaceful_pair_or_small_group',sourceClaimsObserved:true,independentSourceReview:'pending',fieldAuthorityApproved:false,eligibleForCompatibility:false},
  {candidateKey:'aqua_candidate_20261208_13',sourcePageSha256Observed:'a6a341ef04537fd112f810c61c3589e27c13320b49334f7de408af178c5086ed',adultStandardLengthMm:25,suggestedTankBaseCm:[45,30],publisherExampleTankLiters:41,publisherExampleContext:'colony_example',explicitGroupMinimumCount:null,suggestedGroupCount:null,socialMode:'colony',behaviorTag:'female_territory_crossbreed_caution',sourceClaimsObserved:true,independentSourceReview:'pending',fieldAuthorityApproved:false,eligibleForCompatibility:false},
  {candidateKey:'aqua_candidate_20261208_14',sourcePageSha256Observed:'b2f64efa80e38dfa0f4169edcd4e84f5d9ce87a7c50c2d76caecaac0274d3f20',adultStandardLengthMm:88,suggestedTankBaseCm:null,publisherExampleTankLiters:56,publisherExampleContext:'pair_example',explicitGroupMinimumCount:null,suggestedGroupCount:null,socialMode:'pair_caution',behaviorTag:'territorial_pair_caution',sourceClaimsObserved:true,independentSourceReview:'pending',fieldAuthorityApproved:false,eligibleForCompatibility:false},
] as const satisfies readonly HouseholdExtraSourceOnlyReference[]);
const extraHouseholdByKey:ReadonlyMap<string,HouseholdExtraSourceOnlyReference>=new Map(extraHouseholdSourceRows.map(row=>[row.candidateKey,row]));
/** For source-attributed PRIVATE candidate UI only, never for scientific Domain. */
export const getPendingHouseholdExtraSourceOnlyReference=(candidateKey:string):HouseholdExtraSourceOnlyReference|null=>extraHouseholdByKey.get(candidateKey)??null;
export const pendingHouseholdExtraSourceOnlyCount=extraHouseholdSourceRows.length;

const byCandidateKey: ReadonlyMap<string, HouseholdCareSourceReference> = new Map(
  sourceReferenceRows.map(row => [row.candidateKey, row]),
);

/** Strictly for candidate search UI, never for science or stocking. */
export const getPendingHouseholdCareSourceReference = (
  candidateKey: string,
): HouseholdCareSourceReference | null => byCandidateKey.get(candidateKey) ?? null;

/** Useful for source-only UI regression testing; never a real species catalog. */
export const pendingHouseholdCareReferenceCount = sourceReferenceRows.length;
