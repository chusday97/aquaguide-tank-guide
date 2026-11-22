import type { CatalogEvidenceSource } from '../../packages/contracts/src';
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
const priorityRiskCandidates:Record<string,CatalogEvidenceSource[]>={
 sp_0259:[bettaVariantBridgeCandidate],
 sp_0260:[bettaVariantBridgeCandidate],
 sp_0147:[convictVariantBridgeCandidate],
 sp_0148:[convictVariantBridgeCandidate],
 sp_0201:[l240TerritorialityCandidate],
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
  return [
    ...(source ? [source] : []),
    ...(priorityRiskCandidates[speciesId] ?? []),
    ...(reviewedVariantSourcesBySpecies.get(speciesId) ?? []),
  ];
};

export const catalogReviewSourceCandidateIds = Object.values(firstBatchFishBaseSources)
  .map(source => source.id);
