import type { CatalogEvidenceSource } from '../../../packages/contracts/src';
import type { CatalogFieldReview } from '../catalogFieldReviews';

const reviewedAt = '2026-10-25T13:00:00+09:00';

export const identityHoldsPhase2_24Sources = {
  seriouslyFishHerosEfasciatus: {
    id: 'seriouslyfish-heros-efasciatus-trade-boundary',
    title: 'Heros efasciatus (Severum)',
    publisher: 'Seriously Fish',
    url: 'https://www.seriouslyfish.com/species/heros-efasciatus',
    sourceType: 'curated_husbandry',
    reviewStatus: 'reviewed',
  },
} satisfies Record<string, CatalogEvidenceSource>;

export const identityHoldsPhase2_24FieldReviews: CatalogFieldReview[] = [{
  speciesId: 'sp_0056',
  field: 'identity',
  proposedValue: null,
  status: 'reviewed',
  resolution: 'unknown',
  confidence: 'unknown',
  citationIds: [
    'batch09-fishbase-heros-severus',
    identityHoldsPhase2_24Sources.seriouslyFishHerosEfasciatus.id,
  ],
  conflictNotes: [
    'FishBase supports Heros severus and the common name Severum, while Seriously Fish independently documents Heros efasciatus as an aquarium-trade Severum. The catalog object 菠萝鱼 therefore cannot be uniquely mapped from the current trade/common label and legacy scientificName alone.',
    'This later reviewed identity hold supersedes the earlier Batch09 direct Heros severus catalog-object assignment. Historical H. severus husbandry remains candidate-taxon evidence only until exact catalog provenance resolves this trade object.',
  ],
  reviewedAt,
}];

export const identityHoldsPhase2_24VerifiedSourceIds = Object.values(identityHoldsPhase2_24Sources)
  .map(source => source.id);
