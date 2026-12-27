import type { CatalogEvidenceSource } from '../../packages/contracts/src';
import { m2Existing48GhSourceCandidates } from './catalogReviewBatches/m2-reviewed-household-gh-existing48-drafts-20261210';
import { getPendingHouseholdSpeciesIdentityCandidate } from './catalogPendingHouseholdSpecies';
import { variantEvidencePhase2_17ProfileIds, variantEvidencePhase2_17Sources } from './catalogReviewBatches/variant-evidence-phase2-17';
import { variantEvidencePhase2_18ProfileIds, variantEvidencePhase2_18Sources } from './catalogReviewBatches/variant-evidence-phase2-18';
import { variantEvidencePhase2_19ProfileIds, variantEvidencePhase2_19Sources } from './catalogReviewBatches/variant-evidence-phase2-19';
import { variantEvidencePhase2_20ProfileIds, variantEvidencePhase2_20Sources } from './catalogReviewBatches/variant-evidence-phase2-20';

/**
 * Curated starting points for the first review batch.
 *
 * These records deliberately remain `draft`: a source page is not proof that
 * every field on a SpeciesProfile is supported. A reviewer must inspect the
 * page, select the fields it actually supports, and mark the citation as
 * reviewed before it can enter the runtime Catalog.
 */
const firstBatchFishBaseSources: Record<string, CatalogEvidenceSource> = {
  sp_0431: {
    id: 'catalog-fishbase-paracheirodon-innesi',
    title: 'Paracheirodon innesi (Neon tetra) species summary',
    publisher: 'FishBase',
    url: 'https://www.fishbase.org/summary/Paracheirodon-innesi.html',
    sourceType: 'curated_husbandry',
    reviewStatus: 'draft',
  },
  sp_0432: {
    id: 'catalog-fishbase-paracheirodon-axelrodi',
    title: 'Paracheirodon axelrodi (Cardinal tetra) species summary',
    publisher: 'FishBase',
    url: 'https://www.fishbase.org/summary/Paracheirodon-axelrodi.html',
    sourceType: 'curated_husbandry',
    reviewStatus: 'draft',
  },
  sp_0434: {
    id: 'catalog-fishbase-tanichthys-albonubes',
    title: 'Tanichthys albonubes (White cloud mountain minnow) species summary',
    publisher: 'FishBase',
    url: 'https://www.fishbase.se/summary/Tanichthys-albonubes.html',
    sourceType: 'curated_husbandry',
    reviewStatus: 'draft',
  },
  sp_0436: {
    id: 'catalog-fishbase-poecilia-reticulata',
    title: 'Poecilia reticulata (Guppy) species summary',
    publisher: 'FishBase',
    url: 'https://www.fishbase.se/summary/Poecilia-reticulata.html',
    sourceType: 'curated_husbandry',
    reviewStatus: 'draft',
  },
  sp_0435: {
    id: 'catalog-fishbase-danio-rerio',
    title: 'Danio rerio (Zebrafish) species summary',
    publisher: 'FishBase',
    url: 'https://www.fishbase.org/summary/Brachydanio_rerio.html',
    sourceType: 'curated_husbandry',
    reviewStatus: 'draft',
  },
  sp_0439: {
    id: 'catalog-fishbase-puntigrus-tetrazona',
    title: 'Puntigrus tetrazona (Tiger barb) species summary',
    publisher: 'FishBase',
    url: 'https://www.fishbase.org/summary/Puntigrus_tetrazona.html',
    sourceType: 'curated_husbandry',
    reviewStatus: 'draft',
  },
  sp_0010: {
    id: 'catalog-fishbase-gymnocorymbus-ternetzi',
    title: 'Gymnocorymbus ternetzi (Black tetra) species summary',
    publisher: 'FishBase',
    url: 'https://www.fishbase.org/summary/Gymnocorymbus-ternetzi',
    sourceType: 'curated_husbandry',
    reviewStatus: 'draft',
  },
  sp_0011: {
    id: 'catalog-fishbase-xiphophorus-maculatus',
    title: 'Xiphophorus maculatus (Platy) species summary',
    publisher: 'FishBase',
    url: 'https://www.fishbase.org/summary/Xiphophorus_maculatus.html',
    sourceType: 'curated_husbandry',
    reviewStatus: 'draft',
  },
  sp_0437: {
    id: 'catalog-fishbase-poecilia-sphenops',
    title: 'Poecilia sphenops (Molly) species summary',
    publisher: 'FishBase',
    url: 'https://www.fishbase.org/summary/4680',
    sourceType: 'curated_husbandry',
    reviewStatus: 'draft',
  },
  sp_0438: {
    id: 'catalog-fishbase-xiphophorus-hellerii',
    title: 'Xiphophorus hellerii (Green swordtail) species summary',
    publisher: 'FishBase',
    url: 'https://www.fishbase.org/Summary/Xiphophorus-hellerii',
    sourceType: 'curated_husbandry',
    reviewStatus: 'draft',
  },
};

/** P0 source leads, NOT fact approvals. These URLs were located in a
 * publication/source-scope review. A base taxon or generic diet statement
 * never authorizes a particular ornamental morph or live-prey verdict.
 * Publisher original SHA, independent field reviewer and variant bridge
 * approval are required before any candidate becomes reviewed. */
const bettaVariantBridgeCandidate: CatalogEvidenceSource={
 id:'risk-candidate-betta-splendens-morph-bridge-20261118',
 title:'Betta splendens: ornamental strains, territory and habitat (base taxon; variant bridge HOLD)',
 publisher:'Seriously Fish',
 url:'https://www.seriouslyfish.com/species/betta-splendens',
 sourceType:'curated_husbandry',reviewStatus:'draft',
};
const convictVariantBridgeCandidate: CatalogEvidenceSource={
 id:'risk-candidate-convict-morph-life-stage-20261118',
 title:'Convict cichlid ecological screening and juvenile vs adult territoriality (base taxon; morph HOLD)',
 publisher:'U.S. Fish and Wildlife Service',
 url:'https://www.fws.gov/sites/default/files/documents/2025-06/ecological-risk-screening-summary-convict-cichlid-june-2025.pdf',
 sourceType:'government',reviewStatus:'draft',
};
const l240TerritorialityCandidate: CatalogEvidenceSource={
 id:'risk-candidate-l240-samekind-territoriality-20261118',
 title:'L240 exact-object specialist care: own-kind territory, size and juvenile differences',
 publisher:'ScotCat',
 url:'https://www.scotcat.com/loricariidae/leporacanthicus_sp_l240.htm',
 sourceType:'curated_husbandry',reviewStatus:'draft',
};
/** Current first exact-variant review leads; these are citation candidates only,
 * not field approval or permission to inherit the base fish's care thresholds.
 * Primary JSE study is published in 2026; OATA guidance covers long-fin form. */
const longfinWhiteCloudSourceCandidates: CatalogEvidenceSource[]=[
  {
    id:'m2-longfin-white-cloud-jse-2026-genomic-identity',
    title:'2026 chromosome-level genomics of long-fin and golden Tanichthys albonubes strains (DOI:10.1111/jse.70042)',
    publisher:'Journal of Systematics and Evolution',
    url:'https://www.jse.ac.cn/EN/abstract/article/1674-4918/102660',
    sourceType:'peer_reviewed',reviewStatus:'draft',
  },
  {
    id:'m2-longfin-white-cloud-oata-2026-husbandry',
    title:'White cloud mountain minnow: long-finned variety and conspecific group care guidance',
    publisher:'Ornamental Aquatic Trade Association (OATA)',
    url:'https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-coldwater-fish/how-to-pick-and-look-after-fish-in-unheated-aquariums-tanks/',
    sourceType:'professional_association',reviewStatus:'draft',
  },
  {
    id:'m2-longfin-white-cloud-trade-object',
    title:'Commercial longfin white cloud mountain minnow (Tanichthys albonubes) trade object identity',
    publisher:'Aqua Imports',
    url:'https://www.aqua-imports.com/product/longfin-white-cloud-minnow/',
    sourceType:'curated_husbandry',reviewStatus:'draft',
  },
];
/** Two CC BY source-scoped citations already held in private Supabase.
 * They are not reviewed runtime sources until independent science + rights
 * authority and original publisher file SHA are both established.
 */
const glassCatfishSocialCandidates: CatalogEvidenceSource[]=[
  {
    id:'m2-ccby-gong2025-kryptopterus-schooling',
    title:'Kryptopterus vitreolus schooling under hypoxia, Gong et al. 2025, DOI 10.1088/1748-3190/ae17fd',
    publisher:'Bioinspiration & Biomimetics / Aberystwyth University',
    url:'https://research.aber.ac.uk/en/publications/running-on-empty-locomotor-compensation-preserves-fish-schooling-/',
    sourceType:'peer_reviewed',reviewStatus:'draft',
  },
  {
    id:'m2-ccby-smith2023-kryptopterus-welfare',
    title:'Fish Welfare in Public Aquariums and Zoological Collections, Smith 2023, DOI 10.3390/ani13162548',
    publisher:'Animals / MDPI',
    url:'https://www.mdpi.com/2076-2615/13/16/2548',
    sourceType:'peer_reviewed',reviewStatus:'draft',
  },
];
/** Commercially reusable experimental figure-source data from Zenodo, not
 * a formally reviewed husbandry group-size recommendation. */
const m2HerbertaxelrodiShoalingSources: CatalogEvidenceSource[] = [{
  id: 'm2-zenodo-17141691-h-herbertaxelrodi-shoaling',
  title: 'Puy et al. 2026: H. herbertaxelrodi shoaling habituation dataset (doi:10.5281/zenodo.17141691)',
  publisher: 'Zenodo / Communications Biology',
  url: 'https://zenodo.org/records/17141691',
  sourceType: 'peer_reviewed',
  reviewStatus: 'draft',
}];
/** Separately sourced home-aquarium guidance for the same exact taxon.
 * This is NOT the Zenodo research-observation citation and must not be
 * merged into its Field Authority usage scope or treated as a stocking minimum.
 * Publisher's own CC BY 4.0 claim and HTML SHA are only provisional evidence;
 * upstream provenance and independent scientific/record rights still HOLD. */
const m2TankmateCheckerBlackNeonCareSocial: CatalogEvidenceSource = {
  id: 'm2-tankmatechecker-2026-h-herbertaxelrodi-care-social',
  title: 'Hyphessobrycon herbertaxelrodi aquarium group-care suggestion (TankmateChecker, Nov 2026) — evidence pending',
  publisher: 'TankmateChecker',
  url: 'https://tankmatechecker.com/fish/black-neon-tetra/',
  sourceType: 'curated_husbandry', reviewStatus: 'draft',
};
/** Primary 1957 Beaufortia aquarium observation in a historical population
 * named Nannostomus beckfordi aripirangensis (ITIS TSN 163100:
 * invalid junior synonym of N. beckfordi). Naturalis explicitly states
 * CC BY 4.0. Adult males fought without recognized territories in an
 * 800-L mixed display; this does NOT mean all N. beckfordi are
 * nonterritorial or that an experimental count is a stocking minimum.
 * Kuenzer 1982 reports males holding territories in different
 * conspecific aquarium groups, so independent context review remains HOLD.
 * Source registration is draft only, with no Field Authority change. */
const m2Wickler1957BeckfordiTerritorialObservation: CatalogEvidenceSource = {
  id: 'm2-naturalis-beaufortia-1957-beckfordi-aripirangensis-territoriality',
  title: 'Wickler (1957), Beaufortia 6(75), 203-220: N. beckfordi aripirangensis aquarium male-fighting/territory observation',
  publisher: 'Naturalis Biodiversity Center / Beaufortia',
  url: 'https://repository.naturalis.nl/pub/504704',
  sourceType: 'peer_reviewed',
  reviewStatus: 'draft',
};
/** Accessible original zoo husbandry source; record-level reuse and science approval still HOLD. */
const m2BanggaiHusbandrySource: CatalogEvidenceSource = {
  id: 'm2-abwak-2008-banggai-conspecific-pair-aggression',
  title: 'Apogonidae TAG 2008 Banggai Cardinalfish husbandry: conspecific pair aggression',
  publisher: 'Apogonidae Taxon Advisory Group / Artis Royal Zoo',
  url: 'https://abwak.org/wp-content/uploads/2020/06/Banggai-Cardinalfish-2008.pdf',
  sourceType: 'professional_association',
  reviewStatus: 'draft',
};
/** Independently authored practical breeding manual, hosted in NOAA library.
 * Public text checked, but Mac original PDF download SSL timed out; SHA,
 * explicit reuse permission and independent review remain unverified. */
const m2BanggaiHawaiiSeaGrantCorroboration: CatalogEvidenceSource = {
  id: 'm2-hawaii-seagrant-2005-banggai-pair-social-aggression-corroboration',
  title: 'Hopkins, Ako & Tamaru 2005: Production of Banggai Cardinalfish in Hawaii, pp. 5-6',
  publisher: 'University of Hawaii Sea Grant / NOAA Library',
  url: 'https://repository.library.noaa.gov/view/noaa/41164/noaa_41164_DS1.pdf',
  sourceType: 'curated_husbandry',
  reviewStatus: 'draft',
};
/** Primary open-license article supports wild migratory grouping only; no household care threshold. */
const m2SemaprochilodusWildShoalSource: CatalogEvidenceSource = {
  id: 'm2-peerj-15503-semaprochilodus-wild-shoal',
  title: 'Nunes et al. 2023: Semaprochilodus insignis Amazon population genetics and migratory schools (PeerJ 11:e15503)',
  publisher: 'PeerJ / NCBI PMC full-text mirror',
  url: 'https://peerj.com/articles/15503/',
  sourceType: 'peer_reviewed',
  reviewStatus: 'draft',
};
/** CC BY 4.0 peer-reviewed captive-aquarium context; cannot infer stocking minima. */
const m2SphaerichthysCaptiveAquariumSource: CatalogEvidenceSource = {
  id: 'm2-springer-2024-sphaerichthys-captive-breeding',
  title: 'Zworykin et al. 2024: Sphaerichthys osphromenoides captive aquarium spawning observations, DOI 10.1007/s10641-024-01530-5',
  publisher: 'Springer Nature / Environmental Biology of Fishes',
  url: 'https://link.springer.com/article/10.1007/s10641-024-01530-5',
  sourceType: 'peer_reviewed',
  reviewStatus: 'draft',
};
/** CC BY 4.0 own-care-data publication; science and upstream origin not yet signed. */
const m2TankmateCheckerBeckfordiCareGroup:CatalogEvidenceSource = {
  id: 'm2-tankmatechecker-2026-nannostomus-beckfordi-social',
  title: 'Nannostomus beckfordi: practical aquarium group of 6+ (TankmateChecker, November 2026)',
  publisher: 'TankmateChecker',
  url: 'https://tankmatechecker.com/fish/pencilfish/',
  sourceType: 'curated_husbandry',
  reviewStatus: 'draft',
};
/** New corroboration candidate for existing sp_0458 review; never replace its 2 PDFs. */
const m2TankmateCheckerGlassCatfishCareGroup:CatalogEvidenceSource = {
  id: 'm2-tankmatechecker-2026-kryptopterus-vitreolus-social',
  title: 'Kryptopterus vitreolus: aquarium groups of 6+, practical guidance (TankmateChecker, November 2026)',
  publisher: 'TankmateChecker',
  url: 'https://tankmatechecker.com/fish/glass-catfish/',
  sourceType: 'curated_husbandry',
  reviewStatus: 'draft',
};
/** Self-authored CC0 editorial husbandry, distinct from CC0 taxonomy or reviewed science. */
const m2AquariumHqCc0SocialCareSources: Record<string, CatalogEvidenceSource> = {
  sp_0106: {
    id: 'm2-aquariumhq-cc0-202608-rope-fish-social',
    title: 'Erpetoichthys calabaricus captive social group 2, AquariumHQ editorial care record (Aug 2026)',
    publisher: 'AquariumHQ (CC0 own husbandry synthesis)',
    url: 'https://aquariumhq.app/fish/rope-fish',
    sourceType: 'curated_husbandry', reviewStatus: 'draft',
  },
  sp_0134: {
    id: 'm2-aquariumhq-cc0-202608-threadfin-rainbowfish-social',
    title: 'Iriatherina werneri captive shoaling group 8, AquariumHQ editorial care record (Aug 2026)',
    publisher: 'AquariumHQ (CC0 own husbandry synthesis)',
    url: 'https://aquariumhq.app/fish/threadfin-rainbowfish',
    sourceType: 'curated_husbandry', reviewStatus: 'draft',
  },
  sp_0472: {
    id: 'm2-aquariumhq-cc0-202608-penguin-tetra-social',
    title: 'Thayeria boehlkei captive shoaling group 6 (better 8+), AquariumHQ editorial care record (Aug 2026)',
    publisher: 'AquariumHQ (CC0 own husbandry synthesis)',
    url: 'https://aquariumhq.app/fish/penguin-tetra',
    sourceType: 'curated_husbandry', reviewStatus: 'draft',
  },
};

/** Existing exact-species snapshot only. Household science and upstream rights
 * are pending independent Reviewer and Field Authority; no approval implied. */
const m2HomeCardinalPhCareSource:CatalogEvidenceSource = {
  id:'m2-tankmatechecker-2026-paracheirodon-axelrodi-household-ph',
  title:'Paracheirodon axelrodi household pH 4.6–7 (draft, Nov 2026)',
  publisher:'TankmateChecker (claimed own-table CC BY 4.0; upstream rights HOLD)',
  url:'https://tankmatechecker.com/fish/cardinal-tetra/',
  sourceType:'curated_husbandry', reviewStatus:'draft',
};

/** Own CC0 editorial GH field claimed by AquariumHQ, original Mac HTML429;
 * never use the claim to skip record-level rights and science review. */
const m2HomeCc0GhCandidates:Record<string,CatalogEvidenceSource> = {
 sp_0431:{
  id:'m2-aquariumhq-cc0-202608-paracheirodon-innesi-gh',
  title:'Paracheirodon innesi aquarium GH 1–10 dGH (unverified editorial candidate)',
  publisher:'AquariumHQ (own CC0 husbandry synthesis; original record HOLD)',
  url:'https://aquariumhq.app/fish/neon-tetra',
  sourceType:'curated_husbandry', reviewStatus:'draft',
 },
 sp_0433:{
  id:'m2-aquariumhq-cc0-202608-hemigrammus-rhodostomus-gh',
  title:'Hemigrammus rhodostomus aquarium GH 1–8 dGH (unverified editorial candidate)',
  publisher:'AquariumHQ (own CC0 husbandry synthesis; original record HOLD)',
  url:'https://aquariumhq.app/fish/rummy-nose-tetra',
  sourceType:'curated_husbandry', reviewStatus:'draft',
 },
};

const priorityRiskCandidates:Record<string,CatalogEvidenceSource[]>={
 sp_0431:[m2HomeCc0GhCandidates.sp_0431],
 sp_0433:[m2HomeCc0GhCandidates.sp_0433],
 sp_0432:[m2HomeCardinalPhCareSource],
 sp_0172:longfinWhiteCloudSourceCandidates,
 sp_0259:[bettaVariantBridgeCandidate],
 sp_0260:[bettaVariantBridgeCandidate],
 sp_0147:[convictVariantBridgeCandidate],
 sp_0148:[convictVariantBridgeCandidate],
 sp_0201:[l240TerritorialityCandidate],
 sp_0025:[m2BanggaiHusbandrySource,m2BanggaiHawaiiSeaGrantCorroboration], sp_0458:[...glassCatfishSocialCandidates,m2TankmateCheckerGlassCatfishCareGroup],
 sp_0470:[...m2HerbertaxelrodiShoalingSources,m2TankmateCheckerBlackNeonCareSocial],
 sp_0061:[m2SemaprochilodusWildShoalSource],
 sp_0060:[m2SphaerichthysCaptiveAquariumSource],
 sp_0473:[m2TankmateCheckerBeckfordiCareGroup,m2Wickler1957BeckfordiTerritorialObservation],
 sp_0106:[m2AquariumHqCc0SocialCareSources.sp_0106],
 sp_0134:[m2AquariumHqCc0SocialCareSources.sp_0134],
 sp_0472:[m2AquariumHqCc0SocialCareSources.sp_0472],
 sp_0135:[
   {id:'m2-focus9-gbif-2411765-pseudomugil-furcatus-identity-20261206',
    title:'Pseudomugil furcatus exact accepted GBIF species (usageKey 2411765; archived 2026-11-18, identity draft)',
    publisher:'GBIF Backbone Taxonomy (CC BY 4.0; attribution required)',
    url:'https://www.gbif.org/species/2411765',
    sourceType:'professional_association',reviewStatus:'draft'},
   {id:'m2-focus9-aquariumcoop-pseudomugil-furcatus-household-behavior-20261206',
    title:'Pseudomugil furcatus captive social group and male-display observations (private SHA verified; science and article rights pending)',
    publisher:'Aquarium Co-Op',
    url:'https://www.aquariumcoop.com/blogs/aquarium/forktail-rainbowfish',
    sourceType:'curated_husbandry',reviewStatus:'draft'},
 ],
 sp_0467:[
   {id:'m2-focus9-gbif-2354646-hyphessobrycon-megalopterus-identity-20261206',
    title:'Hyphessobrycon megalopterus exact accepted GBIF species (usageKey 2354646; archived 2026-11-18, identity draft)',
    publisher:'GBIF Backbone Taxonomy (CC BY 4.0; attribution required)',
    url:'https://www.gbif.org/species/2354646',
    sourceType:'professional_association',reviewStatus:'draft'},
   {id:'m2-focus9-aquaticcommunity-h-megalopterus-household-behavior-20261206',
    title:'Hyphessobrycon megalopterus captive group and male territorial observations (private SHA verified; science and article rights pending)',
    publisher:'Aquatic Community',
    url:'https://www.aquaticcommunity.com/tetrafish/blackphantomtetra.php',
    sourceType:'curated_husbandry',reviewStatus:'draft'},
 ],
 sp_0113:[
   {id:'m2-focus9-gbif-2348780-epiplatys-annulatus-identity-20261206',
    title:'Epiplatys annulatus exact accepted GBIF species (usageKey 2348780; archived 2026-11-18, identity draft)',
    publisher:'GBIF Backbone Taxonomy (CC BY 4.0; attribution required)',
    url:'https://www.gbif.org/species/2348780',
    sourceType:'professional_association',reviewStatus:'draft'},
   {id:'m2-focus9-practicalfishkeeping-epiplatys-annulatus-behavior-20261206',
    title:'Epiplatys annulatus captive group and male courtship territories (private SHA verified; science and article rights pending)',
    publisher:'Practical Fishkeeping',
    url:'https://www.practicalfishkeeping.co.uk/features/clown-killifish-a-tiny-jewel-for-planted-nano-tanks/',
    sourceType:'curated_husbandry',reviewStatus:'draft'},
 ],

};

const reviewedVariantSourcesBySpecies = new Map<string, CatalogEvidenceSource[]>();
for (const speciesId of variantEvidencePhase2_17ProfileIds) {
  reviewedVariantSourcesBySpecies.set(speciesId, Object.values(variantEvidencePhase2_17Sources));
}
for (const speciesId of variantEvidencePhase2_18ProfileIds) {
  reviewedVariantSourcesBySpecies.set(speciesId, [
    ...(reviewedVariantSourcesBySpecies.get(speciesId) ?? []),
    ...Object.values(variantEvidencePhase2_18Sources),
  ]);
}
for (const speciesId of variantEvidencePhase2_19ProfileIds) {
  reviewedVariantSourcesBySpecies.set(speciesId, [
    ...(reviewedVariantSourcesBySpecies.get(speciesId) ?? []),
    ...Object.values(variantEvidencePhase2_19Sources),
  ]);
}
for (const speciesId of variantEvidencePhase2_20ProfileIds) {
  reviewedVariantSourcesBySpecies.set(speciesId, [
    ...(reviewedVariantSourcesBySpecies.get(speciesId) ?? []),
    ...Object.values(variantEvidencePhase2_20Sources),
  ]);
}

export const getCatalogReviewSourceCandidates = (speciesId: string): CatalogEvidenceSource[] => {
  const source = firstBatchFishBaseSources[speciesId];
  const pendingIdentity = getPendingHouseholdSpeciesIdentityCandidate(speciesId);
  return [
    ...(source ? [source] : []),
    ...(m2Existing48GhSourceCandidates[speciesId] ?? []),
    ...(priorityRiskCandidates[speciesId] ?? []),
    ...(reviewedVariantSourcesBySpecies.get(speciesId) ?? []),
    ...(pendingIdentity?.identitySourceCandidates ?? []),
  ];
};

export const catalogReviewSourceCandidateIds = Object.values(firstBatchFishBaseSources)
  .map(source => source.id);
