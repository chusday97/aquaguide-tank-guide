import { openLicensedHouseholdCareBatch, sourceOnlyHouseholdCareContextUpgrades, documentedCultivarParentContext20261210, sourceOnlyPriorityFamilyVarietyGuidance20261211, sourceOnlyExactFamilyHouseholdCare20261211, sourceOnlyExactHouseholdCareBatch20261211 } from './catalogOpenLicensedHouseholdCareBatch';
import { sourceOnlyBulkNamedCare20261211 } from './catalogHouseholdCareBatch20Named20261211';
import { sourceOnlyNext25Batch20261211, type Next25HouseholdCareCandidate } from './catalogHouseholdCareBatch25Candidates20261211';
import { next25HouseholdSourceRecovery20261211 } from './catalogHouseholdCareNext25DirectRecovery20261211';
import { sourceOnlyNext25GapRound220261211 } from './catalogHouseholdCareBatch25GapRound220261211';
import { unheldPending25Care20261211 } from './catalogHouseholdCareUnheldPending25_20261211';
import { heldOriginalSpeciesCareBatch21, heldOriginalCareExpectedCatalog } from './catalogIdentityHeldOriginalCareBatch21_20261211';
import { heldOriginalSpeciesCareBatch28, heldNext28ExpectedCatalog } from './catalogIdentityHeldOriginalCareBatch28_20261211';
import { heldOriginalSpeciesCareFresh21, heldFresh21ExpectedCatalog } from './catalogIdentityHeldOriginalCareFresh21_20261211';
import { late188UnheldCareCandidates, late188HeldCareUpdates } from './catalogHouseholdCareLate188Batch25_20261211';
import { heldDomesticTradeExpectedCatalog, heldDomesticTradeCareReferences } from './catalogHouseholdCareHeldDomesticTrade10_20261211';
import { priority80UnheldSourceCandidates20261212, priority80HeldSourceCandidates20261212, priority80HeldExpectedCatalog20261212 } from './catalogHouseholdCarePriority80Facts20261212';
import { priorityGap80Unheld18, priorityGap80Held18 } from './catalogHouseholdCarePriorityGap80Batch18_20261212';
import { morphDirectCareHeld3 } from './catalogHouseholdCareMorphDirect3_20261212';
import { remaining40HeldFiveCare, remaining40UnheldFiveCare } from './catalogHouseholdCareRemaining40Batch5_20261212';
import { fishBaseStocksV2504SourceOnlyCandidates } from './catalogFishBaseStocksV2504SourceOnlyCandidates';

/**
 * T1 browser-only display projection of SHA-verified TankmateChecker pages.
 * Original checked: evals/AQUA_T1_TANKMATE_33_ORIGINAL_REVIEWER_132_SOURCE_PREFLIGHT_SOURCES_20261209.json
 * These are PUBLISHER-REPORTED household facts, not independently approved
 * care thresholds. Source declares CC BY 4.0; upstream rights/final signoff are
 * incomplete. Noncommercial reference/attribution only. No T2 imports.
 */
export type HouseholdSourceOnlyField = 'temperature'|'ph'|'adult_size'|'tank_size';
export type HouseholdSourceReview = 'insufficient'|'partial'|'pending';
export type HouseholdSourceOnlyReference = Readonly<{
 speciesId:string;scientificName:string;sourceUrl:string;
 sourcePageSHA256:string;sourceReview:HouseholdSourceReview;
  publisher:'TankmateChecker'|'Seriously Fish'|'DSS Aquatics'|'FishBase'|'Welsfans'|'Stonehouse Aquatics'|'Blackwater Botanical Aquariums'|'Aquarium Co-Op'|'AquaInfo'|'FISHBOOK'|'Practical Fishkeeping'|'Aqua Life'|'Tropical Fish and Aquariums'|'Fishkeeping'|'AquaLog'|'J&K Aquatics'|'TankBud'|'Aquario'|'Einrichtungsbeispiele'|'Lotix Nature';publisherLicense:'CC BY 4.0'|'RIGHTS_NOT_ASSERTED_FACTS_ONLY'|'MIT'; publisherLicenseUrl?:'https://tankmatechecker.com/terms/'; sourceScope?:'exact_species'|'base_species_only'|'domestic_complex_context_only'|'hybrid_group_context_only'|'genus_context_only'|'trade_identity_context_only'; publisherScientificName?:string;
 sourceContextNote?:string;
 fieldAuthorityApproved:false;compatibilityEligible:false;
  supplementalFieldSources?:Readonly<Partial<Record<'temperature'|'ph'|'gh'|'adult_size'|'tank_size'|'group_size'|'temperament',Readonly<{
    publisher:'Seriously Fish'|'Aquarium Co-Op'|'FishBase'|'Aqua Life'|'Aquacellum'|'Aquarius Project';sourceUrl:string;
    sourcePageSHA256?:string;sourceFileSHA256?:string;
    sourceArtifactKind?:'parquet_table';sourceVersion?:string;
    sourceTable?:'stocks';sourceLicense?:'CC BY-NC 4.0'|'MIT'|'ATTRIBUTION_REQUIRED'|'CC BY-NC-SA 4.0';
    fieldRefNo?:number;stockCode?:number;
    sourceReview:'pending';sourceScope:'exact_species'|'base_species_only';
  }>>>>;
  priorityVarietyCareEvidence?:Readonly<{
    catalogScientificName:string;parentScientificName:string;
       family:'goldfish'|'betta'|'danio'|'arowana'|'angelfish'|'guppy'|'ram'|'algae_eater'|'gourami'|'white_cloud'|'tetra'|'molly'|'cory';
    scope:string;careNote:string;
    primarySource:Readonly<{publisher:string;url:string;originalPageSHA256:string;rights:string}>;
    secondarySource?:Readonly<{publisher:string;url:string;originalPageSHA256:string;rights:string}>;
    varietyHouseholdFields?:Readonly<Partial<Record<'temperature'|'ph'|'gh'|'adult_size'|'tank_size'|'group_size'|'temperament',Readonly<{
      value:string;publisher:string;sourceUrl:string;originalPageSHA256:string;
         sourceScope:'documented_fluorescent_danio_cohort'|'documented_fancy_goldfish_breed'|'documented_named_betta_fin_form'|'documented_named_betta_color_form'|'documented_named_betta_dragon_plakat_form'|'documented_named_angelfish_marble_form'|'documented_named_angelfish_variety_form'|'documented_named_guppy_strain'|'documented_named_ram_color_form'|'documented_named_albino_algae_eater_form'|'documented_named_platinum_gourami_form'|'documented_named_white_cloud_fin_form'|'documented_named_tetra_color_form'|'documented_named_platinum_ram_form'|'documented_named_gold_sailfin_molly_form'|'documented_named_albino_white_cloud_form'|'documented_named_gold_balloon_molly_form'|'documented_named_large_batch_20261211';fieldAuthorityApproved:false;
    }>>>>;
    countedPracticalFieldIds:readonly string[];
    strictMetricEligible?:boolean;
    documentedTradeMorphAlias?:Readonly<{
      catalogNameZh:string;morphNameEn:string;publisher:string;standardUrl:string;standardPageSHA256:string;
      reviewScope:'named_fancy_goldfish_trade_morph_only'|'named_guppy_trade_morph_only';fieldAuthorityApproved:false;
    }>;
    variantCareApproved:false;compatibilityEligible:false;
  }>;
  cultivarVariantEvidence?:Readonly<{
    scientificName:string;publisher:'Aquarium Logbuch';sourceUrl:string;
    sourcePageSHA256:string;license:'CC BY-NC-SA 4.0';sourceRecordId:string;
    documentedKind:'color'|'cultivar'|'fin_form';parentScientificName:string;
    originalVarietyName:string;originalVariantSource:string;homeCareNote:string;
    applicability:'variant_identity_only_parent_care_context_not_verified_cultivar_thresholds';
    strictHouseholdFieldsCounted:0;
  }>;
  preservedFieldContexts?:Readonly<Partial<Record<'temperature'|'ph'|'gh'|'adult_size'|'tank_size'|'group_size'|'temperament',Readonly<{
    value:string;publisher:string;sourceUrl:string;sourceSHA256:string;
  }>>>>;
    heldOriginalCareCandidate?: Next25HouseholdCareCandidate;
    next25SourceOnlyCandidate?: Next25HouseholdCareCandidate;
values:Readonly<Partial<Record<HouseholdSourceOnlyField|'gh'|'group_size'|'temperament',string>>>;
}>;const bySpecies:Readonly<Record<string,HouseholdSourceOnlyReference>> = Object.freeze({
 "sp_0010":Object.freeze({
  speciesId:"sp_0010",scientificName:"Gymnocorymbus ternetzi",
  sourceUrl:"https://tankmatechecker.com/fish/black-skirt-tetra/",sourcePageSHA256:"a00b7b83134e07a917bbcab7a4b49bd70f0a07493e4501b4b9247634085e1eba",
  sourceReview:"insufficient",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"2.5 in",
   "ph":"6–7.5",
   "tank_size":"15 gal",
   "temperature":"70–80°F",
  }),
 }),
 "sp_0011":Object.freeze({
  speciesId:"sp_0011",scientificName:"Xiphophorus maculatus",
  sourceUrl:"https://tankmatechecker.com/fish/platy/",sourcePageSHA256:"1a7240a63cc1e98be58a3874fa675e8e4ef646dcf86943910d1ca7158cc7448d",
  sourceReview:"partial",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"2.5 in",
   "ph":"7–8.2",
   "tank_size":"10 gal",
   "temperature":"70–80°F",
  }),
 }),
 "sp_0013":Object.freeze({
  speciesId:"sp_0013",scientificName:"Otocinclus vittatus",
  sourceUrl:"https://tankmatechecker.com/fish/otocinclus/",sourcePageSHA256:"cf0ea8c5e263a81823a70b7742cb0dc743ea38f87b3c78117c15267eca8faf04",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"2.0 in",
   "ph":"6–7.5",
   "tank_size":"20 gal",
   "temperature":"72–79°F",
  }),
 }),
 "sp_0014":Object.freeze({
  speciesId:"sp_0014",scientificName:"Corydoras aeneus",
  sourceUrl:"https://tankmatechecker.com/fish/corydoras/",sourcePageSHA256:"533ff9c8aa3d4124f87ced284bc8950c837ccd9765918f651fc8e61b3d2b9708",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"2.5 in",
   "ph":"6–7.8",
   "tank_size":"20 gal",
   "temperature":"72–79°F",
  }),
 }),
 "sp_0020":Object.freeze({
  speciesId:"sp_0020",scientificName:"Phenacogrammus interruptus",
  sourceUrl:"https://tankmatechecker.com/fish/congo-tetra/",sourcePageSHA256:"d85667367659fc89ab846742dda6ef2d87543106f491ce1b04c75032da120924",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"3.0 in",
   "ph":"6–7.5",
   "tank_size":"30 gal",
   "temperature":"73–82°F",
  }),
 }),
 "sp_0045":Object.freeze({
  speciesId:"sp_0045",scientificName:"Sewellia lineolata",
  sourceUrl:"https://tankmatechecker.com/fish/hillstream-loach/",sourcePageSHA256:"175ee4a118d6cd7b5f07784fc9acd591e47fd710341b29316ec5bc44378794c6",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"2.5 in",
   "ph":"6.5–7.5",
   "tank_size":"20 gal",
   "temperature":"68–75°F",
  }),
 }),
 "sp_0053":Object.freeze({
  speciesId:"sp_0053",scientificName:"Corydoras pygmaeus",
  sourceUrl:"https://tankmatechecker.com/fish/pygmy-cory/",sourcePageSHA256:"494681d0f6d4da1f7e3fa3be1c049696fcc42133dbaf599441b22bb10acd6a8d",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"1.0 in",
   "ph":"6–7.5",
   "tank_size":"10 gal",
   "temperature":"72–79°F",
  }),
 }),
 "sp_0056":Object.freeze({
  speciesId:"sp_0056",scientificName:"Heros severus",
  sourceUrl:"https://tankmatechecker.com/fish/severum/",sourcePageSHA256:"5da25636850ff5cc12255340214e4c01f772d28adacb51dbb66f03de829df34d",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"8.0 in",
   "ph":"6–7",
   "tank_size":"55 gal",
   "temperature":"74–84°F",
  }),
 }),
 "sp_0059":Object.freeze({
  speciesId:"sp_0059",scientificName:"Macropodus opercularis",
  sourceUrl:"https://tankmatechecker.com/fish/paradise-fish/",sourcePageSHA256:"6584b4b996cb1b0dab9446d0441c6974d24050c3e8609753e59a437c733138bb",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"3.5 in",
   "ph":"6–8",
   "tank_size":"20 gal",
   "temperature":"61–79°F",
  }),
 }),
 "sp_0117":Object.freeze({
  speciesId:"sp_0117",scientificName:"Osteoglossum bicirrhosum",
  sourceUrl:"https://tankmatechecker.com/fish/arowana/",sourcePageSHA256:"beb27bbea0210972a4f0d8fb23b02e164c8ea17ce220f6ce83112086040952e1",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"36.0 in",
   "ph":"6–7",
   "tank_size":"250 gal",
   "temperature":"75–86°F",
  }),
 }),
 "sp_0126":Object.freeze({
  speciesId:"sp_0126",scientificName:"Chromobotia macracanthus",
  sourceUrl:"https://tankmatechecker.com/fish/clown-loach/",sourcePageSHA256:"5c1726efbb3c3eca81d5d81fdac53e6bfe3f3b388260b0943d2afb8874676ad9",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"8.0 in",
   "ph":"6–7.5",
   "tank_size":"75 gal",
   "temperature":"77–86°F",
  }),
 }),
 "sp_0127":Object.freeze({
  speciesId:"sp_0127",scientificName:"Botia almorhae",
  sourceUrl:"https://tankmatechecker.com/fish/yoyo-loach/",sourcePageSHA256:"42cabbf8a52798f6abdcace739e415253da19912f110422a4497da4ff91d275e",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"5.0 in",
   "ph":"6–7.5",
   "tank_size":"40 gal",
   "temperature":"75–86°F",
  }),
 }),
 "sp_0181":Object.freeze({
  speciesId:"sp_0181",scientificName:"Gnathonemus petersii",
  sourceUrl:"https://tankmatechecker.com/fish/elephant-nose-fish/",sourcePageSHA256:"91ce7154c9228e9cd29ed7a87858dad61ac443a36899f3bccdeddeb9f024a536",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"9.0 in",
   "ph":"6–7.5",
   "tank_size":"55 gal",
   "temperature":"73–82°F",
  }),
 }),
 "sp_0431":Object.freeze({
  speciesId:"sp_0431",scientificName:"Paracheirodon innesi",
  sourceUrl:"https://tankmatechecker.com/fish/neon-tetra/",sourcePageSHA256:"7cdd1afaf7a51f2e29e618e330c0b7f27fe019dd5b5896cfc75fb4854c7891c6",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"1.5 in",
   "ph":"6–7",
   "tank_size":"10 gal",
   "temperature":"72–79°F",
  }),
 }),
 "sp_0432":Object.freeze({
  speciesId:"sp_0432",scientificName:"Paracheirodon axelrodi",
  sourceUrl:"https://tankmatechecker.com/fish/cardinal-tetra/",sourcePageSHA256:"6ab8d786c4baa26b36d96074c8224d13b00266ae4cf448af826354c7021ab680",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"2.0 in",
   "ph":"4.6–7",
   "tank_size":"20 gal",
   "temperature":"76–84°F",
  }),
 }),
 "sp_0434":Object.freeze({
  speciesId:"sp_0434",scientificName:"Tanichthys albonubes",
  sourceUrl:"https://tankmatechecker.com/fish/white-cloud-minnow/",sourcePageSHA256:"b1a1999203bbd9c36b4c83bb512375a890b047cb58d608b584fb87d88afaea16",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"1.5 in",
   "ph":"6–8",
   "tank_size":"10 gal",
   "temperature":"60–72°F",
  }),
 }),
 "sp_0435":Object.freeze({
  speciesId:"sp_0435",scientificName:"Danio rerio",
  sourceUrl:"https://tankmatechecker.com/fish/zebra-danio/",sourcePageSHA256:"38996fc4ad0522b4f677b00b8bef381ab38b888aa6837fbcd39d06f15c0602e7",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"2.0 in",
   "ph":"6.5–8",
   "tank_size":"10 gal",
   "temperature":"65–77°F",
  }),
 }),
 "sp_0436":Object.freeze({
  speciesId:"sp_0436",scientificName:"Poecilia reticulata",
  sourceUrl:"https://tankmatechecker.com/fish/guppy/",sourcePageSHA256:"98ee5cecb594a649c0cf23acc6973022c24f1b9e18f413692bf5cbbc5726ff68",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"2.0 in",
   "ph":"6.8–7.8",
   "tank_size":"10 gal",
   "temperature":"72–82°F",
  }),
 }),
 "sp_0437":Object.freeze({
  speciesId:"sp_0437",scientificName:"Poecilia sphenops",
  sourceUrl:"https://tankmatechecker.com/fish/molly/",sourcePageSHA256:"8e1a716478e795499053b75b7e0d58cd7e828e374151c3d5f99fa35a13a25349",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"4.0 in",
   "ph":"7.5–8.5",
   "tank_size":"20 gal",
   "temperature":"72–82°F",
  }),
 }),
 "sp_0438":Object.freeze({
  speciesId:"sp_0438",scientificName:"Xiphophorus hellerii",
  sourceUrl:"https://tankmatechecker.com/fish/swordtail/",sourcePageSHA256:"4aabca7034d3f817d8d2abb6728b22878cd14d7f1430b7f506335ed45738e94c",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"5.0 in",
   "ph":"7–8.3",
   "tank_size":"30 gal",
   "temperature":"72–79°F",
  }),
 }),
 "sp_0439":Object.freeze({
  speciesId:"sp_0439",scientificName:"Puntigrus tetrazona",
  sourceUrl:"https://tankmatechecker.com/fish/tiger-barb/",sourcePageSHA256:"0a589b06c217164de7358ea7f9e321092cb85eb8805802c2c68ae94d2471e13d",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"3.0 in",
   "ph":"6–7.5",
   "tank_size":"30 gal",
   "temperature":"72–81°F",
  }),
 }),
 "sp_0441":Object.freeze({
  speciesId:"sp_0441",scientificName:"Gyrinocheilus aymonieri",
  sourceUrl:"https://tankmatechecker.com/fish/chinese-algae-eater/",sourcePageSHA256:"fd810df40ec533b48b32e323578a06beebfc668c4a2842b160c722aacab29ee6",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"10.0 in",
   "ph":"6–8",
   "tank_size":"75 gal",
   "temperature":"74–80°F",
  }),
 }),
 "sp_0443":Object.freeze({
  speciesId:"sp_0443",scientificName:"Corydoras panda",
  sourceUrl:"https://tankmatechecker.com/fish/panda-cory/",sourcePageSHA256:"e5487590da0da6b259548c76e6c29e69933794f0ce54ceced70124ce7942081b",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"2.0 in",
   "ph":"6–7.5",
   "tank_size":"20 gal",
   "temperature":"68–77°F",
  }),
 }),
 "sp_0444":Object.freeze({
  speciesId:"sp_0444",scientificName:"Trichopodus leerii",
  sourceUrl:"https://tankmatechecker.com/fish/pearl-gourami/",sourcePageSHA256:"87dda6c4e627ab1c8d09d406f7df378bddefc0cedbe62bedc4c199e94a9f4a48",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"5.0 in",
   "ph":"6–7.5",
   "tank_size":"30 gal",
   "temperature":"77–82°F",
  }),
 }),
 "sp_0446":Object.freeze({
  speciesId:"sp_0446",scientificName:"Pterophyllum scalare",
  sourceUrl:"https://tankmatechecker.com/fish/angelfish/",sourcePageSHA256:"28e20ae3d48b44a0fa7dfe732722259f6f4e9c02f1878199dab131ef6fef7909",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"6.0 in",
   "ph":"6–7.5",
   "tank_size":"30 gal",
   "temperature":"76–84°F",
  }),
 }),
 "sp_0447":Object.freeze({
  speciesId:"sp_0447",scientificName:"Symphysodon aequifasciatus",
  sourceUrl:"https://tankmatechecker.com/fish/discus/",sourcePageSHA256:"d5e4a3f54242a904b0a37b1b4576da28bec28b709dc063938800d5c8c4c80e6a",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"6.0 in",
   "ph":"5.5–7",
   "tank_size":"55 gal",
   "temperature":"82–88°F",
  }),
 }),
 "sp_0448":Object.freeze({
  speciesId:"sp_0448",scientificName:"Mikrogeophagus ramirezi",
  sourceUrl:"https://tankmatechecker.com/fish/german-blue-ram/",sourcePageSHA256:"0707f6bdc8c6f988dbef0d056508d33a8e54abc2107faa14ce328ca5d0372da1",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"2.5 in",
   "ph":"5–7",
   "tank_size":"20 gal",
   "temperature":"80–86°F",
  }),
 }),
 "sp_0449":Object.freeze({
  speciesId:"sp_0449",scientificName:"Labidochromis caeruleus",
  sourceUrl:"https://tankmatechecker.com/fish/electric-yellow-cichlid/",sourcePageSHA256:"bd61cabdeb8c34f109d53805644935cdd754e5f0f5ffb8ced68fbda3dfe22070",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"4.0 in",
   "ph":"7.8–8.6",
   "tank_size":"40 gal",
   "temperature":"75–82°F",
  }),
 }),
 "sp_0451":Object.freeze({
  speciesId:"sp_0451",scientificName:"Astronotus ocellatus",
  sourceUrl:"https://tankmatechecker.com/fish/oscar/",sourcePageSHA256:"8d58e888c11907e216686cce0c4837a56fcd51cc3be9ab5120dd96617c2b0d63",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"12.0 in",
   "ph":"6–8",
   "tank_size":"75 gal",
   "temperature":"74–81°F",
  }),
 }),
 "sp_0458":Object.freeze({
  speciesId:"sp_0458",scientificName:"Kryptopterus vitreolus",
  sourceUrl:"https://tankmatechecker.com/fish/glass-catfish/",sourcePageSHA256:"71c51fc8747d6ac86cc12a1305dff95f9798a1a21f3f60f61fc9d28a0206bd66",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"3.0 in",
   "ph":"6.5–7.5",
   "tank_size":"30 gal",
   "temperature":"75–80°F",
  }),
 }),
 "sp_0468":Object.freeze({
  speciesId:"sp_0468",scientificName:"Trigonostigma heteromorpha",
  sourceUrl:"https://tankmatechecker.com/fish/harlequin-rasbora/",sourcePageSHA256:"01da0bf2899f29228408e7707eaf00bd48759eab517c31c8af57b6be45eaf32c",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"2.0 in",
   "ph":"6–7.5",
   "tank_size":"10 gal",
   "temperature":"72–80°F",
  }),
 }),
 "sp_0470":Object.freeze({
  speciesId:"sp_0470",scientificName:"Hyphessobrycon herbertaxelrodi",
  sourceUrl:"https://tankmatechecker.com/fish/black-neon-tetra/",sourcePageSHA256:"42f03c83c4b88c5227e4eb3e481b98d1b1797ed7a0048004b08a4208d7acb219",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"1.5 in",
   "ph":"5.5–7.5",
   "tank_size":"15 gal",
   "temperature":"73–81°F",
  }),
 }),
 "sp_0473":Object.freeze({
  speciesId:"sp_0473",scientificName:"Nannostomus beckfordi",
  sourceUrl:"https://tankmatechecker.com/fish/pencilfish/",sourcePageSHA256:"4a057e71626b429c4c71cde704d4600c5d84d563671b033fca29235d4007dc32",
  sourceReview:"pending",
  publisher:'TankmateChecker',publisherLicense:'CC BY 4.0',
  publisherLicenseUrl:'https://tankmatechecker.com/terms/',
  fieldAuthorityApproved:false,compatibilityEligible:false,
  values:Object.freeze({
   "adult_size":"2.0 in",
   "ph":"5–7.5",
   "tank_size":"15 gal",
   "temperature":"75–82°F",
  }),
 }),
});
/**
 * T1 source-only page-verified numeric publisher references.
 * Source and applicability: evals/AQUA_T1_FRESHWATER_41_REMAINING_FIRST6_SERIOUSLYFISH_SOURCE_ONLY_20261210.json
 * Seriously Fish rights are NOT asserted: no article content, image, or licence re-use;
 * original species values remain explicitly BASE ONLY for five selected varieties.
 * None is scientific Field Authority or T2 compatibility data.
 */
const seriouslyFishReferenceRows:Readonly<Record<string,HouseholdSourceOnlyReference>>=Object.freeze({
  "sp_0111":Object.freeze({
    speciesId:"sp_0111",
    scientificName:"Sawbwa resplendens",
    sourceUrl:"https://www.seriouslyfish.com/genus/sawbwa",
    sourcePageSHA256:"8c6b5adbbd7c29461cbdc0c6146052f7b6559b7db3f9933e5cde5fe3c6f39bb1",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"exact_species",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"18–22 °C",
      "ph":"6–8",
      "adult_size":"35 mm SL（来源最大标准体长）",
      "tank_size":"60×30 cm（来源缸底尺寸）",
    }),
  }),
  "sp_0474":Object.freeze({
    speciesId:"sp_0474",
    scientificName:"Oryzias latipes",
    sourceUrl:"https://www.seriouslyfish.com/genus/oryzias",
    sourcePageSHA256:"f1f8851a2a1fc5373b850ad7efb0361b40fe27adeaf9b14e17732da7bd622fc8",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"16–22 °C",
      "ph":"6.5–8.5",
      "adult_size":"36 mm SL（来源最大标准体长）",
      "tank_size":"45×30 cm（来源缸底尺寸）",
    }),
  }),
  "sp_0248":Object.freeze({
    speciesId:"sp_0248",
    scientificName:"Osphronemus goramy",
    sourceUrl:"https://www.seriouslyfish.com/genus/osphronemus",
    sourcePageSHA256:"3d44b9d1fe8cf5e0f0364548f14f5213c842bf61771ccc4882d068af3207316a",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"20–30 °C",
      "ph":"6.5–8",
      "adult_size":"700 mm SL（来源最大标准体长）",
      "tank_size":"183×61 cm（来源缸底尺寸）",
    }),
  }),
  "sp_0265":Object.freeze({
    speciesId:"sp_0265",
    scientificName:"Nimbochromis livingstonii",
    sourceUrl:"https://www.seriouslyfish.com/genus/nimbochromis",
    sourcePageSHA256:"ed847b236c215b14699d522a10934e4fb8ffe8f54f2cfb2d2b3701100a00d402",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"24–28 °C",
      "ph":"7.6–8.8",
      "adult_size":"250 mm SL（来源最大标准体长）",
      "tank_size":"120×45 cm（来源缸底尺寸）",
    }),
  }),
  "sp_0286":Object.freeze({
    speciesId:"sp_0286",
    scientificName:"Channa andrao",
    sourceUrl:"https://www.seriouslyfish.com/genus/channa",
    sourcePageSHA256:"05dfeafea63f7f40b22fb75e8e16c76d62a4e6c2ff22dace95cb2a158a208593",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"14–28 °C",
      "ph":"6–8",
      "adult_size":"110 mm SL（来源最大标准体长）",
      "tank_size":"80×30 cm（来源缸底尺寸）",
    }),
  }),
  "sp_0412":Object.freeze({
    speciesId:"sp_0412",
    scientificName:"Channa andrao",
    sourceUrl:"https://www.seriouslyfish.com/genus/channa",
    sourcePageSHA256:"05dfeafea63f7f40b22fb75e8e16c76d62a4e6c2ff22dace95cb2a158a208593",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"14–28 °C",
      "ph":"6–8",
      "adult_size":"110 mm SL（来源最大标准体长）",
      "tank_size":"80×30 cm（来源缸底尺寸）",
    }),
  }),
});
export const SOURCE_ONLY_VERIFIED_MULTIPUBLISHER_FIRST6_COVERAGE=Object.freeze({speciesCount:6,fieldClaims:24,exactSpecies:1,baseSpeciesOnly:5,unapproved:true,compatibilityEligible:false});
/**
 * Unapproved publisher FACTS ONLY for fourteen modified varieties, sourced from nine
 * SHA-verified original genus overview pages. Do not infer cultivar care limits.
 * Source identities/provenance: evals/AQUA_T1_REMAINING35_SERIOUSLYFISH_MULTITAXON_BATCH2_20261210.json
 * Seriously Fish reuse rights are NOT asserted; no original page text or images copied.
 * T2 must never read any of these references as science-approved compatibility fields.
 */
const seriouslyFishRemaining35Batch2References:Readonly<Record<string,HouseholdSourceOnlyReference>>=Object.freeze({
  "sp_0208":Object.freeze({
    speciesId:"sp_0208",
    scientificName:"Aphyocharax anisitsi",
    sourceUrl:"https://www.seriouslyfish.com/genus/aphyocharax",
    sourcePageSHA256:"f72e6b9abe05815a9460cd1505b0baef7e862ee3620060b6254d6ca048c0512f",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"18–28 °C",
      "ph":"6–8",
      "adult_size":"55 mm SL（来源最大标准体长）",
      "tank_size":"60×30 cm（来源缸底尺寸）",
    }),
  }),
  "sp_0340":Object.freeze({
    speciesId:"sp_0340",
    scientificName:"Aphyocharax anisitsi",
    sourceUrl:"https://www.seriouslyfish.com/genus/aphyocharax",
    sourcePageSHA256:"f72e6b9abe05815a9460cd1505b0baef7e862ee3620060b6254d6ca048c0512f",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"18–28 °C",
      "ph":"6–8",
      "adult_size":"55 mm SL（来源最大标准体长）",
      "tank_size":"60×30 cm（来源缸底尺寸）",
    }),
  }),
  "sp_0235":Object.freeze({
    speciesId:"sp_0235",
    scientificName:"Nematobrycon palmeri",
    sourceUrl:"https://www.seriouslyfish.com/genus/nematobrycon",
    sourcePageSHA256:"1710a373cf81c19bcdafd49d0c51403f1064643d4ebb0d85de09077319ad28f0",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"23–27 °C",
      "ph":"5–7.5",
      "adult_size":"42 mm SL（来源最大标准体长）",
      "tank_size":"90×30 cm（来源缸底尺寸）",
    }),
  }),
  "sp_0358":Object.freeze({
    speciesId:"sp_0358",
    scientificName:"Prionobrama filigera",
    sourceUrl:"https://www.seriouslyfish.com/genus/prionobrama",
    sourcePageSHA256:"8aa72e14a70f6ed64b2b087d49d782c89c2ac7ff0801da32164a7d9e48c4df97",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"23–27 °C",
      "ph":"6–7.5",
      "adult_size":"60 mm SL（来源最大标准体长）",
      "tank_size":"60×38 cm（来源缸底尺寸）",
    }),
  }),
  "sp_0263":Object.freeze({
    speciesId:"sp_0263",
    scientificName:"Maylandia estherae",
    sourceUrl:"https://www.seriouslyfish.com/genus/maylandia",
    sourcePageSHA256:"a7859db0680002339a6a1ed622167037b2e8f90aa30e27f06e43230ed2930091",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"24–28 °C",
      "ph":"7.6–8.8",
      "adult_size":"135 mm SL（来源最大标准体长）",
      "tank_size":"120×38 cm（来源缸底尺寸）",
    }),
  }),
  "sp_0264":Object.freeze({
    speciesId:"sp_0264",
    scientificName:"Sciaenochromis fryeri",
    sourceUrl:"https://www.seriouslyfish.com/genus/sciaenochromis",
    sourcePageSHA256:"db3d8ed0fdc360e90f847a5e3c1e1fc76cbc30eec5aaabe23d7c470e2a4361d1",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"24–28 °C",
      "ph":"7.6–8.8",
      "adult_size":"200 mm SL（来源最大标准体长）",
      "tank_size":"150×45 cm（来源缸底尺寸）",
    }),
  }),
  "sp_0213":Object.freeze({
    speciesId:"sp_0213",
    scientificName:"Crossocheilus langei",
    sourceUrl:"https://www.seriouslyfish.com/genus/crossocheilus",
    sourcePageSHA256:"26efed057ca430ffca9183680bc44ed40376bbfe1b0d8ee3fc6f748c592bcd76",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"20–26 °C",
      "ph":"6–7.5",
      "adult_size":"150 mm SL（来源最大标准体长）",
      "tank_size":"150×45 cm（来源缸底尺寸）",
    }),
  }),
  "sp_0254":Object.freeze({
    speciesId:"sp_0254",
    scientificName:"Crossocheilus langei",
    sourceUrl:"https://www.seriouslyfish.com/genus/crossocheilus",
    sourcePageSHA256:"26efed057ca430ffca9183680bc44ed40376bbfe1b0d8ee3fc6f748c592bcd76",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"20–26 °C",
      "ph":"6–7.5",
      "adult_size":"150 mm SL（来源最大标准体长）",
      "tank_size":"150×45 cm（来源缸底尺寸）",
    }),
  }),
  "sp_0395":Object.freeze({
    speciesId:"sp_0395",
    scientificName:"Crossocheilus langei",
    sourceUrl:"https://www.seriouslyfish.com/genus/crossocheilus",
    sourcePageSHA256:"26efed057ca430ffca9183680bc44ed40376bbfe1b0d8ee3fc6f748c592bcd76",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"20–26 °C",
      "ph":"6–7.5",
      "adult_size":"150 mm SL（来源最大标准体长）",
      "tank_size":"150×45 cm（来源缸底尺寸）",
    }),
  }),
  "sp_0215":Object.freeze({
    speciesId:"sp_0215",
    scientificName:"Sahyadria denisonii",
    sourceUrl:"https://www.seriouslyfish.com/genus/dawkinsia",
    sourcePageSHA256:"6dee51940d7be956e510b00e0cbb30d7077c3dbb1f8b36fda67e778d47ee0091",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    publisherScientificName:"Dawkinsia denisonii",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"15–25 °C",
      "ph":"6.5–7.8",
      "adult_size":"110 mm SL（来源最大标准体长）",
      "tank_size":"120×45 cm（来源缸底尺寸）",
    }),
  }),
  "sp_0253":Object.freeze({
    speciesId:"sp_0253",
    scientificName:"Sahyadria denisonii",
    sourceUrl:"https://www.seriouslyfish.com/genus/dawkinsia",
    sourcePageSHA256:"6dee51940d7be956e510b00e0cbb30d7077c3dbb1f8b36fda67e778d47ee0091",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    publisherScientificName:"Dawkinsia denisonii",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"15–25 °C",
      "ph":"6.5–7.8",
      "adult_size":"110 mm SL（来源最大标准体长）",
      "tank_size":"120×45 cm（来源缸底尺寸）",
    }),
  }),
  "sp_0409":Object.freeze({
    speciesId:"sp_0409",
    scientificName:"Potamotrygon leopoldi",
    sourceUrl:"https://www.seriouslyfish.com/genus/potamotrygon",
    sourcePageSHA256:"94df6d3e76a2636338826b9a33fb281e065892d5d6eb6fdf829af24b9eecb121",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"20–29 °C",
      "ph":"6–7.5",
      "adult_size":"700 mm DW（来源最大体盘宽度）",
      "tank_size":"240×90 cm（来源缸底尺寸）",
    }),
  }),
  "sp_0410":Object.freeze({
    speciesId:"sp_0410",
    scientificName:"Potamotrygon leopoldi",
    sourceUrl:"https://www.seriouslyfish.com/genus/potamotrygon",
    sourcePageSHA256:"94df6d3e76a2636338826b9a33fb281e065892d5d6eb6fdf829af24b9eecb121",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"20–29 °C",
      "ph":"6–7.5",
      "adult_size":"700 mm DW（来源最大体盘宽度）",
      "tank_size":"240×90 cm（来源缸底尺寸）",
    }),
  }),
  "sp_0224":Object.freeze({
    speciesId:"sp_0224",
    scientificName:"Channa argus",
    sourceUrl:"https://www.seriouslyfish.com/genus/channa",
    sourcePageSHA256:"ef9515e6a343af99eba946d77e362fb80a03d9b0745a61178cc1da5a75f49440",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"0–30 °C",
      "ph":"6–8",
      "adult_size":"850 mm SL（来源最大标准体长）",
      "tank_size":"来源未提供缸底尺寸",
    }),
  }),
});
export const SOURCE_ONLY_REMAINING35_BATCH2_COVERAGE=Object.freeze({speciesCount:14,fieldClaims:55,sourcePages:9,baseSpeciesOnly:14,unapproved:true,compatibilityEligible:false});
/** Attributed reference facts only. Welsfans original source SHA and exact L-numbers:
 * evals/AQUA_T1_REMAINING21_WELSFANS_LNUMBER_FIRST3_20261210.json
 * Publisher copyright permissions NOT asserted. Never used for T2 mixing decisions. */
const welsfansFirst3SourceOnly:Readonly<Record<string,HouseholdSourceOnlyReference>>=Object.freeze({
  "sp_0182":Object.freeze({
    speciesId:"sp_0182",
    scientificName:"Panaque sp. L191",
    sourceUrl:"https://www.suedamerikafans.de/en/wels-datenbank/welsart/?art=281",
    sourcePageSHA256:"80222f6dfc99ca56e00b609be9dd4662db64a9d176031daad8c54fd2af5d3171",
    sourceReview:"pending",
    publisher:"Welsfans",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"exact_species",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"24–29 °C",
      "ph":"6.0–8.0",
      "adult_size":"> 40 cm TL（来源总长）",
      "tank_size":"150 cm（来源建议缸长，非水体体积）",
    }),
  }),
  "sp_0201":Object.freeze({
    speciesId:"sp_0201",
    scientificName:"Leporacanthicus cf. galaxias",
    sourceUrl:"https://www.suedamerikafans.de/en/wels-datenbank/welsart/?art=331",
    sourcePageSHA256:"06929e6ace898790559c05cfeb9fbdf497fabc787dfbc97eac4d299b684e4f7b",
    sourceReview:"pending",
    publisher:"Welsfans",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"exact_species",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"25–29 °C",
      "ph":"5.5–7.5",
      "adult_size":"30 cm TL（来源总长）",
      "tank_size":"150 cm（来源建议缸长，非水体体积）",
    }),
  }),
  "sp_0282":Object.freeze({
    speciesId:"sp_0282",
    scientificName:"Parancistrus aurantiacus",
    sourceUrl:"https://www.suedamerikafans.de/en/wels-datenbank/welsart/?art=21",
    sourcePageSHA256:"9efe41d6b49ff7a34df7cbbf0cd7fa2bde31b718c7e94dbdab7b0ace7b083cb0",
    sourceReview:"pending",
    publisher:"Welsfans",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"25–29 °C",
      "ph":"5.5–7.5",
      "adult_size":"25 cm TL（来源总长）",
      "tank_size":"150 cm（来源建议缸长，非水体体积）",
    }),
  }),
});
export const SOURCE_ONLY_REMAINING21_WELSFANS_FIRST3_COVERAGE=Object.freeze({speciesCount:3,fieldClaims:12,exactLNumber:2,baseSpeciesOnly:1,compatibilityEligible:false});
/**
 * SHA-grounded noncommercial factual publisher references for original red phantom and pond koi.
 * Distinguish from longfin-specific/Kohaku-specific husbandry, not scientific Field Authority.
 * Source and applicability: evals/AQUA_T1_REMAINING18_HOUSEHOLD_SOURCE_MATCH_TRIAGE_20261210.json
 * No reproduction rights asserted and no article text/images copied.
 */
const remaining18First2PublisherReferences:Readonly<Record<string,HouseholdSourceOnlyReference>>=Object.freeze({
  "sp_0255":Object.freeze({
    speciesId:"sp_0255",
    scientificName:"Hyphessobrycon sweglesi",
    sourceUrl:"https://www.seriouslyfish.com/genus/megalamphodus",
    sourcePageSHA256:"cec5e15c261062546422304cf15bcd2c87456fa0c50e8dc1807fea128d3afe16",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    publisherScientificName:"Megalamphodus sweglesi",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"20–28 °C（原种参考）",
      "ph":"4.5–7.5（原种参考）",
      "adult_size":"35 mm SL（原种最大标准体长）",
      "tank_size":"80×30 cm（原种来源缸底尺寸）",
    }),
  }),
  "sp_0163":Object.freeze({
    speciesId:"sp_0163",
    scientificName:"Cyprinus carpio",
    sourceUrl:"https://stonehouseaquatics.co.uk/fish-guides/koi/",
    sourcePageSHA256:"2136b9e0b6ce0a254a72b749d28ad67393428730e694262130a9032860a98829",
    sourceReview:"pending",
    publisher:"Stonehouse Aquatics",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"base_species_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"10–22 °C（锦鲤通用参考）",
      "ph":"6.5–8.0（锦鲤通用参考）",
      "adult_size":"60 cm+（锦鲤成体参考）",
      "tank_size":"仅适合池塘，不适合普通家庭鱼缸",
    }),
  }),
});
export const SOURCE_ONLY_REMAINING18_FIRST2_COVERAGE=Object.freeze({speciesCount:2,fieldClaims:8,baseSpeciesOnly:2,pondOnlyCount:1,compatibilityEligible:false});
/** House-bred Ancistrus commercial COMPLEX references, not variety-specific.
 * Exact original publisher SHA and eight catalog IDs:
 * evals/AQUA_T1_REMAINING18_HOUSEHOLD_SOURCE_MATCH_TRIAGE_20261210.json
 * No rights or scientific decision-grade approval is asserted; never feed T2.
 */
const domesticAncistrusContextOnly:Readonly<Record<string,HouseholdSourceOnlyReference>>=Object.freeze({
  "sp_0124":Object.freeze({
    speciesId:"sp_0124",
    scientificName:"Ancistrus sp.",
    sourceUrl:"https://www.blackwaterbotanicalaquariums.co.uk/knowledge/ancistrus-bristlenose-pleco-colour-and-fin-varieties/",
    sourcePageSHA256:"aea34ca916b741350f9ffa3f91d9aec6e0118c8f5fc280fc33f64b08bf8d0dfc",
    sourceReview:"pending",
    publisher:"Blackwater Botanical Aquariums",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"domestic_complex_context_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"23–25 °C（家养品系群参考，非本品系阈值）",
      "ph":"6.5–7.5（家养品系群参考）",
      "gh":"3–12 dGH（家养品系群参考，不用于混养）",
      "adult_size":"12–15 cm（常见家养群体参考，长鳍另需空间）",
      "tank_size":"≥80×35 cm（单只成体／观察确认的相容配对的参考底面积）",
    }),
  }),
  "sp_0159":Object.freeze({
    speciesId:"sp_0159",
    scientificName:"Ancistrus sp.",
    sourceUrl:"https://www.blackwaterbotanicalaquariums.co.uk/knowledge/ancistrus-bristlenose-pleco-colour-and-fin-varieties/",
    sourcePageSHA256:"aea34ca916b741350f9ffa3f91d9aec6e0118c8f5fc280fc33f64b08bf8d0dfc",
    sourceReview:"pending",
    publisher:"Blackwater Botanical Aquariums",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"domestic_complex_context_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"23–25 °C（家养品系群参考，非本品系阈值）",
      "ph":"6.5–7.5（家养品系群参考）",
      "gh":"3–12 dGH（家养品系群参考，不用于混养）",
      "adult_size":"12–15 cm（常见家养群体参考，长鳍另需空间）",
      "tank_size":"≥80×35 cm（单只成体／观察确认的相容配对的参考底面积）",
    }),
  }),
  "sp_0160":Object.freeze({
    speciesId:"sp_0160",
    scientificName:"Ancistrus sp.",
    sourceUrl:"https://www.blackwaterbotanicalaquariums.co.uk/knowledge/ancistrus-bristlenose-pleco-colour-and-fin-varieties/",
    sourcePageSHA256:"aea34ca916b741350f9ffa3f91d9aec6e0118c8f5fc280fc33f64b08bf8d0dfc",
    sourceReview:"pending",
    publisher:"Blackwater Botanical Aquariums",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"domestic_complex_context_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"23–25 °C（家养品系群参考，非本品系阈值）",
      "ph":"6.5–7.5（家养品系群参考）",
      "gh":"3–12 dGH（家养品系群参考，不用于混养）",
      "adult_size":"12–15 cm（常见家养群体参考，长鳍另需空间）",
      "tank_size":"≥80×35 cm（单只成体／观察确认的相容配对的参考底面积）",
    }),
  }),
  "sp_0230":Object.freeze({
    speciesId:"sp_0230",
    scientificName:"Ancistrus sp.",
    sourceUrl:"https://www.blackwaterbotanicalaquariums.co.uk/knowledge/ancistrus-bristlenose-pleco-colour-and-fin-varieties/",
    sourcePageSHA256:"aea34ca916b741350f9ffa3f91d9aec6e0118c8f5fc280fc33f64b08bf8d0dfc",
    sourceReview:"pending",
    publisher:"Blackwater Botanical Aquariums",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"domestic_complex_context_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"23–25 °C（家养品系群参考，非本品系阈值）",
      "ph":"6.5–7.5（家养品系群参考）",
      "gh":"3–12 dGH（家养品系群参考，不用于混养）",
      "adult_size":"12–15 cm（常见家养群体参考，长鳍另需空间）",
      "tank_size":"≥80×35 cm（单只成体／观察确认的相容配对的参考底面积）",
    }),
  }),
  "sp_0280":Object.freeze({
    speciesId:"sp_0280",
    scientificName:"Ancistrus sp.",
    sourceUrl:"https://www.blackwaterbotanicalaquariums.co.uk/knowledge/ancistrus-bristlenose-pleco-colour-and-fin-varieties/",
    sourcePageSHA256:"aea34ca916b741350f9ffa3f91d9aec6e0118c8f5fc280fc33f64b08bf8d0dfc",
    sourceReview:"pending",
    publisher:"Blackwater Botanical Aquariums",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"domestic_complex_context_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"23–25 °C（家养品系群参考，非本品系阈值）",
      "ph":"6.5–7.5（家养品系群参考）",
      "gh":"3–12 dGH（家养品系群参考，不用于混养）",
      "adult_size":"12–15 cm（常见家养群体参考，长鳍另需空间）",
      "tank_size":"≥80×35 cm（单只成体／观察确认的相容配对的参考底面积）",
    }),
  }),
  "sp_0281":Object.freeze({
    speciesId:"sp_0281",
    scientificName:"Ancistrus sp.",
    sourceUrl:"https://www.blackwaterbotanicalaquariums.co.uk/knowledge/ancistrus-bristlenose-pleco-colour-and-fin-varieties/",
    sourcePageSHA256:"aea34ca916b741350f9ffa3f91d9aec6e0118c8f5fc280fc33f64b08bf8d0dfc",
    sourceReview:"pending",
    publisher:"Blackwater Botanical Aquariums",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"domestic_complex_context_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"23–25 °C（家养品系群参考，非本品系阈值）",
      "ph":"6.5–7.5（家养品系群参考）",
      "gh":"3–12 dGH（家养品系群参考，不用于混养）",
      "adult_size":"12–15 cm（常见家养群体参考，长鳍另需空间）",
      "tank_size":"≥80×35 cm（单只成体／观察确认的相容配对的参考底面积）",
    }),
  }),
  "sp_0392":Object.freeze({
    speciesId:"sp_0392",
    scientificName:"Ancistrus sp.",
    sourceUrl:"https://www.blackwaterbotanicalaquariums.co.uk/knowledge/ancistrus-bristlenose-pleco-colour-and-fin-varieties/",
    sourcePageSHA256:"aea34ca916b741350f9ffa3f91d9aec6e0118c8f5fc280fc33f64b08bf8d0dfc",
    sourceReview:"pending",
    publisher:"Blackwater Botanical Aquariums",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"domestic_complex_context_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"23–25 °C（家养品系群参考，非本品系阈值）",
      "ph":"6.5–7.5（家养品系群参考）",
      "gh":"3–12 dGH（家养品系群参考，不用于混养）",
      "adult_size":"12–15 cm（常见家养群体参考，长鳍另需空间）",
      "tank_size":"≥80×35 cm（单只成体／观察确认的相容配对的参考底面积）",
    }),
  }),
  "sp_0418":Object.freeze({
    speciesId:"sp_0418",
    scientificName:"Ancistrus sp.",
    sourceUrl:"https://www.blackwaterbotanicalaquariums.co.uk/knowledge/ancistrus-bristlenose-pleco-colour-and-fin-varieties/",
    sourcePageSHA256:"aea34ca916b741350f9ffa3f91d9aec6e0118c8f5fc280fc33f64b08bf8d0dfc",
    sourceReview:"pending",
    publisher:"Blackwater Botanical Aquariums",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"domestic_complex_context_only",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"23–25 °C（家养品系群参考，非本品系阈值）",
      "ph":"6.5–7.5（家养品系群参考）",
      "gh":"3–12 dGH（家养品系群参考，不用于混养）",
      "adult_size":"12–15 cm（常见家养群体参考，长鳍另需空间）",
      "tank_size":"≥80×35 cm（单只成体／观察确认的相容配对的参考底面积）",
    }),
  }),
});
export const DOMESTIC_ANCISTRUS_COMPLEX_REFERENCE_COVERAGE=Object.freeze({catalogRows:8,referenceFactFamilies:40,sourcePages:1,scope:'domestic_complex_context_only',varietySpecificApprovals:0,compatibilityEligible:false});
/** Remaining seven T1 records: group care and trade-identity context ONLY.
 * Publisher originals and SHA per page in evals/AQUA_T1_FINAL7_GROUP_AND_TRADE_ID_SOURCE_REFERENCE_20261210.json.
 * Group values never override fish-scoped Field Authority or T2 compatibility.
 */
const final7SourceOnlyContext:Readonly<Record<string,HouseholdSourceOnlyReference>>=Object.freeze({
  "sp_0055":Object.freeze({
    speciesId:"sp_0055",
    scientificName:"Cichlasoma var.",
    sourceUrl:"https://www.aquariumcoop.com/blogs/aquarium/blood-parrot-cichlid",
    sourcePageSHA256:"765fe6ef473b7cd4319bc363d7542bf53016462fd80a284167934b5c663ae109",
    sourceReview:"pending",
    publisher:"Aquarium Co-Op",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"hybrid_group_context_only",
    sourceContextNote:"血鹦鹉杂交群体资料，不代表金刚鹦鹉品系的生长体型/性格边界。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      temperature:"22–28°C（血鹦鹉品系群参考）",
      ph:"6.5–8.0（血鹦鹉品系群参考）",
      adult_size:"来源普通血鹦鹉可达约 20cm；金刚品系另需核实",
      tank_size:"来源建议每只约20–30美制加仑，金刚品系可能需要更大空间",
      group_size:"普通血鹦鹉来源建议单只或3只以上，不等于本品系数量要求",
      temperament:"可能有追逐、领地行为；注意配对压迫",
    }),
  }),
  "sp_0243":Object.freeze({
    speciesId:"sp_0243",
    scientificName:"Cichlasoma var.",
    sourceUrl:"https://www.aquariumcoop.com/blogs/aquarium/blood-parrot-cichlid",
    sourcePageSHA256:"765fe6ef473b7cd4319bc363d7542bf53016462fd80a284167934b5c663ae109",
    sourceReview:"pending",
    publisher:"Aquarium Co-Op",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"hybrid_group_context_only",
    sourceContextNote:"普通血鹦鹉群体参考，不证明球形血鹦鹉的器官/嘴形和体型风险已被验证。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      temperature:"22–28°C（血鹦鹉品系群参考）",
      ph:"6.5–8.0（血鹦鹉品系群参考）",
      adult_size:"普通血鹦鹉可达约20cm；球形改良品系不保证",
      tank_size:"普通血鹦鹉来源每只约20–30美制加仑；球形品系须另外评估",
      group_size:"普通血鹦鹉来源建议单只或3只以上，非球形品系专属",
      temperament:"可能有争斗；球形改良需另考虑行动/进食能力",
    }),
  }),
  "sp_0217":Object.freeze({
    speciesId:"sp_0217",
    scientificName:"Geophagus",
    sourceUrl:"https://aquainfo.nl/en/c/freshwater/fish/scientific/cichlidae-en/geophagus-en/",
    sourcePageSHA256:"7d1c7bae7b9aabd885eadfece89efbadabfa5ba722170f008d935cc525d3eec8",
    sourceReview:"pending",
    publisher:"AquaInfo",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"genus_context_only",
    sourceContextNote:"白金黑地魔原种未确认；仅展示 Geophagus 属群背景。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      temperature:"Geophagus 属多数约25–30°C，存在例外；非本品系阈值",
      ph:"具体物种未确认，属内差异大；不套用统一pH",
      adult_size:"原种身份待核，不能给出本品系精确成体体长",
      tank_size:"来源属群建议使用细沙，维持稳定洁净水质；缸容随实际种群调整",
    }),
  }),
  "sp_0414":Object.freeze({
    speciesId:"sp_0414",
    scientificName:"Geophagus",
    sourceUrl:"https://aquainfo.nl/en/c/freshwater/fish/scientific/cichlidae-en/geophagus-en/",
    sourcePageSHA256:"7d1c7bae7b9aabd885eadfece89efbadabfa5ba722170f008d935cc525d3eec8",
    sourceReview:"pending",
    publisher:"AquaInfo",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"genus_context_only",
    sourceContextNote:"长鳍白金品系未确认原种与鳍长影响；仅可展示属群背景。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      temperature:"Geophagus 属多数约25–30°C，存在例外；非本品系阈值",
      ph:"具体物种未确认，不推断统一pH",
      adult_size:"原种及长鳍改良身份待核，不能给出本品系精确体长",
      tank_size:"细沙底材、稳定水质；长鳍所需活动空间须另核实",
    }),
  }),
  "sp_0270":Object.freeze({
    speciesId:"sp_0270",
    scientificName:"Geophagus",
    sourceUrl:"https://aquainfo.nl/en/c/freshwater/fish/scientific/cichlidae-en/geophagus-en/",
    sourcePageSHA256:"7d1c7bae7b9aabd885eadfece89efbadabfa5ba722170f008d935cc525d3eec8",
    sourceReview:"pending",
    publisher:"AquaInfo",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"genus_context_only",
    sourceContextNote:"观赏市场 Geophagus surinamensis 常有误标；不能把属群数值当白子品系资料。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      temperature:"Geophagus 属多数约25–30°C，存在例外；非白子品系阈值",
      ph:"真实原种需鉴定；当前不套用 G. surinamensis 专属pH",
      adult_size:"白子品系原种未核定，不展示未经验证的成体体长",
      tank_size:"属群需要适合筛沙的柔软底材；最终缸容待原种核实",
    }),
  }),
  "sp_0110":Object.freeze({
    speciesId:"sp_0110",
    scientificName:"Channa lorti",
    sourceUrl:"https://fishbook.com.tw/%E5%85%A9%E7%A8%AE%E5%8D%B0%E5%BA%A6%E7%94%A2%E7%9A%84%E9%9B%B7%E9%BE%8D%E8%A2%AB%E6%8F%8F%E8%BF%B0%E7%82%BA%E6%96%B0%E7%A8%AE/",
    sourcePageSHA256:"2bd1e8dddcae2f759095c7164e8e9be3e92016c6f43f3098f35e3f1d57caa36e",
    sourceReview:"pending",
    publisher:"FISHBOOK",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"trade_identity_context_only",
    sourceContextNote:"来源表明 True Blue／Blue Moon 商业名对应已描述的 Channa bipuli，但当前图鉴标为 Channa lorti；未核对实鱼／图片，禁止把候选养护参数当本品种数值。",
    publisherScientificName:"Channa bipuli",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      temperature:"身份未核，暂不签发",
      ph:"身份未核，暂不签发",
      adult_size:"身份未核，暂不签发",
      tank_size:"身份未核，暂不签发",
    }),
  }),
  "sp_0359":Object.freeze({
    speciesId:"sp_0359",
    scientificName:"Boehlkea fredcochui var. Blue",
    sourceUrl:"https://www.practicalfishkeeping.co.uk/fishkeeping-news/blue-tetra-is-not-boehlkea-fredcochui-says-scientist/",
    sourcePageSHA256:"21899b12e691d16c9e89cf48376a81c946935655014dfd20b6bef82517d2d096",
    sourceReview:"pending",
    publisher:"Practical Fishkeeping",
    publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"trade_identity_context_only",
    sourceContextNote:"贸易中蓝钻灯长期可能混用 Boehlkea fredcochui 与 Knodus borki；未核对实体尾柄、侧线及鳞片，不按任一候选种签发数值。",
    publisherScientificName:"Knodus borki",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      temperature:"身份未核，暂不签发",
      ph:"身份未核，暂不签发",
      adult_size:"身份未核，暂不签发",
      tank_size:"身份未核，暂不签发",
    }),
  }),
});
export const FINAL7_GROUP_CONTEXT_ONLY_COVERAGE=Object.freeze({speciesCount:7,hybridGroup:2,genusGroup:3,identityOnly:2,fieldAuthorityApproved:0,compatibilityEligible:false});
/**
 * Reviewed-later SOURCE ONLY for rummy-nose tetra Hemigrammus rhodostomus,
 * accepted name Petitella rhodostoma. Original page/paragraph SHA in
 * evals/AQUA_T2_NEON_RUMMY_ORIGINAL_REVIEWER_SOURCE_PACKET_20261210.json.
 * No reviewer signoff and no positive PairRule promotion.
 */
const rhodostomusHouseholdReference:Readonly<Record<string,HouseholdSourceOnlyReference>>=Object.freeze({
  "sp_0433":Object.freeze({
    speciesId:"sp_0433",scientificName:"Hemigrammus rhodostomus",
    publisherScientificName:"Petitella rhodostoma",
    sourceContextNote:"现用学名 Petitella rhodostoma；目录旧组合 Hemigrammus rhodostomus。不要与 P. bleheri 混同。",
    sourceUrl:"https://www.seriouslyfish.com/species/petitella-rhodostoma/",
    sourcePageSHA256:"ecb4a6e6eba2687c416680a3bc88ba43bd519d3fb666ff8d33b16111d04e138a",
    sourceReview:"pending",publisher:"Seriously Fish",publisherLicense:"RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    sourceScope:"exact_species",fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({
      "temperature":"24–27 °C（专业来源参考）",
      "ph":"5.5–7.0（专业来源参考）",
      "gh":"2–15 dGH（专业来源参考；不授权混养）",
      "adult_size":"最大 50 mm SL（标准体长）",
      "tank_size":"至少 90 cm 缸长（活跃群游，非90升）",
      "group_size":"至少 10 只，更多更佳（来源群游建议）",
      "temperament":"温和、活跃的群游鱼；须预留长缸泳道",
    }),
  }),
});
export const RHODOSTOMUS_HOUSEHOLD_REFERENCE_COVERAGE=Object.freeze({catalogRows:1,fieldFamilies:7,approvedForCompatibility:false,publisherTaxon:'Petitella rhodostoma'});
/**
 * T1 family-aquarium BASE/GROUP SOURCE-ONLY context for 28 existing domestic morphs.
 * Source originals URL and page SHA: evals/AQUA_T1_HOUSEHOLD_VARIANT_CONTEXT_SOURCE28_20261210.json.
 * No source asserts exact domestic morph identity/care thresholds. Not imported by T2.
 * Original source terms matched; no copyright/reuse rights or Field Authority asserted.
 */
const householdVariantContext28:Readonly<Record<string,HouseholdSourceOnlyReference>>=Object.freeze({
  "sp_0258":Object.freeze({
    speciesId:"sp_0258",
    scientificName:"Betta splendens",
    sourceUrl:"https://www.seriouslyfish.com/species/betta-splendens/",
    sourcePageSHA256:"f8d5b42412e25caf0fb3cef9535fa37c06e83158eb52f63bfde870547cf569ac",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"斗鱼原种资料仅用于选育品系的背景参考，不等于该品系经过专属实证。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"22–30°C（原种来源；改良品系需观察）","ph":"6.0–8.0（来源针对观赏品系的参考范围）","gh":"1–15 dGH（来源参考，非本品系混养阈值）","adult_size":"70 mm SL（原种最大标准体长，品系体型需核对）","tank_size":"来源缸底尺寸 45×30 cm（约 41 L；非所有长鳍品系统一下限）","group_size":"通常单养单只雄鱼；不应默认同缸多只","temperament":"对同种个体常具攻击性；需缓流、遮蔽与防跳"}),
  }),
  "sp_0259":Object.freeze({
    speciesId:"sp_0259",
    scientificName:"Betta splendens",
    sourceUrl:"https://www.seriouslyfish.com/species/betta-splendens/",
    sourcePageSHA256:"f8d5b42412e25caf0fb3cef9535fa37c06e83158eb52f63bfde870547cf569ac",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"斗鱼原种资料仅用于选育品系的背景参考，不等于该品系经过专属实证。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"22–30°C（原种来源；改良品系需观察）","ph":"6.0–8.0（来源针对观赏品系的参考范围）","gh":"1–15 dGH（来源参考，非本品系混养阈值）","adult_size":"70 mm SL（原种最大标准体长，品系体型需核对）","tank_size":"来源缸底尺寸 45×30 cm（约 41 L；非所有长鳍品系统一下限）","group_size":"通常单养单只雄鱼；不应默认同缸多只","temperament":"对同种个体常具攻击性；需缓流、遮蔽与防跳"}),
  }),
  "sp_0260":Object.freeze({
    speciesId:"sp_0260",
    scientificName:"Betta splendens",
    sourceUrl:"https://www.seriouslyfish.com/species/betta-splendens/",
    sourcePageSHA256:"f8d5b42412e25caf0fb3cef9535fa37c06e83158eb52f63bfde870547cf569ac",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"斗鱼原种资料仅用于选育品系的背景参考，不等于该品系经过专属实证。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"22–30°C（原种来源；改良品系需观察）","ph":"6.0–8.0（来源针对观赏品系的参考范围）","gh":"1–15 dGH（来源参考，非本品系混养阈值）","adult_size":"70 mm SL（原种最大标准体长，品系体型需核对）","tank_size":"来源缸底尺寸 45×30 cm（约 41 L；非所有长鳍品系统一下限）","group_size":"通常单养单只雄鱼；不应默认同缸多只","temperament":"对同种个体常具攻击性；需缓流、遮蔽与防跳"}),
  }),
  "sp_0261":Object.freeze({
    speciesId:"sp_0261",
    scientificName:"Betta splendens",
    sourceUrl:"https://www.seriouslyfish.com/species/betta-splendens/",
    sourcePageSHA256:"f8d5b42412e25caf0fb3cef9535fa37c06e83158eb52f63bfde870547cf569ac",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"斗鱼原种资料仅用于选育品系的背景参考，不等于该品系经过专属实证。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"22–30°C（原种来源；改良品系需观察）","ph":"6.0–8.0（来源针对观赏品系的参考范围）","gh":"1–15 dGH（来源参考，非本品系混养阈值）","adult_size":"70 mm SL（原种最大标准体长，品系体型需核对）","tank_size":"来源缸底尺寸 45×30 cm（约 41 L；非所有长鳍品系统一下限）","group_size":"通常单养单只雄鱼；不应默认同缸多只","temperament":"对同种个体常具攻击性；需缓流、遮蔽与防跳"}),
  }),
  "sp_0262":Object.freeze({
    speciesId:"sp_0262",
    scientificName:"Betta splendens",
    sourceUrl:"https://www.seriouslyfish.com/species/betta-splendens/",
    sourcePageSHA256:"f8d5b42412e25caf0fb3cef9535fa37c06e83158eb52f63bfde870547cf569ac",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"斗鱼原种资料仅用于选育品系的背景参考，不等于该品系经过专属实证。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"22–30°C（原种来源；改良品系需观察）","ph":"6.0–8.0（来源针对观赏品系的参考范围）","gh":"1–15 dGH（来源参考，非本品系混养阈值）","adult_size":"70 mm SL（原种最大标准体长，品系体型需核对）","tank_size":"来源缸底尺寸 45×30 cm（约 41 L；非所有长鳍品系统一下限）","group_size":"通常单养单只雄鱼；不应默认同缸多只","temperament":"对同种个体常具攻击性；需缓流、遮蔽与防跳"}),
  }),
  "sp_0389":Object.freeze({
    speciesId:"sp_0389",
    scientificName:"Betta splendens",
    sourceUrl:"https://www.seriouslyfish.com/species/betta-splendens/",
    sourcePageSHA256:"f8d5b42412e25caf0fb3cef9535fa37c06e83158eb52f63bfde870547cf569ac",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"斗鱼原种资料仅用于选育品系的背景参考，不等于该品系经过专属实证。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"22–30°C（原种来源；改良品系需观察）","ph":"6.0–8.0（来源针对观赏品系的参考范围）","gh":"1–15 dGH（来源参考，非本品系混养阈值）","adult_size":"70 mm SL（原种最大标准体长，品系体型需核对）","tank_size":"来源缸底尺寸 45×30 cm（约 41 L；非所有长鳍品系统一下限）","group_size":"通常单养单只雄鱼；不应默认同缸多只","temperament":"对同种个体常具攻击性；需缓流、遮蔽与防跳"}),
  }),
  "sp_0390":Object.freeze({
    speciesId:"sp_0390",
    scientificName:"Betta splendens",
    sourceUrl:"https://www.seriouslyfish.com/species/betta-splendens/",
    sourcePageSHA256:"f8d5b42412e25caf0fb3cef9535fa37c06e83158eb52f63bfde870547cf569ac",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"斗鱼原种资料仅用于选育品系的背景参考，不等于该品系经过专属实证。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"22–30°C（原种来源；改良品系需观察）","ph":"6.0–8.0（来源针对观赏品系的参考范围）","gh":"1–15 dGH（来源参考，非本品系混养阈值）","adult_size":"70 mm SL（原种最大标准体长，品系体型需核对）","tank_size":"来源缸底尺寸 45×30 cm（约 41 L；非所有长鳍品系统一下限）","group_size":"通常单养单只雄鱼；不应默认同缸多只","temperament":"对同种个体常具攻击性；需缓流、遮蔽与防跳"}),
  }),
  "sp_0391":Object.freeze({
    speciesId:"sp_0391",
    scientificName:"Betta splendens",
    sourceUrl:"https://www.seriouslyfish.com/species/betta-splendens/",
    sourcePageSHA256:"f8d5b42412e25caf0fb3cef9535fa37c06e83158eb52f63bfde870547cf569ac",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"斗鱼原种资料仅用于选育品系的背景参考，不等于该品系经过专属实证。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"22–30°C（原种来源；改良品系需观察）","ph":"6.0–8.0（来源针对观赏品系的参考范围）","gh":"1–15 dGH（来源参考，非本品系混养阈值）","adult_size":"70 mm SL（原种最大标准体长，品系体型需核对）","tank_size":"来源缸底尺寸 45×30 cm（约 41 L；非所有长鳍品系统一下限）","group_size":"通常单养单只雄鱼；不应默认同缸多只","temperament":"对同种个体常具攻击性；需缓流、遮蔽与防跳"}),
  }),
  "sp_0063":Object.freeze({
    speciesId:"sp_0063",
    scientificName:"Carassius auratus",
    sourceUrl:"https://www.aquariumcoop.com/blogs/aquarium/care-guide-for-fancy-goldfish",
    sourcePageSHA256:"771bafbf96c808a5c4813d3f0d3d9a9b74f191682f3dad8e51cc4ed77cbeb08e",
    sourceReview:"pending",
    publisher:"Aquarium Co-Op",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"家养双尾金鱼品系群参考，不包含个别品系已核验的 pH/GH/成体尺寸。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"来源介绍金鱼可耐 10–21°C；具体选育品系需保持稳定","ph":"该来源未给品系统一数值；建议定期检测 pH","adult_size":"该来源未按品系给出统一成体体长，不能据此推定","tank_size":"来源常规建议每尾约 20 美制加仑（约76L），追加一尾至少增加10美制加仑（约38L）；非个体终生最小值","group_size":"不提供固定群游数量；须按体型及高排泄量配置水体","temperament":"双尾短体品系通常缓游；警惕快游鱼抢食、挤压"}),
  }),
  "sp_0064":Object.freeze({
    speciesId:"sp_0064",
    scientificName:"Carassius auratus",
    sourceUrl:"https://www.aquariumcoop.com/blogs/aquarium/care-guide-for-fancy-goldfish",
    sourcePageSHA256:"771bafbf96c808a5c4813d3f0d3d9a9b74f191682f3dad8e51cc4ed77cbeb08e",
    sourceReview:"pending",
    publisher:"Aquarium Co-Op",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"家养双尾金鱼品系群参考，不包含个别品系已核验的 pH/GH/成体尺寸。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"来源介绍金鱼可耐 10–21°C；具体选育品系需保持稳定","ph":"该来源未给品系统一数值；建议定期检测 pH","adult_size":"该来源未按品系给出统一成体体长，不能据此推定","tank_size":"来源常规建议每尾约 20 美制加仑（约76L），追加一尾至少增加10美制加仑（约38L）；非个体终生最小值","group_size":"不提供固定群游数量；须按体型及高排泄量配置水体","temperament":"双尾短体品系通常缓游；警惕快游鱼抢食、挤压"}),
  }),
  "sp_0065":Object.freeze({
    speciesId:"sp_0065",
    scientificName:"Carassius auratus",
    sourceUrl:"https://www.aquariumcoop.com/blogs/aquarium/care-guide-for-fancy-goldfish",
    sourcePageSHA256:"771bafbf96c808a5c4813d3f0d3d9a9b74f191682f3dad8e51cc4ed77cbeb08e",
    sourceReview:"pending",
    publisher:"Aquarium Co-Op",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"家养双尾金鱼品系群参考，不包含个别品系已核验的 pH/GH/成体尺寸。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"来源介绍金鱼可耐 10–21°C；具体选育品系需保持稳定","ph":"该来源未给品系统一数值；建议定期检测 pH","adult_size":"该来源未按品系给出统一成体体长，不能据此推定","tank_size":"来源常规建议每尾约 20 美制加仑（约76L），追加一尾至少增加10美制加仑（约38L）；非个体终生最小值","group_size":"不提供固定群游数量；须按体型及高排泄量配置水体","temperament":"双尾短体品系通常缓游；警惕快游鱼抢食、挤压"}),
  }),
  "sp_0066":Object.freeze({
    speciesId:"sp_0066",
    scientificName:"Carassius auratus",
    sourceUrl:"https://www.aquariumcoop.com/blogs/aquarium/care-guide-for-fancy-goldfish",
    sourcePageSHA256:"771bafbf96c808a5c4813d3f0d3d9a9b74f191682f3dad8e51cc4ed77cbeb08e",
    sourceReview:"pending",
    publisher:"Aquarium Co-Op",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"家养双尾金鱼品系群参考，不包含个别品系已核验的 pH/GH/成体尺寸。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"来源介绍金鱼可耐 10–21°C；具体选育品系需保持稳定","ph":"该来源未给品系统一数值；建议定期检测 pH","adult_size":"该来源未按品系给出统一成体体长，不能据此推定","tank_size":"来源常规建议每尾约 20 美制加仑（约76L），追加一尾至少增加10美制加仑（约38L）；非个体终生最小值","group_size":"不提供固定群游数量；须按体型及高排泄量配置水体","temperament":"双尾短体品系通常缓游；警惕快游鱼抢食、挤压"}),
  }),
  "sp_0067":Object.freeze({
    speciesId:"sp_0067",
    scientificName:"Carassius auratus",
    sourceUrl:"https://www.aquariumcoop.com/blogs/aquarium/care-guide-for-fancy-goldfish",
    sourcePageSHA256:"771bafbf96c808a5c4813d3f0d3d9a9b74f191682f3dad8e51cc4ed77cbeb08e",
    sourceReview:"pending",
    publisher:"Aquarium Co-Op",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"家养双尾金鱼品系群参考，不包含个别品系已核验的 pH/GH/成体尺寸。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"来源介绍金鱼可耐 10–21°C；具体选育品系需保持稳定","ph":"该来源未给品系统一数值；建议定期检测 pH","adult_size":"该来源未按品系给出统一成体体长，不能据此推定","tank_size":"来源常规建议每尾约 20 美制加仑（约76L），追加一尾至少增加10美制加仑（约38L）；非个体终生最小值","group_size":"不提供固定群游数量；须按体型及高排泄量配置水体","temperament":"双尾短体品系通常缓游；警惕快游鱼抢食、挤压"}),
  }),
  "sp_0068":Object.freeze({
    speciesId:"sp_0068",
    scientificName:"Carassius auratus",
    sourceUrl:"https://www.aquariumcoop.com/blogs/aquarium/care-guide-for-fancy-goldfish",
    sourcePageSHA256:"771bafbf96c808a5c4813d3f0d3d9a9b74f191682f3dad8e51cc4ed77cbeb08e",
    sourceReview:"pending",
    publisher:"Aquarium Co-Op",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"家养双尾金鱼品系群参考，不包含个别品系已核验的 pH/GH/成体尺寸。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"来源介绍金鱼可耐 10–21°C；具体选育品系需保持稳定","ph":"该来源未给品系统一数值；建议定期检测 pH","adult_size":"该来源未按品系给出统一成体体长，不能据此推定","tank_size":"来源常规建议每尾约 20 美制加仑（约76L），追加一尾至少增加10美制加仑（约38L）；非个体终生最小值","group_size":"不提供固定群游数量；须按体型及高排泄量配置水体","temperament":"双尾短体品系通常缓游；警惕快游鱼抢食、挤压"}),
  }),
  "sp_0149":Object.freeze({
    speciesId:"sp_0149",
    scientificName:"Carassius auratus",
    sourceUrl:"https://www.aquariumcoop.com/blogs/aquarium/care-guide-for-fancy-goldfish",
    sourcePageSHA256:"771bafbf96c808a5c4813d3f0d3d9a9b74f191682f3dad8e51cc4ed77cbeb08e",
    sourceReview:"pending",
    publisher:"Aquarium Co-Op",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"家养双尾金鱼品系群参考，不包含个别品系已核验的 pH/GH/成体尺寸。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"来源介绍金鱼可耐 10–21°C；具体选育品系需保持稳定","ph":"该来源未给品系统一数值；建议定期检测 pH","adult_size":"该来源未按品系给出统一成体体长，不能据此推定","tank_size":"来源常规建议每尾约 20 美制加仑（约76L），追加一尾至少增加10美制加仑（约38L）；非个体终生最小值","group_size":"不提供固定群游数量；须按体型及高排泄量配置水体","temperament":"双尾短体品系通常缓游；警惕快游鱼抢食、挤压"}),
  }),
  "sp_0150":Object.freeze({
    speciesId:"sp_0150",
    scientificName:"Carassius auratus",
    sourceUrl:"https://www.aquariumcoop.com/blogs/aquarium/care-guide-for-fancy-goldfish",
    sourcePageSHA256:"771bafbf96c808a5c4813d3f0d3d9a9b74f191682f3dad8e51cc4ed77cbeb08e",
    sourceReview:"pending",
    publisher:"Aquarium Co-Op",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"家养双尾金鱼品系群参考，不包含个别品系已核验的 pH/GH/成体尺寸。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"来源介绍金鱼可耐 10–21°C；具体选育品系需保持稳定","ph":"该来源未给品系统一数值；建议定期检测 pH","adult_size":"该来源未按品系给出统一成体体长，不能据此推定","tank_size":"来源常规建议每尾约 20 美制加仑（约76L），追加一尾至少增加10美制加仑（约38L）；非个体终生最小值","group_size":"不提供固定群游数量；须按体型及高排泄量配置水体","temperament":"双尾短体品系通常缓游；警惕快游鱼抢食、挤压"}),
  }),
  "sp_0180":Object.freeze({
    speciesId:"sp_0180",
    scientificName:"Carassius auratus",
    sourceUrl:"https://www.aquariumcoop.com/blogs/aquarium/care-guide-for-fancy-goldfish",
    sourcePageSHA256:"771bafbf96c808a5c4813d3f0d3d9a9b74f191682f3dad8e51cc4ed77cbeb08e",
    sourceReview:"pending",
    publisher:"Aquarium Co-Op",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"家养双尾金鱼品系群参考，不包含个别品系已核验的 pH/GH/成体尺寸。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"来源介绍金鱼可耐 10–21°C；具体选育品系需保持稳定","ph":"该来源未给品系统一数值；建议定期检测 pH","adult_size":"该来源未按品系给出统一成体体长，不能据此推定","tank_size":"来源常规建议每尾约 20 美制加仑（约76L），追加一尾至少增加10美制加仑（约38L）；非个体终生最小值","group_size":"不提供固定群游数量；须按体型及高排泄量配置水体","temperament":"双尾短体品系通常缓游；警惕快游鱼抢食、挤压"}),
  }),
  "sp_0348":Object.freeze({
    speciesId:"sp_0348",
    scientificName:"Carassius auratus",
    sourceUrl:"https://www.aquariumcoop.com/blogs/aquarium/care-guide-for-fancy-goldfish",
    sourcePageSHA256:"771bafbf96c808a5c4813d3f0d3d9a9b74f191682f3dad8e51cc4ed77cbeb08e",
    sourceReview:"pending",
    publisher:"Aquarium Co-Op",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"家养双尾金鱼品系群参考，不包含个别品系已核验的 pH/GH/成体尺寸。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"来源介绍金鱼可耐 10–21°C；具体选育品系需保持稳定","ph":"该来源未给品系统一数值；建议定期检测 pH","adult_size":"该来源未按品系给出统一成体体长，不能据此推定","tank_size":"来源常规建议每尾约 20 美制加仑（约76L），追加一尾至少增加10美制加仑（约38L）；非个体终生最小值","group_size":"不提供固定群游数量；须按体型及高排泄量配置水体","temperament":"双尾短体品系通常缓游；警惕快游鱼抢食、挤压"}),
  }),
  "sp_0349":Object.freeze({
    speciesId:"sp_0349",
    scientificName:"Carassius auratus",
    sourceUrl:"https://www.aquariumcoop.com/blogs/aquarium/care-guide-for-fancy-goldfish",
    sourcePageSHA256:"771bafbf96c808a5c4813d3f0d3d9a9b74f191682f3dad8e51cc4ed77cbeb08e",
    sourceReview:"pending",
    publisher:"Aquarium Co-Op",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"家养双尾金鱼品系群参考，不包含个别品系已核验的 pH/GH/成体尺寸。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"来源介绍金鱼可耐 10–21°C；具体选育品系需保持稳定","ph":"该来源未给品系统一数值；建议定期检测 pH","adult_size":"该来源未按品系给出统一成体体长，不能据此推定","tank_size":"来源常规建议每尾约 20 美制加仑（约76L），追加一尾至少增加10美制加仑（约38L）；非个体终生最小值","group_size":"不提供固定群游数量；须按体型及高排泄量配置水体","temperament":"双尾短体品系通常缓游；警惕快游鱼抢食、挤压"}),
  }),
  "sp_0350":Object.freeze({
    speciesId:"sp_0350",
    scientificName:"Carassius auratus",
    sourceUrl:"https://www.aquariumcoop.com/blogs/aquarium/care-guide-for-fancy-goldfish",
    sourcePageSHA256:"771bafbf96c808a5c4813d3f0d3d9a9b74f191682f3dad8e51cc4ed77cbeb08e",
    sourceReview:"pending",
    publisher:"Aquarium Co-Op",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"家养双尾金鱼品系群参考，不包含个别品系已核验的 pH/GH/成体尺寸。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"来源介绍金鱼可耐 10–21°C；具体选育品系需保持稳定","ph":"该来源未给品系统一数值；建议定期检测 pH","adult_size":"该来源未按品系给出统一成体体长，不能据此推定","tank_size":"来源常规建议每尾约 20 美制加仑（约76L），追加一尾至少增加10美制加仑（约38L）；非个体终生最小值","group_size":"不提供固定群游数量；须按体型及高排泄量配置水体","temperament":"双尾短体品系通常缓游；警惕快游鱼抢食、挤压"}),
  }),
  "sp_0351":Object.freeze({
    speciesId:"sp_0351",
    scientificName:"Carassius auratus",
    sourceUrl:"https://www.aquariumcoop.com/blogs/aquarium/care-guide-for-fancy-goldfish",
    sourcePageSHA256:"771bafbf96c808a5c4813d3f0d3d9a9b74f191682f3dad8e51cc4ed77cbeb08e",
    sourceReview:"pending",
    publisher:"Aquarium Co-Op",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"家养双尾金鱼品系群参考，不包含个别品系已核验的 pH/GH/成体尺寸。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"来源介绍金鱼可耐 10–21°C；具体选育品系需保持稳定","ph":"该来源未给品系统一数值；建议定期检测 pH","adult_size":"该来源未按品系给出统一成体体长，不能据此推定","tank_size":"来源常规建议每尾约 20 美制加仑（约76L），追加一尾至少增加10美制加仑（约38L）；非个体终生最小值","group_size":"不提供固定群游数量；须按体型及高排泄量配置水体","temperament":"双尾短体品系通常缓游；警惕快游鱼抢食、挤压"}),
  }),
  "sp_0385":Object.freeze({
    speciesId:"sp_0385",
    scientificName:"Carassius auratus",
    sourceUrl:"https://www.aquariumcoop.com/blogs/aquarium/care-guide-for-fancy-goldfish",
    sourcePageSHA256:"771bafbf96c808a5c4813d3f0d3d9a9b74f191682f3dad8e51cc4ed77cbeb08e",
    sourceReview:"pending",
    publisher:"Aquarium Co-Op",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"家养双尾金鱼品系群参考，不包含个别品系已核验的 pH/GH/成体尺寸。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"来源介绍金鱼可耐 10–21°C；具体选育品系需保持稳定","ph":"该来源未给品系统一数值；建议定期检测 pH","adult_size":"该来源未按品系给出统一成体体长，不能据此推定","tank_size":"来源常规建议每尾约 20 美制加仑（约76L），追加一尾至少增加10美制加仑（约38L）；非个体终生最小值","group_size":"不提供固定群游数量；须按体型及高排泄量配置水体","temperament":"双尾短体品系通常缓游；警惕快游鱼抢食、挤压"}),
  }),
  "sp_0386":Object.freeze({
    speciesId:"sp_0386",
    scientificName:"Carassius auratus",
    sourceUrl:"https://www.aquariumcoop.com/blogs/aquarium/care-guide-for-fancy-goldfish",
    sourcePageSHA256:"771bafbf96c808a5c4813d3f0d3d9a9b74f191682f3dad8e51cc4ed77cbeb08e",
    sourceReview:"pending",
    publisher:"Aquarium Co-Op",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"家养双尾金鱼品系群参考，不包含个别品系已核验的 pH/GH/成体尺寸。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"来源介绍金鱼可耐 10–21°C；具体选育品系需保持稳定","ph":"该来源未给品系统一数值；建议定期检测 pH","adult_size":"该来源未按品系给出统一成体体长，不能据此推定","tank_size":"来源常规建议每尾约 20 美制加仑（约76L），追加一尾至少增加10美制加仑（约38L）；非个体终生最小值","group_size":"不提供固定群游数量；须按体型及高排泄量配置水体","temperament":"双尾短体品系通常缓游；警惕快游鱼抢食、挤压"}),
  }),
  "sp_0387":Object.freeze({
    speciesId:"sp_0387",
    scientificName:"Carassius auratus",
    sourceUrl:"https://www.aquariumcoop.com/blogs/aquarium/care-guide-for-fancy-goldfish",
    sourcePageSHA256:"771bafbf96c808a5c4813d3f0d3d9a9b74f191682f3dad8e51cc4ed77cbeb08e",
    sourceReview:"pending",
    publisher:"Aquarium Co-Op",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"家养双尾金鱼品系群参考，不包含个别品系已核验的 pH/GH/成体尺寸。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"来源介绍金鱼可耐 10–21°C；具体选育品系需保持稳定","ph":"该来源未给品系统一数值；建议定期检测 pH","adult_size":"该来源未按品系给出统一成体体长，不能据此推定","tank_size":"来源常规建议每尾约 20 美制加仑（约76L），追加一尾至少增加10美制加仑（约38L）；非个体终生最小值","group_size":"不提供固定群游数量；须按体型及高排泄量配置水体","temperament":"双尾短体品系通常缓游；警惕快游鱼抢食、挤压"}),
  }),
  "sp_0021":Object.freeze({
    speciesId:"sp_0021",
    scientificName:"Amatitlania nigrofasciata",
    sourceUrl:"https://www.seriouslyfish.com/species/amatitlania-nigrofasciata/",
    sourcePageSHA256:"8edb894ed4da7384574c9cbfb97635355b5f28dbca147c7b632a249844e10052",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"迷你鹦鹉与蓝宝／雪玉等商品品系可能存在复杂选育和俗名混用；仅展示黑带丽鱼原种背景，不能据此验证身份或推定体长。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"24–28°C（原种参考，不是迷你品系专属数值）","ph":"6.0–8.0（原种来源参考）","gh":"5–25 dGH（原种参考；迷你选育品系待核实）","adult_size":"原种最高 150 mm SL；不能直接当作迷你品系成体体长","tank_size":"来源未给出明确原种缸底尺寸；小体型商品品系需独立核对","group_size":"并非群游鱼；繁殖及配对期间可能发生激烈领地冲突","temperament":"原种为领地型、繁殖期攻击性明显；迷你品系不可直接套用"}),
  }),
  "sp_0147":Object.freeze({
    speciesId:"sp_0147",
    scientificName:"Amatitlania nigrofasciata",
    sourceUrl:"https://www.seriouslyfish.com/species/amatitlania-nigrofasciata/",
    sourcePageSHA256:"8edb894ed4da7384574c9cbfb97635355b5f28dbca147c7b632a249844e10052",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"迷你鹦鹉与蓝宝／雪玉等商品品系可能存在复杂选育和俗名混用；仅展示黑带丽鱼原种背景，不能据此验证身份或推定体长。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"24–28°C（原种参考，不是迷你品系专属数值）","ph":"6.0–8.0（原种来源参考）","gh":"5–25 dGH（原种参考；迷你选育品系待核实）","adult_size":"原种最高 150 mm SL；不能直接当作迷你品系成体体长","tank_size":"来源未给出明确原种缸底尺寸；小体型商品品系需独立核对","group_size":"并非群游鱼；繁殖及配对期间可能发生激烈领地冲突","temperament":"原种为领地型、繁殖期攻击性明显；迷你品系不可直接套用"}),
  }),
  "sp_0148":Object.freeze({
    speciesId:"sp_0148",
    scientificName:"Amatitlania nigrofasciata",
    sourceUrl:"https://www.seriouslyfish.com/species/amatitlania-nigrofasciata/",
    sourcePageSHA256:"8edb894ed4da7384574c9cbfb97635355b5f28dbca147c7b632a249844e10052",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"迷你鹦鹉与蓝宝／雪玉等商品品系可能存在复杂选育和俗名混用；仅展示黑带丽鱼原种背景，不能据此验证身份或推定体长。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"24–28°C（原种参考，不是迷你品系专属数值）","ph":"6.0–8.0（原种来源参考）","gh":"5–25 dGH（原种参考；迷你选育品系待核实）","adult_size":"原种最高 150 mm SL；不能直接当作迷你品系成体体长","tank_size":"来源未给出明确原种缸底尺寸；小体型商品品系需独立核对","group_size":"并非群游鱼；繁殖及配对期间可能发生激烈领地冲突","temperament":"原种为领地型、繁殖期攻击性明显；迷你品系不可直接套用"}),
  }),
  "sp_0222":Object.freeze({
    speciesId:"sp_0222",
    scientificName:"Amatitlania nigrofasciata",
    sourceUrl:"https://www.seriouslyfish.com/species/amatitlania-nigrofasciata/",
    sourcePageSHA256:"8edb894ed4da7384574c9cbfb97635355b5f28dbca147c7b632a249844e10052",
    sourceReview:"pending",
    publisher:"Seriously Fish",
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"base_species_only",
    sourceContextNote:"迷你鹦鹉与蓝宝／雪玉等商品品系可能存在复杂选育和俗名混用；仅展示黑带丽鱼原种背景，不能据此验证身份或推定体长。",
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
    values:Object.freeze({"temperature":"24–28°C（原种参考，不是迷你品系专属数值）","ph":"6.0–8.0（原种来源参考）","gh":"5–25 dGH（原种参考；迷你选育品系待核实）","adult_size":"原种最高 150 mm SL；不能直接当作迷你品系成体体长","tank_size":"来源未给出明确原种缸底尺寸；小体型商品品系需独立核对","group_size":"并非群游鱼；繁殖及配对期间可能发生激烈领地冲突","temperament":"原种为领地型、繁殖期攻击性明显；迷你品系不可直接套用"}),
  }),
});
export const HOUSEHOLD_VARIANT_CONTEXT28_COVERAGE=Object.freeze({
  total:28,bettaMorphs:8,fancyGoldfishMorphs:16,miniParrotComplexMorphs:4,
  totalDecisionApproved:0,variantSpecificApproval:0,sourcePages:3,
  sourceGroupContextOnly:true,
});
/**
 * Care-reference completion for 30 EXISTING common household fish IDs (no catalogue expansion).
 * One original Seriously Fish page per entry. Evidence: evals/AQUA_T1_MAINSTREAM_EXISTING30_COMPLETE_7FIELDS_REFERENCE_20261210.json
 * Atlas display only; neither scientific Field Authority nor T2 compatibility may consume this.
 */
const mainstreamExisting30Care:Readonly<Record<string,HouseholdSourceOnlyReference>>=Object.freeze({
  "sp_0010":Object.freeze({
    speciesId:"sp_0010",
    scientificName:"Gymnocorymbus ternetzi",
    publisherScientificName:"Gymnocorymbus ternetzi",
    sourceUrl:"https://www.seriouslyfish.com/species/gymnocorymbus-ternetzi",
    sourcePageSHA256:"c1fd64d6cc1dc15997334e7c1b3919811c490d87c2cbbc767e12eaac5ebf4345",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"20–26°C（来源参考）","ph":"6.0–7.0（来源参考）","gh":"5–20 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 60 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥75×30 cm（不换算成升数）","group_size":"至少12尾同类群养","temperament":"有追逐和咬鳍风险；扩大同种群体，避免与缓游长鳍鱼混养"}),
  }),
  "sp_0011":Object.freeze({
    speciesId:"sp_0011",
    scientificName:"Xiphophorus maculatus",
    publisherScientificName:"Xiphophorus maculatus",
    sourceUrl:"https://www.seriouslyfish.com/species/xiphophorus-maculatus",
    sourcePageSHA256:"dd6aaf3f4f1c816f30e71606f89f3bbff3a44069bc27ae5201a477df9320311a",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"20–26°C（来源参考）","ph":"7.0–8.2（来源参考）","gh":"10–30 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 50 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥60×30 cm（不换算成升数）","group_size":"来源未给具体群养尾数，依同种关系安排","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0012":Object.freeze({
    speciesId:"sp_0012",
    scientificName:"Puntius titteya",
    publisherScientificName:"Puntius titteya",
    sourceUrl:"https://www.seriouslyfish.com/species/puntius-titteya",
    sourcePageSHA256:"6af02441a2b73411e4f7a89d19507219c8eaadc5e386d360234e2841442bd48a",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"20–27°C（来源参考）","ph":"6.0–8.0（来源参考）","gh":"2–20 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 50 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥60×30 cm（不换算成升数）","group_size":"建议6–10尾起群养","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0020":Object.freeze({
    speciesId:"sp_0020",
    scientificName:"Phenacogrammus interruptus",
    publisherScientificName:"Phenacogrammus interruptus",
    sourceUrl:"https://seriouslyfish.com/species/phenacogrammus-interruptus",
    sourcePageSHA256:"f8cc9806438127a0ac9b7fccd1ea26a4d2dc8fcbc2334269a4e833c7c0db1c2c",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"23–28°C（来源参考）","ph":"6.0–7.5（来源参考）","gh":"3–18 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 80 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥120×30 cm（不换算成升数）","group_size":"来源要求同类群养，但未给具体最少尾数","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0045":Object.freeze({
    speciesId:"sp_0045",
    scientificName:"Sewellia lineolata",
    publisherScientificName:"Sewellia lineolata",
    sourceUrl:"https://www.seriouslyfish.com/species/sewellia-lineolata",
    sourcePageSHA256:"f42edd72b7d75c1c1d6f704342a489772902820420460c61adf5de5d519af119",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"20–24°C（来源参考）","ph":"6.0–7.5（来源参考）","gh":"1–10 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 65 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥75×30 cm（不换算成升数）","group_size":"至少6尾群养","temperament":"来源未给统一性格评级，注意个体行为"}),
  }),
  "sp_0053":Object.freeze({
    speciesId:"sp_0053",
    scientificName:"Corydoras pygmaeus",
    publisherScientificName:"Gastrodermus pygmaeus",
    sourceUrl:"https://www.seriouslyfish.com/species/corydoras-pygmaeus",
    sourcePageSHA256:"106eda59b69b9446a0ea1f8092393c52e3de8c76339ec3fe2871bd1697cc97eb",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。 原来源学名 Gastrodermus pygmaeus，站内仍是 Corydoras pygmaeus；本批只记录名称差异，不改目录身份。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"22–26°C（来源参考）","ph":"6.4–7.4（来源参考）","gh":"0–8 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 30 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥45×30 cm（不换算成升数）","group_size":"来源要求同类群养，但未给具体最少尾数","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0113":Object.freeze({
    speciesId:"sp_0113",
    scientificName:"Epiplatys annulatus",
    publisherScientificName:"Epiplatys annulatus",
    sourceUrl:"https://www.seriouslyfish.com/species/epiplatys-annulatus",
    sourcePageSHA256:"6028b33a46900c8cea5b59de5aa6a1ce1717101f83ba989dc4e2b638a2085302",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"20–26°C（来源参考）","ph":"4.0–7.0（来源参考）","gh":"1–8 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 35 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥45×30 cm（不换算成升数）","group_size":"建议8–10尾起群养","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0126":Object.freeze({
    speciesId:"sp_0126",
    scientificName:"Chromobotia macracanthus",
    publisherScientificName:"Chromobotia macracanthus",
    sourceUrl:"https://www.seriouslyfish.com/species/chromobotia-macracanthus",
    sourcePageSHA256:"ac903701084e3c1ca15e01a8c90bc377ba0e68c7388d55acf167d9c8dc69855f",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"24–30°C（来源参考）","ph":"5.0–7.0（来源参考）","gh":"1–12 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 400 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥180×60 cm（不换算成升数）","group_size":"至少5–6尾，来源更建议10尾以上","temperament":"群居有等级，体型较大；成长后空间需求高"}),
  }),
  "sp_0128":Object.freeze({
    speciesId:"sp_0128",
    scientificName:"Beaufortia kweichowensis",
    publisherScientificName:"Beaufortia kweichowensis",
    sourceUrl:"https://www.seriouslyfish.com/species/beaufortia-kweichowensis/",
    sourcePageSHA256:"13f3c52df16d9942315f7c71695caf4f83c5748c2b0820a9271268ac50823389",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"16–24°C（来源参考）","ph":"6.5–8.0（来源参考）","gh":"2–15 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 75 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥60×30 cm（不换算成升数）","group_size":"来源要求同类群养，但未给具体最少尾数","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0132":Object.freeze({
    speciesId:"sp_0132",
    scientificName:"Parambassis ranga",
    publisherScientificName:"Chanda ranga",
    sourceUrl:"https://www.seriouslyfish.com/species/chanda-ranga",
    sourcePageSHA256:"b0f53a0bff8069d0f2fbb051e23f4d0cfe43aeff9e2b7264f403f4395438bb56",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。 原来源学名 Chanda ranga，站内仍是 Parambassis ranga；本批只记录名称差异，不改目录身份。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"20–30°C（来源参考）","ph":"6.5–8.0（来源参考）","gh":"8–20 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 80 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥80×30 cm（不换算成升数）","group_size":"至少6尾群养","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0134":Object.freeze({
    speciesId:"sp_0134",
    scientificName:"Iriatherina werneri",
    publisherScientificName:"Iriatherina werneri",
    sourceUrl:"https://www.seriouslyfish.com/species/iriatherina-werneri",
    sourcePageSHA256:"a87a1dfed269c85979ef2938bbf87ac619d70e84ad963900ccfa864245d28204",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"22–30°C（来源参考）","ph":"5.0–8.0（来源参考）","gh":"1–12 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 40 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥60×30 cm（不换算成升数）","group_size":"至少6尾，来源建议10尾以上","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0135":Object.freeze({
    speciesId:"sp_0135",
    scientificName:"Pseudomugil furcatus",
    publisherScientificName:"Pseudomugil furcatus",
    sourceUrl:"https://www.seriouslyfish.com/species/pseudomugil-furcatus",
    sourcePageSHA256:"eac5f97a7ff200181c35ba5c274d8256de20588800a3f360755f3cbb34705a00",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"24–28°C（来源参考）","ph":"7.0–8.0（来源参考）","gh":"15–30 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 60 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥60×30 cm（不换算成升数）","group_size":"至少8–10尾群养","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0437":Object.freeze({
    speciesId:"sp_0437",
    scientificName:"Poecilia sphenops",
    publisherScientificName:"Poecilia sphenops",
    sourceUrl:"https://www.seriouslyfish.com/species/poecilia-sphenops",
    sourcePageSHA256:"56fccadeacf1402040f48b22d6f57e14dbe3994a55645f387057e314a2dc3905",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"21–28°C（来源参考）","ph":"7.0–8.5（来源参考）","gh":"15–30 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 80 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥90×30 cm（不换算成升数）","group_size":"来源未给具体群养尾数，依同种关系安排","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0438":Object.freeze({
    speciesId:"sp_0438",
    scientificName:"Xiphophorus hellerii",
    publisherScientificName:"Xiphophorus hellerii",
    sourceUrl:"https://www.seriouslyfish.com/species/xiphophorus-hellerii",
    sourcePageSHA256:"da4b55a6ce9793e54e4c331f469c2bbbd73c47fa13c82ed9e2a7b9e2a19e988e",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"16–28°C（来源参考）","ph":"7.0–8.0（来源参考）","gh":"10–25 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 140 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥120×30 cm（不换算成升数）","group_size":"来源要求同类群养，但未给具体最少尾数","temperament":"来源未给统一性格评级，注意个体行为"}),
  }),
  "sp_0440":Object.freeze({
    speciesId:"sp_0440",
    scientificName:"Sahyadria denisonii",
    publisherScientificName:"Dawkinsia denisonii",
    sourceUrl:"https://www.seriouslyfish.com/species/sahyadria-denisonii",
    sourcePageSHA256:"6105de194f65ef4b6f86f1183ee12667961620e4a9938844b14280a64827b8e6",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。 原来源学名 Dawkinsia denisonii，站内仍是 Sahyadria denisonii；本批只记录名称差异，不改目录身份。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"15–25°C（来源参考）","ph":"6.5–7.8（来源参考）","gh":"5–25 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 110 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥120×45 cm（不换算成升数）","group_size":"建议6–10尾起群养，需长缸及水流","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0444":Object.freeze({
    speciesId:"sp_0444",
    scientificName:"Trichopodus leerii",
    publisherScientificName:"Trichopodus leerii",
    sourceUrl:"https://www.seriouslyfish.com/species/trichopodus-leerii",
    sourcePageSHA256:"fc6391a46602e6156b7ae5499b372231a332d3f084805931f9015b7c6aa576c8",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"24–30°C（来源参考）","ph":"5.5–8.0（来源参考）","gh":"2–30 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 120 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥90×30 cm（不换算成升数）","group_size":"来源未给具体群养尾数，依同种关系安排","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0448":Object.freeze({
    speciesId:"sp_0448",
    scientificName:"Mikrogeophagus ramirezi",
    publisherScientificName:"Mikrogeophagus ramirezi",
    sourceUrl:"https://www.seriouslyfish.com/species/mikrogeophagus-ramirezi",
    sourcePageSHA256:"f695d5b690e48c6b3cf2562d04d8203260eea4e320045ebbc86c9cd6b7bb2eef",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"27–30°C（来源参考）","ph":"4.0–7.0（来源参考）","gh":"1–10 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 40 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥60×30 cm（不换算成升数）","group_size":"来源未给具体群养尾数，依同种关系安排","temperament":"来源未给统一性格评级，注意个体行为；繁殖时可能具有领地行为"}),
  }),
  "sp_0458":Object.freeze({
    speciesId:"sp_0458",
    scientificName:"Kryptopterus vitreolus",
    publisherScientificName:"Kryptopterus vitreolus",
    sourceUrl:"https://www.seriouslyfish.com/species/kryptopterus-vitreolus",
    sourcePageSHA256:"7f82fd2dfe21a84dbadf78dedbf17e2f578952a05e93f80ca423f17c1b099364",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"20–26°C（来源参考）","ph":"4.0–7.0（来源参考）","gh":"1–10 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 65 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥90×30 cm（不换算成升数）","group_size":"至少6尾群养","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0467":Object.freeze({
    speciesId:"sp_0467",
    scientificName:"Hyphessobrycon megalopterus",
    publisherScientificName:"Megalamphodus megalopterus",
    sourceUrl:"https://www.seriouslyfish.com/species/megalamphodus-megalopterus",
    sourcePageSHA256:"4974a0b1ee7d54897fd4e8e9c0d9606cf70d400f171a28ef96edb6bd994be974",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。 原来源学名 Megalamphodus megalopterus，站内仍是 Hyphessobrycon megalopterus；本批只记录名称差异，不改目录身份。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"20–28°C（来源参考）","ph":"5.0–7.0（来源参考）","gh":"1–12 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 36 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥80×30 cm（不换算成升数）","group_size":"建议8–10尾起群养","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0468":Object.freeze({
    speciesId:"sp_0468",
    scientificName:"Trigonostigma heteromorpha",
    publisherScientificName:"Trigonostigma heteromorpha",
    sourceUrl:"https://www.seriouslyfish.com/species/trigonostigma-heteromorpha",
    sourcePageSHA256:"585e42cb8e29dd4e588b5b1d73deb4d1130c21603719749d385b651328032b70",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"21–28°C（来源参考）","ph":"5.0–7.5（来源参考）","gh":"1–12 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 45 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥60×30 cm（不换算成升数）","group_size":"建议8–10尾起群养","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0469":Object.freeze({
    speciesId:"sp_0469",
    scientificName:"Hyphessobrycon amandae",
    publisherScientificName:"Hyphessobrycon amandae",
    sourceUrl:"https://www.seriouslyfish.com/species/hyphessobrycon-amandae",
    sourcePageSHA256:"b4a8a1e13df854f3f92f88e019fcd2cd11ed613cdf9e0ae2a6e989462440763c",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"20–28°C（来源参考）","ph":"5.0–7.0（来源参考）","gh":"1–10 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 20 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥45×30 cm（不换算成升数）","group_size":"来源要求同类群养，但未给具体最少尾数","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0470":Object.freeze({
    speciesId:"sp_0470",
    scientificName:"Hyphessobrycon herbertaxelrodi",
    publisherScientificName:"Hyphessobrycon herbertaxelrodi",
    sourceUrl:"https://www.seriouslyfish.com/species/hyphessobrycon-herbertaxelrodi",
    sourcePageSHA256:"3fc2f6b4a96d888dacb75ae638ad8f432280b2daec41b11a248f50bba80716a8",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"20–28°C（来源参考）","ph":"5.0–7.5（来源参考）","gh":"1–12 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 35 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥80×30 cm（不换算成升数）","group_size":"建议8–10尾起群养","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0471":Object.freeze({
    speciesId:"sp_0471",
    scientificName:"Moenkhausia pittieri",
    publisherScientificName:"Makunaima pittieri",
    sourceUrl:"https://www.seriouslyfish.com/species/makunaima-pittieri",
    sourcePageSHA256:"0e8df5ab1faa035696ef10b12378e4705baea8ab87ddcd85e830866c21fcccdc",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。 原来源学名 Makunaima pittieri，站内仍是 Moenkhausia pittieri；本批只记录名称差异，不改目录身份。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"24–28°C（来源参考）","ph":"5.5–7.0（来源参考）","gh":"5–12 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 60 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥60×38 cm（不换算成升数）","group_size":"建议6–8尾起群养","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0472":Object.freeze({
    speciesId:"sp_0472",
    scientificName:"Thayeria boehlkei",
    publisherScientificName:"Thayeria boehlkei",
    sourceUrl:"https://www.seriouslyfish.com/species/thayeria-boehlkei",
    sourcePageSHA256:"5e5ee0a0cdbc9e4aad76571ef6d04e2cbc3066526cb5274f4a14e21e430028b6",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。 此来源未记录 pH，不用旧目录数值冒充来源。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"22–28°C（来源参考）","ph":"该来源未记录 pH，待补可靠家庭资料","gh":"0–20 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 36 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥60×38 cm（不换算成升数）","group_size":"至少6尾，最好10尾以上","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0431":Object.freeze({
    speciesId:"sp_0431",
    scientificName:"Paracheirodon innesi",
    publisherScientificName:"Paracheirodon innesi",
    sourceUrl:"https://www.seriouslyfish.com/species/paracheirodon-innesi/",
    sourcePageSHA256:"048ef7b3816992fcd1dec80de270fff738a254e23819da850ed68a195e083f1a",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"21–25°C（来源参考）","ph":"4.0–7.5（来源参考）","gh":"1–12 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 30 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥60×30 cm（不换算成升数）","group_size":"建议8–10尾起群养","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0432":Object.freeze({
    speciesId:"sp_0432",
    scientificName:"Paracheirodon axelrodi",
    publisherScientificName:"Paracheirodon axelrodi",
    sourceUrl:"https://www.seriouslyfish.com/species/paracheirodon-axelrodi/",
    sourcePageSHA256:"5167475b26832d5d8774f313510114643ab2bb205f72574b260e1339e4064419",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"23–29°C（来源参考）","ph":"3.5–7.5（来源参考）","gh":"1–12 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 35 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥60×30 cm（不换算成升数）","group_size":"建议8–10尾起群养","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0436":Object.freeze({
    speciesId:"sp_0436",
    scientificName:"Poecilia reticulata",
    publisherScientificName:"Poecilia reticulata",
    sourceUrl:"https://www.seriouslyfish.com/species/poecilia-reticulata/",
    sourcePageSHA256:"2203fd8d7373f4d941ace138e7d61a22c968c3132aab87049aed37e4698e4dec",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"17–28°C（来源参考）","ph":"7.0–8.5（来源参考）","gh":"8–30 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 60 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥45×30 cm（不换算成升数）","group_size":"来源要求同类群养，但未给具体最少尾数","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0439":Object.freeze({
    speciesId:"sp_0439",
    scientificName:"Puntigrus tetrazona",
    publisherScientificName:"Puntigrus tetrazona",
    sourceUrl:"https://www.seriouslyfish.com/species/puntigrus-tetrazona/",
    sourcePageSHA256:"c74f993270585ab8250c05b9bd2c4f989831368e4ed4d6b84052b9e85ec8f3e8",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"20–26°C（来源参考）","ph":"5.0–8.0（来源参考）","gh":"1–20 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 60 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥80×30 cm（不换算成升数）","group_size":"建议8–10尾群养，减少追逐与咬鳍","temperament":"存在群体等级，可能咬鳍；足量同种群养减少风险"}),
  }),
  "sp_0443":Object.freeze({
    speciesId:"sp_0443",
    scientificName:"Corydoras panda",
    publisherScientificName:"Hoplisoma panda",
    sourceUrl:"https://www.seriouslyfish.com/species/corydoras-panda/",
    sourcePageSHA256:"edfbbf9432e60fddce6902f9e246b3f8d96994e7728890d1131944cf087cd086",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。 原来源学名 Hoplisoma panda，站内仍是 Corydoras panda；本批只记录名称差异，不改目录身份。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"22–25°C（来源参考）","ph":"6.0–7.4（来源参考）","gh":"1–12 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 50 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥45×30 cm（不换算成升数）","group_size":"来源要求同类群养，但未给具体最少尾数","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
  "sp_0014":Object.freeze({
    speciesId:"sp_0014",
    scientificName:"Corydoras aeneus",
    publisherScientificName:"Osteogaster aenea",
    sourceUrl:"https://www.seriouslyfish.com/species/corydoras-aeneus/",
    sourcePageSHA256:"8e3fccd2a18f97ed87f520148dc3c7e05639f1223876fc5fc3e563d81a02555f",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"专业养护页原始参考；SL 不含尾鳍，缸底长宽不等于水体升数，来源范围不代表新手应追求极限值。 原来源学名 Osteogaster aenea，站内仍是 Corydoras aeneus；本批只记录名称差异，不改目录身份。 已核对为 Corydoras aeneus 的分类新组合 Osteogaster aenea，不修改目录 ID。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"21–27°C（来源参考）","ph":"6.0–8.0（来源参考）","gh":"2–15 dGH（来源参考，非混养审批阈值）","adult_size":"最大约 75 mm SL（标准体长不含尾鳍）","tank_size":"来源缸底尺寸 ≥80×30 cm（不换算成升数）","group_size":"建议4–6尾起群养","temperament":"总体温和；混养仍须考虑体型和食性"}),
  }),
});
/**
 * T1 household 24 existing fish source-only care facts. No new fish IDs.
 * Publisher page evidence: evals/AQUA_T1_EXISTING_COMMON24_HUSBANDRY_SOURCE_20261210.json
 * Not scientific FieldAuthority, not compatibility or positive PairRules.
 */
const mainstreamExisting24Care:Readonly<Record<string,HouseholdSourceOnlyReference>>=Object.freeze({
  "sp_0015":Object.freeze({
    speciesId:"sp_0015",
    scientificName:"Helostoma temminkii",
    publisherScientificName:"Helostoma temminckii",
    sourceUrl:"https://www.seriouslyfish.com/species/helostoma-temminkii/",
    sourcePageSHA256:"523fbf68acb6d6b6dc0ffcfad8f88e992d82018c03e1547957d4639a47829130",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。 原来源学名 Helostoma temminckii、目录使用 Helostoma temminkii，名称差异保留，身份未在本批改动。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"22–30°C（原始来源参考）","ph":"6.0–8.0（原始来源参考）","gh":"1–20 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约250 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥150×45 cm（不是升数换算）","group_size":"需要同种结群，来源没有给出准确最低数量","temperament":"来源未给统一性格评价，须观察个体行为"}),
  }),
  "sp_0017":Object.freeze({
    speciesId:"sp_0017",
    scientificName:"Apistogramma agassizii",
    publisherScientificName:"Apistogramma agassizii",
    sourceUrl:"https://www.seriouslyfish.com/species/apistogramma-agassizii/",
    sourcePageSHA256:"81f6f9001ccf49ca502fcda58cec8710defe9f4617c2aeeb485638355f7dc3f2",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"家庭养护与野生繁殖条件分层：原始 Seriously Fish 明确将 pH 3.0–4.0 限定为部分野生种群繁殖可能需要的极端酸性水质；不是普通家庭鱼缸的日常目标。Aqua Life、Aquarius Project 与 Aquacellum 按精确学名均给出家庭养护参考 pH 5.0–7.0（各来源原件另行留痕）。本卡仅为来源参考，不构成独立科学审核、混养许可或要求人为骤降 pH。SL 为标准体长，缸底尺寸不等于升数。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"22–29°C（原始来源参考）","ph":"家庭养护来源参考 5.0–7.0；部分野生种群繁殖可能需要极酸 pH 3.0–4.0，非日常调水目标（尚未经独立科学审批）","gh":"0–10 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"雄鱼约75、雌鱼约50 mm SL（来源按性别列出）","tank_size":"来源缸底尺寸 ≥60×30 cm（不是升数换算）","group_size":"来源没有给出固定群养数量；应结合个体行为安排；关注繁殖期间领地行为","temperament":"总体较温和，仍需关注同缸体型与食性"}),
    supplementalFieldSources:Object.freeze({
      ph:Object.freeze({
        publisher:'Aqua Life' as const,
        sourceUrl:'https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/apistogramma-agassizii/_info.json',
        sourcePageSHA256:'ba5e61af0d81c0ea92a3d9c62a75699fdaf99950a15eed140cbacc2339878ca1',
        sourceLicense:'MIT' as const,sourceReview:'pending' as const,sourceScope:'exact_species' as const,
      }),
    }),  }),
  "sp_0018":Object.freeze({
    speciesId:"sp_0018",
    scientificName:"Chindongo socolofi",
    publisherScientificName:"Chindongo socolofi",
    sourceUrl:"https://www.seriouslyfish.com/species/chindongo-socolofi/",
    sourcePageSHA256:"ff12a693109fd09908a89f6f6a4774662b193e045518dcb5dcea7deb2f973464",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"24–28°C（原始来源参考）","ph":"7.6–8.8（原始来源参考）","gh":"10–25 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约115 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥90×45 cm（不是升数换算）","group_size":"来源没有给出固定群养数量；应结合个体行为安排","temperament":"来源未给统一性格评价，须观察个体行为"}),
  }),
  "sp_0043":Object.freeze({
    speciesId:"sp_0043",
    scientificName:"Macropodus ocellatus",
    publisherScientificName:"Macropodus ocellatus",
    sourceUrl:"https://www.seriouslyfish.com/species/macropodus-ocellatus/",
    sourcePageSHA256:"28382d65f2efa45a2888c09abb3cbfeb6f73332ababf30ce573c90ef5532536b",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"10–22°C（原始来源参考）","ph":"6.0–7.5（原始来源参考）","gh":"5–20 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约80 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥80×30 cm（不是升数换算）","group_size":"通常成对饲养，配对后需观察攻击与领地","temperament":"来源未给统一性格评价，须观察个体行为"}),
  }),
  "sp_0044":Object.freeze({
    speciesId:"sp_0044",
    scientificName:"Macropodus spechti",
    publisherScientificName:"Macropodus spechti",
    sourceUrl:"https://www.seriouslyfish.com/species/macropodus-spechti/",
    sourcePageSHA256:"c53bf45d032b5f82aaa9283c782573160402fd0c8a860112f5fb48a869d8599f",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"20–30°C（原始来源参考）","ph":"6.0–8.0（原始来源参考）","gh":"5–20 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约80 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥80×30 cm（不是升数换算）","group_size":"来源没有给出固定群养数量；应结合个体行为安排","temperament":"总体较温和，仍需关注同缸体型与食性"}),
  }),
  "sp_0052":Object.freeze({
    speciesId:"sp_0052",
    scientificName:"Corydoras hastatus",
    publisherScientificName:"Gastrodermus hastatus",
    sourceUrl:"https://www.seriouslyfish.com/species/corydoras-hastatus/",
    sourcePageSHA256:"ed62990696b38f6716c1aa6d6f5484b74e1635683818184af1b03922f6085538",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。 原来源学名 Gastrodermus hastatus、目录使用 Corydoras hastatus，名称差异保留，身份未在本批改动。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"20–26°C（原始来源参考）","ph":"6.0–7.5（原始来源参考）","gh":"2–12 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约32 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥60×30 cm（不是升数换算）","group_size":"建议至少4–6尾，10尾以上更有安全感","temperament":"总体较温和，仍需关注同缸体型与食性"}),
  }),
  "sp_0054":Object.freeze({
    speciesId:"sp_0054",
    scientificName:"Hemichromis bimaculatus",
    publisherScientificName:"Rubricatochromis bimaculatus",
    sourceUrl:"https://www.seriouslyfish.com/species/hemichromis-bimaculatus/",
    sourcePageSHA256:"e9e4718cc346ccb57ddf8b786270dbc6bcb7e874d738ca6f842d5b5c9ebd4c24",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。 原来源学名 Rubricatochromis bimaculatus、目录使用 Hemichromis bimaculatus，名称差异保留，身份未在本批改动。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"22–28°C（原始来源参考）","ph":"6.0–7.8（原始来源参考）","gh":"4–18 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约150 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥120×30 cm（不是升数换算）","group_size":"通常成对饲养，配对后需观察攻击与领地","temperament":"具有领地性，应提供遮蔽与躲避空间"}),
  }),
  "sp_0057":Object.freeze({
    speciesId:"sp_0057",
    scientificName:"Altolamprologus calvus",
    publisherScientificName:"Altolamprologus calvus",
    sourceUrl:"https://www.seriouslyfish.com/species/altolamprologus-calvus/",
    sourcePageSHA256:"d77213aab2c2848a810564b09f1304e5802bd300dd39e23499972c064e1fbd6d",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"24–27°C（原始来源参考）","ph":"7.5–9.0（原始来源参考）","gh":"8–20 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约138 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥91×46 cm（不是升数换算）","group_size":"来源描述为一雄搭配多雌，需提供足够领地","temperament":"来源未给统一性格评价，须观察个体行为"}),
  }),
  "sp_0060":Object.freeze({
    speciesId:"sp_0060",
    scientificName:"Sphaerichthys osphromenoides",
    publisherScientificName:"Sphaerichthys osphromenoides",
    sourceUrl:"https://www.seriouslyfish.com/species/sphaerichthys-osphromenoides/",
    sourcePageSHA256:"1a9a56720963e68843a1cef68d2178285b039634af67e9ebe091b8f5798addd0",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"26–31°C（原始来源参考）","ph":"4.0–6.5（原始来源参考）","gh":"0–3 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约50 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥60×30 cm（不是升数换算）","group_size":"需要同种结群，来源没有给出准确最低数量","temperament":"来源未给统一性格评价，须观察个体行为"}),
  }),
  "sp_0062":Object.freeze({
    speciesId:"sp_0062",
    scientificName:"Moenkhausia sanctaefilomenae",
    publisherScientificName:"Bario sanctaefilomenae",
    sourceUrl:"https://www.seriouslyfish.com/species/moenkhausia-sanctaefilomenae/",
    sourcePageSHA256:"3398ba5f5c7ebb08cb501085367d1aeb5ab831d523e800fc3a324279124b62c5",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。 原来源学名 Bario sanctaefilomenae、目录使用 Moenkhausia sanctaefilomenae，名称差异保留，身份未在本批改动。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"22–26°C（原始来源参考）","ph":"6.0–8.0（原始来源参考）","gh":"3–20 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约70 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥90×38 cm（不是升数换算）","group_size":"建议至少6–8尾结群","temperament":"来源未给统一性格评价，须观察个体行为"}),
  }),
  "sp_0105":Object.freeze({
    speciesId:"sp_0105",
    scientificName:"Polypterus ornatipinnis",
    publisherScientificName:"Polypterus ornatipinnis",
    sourceUrl:"https://www.seriouslyfish.com/species/polypterus-ornatipinnis/",
    sourcePageSHA256:"8a26d5101617b366196456cc967e3f5040a2e80c636d4d7b49dc4244d2236283",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"25–28°C（原始来源参考）","ph":"6.0–8.0（原始来源参考）","gh":"5–25 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约600 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥180×60 cm（不是升数换算）","group_size":"来源没有给出固定群养数量；应结合个体行为安排","temperament":"来源未给统一性格评价，须观察个体行为"}),
  }),
  "sp_0106":Object.freeze({
    speciesId:"sp_0106",
    scientificName:"Erpetoichthys calabaricus",
    publisherScientificName:"Erpetoichthys calabaricus",
    sourceUrl:"https://www.seriouslyfish.com/species/erpetoichthys-calabaricus/",
    sourcePageSHA256:"2a3a3da776ec39f0761122f46e781a9dd218244a2a2610b7323c04133f565517",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"23–30°C（原始来源参考）","ph":"6.0–7.5（原始来源参考）","gh":"5–20 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约900 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥150×60 cm（不是升数换算）","group_size":"来源没有给出固定群养数量；应结合个体行为安排","temperament":"来源未给统一性格评价，须观察个体行为"}),
  }),
  "sp_0108":Object.freeze({
    speciesId:"sp_0108",
    scientificName:"Channa bleheri",
    publisherScientificName:"Channa bleheri",
    sourceUrl:"https://www.seriouslyfish.com/species/channa-bleheri/",
    sourcePageSHA256:"04dd2285cabf4f08d28a5d92c3d55077c3863f6fff40f6579ac0ad28a8230ce3",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。 来源较宽温度范围可能涉及季节差异，不宜长期保持极端值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"14–28°C（原始来源参考）","ph":"6.0–8.0（原始来源参考）","gh":"2–20 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约170 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥120×30 cm（不是升数换算）","group_size":"通常成对饲养，配对后需观察攻击与领地；蛇头鱼特别注意防跳及空间","temperament":"总体较温和，仍需关注同缸体型与食性"}),
  }),
  "sp_0109":Object.freeze({
    speciesId:"sp_0109",
    scientificName:"Channa aurantimaculata",
    publisherScientificName:"Channa aurantimaculata",
    sourceUrl:"https://www.seriouslyfish.com/species/channa-aurantimaculata/",
    sourcePageSHA256:"9486d276f622458135eb26bcc39b8155d84378010ef98db01e4363b7da23e50a",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。 来源较宽温度范围可能涉及季节差异，不宜长期保持极端值。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"10–28°C（原始来源参考）","ph":"6.0–8.0（原始来源参考）","gh":"2–20 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约400 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥150×60 cm（不是升数换算）","group_size":"来源建议独立饲养，不建议同缸多鱼；蛇头鱼特别注意防跳及空间","temperament":"来源明确建议独立鱼缸饲养，不宜普通混养"}),
  }),
  "sp_0115":Object.freeze({
    speciesId:"sp_0115",
    scientificName:"Hyphessobrycon amapaensis",
    publisherScientificName:"Hyphessobrycon amapaensis",
    sourceUrl:"https://www.seriouslyfish.com/species/hyphessobrycon-amapaensis/",
    sourcePageSHA256:"bc08e7bf0ad1e00452885217c2de0a3807e525647a1b59b8bd94f8b2f1d33489",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"23–28°C（原始来源参考）","ph":"5.0–7.0（原始来源参考）","gh":"1–8 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约30 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥60×30 cm（不是升数换算）","group_size":"建议8–10尾同种群养","temperament":"总体较温和，仍需关注同缸体型与食性"}),
  }),
  "sp_0119":Object.freeze({
    speciesId:"sp_0119",
    scientificName:"Pantodon buchholzi",
    publisherScientificName:"Pantodon buchholzi",
    sourceUrl:"https://www.seriouslyfish.com/species/pantodon-buchholzi/",
    sourcePageSHA256:"97198182fff7eeada5c4c38c91f8f7ce2c6aa002967d954808aec683139180c6",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"23–30°C（原始来源参考）","ph":"6.0–7.5（原始来源参考）","gh":"5–15 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约120 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥90×30 cm（不是升数换算）","group_size":"来源没有给出固定群养数量；应结合个体行为安排","temperament":"可能捕食比其嘴小的鱼；不能当普通温和鱼混养"}),
  }),
  "sp_0125":Object.freeze({
    speciesId:"sp_0125",
    scientificName:"Hypancistrus inspector",
    publisherScientificName:"Hypancistrus inspector",
    sourceUrl:"https://www.seriouslyfish.com/species/hypancistrus-inspector/",
    sourcePageSHA256:"f55dd5922126c7147e6a7b2648b5b2559ad72672a054237b8863dd52d3027fa1",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"22–30°C（原始来源参考）","ph":"5.0–7.5（原始来源参考）","gh":"1–15 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约160 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥120×45 cm（不是升数换算）","group_size":"来源没有给出固定群养数量；应结合个体行为安排","temperament":"总体较温和，仍需关注同缸体型与食性"}),
  }),
  "sp_0133":Object.freeze({
    speciesId:"sp_0133",
    scientificName:"Glossolepis incisus",
    publisherScientificName:"Glossolepis incisa",
    sourceUrl:"https://www.seriouslyfish.com/species/glossolepis-incisus/",
    sourcePageSHA256:"7641004ec333c1538f4798c801a2f5b9d865449713c795e20fd741ccb3e29c27",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。 原来源学名 Glossolepis incisa、目录使用 Glossolepis incisus，名称差异保留，身份未在本批改动。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"24–29°C（原始来源参考）","ph":"7.0–8.0（原始来源参考）","gh":"10–20 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约150 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥120×30 cm（不是升数换算）","group_size":"建议6–8尾起群游，更多同种鱼更自然","temperament":"总体较温和，仍需关注同缸体型与食性"}),
  }),
  "sp_0138":Object.freeze({
    speciesId:"sp_0138",
    scientificName:"Leporinus fasciatus",
    publisherScientificName:"Leporinus fasciatus",
    sourceUrl:"https://www.seriouslyfish.com/species/leporinus-fasciatus/",
    sourcePageSHA256:"3294490d31a2033b65c4080987e30b599c388cccdbb0e75f87dcf56ea0091b1c",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"20–28°C（原始来源参考）","ph":"5.0–7.5（原始来源参考）","gh":"1–15 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约270 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥210×60 cm（不是升数换算）","group_size":"足够大的缸可6尾以上群养，否则更适合单养","temperament":"具有领地性，应提供遮蔽与躲避空间"}),
  }),
  "sp_0139":Object.freeze({
    speciesId:"sp_0139",
    scientificName:"Piaractus brachypomus",
    publisherScientificName:"Piaractus brachypomus",
    sourceUrl:"https://www.seriouslyfish.com/species/piaractus-brachypomus/",
    sourcePageSHA256:"6b0ac033b5e9d4fb6bfdf17ab330c49118da173ddd41208f4088675e4a51fc34",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"23–28°C（原始来源参考）","ph":"4.8–7.5（原始来源参考）","gh":"0–15 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约880 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥300×90 cm（不是升数换算）","group_size":"需要同种结群，来源没有给出准确最低数量；成体体型巨大，一般家庭小缸不适合","temperament":"总体较温和，仍需关注同缸体型与食性"}),
  }),
  "sp_0199":Object.freeze({
    speciesId:"sp_0199",
    scientificName:"Badis badis",
    publisherScientificName:"Badis badis",
    sourceUrl:"https://www.seriouslyfish.com/species/badis-badis/",
    sourcePageSHA256:"d30d3ab9421a40f397a23bf64ab25d848aabfffb20e440bebf38d07897d8ab59",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"15–25°C（原始来源参考）","ph":"6.0–7.5（原始来源参考）","gh":"3–15 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约60 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥80×30 cm（不是升数换算）","group_size":"通常成对饲养，配对后需观察攻击与领地","temperament":"具有领地性，应提供遮蔽与躲避空间"}),
  }),
  "sp_0200":Object.freeze({
    speciesId:"sp_0200",
    scientificName:"Dario dario",
    publisherScientificName:"Dario dario",
    sourceUrl:"https://www.seriouslyfish.com/species/dario-dario/",
    sourcePageSHA256:"ae800ccd3afd3b2de16eaeab6fc40ebf017c2ccac784ebeb944411edbe8d884e",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"18–26°C（原始来源参考）","ph":"6.5–8.5（原始来源参考）","gh":"1–15 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约20 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥45×30 cm（不是升数换算）","group_size":"通常成对饲养，配对后需观察攻击与领地","temperament":"同种个体会争斗，须谨慎处理配对及领地"}),
  }),
  "sp_0218":Object.freeze({
    speciesId:"sp_0218",
    scientificName:"Hyphessobrycon erythrostigma",
    publisherScientificName:"Megalamphodus erythrostigma",
    sourceUrl:"https://www.seriouslyfish.com/species/hyphessobrycon-erythrostigma/",
    sourcePageSHA256:"dd19e510c2be05f2762d2394ef932a34d54f5e92af655d6d515f8e9cd2aebafb",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。 原来源学名 Megalamphodus erythrostigma、目录使用 Hyphessobrycon erythrostigma，名称差异保留，身份未在本批改动。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"21–28°C（原始来源参考）","ph":"4.0–7.5（原始来源参考）","gh":"1–12 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约60 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥90×30 cm（不是升数换算）","group_size":"建议8–10尾群游","temperament":"总体较温和，仍需关注同缸体型与食性"}),
  }),
  "sp_0362":Object.freeze({
    speciesId:"sp_0362",
    scientificName:"Hemigrammus rodwayi",
    publisherScientificName:"Hemigrammus rodwayi",
    sourceUrl:"https://www.seriouslyfish.com/species/hemigrammus-rodwayi/",
    sourcePageSHA256:"6b3f234cc55fee7d9a560a1979fec96f38b3cd660b3235a40875547c37608796",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"原始专业养护页参考：SL 为标准体长、缸底尺寸不等于升数；来源区间并非全阶段最佳目标值，不直接用于混养绿灯。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"24–28°C（原始来源参考）","ph":"5.5–7.0（原始来源参考）","gh":"1–12 dGH（原始来源参考，不作为混养审批阈值）","adult_size":"最大约55 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥60×38 cm（不是升数换算）","group_size":"至少6尾，理想10尾以上","temperament":"总体较温和，仍需关注同缸体型与食性"}),
  }),
});
/**
 * T1 existing exact-taxon household nine source cards; NO species ID additions.
 * Original page SHA: evals/AQUA_T1_EXISTING_EXACT9_HUSBANDRY_SOURCE_20261210.json
 * Display only; original Reviewer and Field Authority remain distinct.
 */
const mainstreamExistingExact9Care:Readonly<Record<string,HouseholdSourceOnlyReference>>=Object.freeze({
  "sp_0037":Object.freeze({
    speciesId:"sp_0037",
    scientificName:"Acheilognathus macropterus",
    sourceUrl:"https://www.seriouslyfish.com/species/acheilognathus-macropterus/",
    sourcePageSHA256:"697e352b1be2e88a5360e32ddfb14ce96df262508abd6baeb6388a25f35bec09",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"Seriously Fish 原始物种养护资料参考；成体 SL 不含尾鳍，来源范围不代表长期最佳水质或混养可行性。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"14–22°C（来源参考）","ph":"6.0–8.0（来源参考）","gh":"2–15 dGH（来源参考，非混养批准）","adult_size":"最大约275 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥180×60 cm（不是升数换算）","group_size":"需要同种结群；原来源未给固定最低数量","temperament":"可能捕食体型较小的同缸鱼；成体体长较大，注意其对小鱼的捕食"}),
  }),
  "sp_0041":Object.freeze({
    speciesId:"sp_0041",
    scientificName:"Abbottina rivularis",
    sourceUrl:"https://www.seriouslyfish.com/species/abbottina-rivularis/",
    sourcePageSHA256:"f331a0de653252e4b4a82de076980e56fe8600943cc1bff4fc3a0caa134ba449",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"Seriously Fish 原始物种养护资料参考；成体 SL 不含尾鳍，来源范围不代表长期最佳水质或混养可行性。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"16–24°C（来源参考）","ph":"6.0–8.0（来源参考）","gh":"2–15 dGH（来源参考，非混养批准）","adult_size":"最大约150 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥150×45 cm（不是升数换算）","group_size":"需要同种结群；原来源未给固定最低数量","temperament":"来源未给统一的性格评价，需要观察个体"}),
  }),
  "sp_0049":Object.freeze({
    speciesId:"sp_0049",
    scientificName:"Channa asiatica",
    sourceUrl:"https://www.seriouslyfish.com/species/channa-asiatica/",
    sourcePageSHA256:"e0fe821573b3ecfe656ad53fe021452aeccfed3ba2e493d627532ea3d676c4c1",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"Seriously Fish 原始物种养护资料参考；成体 SL 不含尾鳍，来源范围不代表长期最佳水质或混养可行性。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"15–25°C（来源参考）","ph":"6.0–8.0（来源参考）","gh":"5–25 dGH（来源参考，非混养批准）","adult_size":"最大约350 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥100×40 cm（不是升数换算）","group_size":"来源标为成对更佳，但也强调独立鱼缸与领地风险，不能直接按普通混养配对","temperament":"来源提示需独立水族箱饲养，不应随意混养；雷龙有捕食、防跳与领地风险"}),
  }),
  "sp_0048":Object.freeze({
    speciesId:"sp_0048",
    scientificName:"Mastacembelus armatus",
    sourceUrl:"https://www.seriouslyfish.com/species/mastacembelus-armatus/",
    sourcePageSHA256:"a2e346615ead7ba9ce6a67be5a56821da9755ba2cc1f87932bf5ba080e32bc3f",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"Seriously Fish 原始物种养护资料参考；成体 SL 不含尾鳍，来源范围不代表长期最佳水质或混养可行性。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"24–28°C（来源参考）","ph":"6.0–7.0（来源参考）","gh":"5–12 dGH（来源参考，非混养批准）","adult_size":"最大约910 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥120×60 cm（不是升数换算）","group_size":"来源允许单养","temperament":"同种个体会发生争斗，群养必须有足够空间；大型底栖肉食鱼不可直接与小鱼混养"}),
  }),
  "sp_0107":Object.freeze({
    speciesId:"sp_0107",
    scientificName:"Semaprochilodus taeniurus",
    sourceUrl:"https://www.seriouslyfish.com/species/semaprochilodus-taeniurus/",
    sourcePageSHA256:"ac74551a1265fe4ba79aafefd121ebc728ebd6980ee9a8cbce307a038f98429d",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"Seriously Fish 原始物种养护资料参考；成体 SL 不含尾鳍，来源范围不代表长期最佳水质或混养可行性。 成体需要长缸和较大水量，不应以小型鱼苗的临时空间代替长期养护。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"23–29°C（来源参考）","ph":"5.5–7.5（来源参考）","gh":"1–20 dGH（来源参考，非混养批准）","adult_size":"最大约300 mm SL（标准体长，不含尾鳍）","tank_size":"成体建议至少150×60×60 cm（来源约540L，仍需依据实际鱼数）","group_size":"需要同种结群；原来源未给固定最低数量；同种争斗风险，需大水体","temperament":"同种个体会发生争斗，群养必须有足够空间；同种个体争斗风险较高"}),
  }),
  "sp_0114":Object.freeze({
    speciesId:"sp_0114",
    scientificName:"Hyphessobrycon amandae",
    sourceUrl:"https://www.seriouslyfish.com/species/hyphessobrycon-amandae/",
    sourcePageSHA256:"683d237306def22c5dc21a76a9c1cc4ef8de47c17ffa9d8e9820d5885f0235cc",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"Seriously Fish 原始物种养护资料参考；成体 SL 不含尾鳍，来源范围不代表长期最佳水质或混养可行性。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"20–28°C（来源参考）","ph":"5.0–7.0（来源参考）","gh":"1–10 dGH（来源参考，非混养批准）","adult_size":"最大约20 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥45×30 cm（不是升数换算）","group_size":"需要同种结群；原来源未给固定最低数量","temperament":"来源总体认为温和，仍须考虑成体体型及猎食风险；体型很小，选温和同体型伙伴"}),
  }),
  "sp_0136":Object.freeze({
    speciesId:"sp_0136",
    scientificName:"Sphaerichthys osphromenoides",
    sourceUrl:"https://www.seriouslyfish.com/species/sphaerichthys-osphromenoides/",
    sourcePageSHA256:"bfac7c1e7dd5573b6c47cd095c9c0ba42bb96c12d96c8166a3720def2feb8514",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"Seriously Fish 原始物种养护资料参考；成体 SL 不含尾鳍，来源范围不代表长期最佳水质或混养可行性。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"26–31°C（来源参考）","ph":"4.0–6.5（来源参考）","gh":"0–3 dGH（来源参考，非混养批准）","adult_size":"最大约50 mm SL（标准体长，不含尾鳍）","tank_size":"来源缸底尺寸 ≥60×30 cm（不是升数换算）","group_size":"需要同种结群；原来源未给固定最低数量","temperament":"来源未给统一的性格评价，需要观察个体"}),
  }),
  "sp_0137":Object.freeze({
    speciesId:"sp_0137",
    scientificName:"Semaprochilodus insignis",
    sourceUrl:"https://www.seriouslyfish.com/species/semaprochilodus-insignis/",
    sourcePageSHA256:"d516649bf62a0d5456b23810aaff06c919edc6382cffba1a39ca7875b71a5f0c",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"Seriously Fish 原始物种养护资料参考；成体 SL 不含尾鳍，来源范围不代表长期最佳水质或混养可行性。 成体需要长缸和较大水量，不应以小型鱼苗的临时空间代替长期养护。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"23–29°C（来源参考）","ph":"5.5–7.2（来源参考）","gh":"1–15 dGH（来源参考，非混养批准）","adult_size":"最大约350 mm SL（标准体长，不含尾鳍）","tank_size":"成体建议至少150×60×60 cm（来源约540L，仍需依据实际鱼数）","group_size":"需要同种结群；原来源未给固定最低数量；同种争斗风险，需大水体","temperament":"同种个体会发生争斗，群养必须有足够空间；同种个体争斗风险较高"}),
  }),
  "sp_0061":Object.freeze({
    speciesId:"sp_0061",
    scientificName:"Semaprochilodus insignis",
    sourceUrl:"https://www.seriouslyfish.com/species/semaprochilodus-insignis/",
    sourcePageSHA256:"aa6ef384c7fea67641a07b31ecd131c1e1dfd1f18e746da899c336f1a072d047",
    sourceReview:"pending",
    publisher:'Seriously Fish',
    publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope:"exact_species",
    sourceContextNote:"Seriously Fish 原始物种养护资料参考；成体 SL 不含尾鳍，来源范围不代表长期最佳水质或混养可行性。 成体需要长缸和较大水量，不应以小型鱼苗的临时空间代替长期养护。",
    fieldAuthorityApproved:false,compatibilityEligible:false,
    values:Object.freeze({"temperature":"23–29°C（来源参考）","ph":"5.5–7.2（来源参考）","gh":"1–15 dGH（来源参考，非混养批准）","adult_size":"最大约350 mm SL（标准体长，不含尾鳍）","tank_size":"成体建议至少150×60×60 cm（来源约540L，仍需依据实际鱼数）","group_size":"需要同种结群；原来源未给固定最低数量；同种争斗风险，需大水体","temperament":"同种个体会发生争斗，群养必须有足够空间；同种个体争斗风险较高"}),
  }),
});
/**
 * T1: six EXISTING freshwater species with no original professional source-reference row. * Real original Seriously Fish GETs (200), observed SHA-256 and exact taxon
 * verified on 2026-12-10. Extracted facts only, original prose not copied.
 * Published-source claims are references, not approved care limits or T2.
 */
const existingSixOriginalProfessionalCare: Readonly<Record<string, HouseholdSourceOnlyReference>> = Object.freeze({  sp_0058: Object.freeze({
    speciesId: 'sp_0058', scientificName: 'Neolamprologus multifasciatus',
    sourceUrl: 'https://www.seriouslyfish.com/species/neolamprologus-multifasciatus/',
    sourcePageSHA256: '3ce0dcbee9a022cf0bb9dc8aae557461be49352b850cdd791ada98882d3c561e',
    sourceReview: 'pending',
    publisher: 'Seriously Fish', publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope: 'exact_species',
    sourceContextNote: '原页为家庭水族饲养参考；成体尺寸为 SL；一对与殖民群所需空间不同。未独立批准为科学或混养阈值。',
    fieldAuthorityApproved: false, compatibilityEligible: false,
    values: Object.freeze({
      temperature: '24–27°C（来源家庭饲养参考）',
      ph: '7.5–9.0（来源家庭饲养参考）',
      gh: '8–25 dGH（来源家庭饲养参考；非混养许可）',
      adult_size: '雄鱼最大约45 mm SL，雌鱼约35 mm SL（标准体长）',
      tank_size: '来源示例：一对约45×30×30 cm／40 L；殖民群需要更大空间',
      group_size: '一对可饲养；多鱼可形成领地群，来源未给固定最低群体数量',
      temperament: '护卫贝壳及周围领地，群养需充足贝壳与底部空间',
    }),
  }),
  sp_0197: Object.freeze({
    speciesId: 'sp_0197', scientificName: 'Channa stewartii',
    sourceUrl: 'https://www.seriouslyfish.com/species/channa-stewartii/',
    sourcePageSHA256: 'caff9b3824e18aaedccbc30eda6808fa49520c499917f0081470f213d80e4495',
    sourceReview: 'pending',
    publisher: 'Seriously Fish', publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope: 'exact_species',
    sourceContextNote: '来源有季节性降温情境；与本站原有18–24°C区间不完全相同，保留差异，不覆盖已审值。不提供未核实 GH。',
    fieldAuthorityApproved: false, compatibilityEligible: false,
    values: Object.freeze({
      temperature: '16–25°C（原页参考，需有季节变化；不覆盖本站旧值）',
      ph: '6.0–8.0（来源参考）',
      adult_size: '来源最大约297 mm TL（全长，含尾鳍）',
      tank_size: '来源建议缸底尺寸至少120×45 cm（单鱼或稳定配对）',
      group_size: '建议单养或稳定配对，不按群游鱼计算最低尾数',
      temperament: '同种攻击性较强；有捕食行为，应优先考虑独立饲养',
    }),
  }),
  sp_0450: Object.freeze({
    speciesId: 'sp_0450', scientificName: 'Andinoacara pulcher',
    sourceUrl: 'https://www.seriouslyfish.com/species/andinoacara-pulcher/',
    sourcePageSHA256: 'cdf5297e7503c7a2ec1cafae3e9ba14a89849526856c2b98a57b19e27fb8ee40',
    sourceReview: 'pending',
    publisher: 'Seriously Fish', publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope: 'exact_species',
    sourceContextNote: '原页家庭饲养及配对参考；长度单位 SL；缸底面积不能直接等同最低升数或混养安全许可。',
    fieldAuthorityApproved: false, compatibilityEligible: false,
    values: Object.freeze({
      temperature: '22–28°C（来源家庭饲养参考）',
      ph: '6.5–8.0（来源家庭饲养参考）',
      gh: '5–25 dGH（来源参考，非混养许可）',
      adult_size: '来源约130–150 mm SL（标准体长）',
      tank_size: '来源建议成对饲养缸底约120×30 cm（非升数换算）',
      group_size: '来源以配对饲养为例，未给固定群养最低尾数',
      temperament: '相对温和的慈鲷；繁殖护巢、可能吞食较小鱼',
    }),
  }),
  sp_0198: Object.freeze({
    speciesId: 'sp_0198', scientificName: 'Channa diplogramma',
    sourceUrl: 'https://www.seriouslyfish.com/species/channa-diplogramma/',
    sourcePageSHA256: 'af18b1216a55428928137622b4ce085a994609745a06a819593b3d25aca0a259',
    sourceReview: 'pending',
    publisher: 'Seriously Fish', publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope: 'exact_species',
    sourceContextNote: '仅供家庭用户了解体型和不适合普通家庭鱼缸的风险；来源未给可核实的最低升数，保留未知。',
    fieldAuthorityApproved: false, compatibilityEligible: false,
    values: Object.freeze({
      temperature: '22–32°C（来源家庭饲养参考）',
      ph: '6.0–8.0（来源参考）',
      gh: '2–20 dGH（来源参考，非混养许可）',
      adult_size: '来源至少480 mm SL（最大标准体长口径，非典型家养长度）',
      tank_size: '仅适合公共展示或极大型私人缸；来源未给可核实最低升数',
      group_size: '建议专缸；幼鱼可共处不代表成鱼可群养',
      temperament: '成年后攻击性增强，具有捕食行为；不适合普通混养',
    }),
  }),
  sp_0103: Object.freeze({
    speciesId: 'sp_0103', scientificName: 'Scleropages formosus',
    sourceUrl: 'https://www.seriouslyfish.com/species/scleropages-formosus/',
    sourcePageSHA256: '7dfb609d0375ceeb6ae71800021f6f63a5d8843351aeeef227269f0ae2bcc240',
    sourceReview: 'pending',
    publisher: 'Seriously Fish', publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope: 'exact_species',
    sourceContextNote: '同物种不同商业色型不继承该条目的专属养护许可。原页给出的900mm最大记录存疑，常见上限400–600mm SL；无可验证家庭最低升数。',
    fieldAuthorityApproved: false, compatibilityEligible: false,
    values: Object.freeze({
      temperature: '22–28°C（来源参考）',
      ph: '5.0–8.0（来源参考）',
      adult_size: '来源常见最大约400–600 mm SL；900 mm 记录存在争议',
      tank_size: '仅适合极大型水族设施；来源未给固定最低升数，不代表旧720L建议足够',
      group_size: '来源以单养为主，未给固定群游数量',
      temperament: '大型捕食性鱼，易跳跃；需严密防跳与充足空间',
    }),
  }),
  sp_0131: Object.freeze({
    speciesId: 'sp_0131', scientificName: 'Mastacembelus armatus',
    sourceUrl: 'https://www.seriouslyfish.com/species/mastacembelus-armatus/',
    sourcePageSHA256: '737af90456ea2509385aa75cecc4a540b95fb9b99c2a2f38614665fac19ef22f',
    sourceReview: 'pending',
    publisher: 'Seriously Fish', publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope: 'exact_species',
    sourceContextNote: '原页给出水质及成体大型个体参考；缸体示例不自动等同成体最低可养空间，不能改变 T2 已审范围。',
    fieldAuthorityApproved: false, compatibilityEligible: false,
    values: Object.freeze({
      temperature: '24–28°C（原来源参考；与本站旧值不同，不覆盖）',
      ph: '6.0–7.0（原来源参考；与本站旧值不同，不覆盖）',
      gh: '5–12 dGH（来源参考，非混养许可）',
      adult_size: '最大约910 mm SL（标准体长）',
      tank_size: '来源示例120×60×60 cm、约432L；大型成鱼仍需复核空间',
      group_size: '通常单养；同种会争斗，来源未给适用于全部年龄的最低群养数',
      temperament: '底栖、会吃小鱼，对同种可能攻击',
    }),
  }),
});
/**
 * Existing home fish source-only provenance, distinct from decision-ready
 * household ranges. FishBase's "climate" and "maximum TL" are descriptive
 * RECORDS, not aquarium temperature targets or expected adult body lengths.
 * Missing pH/tank recommendations remain explicitly missing.
 * Direct exact species ID bindings (no merge of catalog IDs).
 */
/**
 * 15 previously staged FishBase v24.07 exact-taxon MAXIMUM-LENGTH rows.
 * All values were already available in the private 2026-12-09 308-field
 * snapshot; 15 matching FishBase summary pages were separately fetched and
 * verified HTTP 200 on 2026-12-10. This is deliberately ONE field per fish:
 * no estimated home temperature, pH, minimum tank size, or group size.
 * Scientific maximum TL/SL must NOT be read as typical captive adult length.
 */
const existing15FishBaseMaximumLengthRecords = [
  ['sp_0026', 'Hypostomus plecostomus', 25.0, 'SL', 'e08dac5d9a8554cea3e954d4c24560594eebf82181cee666a2365a6a3324dbad'],
  ['sp_0039', 'Pseudogastromyzon fangi', 10.0, 'TL', '3014b9e7affc1381358468409b8cf5fc403888fb05585db49498e171791885b7'],
  ['sp_0040', 'Cobitis sinensis', 15.3, 'TL', 'a173e4ebef14961ff2468b0e11724900da7ab0edd3b694db60d4a29aee8466e4'],
  ['sp_0042', 'Pseudorasbora parva', 12.5, 'TL', 'b86cb189a1513d03bdc29c38041ea86218bfdc58258f7631c962edc7a482850c'],
  ['sp_0046', 'Aphyocypris chinensis', 6.0, 'TL', '5ebf0771bcdb439d67525320325f974fd81ad55abb8943ea2314e0880ecd4b5b'],
  ['sp_0051', 'Acrossocheilus fasciatus', 19.2, 'SL', '94e61c673ce37755486b49548081f9c7f7ccd7438e6adea557bd06920a7ac979'],
  ['sp_0112', 'Poropanchax normani', 4.5, 'TL', 'aed1b2f35b8cf02678bedbc7a899dfb7e05a311692049010532d53383b4a1556'],
  ['sp_0118', 'Osteoglossum ferreirai', 90.0, 'TL', '64a3c4636a091af8da36d4194dcac57de98a28057cf53055b22f98e6051f0dc6'],
  ['sp_0120', 'Gymnotus carapo', 76.0, 'TL', '444ce61d936fc664762ecd7df0a5e771ef8f1ea7e005c928f00b8e5731291c0c'],
  ['sp_0121', 'Peckoltia compta', 6.2, 'SL', '155ec21d02fd383701c1479498cfed4fc976e79a05b37f1c794fe56a45f0c209'],
  ['sp_0122', 'Panaque nigrolineatus', 43.0, 'SL', 'bbb29ea41a57608e96a41f38bc58b87495a3c8449ed2865a862db0a69a9dd48f'],
  ['sp_0123', 'Pterygoplichthys gibbiceps', 50.0, 'TL', 'd5c95174c88399d04367491a48f33e9b5fcdc97f55b20270d2828f8543bc4ce4'],
  ['sp_0129', 'Zacco platypus', 22.5, 'TL', 'bc2cf185b42644e806b0f54a6ad84a60d9d449456716fad2095ccfa5c8ab965c'],
  ['sp_0202', 'Scobinancistrus aureatus', 29.0, 'TL', '9f6c930bd0e6ff40c6698dcecb6845212aacd8c90f5c5d3ea15fd85a44318d8c'],
  ['sp_0475', 'Rhodeus ocellatus', 9.2, 'SL', '56b9edbe6fac299076237605a8c50c40f102aca936d9621540dd0f10eeef2814'],
] as const;
const existing15FishBaseLengthOnlyReferences: Readonly<Record<string, HouseholdSourceOnlyReference>> =
  Object.freeze(Object.fromEntries(existing15FishBaseMaximumLengthRecords.map(
    ([speciesId, scientificName, maximumLengthCm, lengthType, sourcePageSHA256]) => [
      speciesId,
      Object.freeze({
        speciesId, scientificName,
        sourceUrl: 'https://www.fishbase.se/summary/' + scientificName.replace(' ', '-') + '.html',
        sourcePageSHA256, sourceReview: 'pending' as const,
        publisher: 'FishBase' as const, publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY' as const,
        sourceScope: 'exact_species' as const,
        sourceContextNote: '此条仅由 FishBase v24.07 已采集的最大长度记录和官网物种摘要核对得到；最大记录不等于家庭饲养的典型成体体长。没有依据的水温、pH、GH、缸容和群游不展示。',
        fieldAuthorityApproved: false as const, compatibilityEligible: false as const,
        values: Object.freeze({
          adult_size: 'FishBase 最大记录 ' + maximumLengthCm.toFixed(1) + ' cm ' + lengthType + '（非家养典型成体长度）',
        }),
      }),
    ],
  )));
const existingFishBaseOriginalRecords: Readonly<Record<string, HouseholdSourceOnlyReference>> = Object.freeze({
  sp_0038: Object.freeze({
    speciesId: 'sp_0038', scientificName: 'Opsariichthys bidens',
    sourceUrl: 'https://www.fishbase.se/summary/Opsariichthys-bidens.html',
    sourcePageSHA256: 'fd9d1ce32858eac2890f550582089c0ed151fce4b70bff6afffb85f09ae34d53',
    sourceReview: 'pending',
    publisher: 'FishBase', publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope: 'exact_species',
    sourceContextNote: 'FishBase 气候温度范围及最大体长，不等于水族箱推荐值；无实证家庭 pH、缸容、GH、群游或性格字段。',
    fieldAuthorityApproved: false, compatibilityEligible: false,
    values: Object.freeze({
      temperature: '来源环境气候记录 10–20°C（不是家庭推荐适温）',
      adult_size: '来源最大记录 26.1 cm TL（含尾全长；不是典型家养体长）',
    }),
  }),
  sp_0130: Object.freeze({
    speciesId: 'sp_0130', scientificName: 'Opsariichthys bidens',
    sourceUrl: 'https://www.fishbase.se/summary/Opsariichthys-bidens.html',
    sourcePageSHA256: 'fd9d1ce32858eac2890f550582089c0ed151fce4b70bff6afffb85f09ae34d53',
    sourceReview: 'pending',
    publisher: 'FishBase', publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope: 'exact_species',
    sourceContextNote: '另一条已有目录 ID 对应同一物种源，不合并或删除目录记录；仅原件事实引用，不授权家养阈值。',
    fieldAuthorityApproved: false, compatibilityEligible: false,
    values: Object.freeze({
      temperature: '来源环境气候记录 10–20°C（不是家庭推荐适温）',
      adult_size: '来源最大记录 26.1 cm TL（含尾全长；不是典型家养体长）',
    }),
  }),
  sp_0047: Object.freeze({
    speciesId: 'sp_0047', scientificName: 'Tachysurus fulvidraco',
    sourceUrl: 'https://www.fishbase.se/summary/Tachysurus-fulvidraco.html',
    sourcePageSHA256: 'c360135a99d714df8bb599019f1996af424aa6b85a58217f04f7b94e357cc90f',
    sourceReview: 'pending',
    publisher: 'FishBase', publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceScope: 'exact_species',
    sourceContextNote: '本地图鉴更正为 Tachysurus fulvidraco；Supabase 既有 sp_0047 仍是旧名，需独立发布身份修订后对齐。FishBase 环境与大小记录非家庭最佳参数。',
    fieldAuthorityApproved: false, compatibilityEligible: false,
    values: Object.freeze({
      temperature: '来源气候记录 16–25°C（不是家庭最优或容忍上限）',
      adult_size: '来源最大 34.5 cm TL；常见记录 8.0 cm SL（长度口径不同）',
    }),
  }),
});

/**
 * Household aquarium SOURCE REFERENCE ONLY for the existing exact taxon.
 * The FishBase environmental/max-length record above remains unchanged and
 * excluded from home-care recommendations. An independent publisher gives
 * husbandry advice for Tachysurus fulvidraco, but Aqua has NOT scientifically
 * approved a new field threshold, a minimum group rule or a PairRule.
 * Original publisher HTML: HTTP 200, SHA-256 verified 2026-12-13.
 * Do not copy the publisher's prose or images; attribute numeric advice/link.
 */
const yellowCatfishSpecialistHouseholdReference: Readonly<Record<string, HouseholdSourceOnlyReference>> = Object.freeze({
  sp_0047: Object.freeze({
    speciesId: 'sp_0047',
    scientificName: 'Tachysurus fulvidraco',
    publisher: 'Einrichtungsbeispiele',
    publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceUrl: 'https://www.einrichtungsbeispiele.de/zierfische/asien-australien/tachysurus-fulvidraco-slnk.html',
    sourcePageSHA256: '23f543b8eae3c211f66c006e0fc8c08fe31ca535a0e4a760ffe569393f52a1d8',
    sourceReview: 'pending',
    sourceScope: 'exact_species',
    sourceContextNote: '原站家庭水族饲养建议，非野外环境记录；缸容、群体与水质建议应结合成体约35 cm及充分活动空间理解。原FishBase身份与环境记录保留。仅展示事实与署名链接，不复制原文和图片，不作为T2入缸许可。',
    fieldAuthorityApproved: false,
    compatibilityEligible: false,
    values: Object.freeze({
      temperature: '来源家庭建议16–25℃（非极限耐受范围）',
      ph: '来源建议pH 7.0–8.0',
      gh: '来源建议8–20 °dGH',
      tank_size: '来源建议至少720 L且缸长200 cm（面向成鱼群体，非单鱼精确最低阈值）',
      adult_size: '来源最大体长约35 cm（不是家养平均体长）',
      group_size: '来源建议同类至少3尾（建议值而非已审核强制群游下限）',
      temperament: '杂食且可能捕食小型鱼；需躲避场所，不可据此推断任意鱼能混养',
    }),
  }),
});
// Retain the previously archived specialist source for the one formally
// documented legacy synonym. The enriched current-source projection has a
// different publisher; do not silently substitute its housing recommendations.
export const getLegacyYellowCatfishHouseholdReference = (): HouseholdSourceOnlyReference =>
  yellowCatfishSpecialistHouseholdReference.sp_0047;
/**
 * T1: exact existing freshwater species with specialist household-care
 * source pages (HTTP 200 original page SHA observed on 2026-12-10).
 * No fields are approved here, and this file is NEVER a T2 fact source.
 * Missing aquarium volumes stay explicitly unavailable, not fabricated.
 */
const existingThreeSpecialistExactHouseholdReferences: Readonly<Record<string, HouseholdSourceOnlyReference>> = Object.freeze({
  sp_0019: Object.freeze({
    speciesId: 'sp_0019', scientificName: 'Pterophyllum altum',
    sourceUrl: 'https://www.seriouslyfish.com/species/pterophyllum-altum/',
    sourcePageSHA256: 'cb54096224fca9c90b148a1b11708ab66584c58a7e7840c92790dbbca37f2824',
    publisher: 'Seriously Fish', publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceReview: 'pending', sourceScope: 'exact_species',
    sourceContextNote: '埃及神仙专业养护来源；高温、偏酸、软水条件须与鱼缸实际情况匹配。原页未给可验证的最小缸容；源资料不能独立批准混养。',
    fieldAuthorityApproved: false, compatibilityEligible: false,
    values: Object.freeze({
      temperature: '28–32°C（专业来源家庭养护参考，不覆盖现有已审值）',
      ph: '4.8–6.2（来源家庭养护参考）',
      gh: '0–5 dGH（来源软水参考，不作为混养批准）',
      adult_size: '原来源长度约18 cm、高度可达约25 cm（含延伸鳍）',
      temperament: '会捕食可入口的小型鱼；需要谨慎选择体型相宜的缸友',
    }),
  }),
  sp_0050: Object.freeze({
    speciesId: 'sp_0050', scientificName: 'Channa barca',
    sourceUrl: 'https://www.seriouslyfish.com/species/channa-barca/',
    sourcePageSHA256: 'e59d5246ce68c612990afbdd0a015bc47542f9073736bf721616bd49c5d859c8',
    publisher: 'Seriously Fish', publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceReview: 'pending', sourceScope: 'exact_species',
    sourceContextNote: '巴卡雷龙极大型捕食鱼；10–28°C为来源覆盖的宽范围，须结合季节变化和生活史，不能作为全年恒温建议或通用混养安全阈值。',
    fieldAuthorityApproved: false, compatibilityEligible: false,
    values: Object.freeze({
      temperature: '10–28°C（来源宽范围；有季节性，不可全年恒温照搬）',
      ph: '6.0–8.0（来源参考）',
      gh: '2–20 dGH（来源参考，非混养批准）',
      adult_size: '来源最大约800–900 mm SL（标准体长，成体极大）',
      tank_size: '仅适合公共展示或极大型私人养殖设施；未给可信家庭最低升数',
      group_size: '以独立饲养为宜，稳定配对亦可能突发同类冲突；非群游鱼',
      temperament: '强领地性、捕食性；同种可发生突然冲突，不适合普通混养',
    }),
  }),
  sp_0140: Object.freeze({
    speciesId: 'sp_0140', scientificName: 'Serrasalmus rhombeus',
    sourceUrl: 'https://www.seriouslyfish.com/species/serrasalmus-rhombeus/',
    sourcePageSHA256: 'a7b62d6142a341a81a62b1eeb7df0f64d7b715fc1395d014bc33d5fee8dd7599',
    publisher: 'Seriously Fish', publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceReview: 'pending', sourceScope: 'exact_species',
    sourceContextNote: '黑斑水虎为具有高危险性混养冲突的单养大型鱼。以下专业来源为参考，不代替饲养者的安全措施或正式风险规则。',
    fieldAuthorityApproved: false, compatibilityEligible: false,
    values: Object.freeze({
      temperature: '22.2–27.8°C（专业来源家庭养护参考）',
      ph: '4.5–7.5（来源参考）',
      gh: '1–20 dGH（来源参考，非混养批准）',
      adult_size: '大型个体可达400–450 mm SL（标准体长；有种群差异）',
      tank_size: '单尾成体来源建议缸体至少约210×45×45 cm；不转换为未经核实的缸容下限',
      group_size: '强烈建议单养；同种并非群游，可能持续争斗',
      temperament: '攻击性、捕食性强；不宜作为家庭混养组合的一员',
    }),
  }),
});

/**
 * Existing 青龙 is a marketed colour form of Scleropages formosus.
 * Same binomial, but published species-level care is not proven specific
 * to the form. Every displayed value explicitly says 原种参考.
 */
const existingGreenArowanaBaseReference: HouseholdSourceOnlyReference = Object.freeze({
  ...existingSixOriginalProfessionalCare.sp_0103,
  speciesId: 'sp_0116',
  sourceScope: 'base_species_only',
  sourceContextNote: '青龙只有同种 Scleropages formosus 的原种来源参考，没有品系专属实证。所有字段仅供背景，不用于混养或入缸。',
  fieldAuthorityApproved: false,
  compatibilityEligible: false,
  values: Object.freeze({
    temperature: '原种参考（非青龙专属）：22–28°C',
    ph: '原种参考（非青龙专属）：5.0–8.0',
    adult_size: '原种参考（非青龙专属）：常见最大400–600 mm SL；900 mm记录有争议',
    tank_size: '原种参考（非青龙专属）：仅适合极大型水族设施；未核定最小升数',
    group_size: '原种参考（非青龙专属）：一般单养；非群游数量依据',
    temperament: '原种参考（非青龙专属）：大型捕食性、易跳，需严密防跳',
  }),
});

/**
 * T1: Only existing identity-ready variants whose binomial's PROFESSIONAL
 * original household-care page has been independently read and SHA-attributed.
 * Original-species context ONLY, never a variety-certified range or T2 fact.
 * No new species rows, no fallback guesses or unspecified group sizes.
 */
const existingHouseholdBaseCareForUnlistedWildTaxa: Readonly<Record<string, HouseholdSourceOnlyReference>> = Object.freeze({
  'Poecilia latipinna': Object.freeze({
    speciesId: 'sp_0168', scientificName: 'Poecilia latipinna',
    sourceUrl: 'https://www.seriouslyfish.com/species/poecilia-latipinna/',
    sourcePageSHA256: 'e17419f57e36a44f025b7fd0995467765db65ebb5f56f733deea2f8d267c8fc1',
    publisher: 'Seriously Fish', publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceReview: 'pending', sourceScope: 'base_species_only',
    sourceContextNote: '原种 P. latipinna 的家庭养护来源。商品玛丽品系可能有体型／体质差异；不当作改良品系独立阈值。',
    fieldAuthorityApproved: false, compatibilityEligible: false,
    values: Object.freeze({
      temperature: '原种参考：21–26°C',
      ph: '原种参考：7.0–8.5',
      gh: '原种参考：15–35 dGH（非混养许可）',
      adult_size: '原种参考：雄鱼约12.5 cm，雌鱼约11 cm（来源数据）',
      tank_size: '原种参考：约76×38×30 cm 缸底与空间示例',
      group_size: '原种未给固定最低群游数；雄鱼间可能争斗',
      temperament: '原种参考：雄鱼繁殖期争斗，成鱼可能欺负小鱼',
    }),
  }),
  'Trichopodus trichopterus': Object.freeze({
    speciesId: 'sp_0156', scientificName: 'Trichopodus trichopterus',
    sourceUrl: 'https://www.seriouslyfish.com/species/trichopodus-trichopterus/',
    sourcePageSHA256: '6e5b4dec9bd434c450638b061bb86ce715dcdb3cb0ce759ecf2681b4facd4335',
    publisher: 'Seriously Fish', publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceReview: 'pending', sourceScope: 'base_species_only',
    sourceContextNote: '仅为 Trichopodus trichopterus 原种专业养护数值；蓝曼龙及白金品系均未单独核定。',
    fieldAuthorityApproved: false, compatibilityEligible: false,
    values: Object.freeze({
      temperature: '原种参考：24–30°C',
      ph: '原种参考：5.5–8.5',
      gh: '原种参考：3–35 dGH（非混养许可）',
      adult_size: '原种参考：可达约15 cm，水族饲养多在12.5 cm左右',
      tank_size: '原种参考：约90×30×30 cm 的缸体示例',
      group_size: '原种未提供固定最低群游数；雄鱼有领地争斗',
      temperament: '原种参考：雄鱼领地性强，繁殖时可能攻击其他鱼',
    }),
  }),
  'Pelvicachromis pulcher': Object.freeze({
    speciesId: 'sp_0214', scientificName: 'Pelvicachromis pulcher',
    sourceUrl: 'https://www.seriouslyfish.com/species/pelvicachromis-pulcher/',
    sourcePageSHA256: 'd5719b50148875d4142dd900d23807e3dec18e1f75d77456cda70588629fa923',
    publisher: 'Seriously Fish', publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceReview: 'pending', sourceScope: 'base_species_only',
    sourceContextNote: '西非凤凰原种配对资料，并非白化品系的已核准阈值；繁殖护巢需单独注意。',
    fieldAuthorityApproved: false, compatibilityEligible: false,
    values: Object.freeze({
      temperature: '原种参考：24–27°C',
      ph: '原种参考：5.0–7.5',
      gh: '原种参考：0–12 dGH（非混养许可）',
      adult_size: '原种参考：雄鱼最大约10 cm，雌鱼约7.5 cm',
      tank_size: '原种参考：一对约60×37.5×30 cm／71 L；多对需要更大空间',
      group_size: '原种常以稳定配对饲养；不以群游尾数论',
      temperament: '原种平时较温和，繁殖时护领地，不宜和强攻击鱼同养',
    }),
  }),
  'Synodontis nigriventris': Object.freeze({
    speciesId: 'sp_0252', scientificName: 'Synodontis nigriventris',
    sourceUrl: 'https://www.seriouslyfish.com/species/synodontis-nigriventris/',
    sourcePageSHA256: 'f8aa240dae8f1eee4d365625ddda6eca646520ed9b29f116a95610b57cab1fe9',
    publisher: 'Seriously Fish', publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceReview: 'pending', sourceScope: 'base_species_only',
    sourceContextNote: '反游猫原种需要群居的来源参考；白金品系尚未独立审核。',
    fieldAuthorityApproved: false, compatibilityEligible: false,
    values: Object.freeze({
      temperature: '原种参考：24–28°C',
      ph: '原种参考：6.0–7.5',
      gh: '原种参考：5–20 dGH（非混养许可）',
      adult_size: '原种参考：最大约10 cm',
      tank_size: '原种参考：群养示例约75×30×30 cm／70 L',
      group_size: '原种参考：建议同种至少3–4条，能更自然地活动',
      temperament: '原种温和、适合多数和平鱼；避免搭配强攻击性鱼',
    }),
  }),
  'Melanotaenia praecox': Object.freeze({
    speciesId: 'sp_0295', scientificName: 'Melanotaenia praecox',
    sourceUrl: 'https://www.seriouslyfish.com/species/melanotaenia-praecox/',
    sourcePageSHA256: '9808c864eb660a0a55214cf661fa249c60ddafb35dcb19ac7f79519eb970812b',
    publisher: 'Seriously Fish', publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
    sourceReview: 'pending', sourceScope: 'base_species_only',
    sourceContextNote: '电光美人原种参考；长鳍选育型的游泳负担、体长或病敏感性不由此单独推定。',
    fieldAuthorityApproved: false, compatibilityEligible: false,
    values: Object.freeze({
      temperature: '原种参考：23–28°C',
      ph: '原种参考：6.8–7.5',
      gh: '原种参考：5–15 dGH（非混养许可）',
      adult_size: '原种参考：最大约8 cm SL',
      tank_size: '原种参考：活跃鱼，约60×30×30 cm／54 L及以上的游泳空间示例',
      group_size: '原种参考：建议同种至少6–8条，更多更理想',
      temperament: '原种温和，可能胆小，群游状态更稳定',
    }),
  }),
});

const existingVarietyToProfessionalBaseWithoutCatalogRecord: Readonly<Record<string, string>> = Object.freeze({
  sp_0168: 'Poecilia latipinna', // gold sailfin molly
  sp_0169: 'Poecilia latipinna', // silver sailfin molly
  sp_0209: 'Poecilia latipinna', // blood sailfin molly
  sp_0237: 'Poecilia latipinna', // high-fin red sailfin molly
  sp_0292: 'Poecilia latipinna', // gold balloon sailfin molly
  sp_0156: 'Trichopodus trichopterus', // platinum three-spot gourami
  sp_0445: 'Trichopodus trichopterus', // blue three-spot gourami
  sp_0214: 'Pelvicachromis pulcher', // albino kribensis
  sp_0338: 'Pelvicachromis pulcher', // second existing albino kribensis ID
  sp_0252: 'Synodontis nigriventris', // white upside-down catfish
  sp_0295: 'Melanotaenia praecox', // longfin dwarf neon rainbowfish
});

const getExistingVarietyOnlyProfessionalBase = (speciesId: string): HouseholdSourceOnlyReference | null => {
  const taxon = existingVarietyToProfessionalBaseWithoutCatalogRecord[speciesId];
  const source = taxon && existingHouseholdBaseCareForUnlistedWildTaxa[taxon];
  if (!source || source.sourceReview === 'insufficient' || !/^[a-f0-9]{64}$/.test(source.sourcePageSHA256)) return null;
  return Object.freeze({...source, speciesId, sourceScope:'base_species_only', fieldAuthorityApproved:false, compatibilityEligible:false});
};

/**
 * T1 source-only projections for EXISTING ornamental color/fin varieties.
 * Explicitly reuse a SHA-attributed base species source as CONTEXT ONLY.
 * No claim of variety-specific care limits, science authority or T2 eligibility.
 */
const existingVarietyBaseContext: Readonly<Record<string, string>> = Object.freeze({
  sp_0016: 'sp_0448', // golden ram
  sp_0143: 'sp_0436', // red grass guppy
  sp_0144: 'sp_0436', // blue grass guppy
  sp_0146: 'sp_0448', // platinum ram
  sp_0151: 'sp_0010', // colored black skirt tetra
  sp_0155: 'sp_0431', // longfin neon tetra
  sp_0161: 'sp_0437', // chocolate balloon molly
  sp_0174: 'sp_0010', // albino black skirt tetra
  sp_0196: 'sp_0440', // golden Denison barb
  sp_0203: 'sp_0437', // green balloon molly
  sp_0207: 'sp_0010', // white black skirt tetra
  sp_0231: 'sp_0443', // albino panda cory
  sp_0234: 'sp_0200', // golden Dario
  sp_0236: 'sp_0438', // albino swordtail
  sp_0267: 'sp_0444', // red-head pearl gourami

  // Existing identity-ready varieties: original Seriously Fish sources (7 fields).
  sp_0153: 'sp_0444', // pearl gourami, balloon
  sp_0157: 'sp_0448', // ram, blue
  sp_0216: 'sp_0109', // Channa aurantimaculata, gold
  sp_0221: 'sp_0017', // Apistogramma agassizii, fire red
  sp_0223: 'sp_0049', // Channa asiatica, albino
  sp_0233: 'sp_0444', // pearl gourami, albino balloon
  sp_0266: 'sp_0057', // Altolamprologus calvus, gold
  sp_0293: 'sp_0437', // Poecilia sphenops, black balloon


  // Seven existing, identity-ready commercial forms. Original scientific
  // species reference only; not breed-specific husbandry thresholds.
  sp_0104: 'sp_0103', // red Asian arowana
  sp_0242: 'sp_0103', // albino golden arowana
  sp_0283: 'sp_0103', // super-red Asian arowana
  sp_0284: 'sp_0103', // platinum Asian arowana
  sp_0407: 'sp_0103', // blood-red Asian arowana A grade
  sp_0408: 'sp_0103', // golden-head Asian arowana
  sp_0411: 'sp_0197', // Channa stewartii selected trade form
  // Earlier SHA-archived TankmateChecker base sources (ONLY four fields).
  // GH, schooling and behaviour are NOT copied or guessed for these varieties.
  sp_0152: 'sp_0435', // Danio rerio, GloFish
  sp_0171: 'sp_0434', // white cloud minnow, albino
  sp_0172: 'sp_0434', // white cloud minnow, longfin
  sp_0176: 'sp_0446', // angelfish, marble
  sp_0177: 'sp_0446', // angelfish, blue diamond
  sp_0178: 'sp_0446', // angelfish, panda
  sp_0229: 'sp_0441', // Chinese algae eater, albino
  sp_0240: 'sp_0446', // angelfish, platinum longfin
  sp_0272: 'sp_0446', // angelfish, black longfin
  sp_0289: 'sp_0435', // Danio rerio, glo red
  sp_0290: 'sp_0435', // Danio rerio, glo green
  sp_0291: 'sp_0435', // Danio rerio, glo orange
  sp_0361: 'sp_0434', // white cloud minnow, longfin
  sp_0363: 'sp_0435', // Danio rerio, glo purple
  sp_0364: 'sp_0435', // Danio rerio, glo pink
  sp_0388: 'sp_0446', // angelfish, super red
  sp_0419: 'sp_0435', // Danio rerio, glo orange longfin
  sp_0426: 'sp_0434', // white cloud minnow, polar
  sp_0442: 'sp_0441', // Chinese algae eater, trade variant
});

/** Exact sources always win over generic base species context. */
/**
 * Older, already archived exact-binomial TankmateChecker base pages have no
 * sourceScope metadata. Admit ONLY these publisher + binomial matches, never
 * treat an unspecified legacy scope as independently reviewed science.
 */
const archivedTankmateBaseTaxa: Readonly<Record<string,string>> = Object.freeze({
  sp_0434: 'Tanichthys albonubes',
  sp_0435: 'Danio rerio',
  sp_0441: 'Gyrinocheilus aymonieri',
  sp_0446: 'Pterophyllum scalare',
});

/**
 * Older archive rows were missing sourceScope even when the catalog taxon,
 * publisher scientificName and source URL all matched. These ten archived
 * TankmateChecker care rows match an accepted v26.07 binomial without a
 * competing misapplied/ambiguous taxon record. Do NOT promote sp_0117 and
 * sp_0441: their external taxonomy has alternate ambiguous/misapplied usages.
 * Archive: evaluation/product/aqua-m2-open-licensed-308-20261130/tankmate-manifest.json
 * Earlier and later source-page SHA hashes differ; the publisher name, URI,
 * and original temp/pH/size/tank values were checked across both snapshots.
 * This repairs source APPLICABILITY metadata, not scientific field approval.
 */
const archivedVerifiedTankmateExactTaxa: Readonly<Record<string,string>> = Object.freeze({
  sp_0013: 'Otocinclus vittatus',
  sp_0059: 'Macropodus opercularis',
  sp_0181: 'Gnathonemus petersii',
  sp_0434: 'Tanichthys albonubes',
  sp_0435: 'Danio rerio',
  sp_0446: 'Pterophyllum scalare',
  sp_0447: 'Symphysodon aequifasciatus',
  sp_0449: 'Labidochromis caeruleus',
  sp_0451: 'Astronotus ocellatus',
  sp_0473: 'Nannostomus beckfordi',
});
const withVerifiedTankmateExactScope = (
  ref:HouseholdSourceOnlyReference,
):HouseholdSourceOnlyReference => {
  if (ref.sourceScope || ref.publisher!=='TankmateChecker' ||
    archivedVerifiedTankmateExactTaxa[ref.speciesId]!==ref.scientificName ||
    ref.sourceReview==='insufficient' || !/^https:\/\/tankmatechecker\.com\/fish\//.test(ref.sourceUrl) ||
    !/^[a-f0-9]{64}$/.test(ref.sourcePageSHA256)) return ref;
  return Object.freeze({
    ...ref,
    sourceScope:'exact_species',
    fieldAuthorityApproved:false,compatibilityEligible:false,
  });
};
/**
 * T1 — already archived 2026-12-09 TankmateChecker publisher social facts
 * for 14 exact-taxon household species. This reuses the existing, independently
 * SHA-pinned original publisher page for EACH species, rather than the sitemap
 * SHA from the staging snapshot. No new fetch, source, reviewer or rules engine.
 *
 * The source's "Groups of N+" is a publisher editorial suggestion, NOT a
 * scientifically authorized minimum group size or stocking permission.
 * "Alone or in pairs" likewise is not a guarantee pairs are safe together.
 */
const archivedTankmateSocialFacts: Readonly<Record<string, Readonly<{
  scientificName: string; sourcePath: string;
  group_size: string; temperament: string;
}>>> = Object.freeze({
  sp_0013: {scientificName:'Otocinclus vittatus',sourcePath:'/fish/otocinclus/',group_size:'来源建议同类 6 尾及以上（非已审最低群游数）',temperament:'来源性格标签：温和（Peaceful）；仍须核对具体水质与同缸条件'},
  sp_0056: {scientificName:'Heros severus',sourcePath:'/fish/severum/',group_size:'来源建议单养或成对（非稳定配对保证）',temperament:'来源性格标签：有一定攻击性（Semi-aggressive）；繁殖期须谨慎'},
  sp_0059: {scientificName:'Macropodus opercularis',sourcePath:'/fish/paradise-fish/',group_size:'来源建议每缸单养（非任意缸容的入缸许可）',temperament:'来源性格标签：有一定攻击性（Semi-aggressive）；注意领地冲突'},
  sp_0117: {scientificName:'Osteoglossum bicirrhosum',sourcePath:'/fish/arowana/',group_size:'来源建议每缸单养（不代表适合普通家庭鱼缸）',temperament:'来源性格标签：攻击性较强（Aggressive）；不据此批准混养'},
  sp_0127: {scientificName:'Botia almorhae',sourcePath:'/fish/yoyo-loach/',group_size:'来源建议同类 5 尾及以上（非已审最低群游数）',temperament:'来源性格标签：有一定攻击性（Semi-aggressive）；注意同种等级行为'},
  sp_0181: {scientificName:'Gnathonemus petersii',sourcePath:'/fish/elephant-nose-fish/',group_size:'来源建议单养或成对（不代表配对稳定安全）',temperament:'来源性格标签：有一定攻击性（Semi-aggressive）；核对个体行为'},
  sp_0434: {scientificName:'Tanichthys albonubes',sourcePath:'/fish/white-cloud-minnow/',group_size:'来源建议同类 6 尾及以上（非已审最低群游数）',temperament:'来源性格标签：温和（Peaceful）；不等于任意鱼类都能混养'},
  sp_0435: {scientificName:'Danio rerio',sourcePath:'/fish/zebra-danio/',group_size:'来源建议同类 6 尾及以上（非已审最低群游数）',temperament:'来源性格标签：温和（Peaceful）；留意群游活跃度'},
  sp_0441: {scientificName:'Gyrinocheilus aymonieri',sourcePath:'/fish/chinese-algae-eater/',group_size:'来源建议单养或成对（非稳定配对保证）',temperament:'来源性格标签：有一定攻击性（Semi-aggressive）；成体冲突需留意'},
  sp_0446: {scientificName:'Pterophyllum scalare',sourcePath:'/fish/angelfish/',group_size:'来源建议单养或成对（不代表能与小型鱼安全混养）',temperament:'来源性格标签：有一定攻击性（Semi-aggressive）；繁殖期领地风险'},
  sp_0447: {scientificName:'Symphysodon aequifasciatus',sourcePath:'/fish/discus/',group_size:'来源建议同类 5 尾及以上（非已审最低群游数）',temperament:'来源性格标签：温和（Peaceful）；对水质稳定性有单独要求'},
  sp_0449: {scientificName:'Labidochromis caeruleus',sourcePath:'/fish/electric-yellow-cichlid/',group_size:'来源建议同类 4 尾及以上（非已审最低群游数）',temperament:'来源性格标签：有一定攻击性（Semi-aggressive）；留意地域性'},
  sp_0451: {scientificName:'Astronotus ocellatus',sourcePath:'/fish/oscar/',group_size:'来源建议单养或成对（不代表普通鱼缸或成对总能安全）',temperament:'来源性格标签：有一定攻击性（Semi-aggressive）；可能捕食小型鱼'},
  sp_0473: {scientificName:'Nannostomus beckfordi',sourcePath:'/fish/pencilfish/',group_size:'来源建议同类 6 尾及以上（非已审最低群游数）',temperament:'来源性格标签：温和（Peaceful）；不等于混养已审通过'},
});

const withArchivedTankmateSocialFacts = (reference: HouseholdSourceOnlyReference): HouseholdSourceOnlyReference => {
  const row = archivedTankmateSocialFacts[reference.speciesId];
  if (!row || reference.publisher !== 'TankmateChecker' ||
      reference.scientificName !== row.scientificName ||
      !reference.sourceUrl.startsWith('https://tankmatechecker.com') ||
      new URL(reference.sourceUrl).pathname !== row.sourcePath ||
      !/^[a-f0-9]{64}$/.test(reference.sourcePageSHA256) ||
      reference.sourceReview === 'insufficient' ||
      reference.values.group_size || reference.values.temperament) return reference;
  return Object.freeze({
    ...reference,
    values: Object.freeze({
      ...reference.values,
      group_size: row.group_size,
      temperament: row.temperament,
    }),
    fieldAuthorityApproved: false,
    compatibilityEligible: false,
  });
};

/**
 * 2026-12-10 T1 — separately verified Seriously Fish ORIGINAL species pages
 * provide GH for 12 exact-binomial fish whose primary source card is from
 * TankmateChecker. Each SHA is from the same HTTP-200 page read as the
 * published dGH excerpt. No cross-publisher facts are falsely attributed:
 * primary source remains TankmateChecker, GH has its own source attribution.
 * Ranges are PUBLISHER aquarium-care references only; no T2 authority.
 */
const separatelyVerifiedSeriouslyFishGH: Readonly<Record<string, Readonly<{
  scientificName: string; slug: string; gh: string; sha256: string;
}>>> = Object.freeze({
  sp_0059: {scientificName:'Macropodus opercularis',slug:'macropodus-opercularis',gh:'5–20',sha256:'6aa289228a1c29476e3f9ed80c2c7cd703071cbf18f1882b6c10f91492e710cc'},
  sp_0117: {scientificName:'Osteoglossum bicirrhosum',slug:'osteoglossum-bicirrhosum',gh:'2–15',sha256:'c4f752b6940d15dc410239d99d6fd9a7fe68bd00bfbf558f7e84bbdb3d508313'},
  sp_0127: {scientificName:'Botia almorhae',slug:'botia-almorhae',gh:'2–12',sha256:'b4fcb5722d016f7c3984d816fe8f55e4663d6139d7b95e2f32d176a0b63d261e'},
  sp_0181: {scientificName:'Gnathonemus petersii',slug:'gnathonemus-petersii',gh:'5–15',sha256:'5e366aa27d5f75ca51d7c98d31dfee81d2d2cf0c7c18a3efebae48c982773f8e'},
  sp_0434: {scientificName:'Tanichthys albonubes',slug:'tanichthys-albonubes',gh:'5–20',sha256:'89db9c752378cf3fa2da9b7b20b0aa1eaffac571828e7fe9126fc0c5d151c01c'},
  sp_0435: {scientificName:'Danio rerio',slug:'danio-rerio',gh:'5–20',sha256:'e78f382ee21c645c68357757e110cfe32239e99f4dea04a4f6a0f0d61cf60c00'},
  sp_0441: {scientificName:'Gyrinocheilus aymonieri',slug:'gyrinocheilus-aymonieri',gh:'2–20',sha256:'3bd7348766bfdf4ec4dc30b8635faffe1f4bb7e39974e45d5a481a012336ec49'},
  sp_0446: {scientificName:'Pterophyllum scalare',slug:'pterophyllum-scalare',gh:'0–15',sha256:'7ca87027c3d2d135275444f410ad3fdc7eb71382f6985a6fd36d63a01dbf61f7'},
  sp_0447: {scientificName:'Symphysodon aequifasciatus',slug:'symphysodon-aequifasciatus',gh:'0–5',sha256:'ca220f527fc11888d0477c804f4cd8cdfda71c01ddae25457bcfef7ddbd34eef'},
  sp_0449: {scientificName:'Labidochromis caeruleus',slug:'labidochromis-caeruleus',gh:'10–25',sha256:'a8576f40e3e6f6e1db0b4f518adfdb49aad00b67a442ed899c9c746e0294be71'},
  sp_0451: {scientificName:'Astronotus ocellatus',slug:'astronotus-ocellatus',gh:'5–20',sha256:'81bbcacf9bdf7059b8b2f71a34e71593700ca15399884aac3d10c0cf344c575b'},
  sp_0473: {scientificName:'Nannostomus beckfordi',slug:'nannostomus-beckfordi',gh:'1–15',sha256:'f329a8bf1112736ac4c8f95706e10965e1a8918b3f971694e70d94443f528536'},
});
const withSeparateSeriouslyFishGH = (reference: HouseholdSourceOnlyReference): HouseholdSourceOnlyReference => {
  const row = separatelyVerifiedSeriouslyFishGH[reference.speciesId];
  if (!row || reference.publisher !== 'TankmateChecker' ||
      reference.scientificName !== row.scientificName ||
      reference.sourceReview === 'insufficient' ||
      !/^[a-f0-9]{64}$/.test(reference.sourcePageSHA256) ||
      !/^[a-f0-9]{64}$/.test(row.sha256) ||
      reference.values.gh) return reference;
  const ghSource = Object.freeze({
    publisher: 'Seriously Fish' as const,
    sourceUrl: 'https://www.seriouslyfish.com/species/' + row.slug + '/',
    sourcePageSHA256: row.sha256,
    sourceScope: 'exact_species' as const,
    sourceReview: 'pending' as const,
  });
  return Object.freeze({
    ...reference,
    supplementalFieldSources: Object.freeze({
      ...reference.supplementalFieldSources,
      gh: ghSource,
    }),
    values: Object.freeze({
      ...reference.values,
      gh: row.gh + ' dGH（Seriously Fish 原页参考；非混养审批阈值）',
    }),
    fieldAuthorityApproved: false,
    compatibilityEligible: false,
  });
};

/**
 * T1 — two original exact species-care pages and one tightly scoped base-species
 * group, verified from actual Seriously Fish original HTTP-200 HTML. Values
 * remain publisher references, never Field Authority or a safe stocking permit.
 */
const sawbwaResplendensOriginalCare: HouseholdSourceOnlyReference = Object.freeze({
  speciesId: 'sp_0111',
  scientificName: 'Sawbwa resplendens',
  sourceUrl: 'https://www.seriouslyfish.com/species/sawbwa-resplendens/',
  sourcePageSHA256: 'a990eece3f87748a1ed5c1483bf4c0fc196cf070f69fe52ccc738ff3f48e6663',
  sourceReview: 'pending',
  publisher: 'Seriously Fish',
  publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
  sourceScope: 'exact_species',
  sourceContextNote: '原始物种养护页；建议雌雄比例约 4:1 以减少雄鱼争斗。繁殖章节出现的更高硬度需求不等于普通长期养护 GH。',
  fieldAuthorityApproved: false,
  compatibilityEligible: false,
  values: Object.freeze({
    temperature: '18–22°C（原页日常饲养参考）',
    ph: '6.0–8.0（来源参考）',
    gh: '3–15 dGH（一般养护来源参考，非繁殖配水阈值）',
    adult_size: '最大约 35 mm SL（标准体长，不含尾鳍）',
    tank_size: '原页建议缸底约 60×30 cm；不折算为最低升数',
    group_size: '有群聚习性；来源建议雌鱼多于雄鱼，雌雄约 4:1（非已审最低尾数）',
    temperament: '整体偏温和，但雄鱼间有争斗；数量少或雌鱼过少时更明显',
  }),
});

const longfinKuhliOriginalOnlyCare: HouseholdSourceOnlyReference = Object.freeze({
  speciesId: 'sp_0413',
  scientificName: 'Pangio kuhlii',
  publisherScientificName: 'Pangio kuhlii',
  sourceUrl: 'https://www.seriouslyfish.com/species/pangio-kuhlii/',
  sourcePageSHA256: 'ee538560e75c6a05be64269198276ee0e71ea0c98b5347acbfe37e260b40a35d',
  sourceReview: 'pending',
  publisher: 'Seriously Fish',
  publisherLicense: 'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
  sourceScope: 'base_species_only',
  sourceContextNote: '仅为 Pangio kuhlii 原种来源背景；长鳍改良品系的遗传身份、耐受范围和成体尺寸没有单独核实。不要将原种参考当作该品系已证实的养护阈值。',
  fieldAuthorityApproved: false,
  compatibilityEligible: false,
  values: Object.freeze({
    temperature: '原种参考：21–26°C',
    ph: '原种参考：3.5–7.0',
    gh: '原种参考：0–8 dGH（不作该长鳍品系的混养阈值）',
    adult_size: '原种最大记录约 100 mm SL（非当前长鳍品系实测）',
    tank_size: '原种来源缸底参考 60×30 cm（不换算最低升数）',
    group_size: '原种建议同种约 5–6 尾起（长鳍品系适用性待核实）',
    temperament: '原种一般温和，可捕食鱼卵和仔鱼；长鳍品系仍需观察',
  }),
});

const scleropagesOriginalGhSpeciesIds = new Set([
  'sp_0103', 'sp_0104', 'sp_0116', 'sp_0242',
  'sp_0283', 'sp_0284', 'sp_0407', 'sp_0408',
]);
const withScleropagesOriginalGH = (reference: HouseholdSourceOnlyReference): HouseholdSourceOnlyReference => {
  if (!scleropagesOriginalGhSpeciesIds.has(reference.speciesId) ||
      reference.publisher !== 'Seriously Fish' ||
      reference.sourceUrl !== 'https://www.seriouslyfish.com/species/scleropages-formosus/' ||
      !(reference.scientificName === 'Scleropages formosus' ||
        reference.scientificName.startsWith('Scleropages formosus var.')) ||
      (reference.sourceScope !== 'exact_species' && reference.sourceScope !== 'base_species_only') ||
      reference.sourceReview === 'insufficient' || reference.values.gh) return reference;
  const baseOnly = reference.sourceScope === 'base_species_only';
  return Object.freeze({
    ...reference,
    supplementalFieldSources: Object.freeze({
      ...reference.supplementalFieldSources,
      gh: Object.freeze({
        publisher: 'Seriously Fish' as const,
        sourceUrl: 'https://www.seriouslyfish.com/species/scleropages-formosus/',
        sourcePageSHA256: 'd68ae3011f145865d5c7304f08319acd00335c222038797befaadbcfa3fdffc8',
        sourceReview: 'pending' as const,
        sourceScope: baseOnly ? 'base_species_only' as const : 'exact_species' as const,
      }),
    }),
    values: Object.freeze({
      ...reference.values,
      gh: baseOnly
        ? '原种 GH 参考 2–15 dGH（非当前改良品系已验证阈值）'
        : '2–15 dGH（Seriously Fish 原页参考，非混养审批阈值）',
    }),
    fieldAuthorityApproved: false,
    compatibilityEligible: false,
  });
};
/**
 * T1: FishBase v25.04 original ST0CKS table exact species field context.
 *
 * These are source-reported ENVIRONMENT observations, NOT verified captive
 * conditions. Only absent encyclopedia SOURCE REFERENCE fields are augmented.
 * Never changes the Field Authority, reviewed facts, tank thresholds or T2.
 *
 * Source rows, field RefNo, StockCode and snapshot SHA:
 * evals/AQUA_T1_FISHBASE_V2504_STOCKS_RAW_291_FIELD_GAP_DIFF_20261210.json
 */
type FishBaseReportedField = 'gh' | 'ph' | 'temperature';
type FishBaseReportedSourceValue = Readonly<{ min:number; max:number; refNo:number; stockCode:number }>;
type FishBaseReportedFish = Readonly<{
  scientificName:string; fishBaseSpecCode:number;
  fields:Partial<Record<FishBaseReportedField,FishBaseReportedSourceValue>>;
}>;
const verifiedFishBaseStockCandidates: Readonly<Record<string, FishBaseReportedFish>> =
  fishBaseStocksV2504SourceOnlyCandidates as unknown as Readonly<Record<string, FishBaseReportedFish>>;
const fishBaseStocksV2504SourceFileSHA256 = 'f1a2dbf678544f14347045e3cc0efd10c01a33a484b98cb625f95d039d53e34c';

const withVerifiedFishBaseReportedEnvironment = (
  reference: HouseholdSourceOnlyReference,
): HouseholdSourceOnlyReference => {
  const fish = verifiedFishBaseStockCandidates[reference.speciesId];
  if (!fish || reference.scientificName !== fish.scientificName ||
      (reference.sourceScope && reference.sourceScope !== 'exact_species') ||
      reference.sourceReview === 'insufficient' ||
      !/^[a-f0-9]{64}$/.test(reference.sourcePageSHA256)) return reference;
  const nextValues: Record<string,string> = {...reference.values};
  const fieldSources: Record<string,object> = {...reference.supplementalFieldSources};
  let added = 0;
  for (const [field,value] of Object.entries(fish.fields) as Array<[FishBaseReportedField,FishBaseReportedSourceValue]>) {
    // The generator selected only a single raw STOCKS row and exact accepted name.
    if (nextValues[field] || !Number.isFinite(value.min) || !Number.isFinite(value.max) ||
        value.min > value.max || !Number.isInteger(value.refNo) || !Number.isInteger(value.stockCode)) continue;
    const fmt = (n:number) => Number.isInteger(n) ? String(n) : n.toFixed(1);
    const range = fmt(value.min) + '–' + fmt(value.max);
    const unit = field === 'gh' ? ' dH' : field === 'temperature' ? '°C' : '';
    nextValues[field] = range + unit +
      '（FishBase v25.04 来源环境记录；非家庭养护推荐范围或混养阈值）';
    fieldSources[field] = Object.freeze({
      publisher: 'FishBase' as const,
      sourceUrl: 'https://www.fishbase.org/summary/' + fish.fishBaseSpecCode,
      sourceFileSHA256: fishBaseStocksV2504SourceFileSHA256,
      sourceArtifactKind: 'parquet_table' as const,
      sourceVersion: 'fb/v25.04',
      sourceTable: 'stocks',
      sourceLicense: 'CC BY-NC 4.0',
      fieldRefNo: value.refNo,
      stockCode: value.stockCode,
      sourceScope: 'exact_species' as const,
      sourceReview: 'pending' as const,
    });
    added++;
  }
  if (!added) return reference;
  return Object.freeze({
    ...reference,
    values: Object.freeze(nextValues),
    supplementalFieldSources: Object.freeze(fieldSources),
    fieldAuthorityApproved: false,
    compatibilityEligible: false,
  });
};
/**
 * T1 consumer for open-license or attribution-backed household care facts.
 * These are publisher references, never T2 inputs, safe stocking permissions,
 * or proof that aquarium strains tolerate the original-species conditions.
 */
type OpenCareField='temperature'|'ph'|'gh'|'adult_size'|'tank_size'|'group_size'|'temperament';
type OpenCareRow=Readonly<{
 scientificName:string;sourceScientificName:string;
 sourceScope:'exact_species'|'base_species_only';
 values:Readonly<Partial<Record<OpenCareField,string>>>;
 fieldSources:Readonly<Partial<Record<OpenCareField,Readonly<{
  publisher:'Aqua Life'|'Aquacellum'|'Aquarius Project'|'Aquarium Logbuch';sourceUrl:string;sourcePageSHA256:string;
  sourceLicense:'MIT'|'ATTRIBUTION_REQUIRED'|'CC BY-NC-SA 4.0';
  sourceReview:'pending';sourceScope:'exact_species'|'base_species_only';
 }>>>>;
}>;
const openCareRows:Readonly<Record<string,OpenCareRow>>=
  openLicensedHouseholdCareBatch as unknown as Readonly<Record<string,OpenCareRow>>;

const withOpenCarePublisherReferences=(reference:HouseholdSourceOnlyReference):HouseholdSourceOnlyReference=>{
 const candidate=openCareRows[reference.speciesId];
 if(!candidate||candidate.sourceScope!==reference.sourceScope||
    candidate.sourceScientificName!==reference.scientificName||
    reference.sourceReview==='insufficient') return reference;
 const values:Record<string,string>={...reference.values};
 const sources:Record<string,object>={...reference.supplementalFieldSources};
 let count=0;
 for(const [field,value] of Object.entries(candidate.values)){
   const k=field as OpenCareField,src=candidate.fieldSources[k];
   if(values[k]||!value||!src||src.sourceScope!==candidate.sourceScope||
      !/^[a-f0-9]{64}$/.test(src.sourcePageSHA256)||
      !src.sourceUrl.startsWith('https://')||
      (src.sourceLicense!=='MIT'&&src.sourceLicense!=='ATTRIBUTION_REQUIRED'&&src.sourceLicense!=='CC BY-NC-SA 4.0'))continue;
   values[k]=value;
   sources[k]=Object.freeze({...src});
   count++;
 }
 if(!count)return reference;
 return Object.freeze({
  ...reference, values:Object.freeze(values),
  supplementalFieldSources:Object.freeze(sources),
  fieldAuthorityApproved:false,compatibilityEligible:false,
 });
};

/**
 * Context-sensitive replacement: a publisher HOME-care value may replace an
 * explicit unavailable/unsuitable reference (FishBase wild environment,
 * research maximum length, or blank household behaviour label). We preserve
 * every superseded original field and its provenance for audit/UI disclosure.
 * Real approved T2 source facts are NEVER modified by this projection.
 */
type HouseholdCareContextUpgradeRow=Readonly<{
 scientificName:string;sourceScope:'exact_species';
 fields:Readonly<Partial<Record<OpenCareField,Readonly<{
   value:string;
   source:Readonly<{
     publisher:'Aqua Life'|'Aquarius Project'|'Aquacellum';
     sourceUrl:string;sourcePageSHA256:string;
     sourceLicense:'MIT'|'ATTRIBUTION_REQUIRED';
     sourceReview:'pending';sourceScope:'exact_species';
   }>;
 }>>>>;
}>;
const homeCareContextRows:Readonly<Record<string,HouseholdCareContextUpgradeRow>>=
  sourceOnlyHouseholdCareContextUpgrades as unknown as Readonly<Record<string,HouseholdCareContextUpgradeRow>>;
const withHouseholdCareContextUpgrades=(ref:HouseholdSourceOnlyReference):HouseholdSourceOnlyReference=>{
 const row=homeCareContextRows[ref.speciesId];
 if(!row||ref.sourceScope!=='exact_species'||ref.scientificName!==row.scientificName||
    ref.sourceReview==='insufficient')return ref;
 const values:Record<string,string>={...ref.values};
 const sources:Record<string,object>={...ref.supplementalFieldSources};
 const oldContexts:Record<string,object>={...ref.preservedFieldContexts};
 let replaced=0;
 for(const [field,entry] of Object.entries(row.fields)){
   const k=field as OpenCareField,src=entry.source,old=values[k]??'';
   const isWild=['temperature','ph','gh'].includes(k)&&/FishBase v25\.04 来源环境记录/.test(old);
   const isMax=k==='adult_size'&&/(?:FishBase 最大记录|来源最大记录)/.test(old);
   const isUnknownTemperament=k==='temperament'&&/来源未给统一/.test(old);
   const isUnknownPH=k==='ph'&&/该来源未记录 pH/.test(old);
   if(!(isWild||isMax||isUnknownTemperament||isUnknownPH)||
      !entry.value||!src||src.sourceScope!=='exact_species'||
      !/^[a-f0-9]{64}$/.test(src.sourcePageSHA256)||
      !src.sourceUrl.startsWith('https://')||
      !['MIT','ATTRIBUTION_REQUIRED'].includes(src.sourceLicense))continue;
   const oldSrc=ref.supplementalFieldSources?.[k];
   oldContexts[k]=Object.freeze({
     value:old,
     publisher:oldSrc?.publisher??ref.publisher,
     sourceUrl:oldSrc?.sourceUrl??ref.sourceUrl,
     sourceSHA256:oldSrc?.sourcePageSHA256??oldSrc?.sourceFileSHA256??ref.sourcePageSHA256,
   });
   values[k]=entry.value;
   sources[k]=Object.freeze({...src});
   replaced++;
 }
 if(!replaced)return ref;
 return Object.freeze({
   ...ref,
   values:Object.freeze(values),
   supplementalFieldSources:Object.freeze(sources),
   preservedFieldContexts:Object.freeze(oldContexts),
   fieldAuthorityApproved:false,compatibilityEligible:false,
 });
};
const orphanGoldfishBaseReference:HouseholdSourceOnlyReference=Object.freeze({
 speciesId:'sp_0162',scientificName:'Carassius auratus',
 publisherScientificName:'Carassius auratus',
 publisher:'Aqua Life',publisherLicense:'MIT',
 sourceUrl:'https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/carassius-auratus/_info.json',
 sourcePageSHA256:'01e3fbed0f3f54c0134dbce9d42a30e6bcbe683e2f9c0bede5cafea9609ed47b',
 sourceReview:'pending',sourceScope:'base_species_only',
 sourceContextNote:'红草鱼仅采用 Carassius auratus 原种参考值；品系体型、温度、缸容未核实，不能作为品系已审阈值。',
 values:Object.freeze({}),
 fieldAuthorityApproved:false,compatibilityEligible:false,
});
const getDirectHouseholdSourceOnlyReference = (speciesId: string): HouseholdSourceOnlyReference | null =>
  (speciesId === 'sp_0162' ? orphanGoldfishBaseReference : null) ??
  (speciesId === 'sp_0111' ? sawbwaResplendensOriginalCare : null) ??
  (speciesId === 'sp_0413' ? longfinKuhliOriginalOnlyCare : null) ??
  mainstreamExistingExact9Care[speciesId] ??
  mainstreamExisting24Care[speciesId] ??
  mainstreamExisting30Care[speciesId] ??
  getExistingVarietyOnlyProfessionalBase(speciesId) ??
  existingThreeSpecialistExactHouseholdReferences[speciesId] ??
  existingSixOriginalProfessionalCare[speciesId] ??
  existing15FishBaseLengthOnlyReferences[speciesId] ??
  yellowCatfishSpecialistHouseholdReference[speciesId] ??
  existingFishBaseOriginalRecords[speciesId] ??
  (speciesId === 'sp_0116' ? existingGreenArowanaBaseReference : null) ??
  bySpecies[speciesId] ??  seriouslyFishReferenceRows[speciesId] ??
  seriouslyFishRemaining35Batch2References[speciesId] ??
  welsfansFirst3SourceOnly[speciesId] ??
  remaining18First2PublisherReferences[speciesId] ??
  domesticAncistrusContextOnly[speciesId] ??
  final7SourceOnlyContext[speciesId] ??
  rhodostomusHouseholdReference[speciesId] ??
  householdVariantContext28[speciesId] ??
  null;

/**
 * Four currently UNHELD trade varieties previously had no source card.
 * Their parent fish is known, but no independent evidence verifies the
 * cultivar's own water limits/size/stocking; retain this strict difference.
 * No source from this section is eligible for T2.
 */
const unheldVarietySourceParent:Readonly<Record<string,string>>=Object.freeze({
 'sp_0069':'sp_0163', // 红白锦鲤 -> existing Cyprinus carpio koi pond guide
 'sp_0070':'sp_0163', // 蝴蝶鲤 -> same koi parent, not a longfin-specific approval
 'sp_0257':'sp_0121', // L134 Gold -> existing Peckoltia compta species source
});
const getUnheldVarietyParentContext=(speciesId:string):HouseholdSourceOnlyReference|null=>{
 const parentId=unheldVarietySourceParent[speciesId];
 if(!parentId)return null;
 const parent=getDirectHouseholdSourceOnlyReference(parentId);
 if(!parent||parent.sourceReview==='insufficient'||
     !/^[a-f0-9]{64}$/.test(parent.sourcePageSHA256))return null;
 const originalOnly=Object.fromEntries(Object.entries(parent.values).map(([field,v])=>[
    field,`原种参考：${v}（当前改良品系适用性未独立核实）`,
 ]));
 return Object.freeze({
    ...parent,speciesId,sourceScope:'base_species_only' as const,
    sourceContextNote:parentId==='sp_0163'
      ? '仅引用 Cyprinus carpio 锦鲤通用池塘饲养条件；此品系未获单独阈值证据。成年锦鲤不适合普通家庭鱼缸。'
      : '仅引用 Peckoltia compta / L134 原种的 FishBase 最大体长记录；它不等于常见家养成体体长，金色改良型的 GH、水温、性格与缸容仍待查。',
    values:Object.freeze(originalOnly),
    fieldAuthorityApproved:false,compatibilityEligible:false,
 });
};
const salminusGoldenDoradoBaseOnly:HouseholdSourceOnlyReference=Object.freeze({
 speciesId:'sp_0173',scientificName:'Salminus brasiliensis',
 publisherScientificName:'Salminus brasiliensis',
 sourceUrl:'https://fishbase.org/summary/56329',
 // FishBase species.parquet fb/v25.04 source SHA, not the website HTML SHA.
 sourcePageSHA256:'02bfae694deed266250e58ecebf4b10af595178944c431612e865cb37dc563e4',
 sourceReview:'pending',publisher:'FishBase',
 publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY',
 sourceScope:'base_species_only',
 sourceContextNote:'仅有 FishBase v25.04（CC BY-NC 4.0）Salminus brasiliensis 原种的最大长度事实；SHA 对应原始 species.parquet，不是网页 HTML。黄金品系身份、家庭缸适用性与养护参数均未验证。研究最大长度不等于养殖指导。',
 values:Object.freeze({
   adult_size:'原种 FishBase 最大记录 100 cm SL（研究最大值；非家庭典型成鱼体长；黄金品系未独立核实）',
 }),
 fieldAuthorityApproved:false,compatibilityEligible:false,
});
type DocumentedCultivarContext = Readonly<{
  scientificName:string;publisher:'Aquarium Logbuch';
  sourceUrl:string;sourcePageSHA256:string;license:'CC BY-NC-SA 4.0';
  sourceRecordId:string;documentedKind:'color'|'cultivar'|'fin_form';
  parentScientificName:string;originalVarietyName:string;originalVariantSource:string;
  applicability:'variant_identity_only_parent_care_context_not_verified_cultivar_thresholds';
  homeCareNote:string;strictHouseholdFieldsCounted:0;
}>;
const verifiedCultivarParentContextRows:Readonly<Record<string,DocumentedCultivarContext>> =
  documentedCultivarParentContext20261210 as unknown as Readonly<Record<string,DocumentedCultivarContext>>;
const withDocumentedCultivarParentContext=(ref:HouseholdSourceOnlyReference):HouseholdSourceOnlyReference=>{
  const evidence=verifiedCultivarParentContextRows[ref.speciesId];
  if(!evidence||ref.sourceScope!=='base_species_only'||
     evidence.parentScientificName!==ref.scientificName||
     !evidence.scientificName.toLowerCase().startsWith(ref.scientificName.toLowerCase()+' var.')||
     !/^[a-f0-9]{64}$/.test(evidence.sourcePageSHA256)||
     !evidence.sourceUrl.startsWith('https://github.com/DrGanmon/aquarium-logbuch/'))return ref;
  return Object.freeze({
    ...ref,
    cultivarVariantEvidence:evidence,
    fieldAuthorityApproved:false,
    compatibilityEligible:false,
  });
};
/**
 * Source-linked care differences for documented aquarium morphs; publisher facts only.
 * No source-only field is T2 compatibility or stocking permission.
 */
type VarietyCareKey='temperature'|'ph'|'gh'|'adult_size'|'tank_size'|'group_size'|'temperament';
type VarietyCareFact=Readonly<{
 value:string;publisher:string;sourceUrl:string;originalPageSHA256:string;
 sourceScope:'documented_fluorescent_danio_cohort'|'documented_fancy_goldfish_breed'|'documented_named_betta_fin_form'|'documented_named_betta_color_form'|'documented_named_betta_dragon_plakat_form'|'documented_named_angelfish_marble_form'|'documented_named_angelfish_variety_form'|'documented_named_guppy_strain';
 fieldAuthorityApproved:false;
}>;
type PriorityVarietyCare=Readonly<{
 catalogScientificName:string;parentScientificName:string;
   family:'goldfish'|'betta'|'danio'|'arowana'|'angelfish'|'guppy'|'ram'|'algae_eater'|'gourami'|'white_cloud'|'tetra'|'molly'|'cory';
 scope:string;careNote:string;
 primarySource:Readonly<{publisher:string;url:string;originalPageSHA256:string;rights:string}>;
 secondarySource?:Readonly<{publisher:string;url:string;originalPageSHA256:string;rights:string}>;
 varietyHouseholdFields?:Readonly<Partial<Record<VarietyCareKey,VarietyCareFact>>>;
 countedPracticalFieldIds:readonly string[];
 strictMetricEligible?:boolean;
 documentedTradeMorphAlias?:Readonly<{
  catalogNameZh:string;morphNameEn:string;publisher:string;standardUrl:string;standardPageSHA256:string;
   reviewScope:'named_fancy_goldfish_trade_morph_only'|'named_guppy_trade_morph_only';fieldAuthorityApproved:false;
 }>;
 variantCareApproved:false;compatibilityEligible:false;
}>;
const priorityVarietyCareRows:Readonly<Record<string,PriorityVarietyCare>>={
  ...sourceOnlyPriorityFamilyVarietyGuidance20261211,
  ...sourceOnlyBulkNamedCare20261211,
} as unknown as Readonly<Record<string,PriorityVarietyCare>>;
const withPriorityVarietyCareEvidence=(ref:HouseholdSourceOnlyReference):HouseholdSourceOnlyReference=>{
 const row=priorityVarietyCareRows[ref.speciesId];
 if(!row || ref.sourceScope!=='base_species_only'||
    row.parentScientificName!==ref.scientificName||
    !row.catalogScientificName.startsWith(ref.scientificName+' var.')||
    row.variantCareApproved!==false||row.compatibilityEligible!==false||
    !/^[a-f0-9]{64}$/.test(row.primarySource.originalPageSHA256)||
    !row.primarySource.url.startsWith('https://'))return ref;
 if(row.varietyHouseholdFields){
   const scopedFields=row.scope==='batch_large_named_homecare_20261211' && Object.prototype.hasOwnProperty.call(sourceOnlyBulkNamedCare20261211,ref.speciesId)
      ? ['temperature','ph','gh','adult_size','tank_size','group_size','temperament'] as const
     : row.family==='danio' && row.scope==='direct_fluorescent_danio_group_and_tank_reference'
     ? ['group_size','tank_size'] as const
     : row.family==='goldfish' && row.scope==='specific_morph_care_warning'
       ? ['temperature','ph','gh','adult_size','tank_size','group_size','temperament'] as const
       : row.family==='betta' && ['named_longfin_form_care','named_crowntail_form_care','documented_koi_color_form_care','documented_dragon_scale_plakat_form'].includes(row.scope)
         ? ['temperature','ph','gh','adult_size','tank_size','group_size','temperament'] as const
         : row.family==='angelfish' && ['documented_marble_color_form_background','documented_named_angelfish_veil_form','documented_named_angelfish_red_devil_form','documented_named_angelfish_panda_form'].includes(row.scope)
          ? ['temperature','ph','gh','adult_size','tank_size','group_size','temperament'] as const
         : row.family==='guppy' && row.scope==='direct_named_guppy_morph_household_care'
           ? ['temperature','ph','gh','adult_size','tank_size','group_size','temperament'] as const
         : row.family==='ram' && row.scope==='documented_named_gold_ram_color_form' && ref.speciesId==='sp_0016'
             ? ['temperature','ph','gh','adult_size','tank_size','group_size','temperament'] as const
          : row.family==='algae_eater' && row.scope==='documented_named_albino_algae_eater_care' && ref.speciesId==='sp_0229'
            ? ['temperature','ph','gh','adult_size','tank_size','group_size','temperament'] as const
          : row.family==='gourami' && row.scope==='documented_named_platinum_gourami_form' && ref.speciesId==='sp_0156'
            ? ['temperature','ph','gh','adult_size','tank_size','group_size','temperament'] as const
          : row.family==='white_cloud' && row.scope==='documented_named_longfin_white_cloud_form' && ref.speciesId==='sp_0172'
            ? ['temperature','ph','adult_size','tank_size','group_size','temperament'] as const
          : row.family==='tetra' && row.scope==='documented_named_white_skirt_color_form' && ref.speciesId==='sp_0207'
            ? ['temperature','ph','gh','adult_size','tank_size','group_size','temperament'] as const
          : row.family==='ram' && row.scope==='documented_named_platinum_ram_form' && ref.speciesId==='sp_0146'
            ? ['temperature','ph','gh','adult_size','tank_size','group_size','temperament'] as const
          : row.family==='molly' && row.scope==='documented_named_gold_sailfin_molly_form' && ref.speciesId==='sp_0168'
            ? ['temperature','ph','gh','adult_size','temperament'] as const
          : row.family==='white_cloud' && row.scope==='documented_named_albino_white_cloud_form' && ref.speciesId==='sp_0171'
            ? ['temperature','ph','group_size','temperament'] as const
          : row.family==='molly' && row.scope==='documented_named_gold_balloon_molly_form' && ref.speciesId==='sp_0292'
            ? ['temperature','ph','gh','tank_size'] as const : [] as const;
   // Unsuffixed variety can count only with exact archived professional trade-morph proof.
   // No synonym proof promotes scientific taxonomy or compatibility authority.
    if(row.catalogScientificName===`${ref.scientificName} var.` && !(row.scope==='batch_large_named_homecare_20261211' && (ref.speciesId==='sp_0155'||ref.speciesId==='sp_0445'))){
      const recognized:Readonly<Record<string,{zh:string,en:string}>>={
        sp_0065:{zh:'蝶尾金鱼',en:'Butterfly Telescopes'},
        sp_0066:{zh:'鹤顶红金鱼',en:'Redcap Oranda'},
        sp_0067:{zh:'珠鳞金鱼',en:'Pearlscale'},
        sp_0068:{zh:'水泡金鱼',en:'Bubble-Eye'},
         sp_0143:{zh:'红草尾孔雀鱼',en:'Red Grass Guppy'},
         sp_0144:{zh:'蓝草尾孔雀鱼',en:'Blue Grass Guppy'},
      };
      const expected=recognized[ref.speciesId],proof=row.documentedTradeMorphAlias;
      const professionalTradeMorphMatched =
        (row.family==='goldfish'&&proof?.reviewScope==='named_fancy_goldfish_trade_morph_only')||
         (row.family==='guppy'&&['sp_0143','sp_0144'].includes(ref.speciesId)&&proof?.reviewScope==='named_guppy_trade_morph_only');
      if(!expected||row.strictMetricEligible!==true||!proof||!professionalTradeMorphMatched||
         proof.catalogNameZh!==expected.zh||proof.morphNameEn!==expected.en||
         proof.fieldAuthorityApproved!==false||
         proof.standardUrl!==row.primarySource.url||
         proof.standardPageSHA256!==row.primarySource.originalPageSHA256||
         !/^[a-f0-9]{64}$/.test(proof.standardPageSHA256))return ref;
    }
    const sourceScope=row.scope==='batch_large_named_homecare_20261211'?'documented_named_large_batch_20261211'
      :row.family==='danio'?'documented_fluorescent_danio_cohort'
      :row.family==='goldfish'?'documented_fancy_goldfish_breed'
      :row.family==='betta'?(row.scope==='documented_koi_color_form_care'?'documented_named_betta_color_form':row.scope==='documented_dragon_scale_plakat_form'?'documented_named_betta_dragon_plakat_form':'documented_named_betta_fin_form')
       :row.family==='angelfish'?(row.scope==='documented_marble_color_form_background'?'documented_named_angelfish_marble_form':'documented_named_angelfish_variety_form')
       :row.family==='guppy'?'documented_named_guppy_strain'
        :row.family==='ram'?(row.scope==='documented_named_platinum_ram_form'?'documented_named_platinum_ram_form':'documented_named_ram_color_form')
        :row.family==='algae_eater'?'documented_named_albino_algae_eater_form'
        :row.family==='gourami'?'documented_named_platinum_gourami_form'
        :row.family==='white_cloud'?(row.scope==='documented_named_albino_white_cloud_form'?'documented_named_albino_white_cloud_form':'documented_named_white_cloud_fin_form')
        :row.family==='tetra'?'documented_named_tetra_color_form'
        :row.family==='molly'?(row.scope==='documented_named_gold_balloon_molly_form'?'documented_named_gold_balloon_molly_form':'documented_named_gold_sailfin_molly_form'):'';
   const facts=Object.entries(row.varietyHouseholdFields);
   if(!scopedFields.length||row.countedPracticalFieldIds.length!==facts.length)return ref;
   for(const [field,claim] of facts){
     if(!scopedFields.some(allowed=>allowed===field)||
       !row.countedPracticalFieldIds.includes(field)||!claim||claim.fieldAuthorityApproved!==false||
       !/^[a-f0-9]{64}$/.test(claim.originalPageSHA256)||claim.sourceScope!==sourceScope||
       !claim.sourceUrl.startsWith('https://'))return ref;
   }
 }
 return Object.freeze({
   ...ref,
   priorityVarietyCareEvidence:row,
   fieldAuthorityApproved:false,compatibilityEligible:false,
 });
};
/** Direct exact-species domestic husbandry reference; retains original upstream context. */
type ExactFamilyCareKey='adult_size'|'tank_size'|'temperature'|'ph'|'gh'|'group_size'|'temperament';
type ExactFamilyCareRow=Readonly<{
 speciesId:string;catalogScientificName:string;nameZh:string;publisher:'Tropical Fish and Aquariums'|'Fishkeeping'|'AquaLog'|'J&K Aquatics'|'TankBud'|'Aquario'|'Seriously Fish'|'Einrichtungsbeispiele'|'Lotix Nature';
 sourceUrl:string;originalPageSHA256:string;sourceScope:'exact_species_household_care';
 publisherRights:'RIGHTS_NOT_ASSERTED_FACTS_ONLY';sourceReview:'pending';
 fieldAuthorityApproved:false;compatibilityEligible:false;careNote:string;
 values:Readonly<Partial<Record<ExactFamilyCareKey,string>>>;
}>;
/** Allow only source-host-matching exact-species household care evidence. */
type ExactCarePublisher = ExactFamilyCareRow['publisher'];
const exactCarePublisherOrigins:Readonly<Record<ExactCarePublisher,string>>={
  'Tropical Fish and Aquariums':'https://tropicalfishandaquariums.com/',
  Fishkeeping:'https://www.fishkeeping.co.uk/',
  AquaLog:'https://www.aqualog.space/',
  'J&K Aquatics':'https://jnk-aquatics.co.uk/',
  TankBud:'https://tankbud.com/',
  Aquario:'https://aquario.me/',
  'Seriously Fish':'https://www.seriouslyfish.com/',
  Einrichtungsbeispiele:'https://www.einrichtungsbeispiele.de/',
  'Lotix Nature':'https://lotixnature.org/',
};
const exactFamilyCareRows:Readonly<Record<string,ExactFamilyCareRow>>={
  ...sourceOnlyExactFamilyHouseholdCare20261211,
  ...sourceOnlyExactHouseholdCareBatch20261211,
};
const withExactFamilyCareEvidence=(previous:HouseholdSourceOnlyReference):HouseholdSourceOnlyReference=>{
 const row=exactFamilyCareRows[previous.speciesId];
 // Exactly one incomplete source: German aquarium page lacks a group minimum
 // and behaviour enumeration. Neither may be inherited from an aquarium simulator.
 const partialTopmouth = !!row && row.speciesId === 'sp_0042' &&
   row.catalogScientificName === 'Pseudorasbora parva' &&
   row.publisher === 'Einrichtungsbeispiele' &&
   row.sourceUrl === 'https://www.einrichtungsbeispiele.de/zierfische/asien-australien/pseudorasbora-parva-slnk.html' &&
   row.originalPageSHA256 === '220d67de10fb9806498c23f17c14cceb2d12373dce5c7bf04188bbdac3b685fb' &&
   !row.values.group_size && !row.values.temperament &&
   !!row.values.tank_size && !!row.values.gh;
 if(!row||row.speciesId!==previous.speciesId||row.catalogScientificName!==previous.scientificName||
    !row.sourceUrl.startsWith(exactCarePublisherOrigins[row.publisher]||'invalid://')||
    !/^[a-f0-9]{64}$/.test(row.originalPageSHA256)||
    row.fieldAuthorityApproved!==false||row.compatibilityEligible!==false||
    !([6,7].includes(Object.keys(row.values).length)||(partialTopmouth&&Object.keys(row.values).length===5))||
    Object.keys(row.values).some(key=>!['adult_size','tank_size','temperature','ph','gh','group_size','temperament'].includes(key))||
    !row.values.temperature||!row.values.ph||!row.values.adult_size||(!row.values.temperament&&!partialTopmouth)||
    Object.values(row.values).some(v=>!v?.trim()))return previous;
 const oldValues=Object.fromEntries(Object.entries(previous.values).map(([field,value])=>[
  field,{value,publisher:previous.publisher,sourceUrl:previous.supplementalFieldSources?.[field as ExactFamilyCareKey]?.sourceUrl||previous.sourceUrl,
   sourceSHA256:previous.supplementalFieldSources?.[field as ExactFamilyCareKey]?.sourcePageSHA256||previous.sourcePageSHA256},
 ]));
 return Object.freeze({...previous,
  publisher:row.publisher,publisherLicense:row.publisherRights,
  sourceUrl:row.sourceUrl,sourcePageSHA256:row.originalPageSHA256,
  sourceScope:'exact_species' as const,sourceReview:'pending' as const,
  publisherScientificName:row.catalogScientificName,sourceContextNote:row.careNote,
  values:Object.freeze({...row.values}),supplementalFieldSources:undefined,
  preservedFieldContexts:Object.freeze({...previous.preservedFieldContexts,...oldValues}),
  fieldAuthorityApproved:false,compatibilityEligible:false,
 });
};
/** Batch-25 source-only provenance: never promote into reviewed fields or T2. */
const attachNext25SourceOnlyCandidate = (ref:HouseholdSourceOnlyReference):HouseholdSourceOnlyReference => {
  const existing=sourceOnlyNext25Batch20261211[ref.speciesId] || sourceOnlyNext25GapRound220261211[ref.speciesId];
  const additional=unheldPending25Care20261211[ref.speciesId];
  // Batch only supplies previously empty UI fields; preserve all older source facts.
  const prior=existing && additional ? Object.freeze({
    ...existing,
    fields:Object.freeze([
      ...existing.fields.filter(f=>!additional.fields.some(next=>next.field===f.field)),
      ...additional.fields,
    ]),
  }) : existing || additional;
  const recovered=(next25HouseholdSourceRecovery20261211 as Readonly<Record<string,Next25HouseholdCareCandidate>>)[ref.speciesId];  // A recovery replaces the earlier same-field *candidate*, never the reviewed
  // facts, other source projections, or compatibility rules.
  const earlier=prior && recovered ? Object.freeze({
    ...prior,
    evidenceScope:recovered.evidenceScope,
    fields:Object.freeze([
      ...prior.fields.filter(item=>!recovered.fields.some(next=>next.field===item.field)),
      ...recovered.fields,
    ]),
  }) : prior || recovered;
  const late=late188UnheldCareCandidates[ref.speciesId];
  // New references were matched only against genuinely pending cards; retain
  // all previous candidates for the same fish, without changing reviewed facts.
  const candidateBeforePriority=earlier && late ? Object.freeze({
    ...earlier,
    fields:Object.freeze([
      ...earlier.fields.filter(item=>!late.fields.some(next=>next.field===item.field)),
      ...late.fields,
    ]),
  }) : earlier || late;
  const priority=priority80UnheldSourceCandidates20261212[ref.speciesId];
  const alreadyPrioritized=candidateBeforePriority && priority ? Object.freeze({
    ...candidateBeforePriority,
    fields:Object.freeze([
      ...candidateBeforePriority.fields.filter(item=>!priority.fields.some(next=>next.field===item.field)),
      ...priority.fields,
    ]),
  }) : candidateBeforePriority || priority;
  // Preserve independently completed priority batch. Only add fields unique
  // to this archived-source batch, never overwrite its published QA facts.
  const proposed=priorityGap80Unheld18[ref.speciesId];
  const addFields=(proposed?.fields??[]).filter(f=>
    !priority?.fields.some(previous=>previous.field===f.field));
  const candidateBeforeRemaining=addFields.length ? Object.freeze({
    ...(alreadyPrioritized || proposed),
    fields:Object.freeze([
      ...(alreadyPrioritized?.fields??[]).filter(f=>!addFields.some(extra=>extra.field===f.field)),
      ...addFields,
    ]),
  }) : alreadyPrioritized;
  // Include only genuinely blank cards from the original/hybrid family
  // source batch. Pre-existing references remain authoritative in this layer.
  const remainingCare=remaining40UnheldFiveCare[ref.speciesId];
  const newCare=(remainingCare?.fields??[]).filter(f=>
    !candidateBeforeRemaining?.fields.some(existing=>existing.field===f.field));
  const candidate=newCare.length ? Object.freeze({
    ...(candidateBeforeRemaining || remainingCare),
    fields:Object.freeze([...(candidateBeforeRemaining?.fields??[]),...newCare]),
  }) : candidateBeforeRemaining;
  if (!candidate || candidate.sourceReview!=='pending' ||      candidate.fieldAuthorityApproved!==false || candidate.compatibilityEligible!==false) return ref;  const baseName=ref.scientificName.trim().toLowerCase();
  const catalogName=candidate.catalogScientificName.trim().toLowerCase();
  if (!baseName || !(catalogName===baseName || catalogName.startsWith(baseName+' var.'))) return ref;
  if (candidate.fields.some(field=>
       field.fieldAuthorityApproved!==false || field.compatibilityEligible!==false ||
       field.sourceReview!=='pending' || !field.sourceUrl.startsWith('https://') ||
       !/^[a-f0-9]{64}$/.test(field.sourcePageSHA256))) return ref;
  return Object.freeze({...ref, next25SourceOnlyCandidate:candidate});
};
/** SHA-matched original-species care can be shown as identity-pending atlas context only. */
const attachHeldOriginalCareCandidate = (ref:HouseholdSourceOnlyReference):HouseholdSourceOnlyReference => {
  const catalog=heldOriginalCareExpectedCatalog as Readonly<Record<string,{catalogScientificName:string;expectedRefTaxon:string}>>;
  const meta=(heldOriginalCareExpectedCatalog as Readonly<Record<string,{catalogScientificName:string;expectedRefTaxon:string}>>)[ref.speciesId] ||
    heldNext28ExpectedCatalog[ref.speciesId] || heldFresh21ExpectedCatalog[ref.speciesId] ||
    heldDomesticTradeExpectedCatalog[ref.speciesId] || priority80HeldExpectedCatalog20261212[ref.speciesId];
  const previous=heldOriginalSpeciesCareBatch21[ref.speciesId] ||
    heldOriginalSpeciesCareBatch28[ref.speciesId] || heldOriginalSpeciesCareFresh21[ref.speciesId];
  const additional=late188HeldCareUpdates[ref.speciesId];
  const earlier=previous && additional ? Object.freeze({
    ...previous,
    fields:Object.freeze([
      ...previous.fields.filter(item=>!additional.fields.some(next=>next.field===item.field)),
      ...additional.fields,
    ]),
  }) : previous || additional || heldDomesticTradeCareReferences[ref.speciesId];
  const priority=priority80HeldSourceCandidates20261212[ref.speciesId];
  const alreadyPrioritized=earlier && priority ? Object.freeze({
    ...earlier,
    fields:Object.freeze([
      ...earlier.fields.filter(item=>!priority.fields.some(next=>next.field===item.field)),
      ...priority.fields,
    ]),
  }) : earlier || priority;
  const proposed=priorityGap80Held18[ref.speciesId];
  const addFields=(proposed?.fields??[]).filter(f=>
    !priority?.fields.some(previous=>previous.field===f.field));
  const candidateBeforeDirectMorph=addFields.length ? Object.freeze({
    ...(alreadyPrioritized || proposed),
    fields:Object.freeze([
      ...(alreadyPrioritized?.fields??[]).filter(f=>!addFields.some(extra=>extra.field===f.field)),
      ...addFields,
    ]),
  }) : alreadyPrioritized;
  // Read-only field supplements from direct King Kong care / named Leopoldi
  // varieties. Never clobber an already verified field or lift identity holds.
  const directMorph=morphDirectCareHeld3[ref.speciesId];
  const directFacts=(directMorph?.fields??[]).filter(field=>
    !candidateBeforeDirectMorph?.fields.some(existing=>existing.field===field.field));
  const candidateBeforeRemaining=directFacts.length ? Object.freeze({
    ...(candidateBeforeDirectMorph || directMorph),
    fields:Object.freeze([...(candidateBeforeDirectMorph?.fields??[]),...directFacts]),
  }) : candidateBeforeDirectMorph;
  const remainingCare=remaining40HeldFiveCare[ref.speciesId];
  const newCare=(remainingCare?.fields??[]).filter(f=>
    !candidateBeforeRemaining?.fields.some(existing=>existing.field===f.field));
  const candidate=newCare.length ? Object.freeze({
    ...(candidateBeforeRemaining || remainingCare),
    // A directly named trade form must retain the trade-context label even
    // when previous fields came from the original species. Never lift HOLD.
    evidenceScope:remainingCare?.evidenceScope==='identity_held_domestic_trade_context'
      ? remainingCare.evidenceScope
      : (candidateBeforeRemaining || remainingCare).evidenceScope,
    fields:Object.freeze([...(candidateBeforeRemaining?.fields??[]),...newCare]),
  }) : candidateBeforeRemaining;
  if (!meta || !candidate || ref.sourceReview==='insufficient' ||
      ref.fieldAuthorityApproved!==false || ref.compatibilityEligible!==false ||      candidate.sourceReview!=='pending' || candidate.fieldAuthorityApproved!==false ||      candidate.compatibilityEligible!==false ||
      candidate.catalogScientificName!==meta.catalogScientificName ||
      ref.scientificName.trim().toLowerCase()!==meta.expectedRefTaxon.toLowerCase() ||
      !(['identity_held_original_species_context','identity_held_domestic_trade_context'] as string[]).includes(candidate.evidenceScope) ||      !candidate.fields.length || candidate.fields.some(f=>
        f.fieldAuthorityApproved!==false || f.compatibilityEligible!==false ||
        f.sourceReview!=='pending' || f.sourceScope!=='original_species_or_related_form_context' ||
        !f.sourceUrl.startsWith('https://') || !/^[a-f0-9]{64}$/.test(f.sourcePageSHA256))) return ref;
  return Object.freeze({...ref,heldOriginalCareCandidate:candidate});
};
/** Current-source, household reference-only shoaling facts, 2026-12-14.
 * Individual original pages were fetched with HTTP 200 and SHA-256 archived
 * in evals/AQUA_T1_SEVEN_SOCIAL_REFERENCE_REFRESH_20261214.json.
 * No scientific approval, T2 input, or new minimum-stocking rule.
 */
const refreshedSocialSourceFacts20261214 = Object.freeze({
  sp_0053: { scientificName:'Corydoras pygmaeus', publisherTaxon:'Gastrodermus pygmaeus',
    old:'来源要求同类群养，但未给具体最少尾数',
    value:'同种建议至少6尾，来源更推荐10尾以上；需有足够水体与躲藏空间（来源参考，非入缸硬下限）',
    publisher:'Seriously Fish',url:'https://www.seriouslyfish.com/species/gastrodermus-pygmaeus/',
    sha:'ddffe010cf3087cb98caee0dc575382d623f0f2c23669ea3abfa5d1d15e5029c' },
  sp_0443: { scientificName:'Corydoras panda', publisherTaxon:'Hoplisoma panda',
    old:'来源要求同类群养，但未给具体最少尾数',
    value:'同种建议至少6尾群养（来源参考，须结合鱼缸空间）',
    publisher:'Seriously Fish',url:'https://www.seriouslyfish.com/species/hoplisoma-panda/',
    sha:'ff35c4e2b097c250d513f453edac7f0a39607db1c2c389ba48be0bab071b5107' },
  sp_0114: { scientificName:'Hyphessobrycon amandae', publisherTaxon:'Hyphessobrycon amandae',
    old:'需要同种结群；原来源未给固定最低数量',
    value:'来源建议至少6尾、常以6–10尾为一群；数量还需结合缸容与同缸鱼',
    publisher:'Aquarium Co-Op',url:'https://www.aquariumcoop.com/blogs/aquarium/ember-tetra',
    sha:'a7b196ec9d777ed6eb7aa84c02aeaa2d6c40b9fb413be53f18d6b68504a794e6' },
  sp_0469: { scientificName:'Hyphessobrycon amandae', publisherTaxon:'Hyphessobrycon amandae',
    old:'来源要求同类群养，但未给具体最少尾数',
    value:'来源建议至少6尾、常以6–10尾为一群；数量还需结合缸容与同缸鱼',
    publisher:'Aquarium Co-Op',url:'https://www.aquariumcoop.com/blogs/aquarium/ember-tetra',
    sha:'a7b196ec9d777ed6eb7aa84c02aeaa2d6c40b9fb413be53f18d6b68504a794e6' },
  sp_0061: { scientificName:'Semaprochilodus insignis', publisherTaxon:'Semaprochilodus insignis',
    old:'需要同种结群；原来源未给固定最低数量；同种争斗风险，需大水体',
    value:'只在足够大型鱼缸中考虑同种至少6尾群养；小群易互斗，空间不足宜独养（来源参考）',
    publisher:'Seriously Fish',url:'https://www.seriouslyfish.com/species/semaprochilodus-insignis/',
    sha:'4fb90b411393b40ed2cab82da8f49dbfe01efa8c5ec06bf4b4c0a72efdc0df62' },
  sp_0137: { scientificName:'Semaprochilodus insignis', publisherTaxon:'Semaprochilodus insignis',
    old:'需要同种结群；原来源未给固定最低数量；同种争斗风险，需大水体',
    value:'只在足够大型鱼缸中考虑同种至少6尾群养；小群易互斗，空间不足宜独养（来源参考）',
    publisher:'Seriously Fish',url:'https://www.seriouslyfish.com/species/semaprochilodus-insignis/',
    sha:'4fb90b411393b40ed2cab82da8f49dbfe01efa8c5ec06bf4b4c0a72efdc0df62' },
  sp_0107: { scientificName:'Semaprochilodus taeniurus', publisherTaxon:'Semaprochilodus taeniurus',
    old:'需要同种结群；原来源未给固定最低数量；同种争斗风险，需大水体',
    value:'足够大型鱼缸才考虑同种至少6尾群养；少量同类易互斗，空间不足宜独立规划缸位（来源参考）',
    publisher:'Seriously Fish',url:'https://www.seriouslyfish.com/species/semaprochilodus-taeniurus/',
    sha:'33c379fa7499578455c8d149f86b073a1c55151a6be72d1c1166845d7d457b6c' },
} as const);

const withRefreshedSocialCare20261214 = (ref:HouseholdSourceOnlyReference):HouseholdSourceOnlyReference => {
  const found = refreshedSocialSourceFacts20261214[ref.speciesId as keyof typeof refreshedSocialSourceFacts20261214];
  if (!found || ref.sourceScope !== 'exact_species' ||
      ref.scientificName !== found.scientificName ||
      (ref.publisherScientificName || ref.scientificName) !== found.publisherTaxon ||
      ref.values.group_size !== found.old ||
      ref.sourceReview !== 'pending' ||
      ref.fieldAuthorityApproved !== false || ref.compatibilityEligible !== false ||
      !found.url.startsWith('https://') || !/^[a-f0-9]{64}$/.test(found.sha)) return ref;
  return Object.freeze({
    ...ref,
    values:Object.freeze({...ref.values,group_size:found.value}),
    supplementalFieldSources:Object.freeze({
      ...ref.supplementalFieldSources,
      group_size:Object.freeze({
        publisher:found.publisher,sourceUrl:found.url,sourcePageSHA256:found.sha,
        sourceScope:'exact_species' as const,sourceReview:'pending' as const,
      }),
    }),
    fieldAuthorityApproved:false as const,compatibilityEligible:false as const,
  });
};
export const getHouseholdSourceOnlyBatchReference = (speciesId: string): HouseholdSourceOnlyReference | null => {
  const specialUnheldContext=speciesId==='sp_0173'
    ? salminusGoldenDoradoBaseOnly : getUnheldVarietyParentContext(speciesId);
  if(specialUnheldContext)return attachHeldOriginalCareCandidate(attachNext25SourceOnlyCandidate(specialUnheldContext));
  const exact = getDirectHouseholdSourceOnlyReference(speciesId);
  if (exact) {
    const enriched = withExactFamilyCareEvidence(withPriorityVarietyCareEvidence(withDocumentedCultivarParentContext(withHouseholdCareContextUpgrades(withOpenCarePublisherReferences(withVerifiedFishBaseReportedEnvironment(withScleropagesOriginalGH(withSeparateSeriouslyFishGH(withArchivedTankmateSocialFacts(withVerifiedTankmateExactScope(exact))))))))));
    return attachHeldOriginalCareCandidate(attachNext25SourceOnlyCandidate(withRefreshedSocialCare20261214(enriched)));
  }
  // Only explicitly verified identity-held IDs from the approved source-only
  // batches can receive a local atlas shell. The identity lock remains active.
  const nextMeta=(heldNext28ExpectedCatalog as Readonly<Record<string,{catalogScientificName:string;expectedRefTaxon:string}>>)[speciesId] || (heldFresh21ExpectedCatalog as Readonly<Record<string,{catalogScientificName:string;expectedRefTaxon:string}>>)[speciesId];
  const nextCandidate=heldOriginalSpeciesCareBatch28[speciesId] || heldOriginalSpeciesCareFresh21[speciesId];  if(nextMeta && nextCandidate && nextCandidate.catalogScientificName===nextMeta.catalogScientificName &&
     nextCandidate.fieldAuthorityApproved===false && nextCandidate.compatibilityEligible===false &&
     nextCandidate.sourceReview==='pending' && nextCandidate.fields.length>0){
    const original=nextCandidate.fields[0];
    const consistent=['Seriously Fish','DSS Aquatics','Lotix Nature'].includes(original.publisher) &&
      original.sourceUrl.startsWith('https://') && /^[a-f0-9]{64}$/.test(original.sourcePageSHA256) &&      nextCandidate.fields.every(f=>f.sourceUrl===original.sourceUrl && f.sourcePageSHA256===original.sourcePageSHA256 &&
        f.fieldAuthorityApproved===false && f.compatibilityEligible===false && f.sourceReview==='pending');
    if(consistent){
      const sourceOnly=Object.freeze({
        speciesId,scientificName:nextMeta.expectedRefTaxon,
        sourceUrl:original.sourceUrl,sourcePageSHA256:original.sourcePageSHA256,
        sourceReview:'pending' as const,
        publisher:original.publisher==='DSS Aquatics' ? 'DSS Aquatics' as const :
          original.publisher==='Lotix Nature' ? 'Lotix Nature' as const : 'Seriously Fish' as const,
        publisherLicense:'RIGHTS_NOT_ASSERTED_FACTS_ONLY' as const,        sourceScope:'base_species_only' as const,
        sourceContextNote:'目录身份待核，仅展示原种参考；不用于品系身份与混养结论。',
        fieldAuthorityApproved:false as const,compatibilityEligible:false as const,
        values:Object.freeze({}),
      });
      const attached=attachHeldOriginalCareCandidate(sourceOnly);
      // sp_0374 has an independently attributed Short Body Oscar trade-size
      // excerpt alongside six original-species fields. Keep both candidates
      // source-only; do not weaken the identity or compatibility hold.
      return attached.heldOriginalCareCandidate
        ? (speciesId === 'sp_0374' ? attachNext25SourceOnlyCandidate(attached) : attached)
        : null;
    }
  }
  const baseId = existingVarietyBaseContext[speciesId] || (priorityVarietyCareRows[speciesId]?.family==='guppy' ? 'sp_0436' : undefined);
  if (!baseId || baseId === speciesId) return null;  // Inherit the CURRENT source projection, not stale un-enriched bySpecies rows.
  // All original-species facts are contextual only, never variety-specific approval.
  const base = getHouseholdSourceOnlyBatchReference(baseId);
  const originalBase = getDirectHouseholdSourceOnlyReference(baseId);
  const exactPublisherSpecies = base?.sourceScope === 'exact_species';
  const archivedPublisherBase = base?.sourceScope === undefined && base.publisher === 'TankmateChecker'
    && archivedTankmateBaseTaxa[baseId] === base.scientificName;
  if (!base || base.sourceReview === 'insufficient' || !(exactPublisherSpecies || archivedPublisherBase) ||
      !/^[a-f0-9]{64}$/.test(base.sourcePageSHA256)) return null;
  // Reconstruct the former original-species-only projection for legacy fields,
  // including Scleropages variety GH; never rewrite previously displayed data.
  const formerVariety = originalBase && withScleropagesOriginalGH(Object.freeze({
    ...originalBase, speciesId, sourceScope:'base_species_only' as const,
  }));
  const sourceFields = {
    ...Object.fromEntries(Object.entries(base.supplementalFieldSources??{}).map(([field,src])=>[
      field,{...src,sourceScope:'base_species_only' as const},
    ])),
    ...(scleropagesOriginalGhSpeciesIds.has(speciesId) ? formerVariety?.supplementalFieldSources : {}),
  };
  const enriched = withPriorityVarietyCareEvidence(withDocumentedCultivarParentContext(withOpenCarePublisherReferences(Object.freeze({
    ...base,
    // A variety never inherits a parent's superseded exact-species history.    preservedFieldContexts: undefined,
    speciesId,
    sourceScope: 'base_species_only',
    supplementalFieldSources: sourceFields,
    // Old base fields must remain byte-for-byte stable. Only NEW inherited
    // publisher fields receive an explicit source-only original-species caveat.
    values: Object.freeze(Object.fromEntries(Object.entries(base.values).map(([field, value]) => [
      field, formerVariety?.values[field as keyof typeof formerVariety.values] ??
        `原种参考：${value}（改良品系适用性未核实）`,
    ]))),
    sourceContextNote: '仅为原种专业来源的养护背景。改良品系成体大小、水质、缸体、群游与行为均未获单独验证，不可视为当前品系适宜阈值或混养许可。',
    fieldAuthorityApproved: false,
    compatibilityEligible: false,
  }))));
  return attachHeldOriginalCareCandidate(attachNext25SourceOnlyCandidate(enriched));};
export const SOURCE_ONLY_BATCH33_COVERAGE=Object.freeze({speciesCount:33,fieldClaims:132,unapproved:true,compatibilityEligible:false});