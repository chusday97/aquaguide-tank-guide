import type { CatalogEvidenceSource } from '../../../packages/contracts/src';
import type { CatalogFieldReview } from '../catalogFieldReviews';

const reviewedAt = '2026-10-26T23:28:00+08:00';

export const identityCorrectionsPhase2_25Sources = {
  catfishStudyGroupL240Galaxias: {
    id: 'phase2-25-csg-leporacanthicus-galaxias-l240',
    title: 'Focus on the diversity, care and breeding of vampire plecos (Loricariidae: Leporacanthicus)',
    publisher: 'Journal of the Catfish Study Group',
    url: 'https://www.planetcatfish.com/media/csg_journal/2015_2.pdf',
    sourceType: 'professional_association',
    reviewStatus: 'reviewed',
  },
  eschmeyerLeporacanthicusGalaxias: {
    id: 'phase2-25-eschmeyer-leporacanthicus-galaxias',
    title: 'Leporacanthicus galaxias — Eschmeyer’s Catalog of Fishes',
    publisher: 'California Academy of Sciences',
    url: 'https://researcharchive.calacademy.org/research/ichthyology/catalog/fishcatget.asp?spid=57300',
    sourceType: 'professional_association',
    reviewStatus: 'reviewed',
  },
  fishBaseLeporacanthicusGalaxias: {
    id: 'phase2-25-fishbase-leporacanthicus-galaxias',
    title: 'Leporacanthicus galaxias species summary',
    publisher: 'FishBase',
    url: 'https://fishbase.se/summary/SpeciesSummary.php?id=54655&lang=English',
    sourceType: 'professional_association',
    reviewStatus: 'reviewed',
  },
} satisfies Record<string, CatalogEvidenceSource>;

const identityCitationIds = [
  identityCorrectionsPhase2_25Sources.catfishStudyGroupL240Galaxias.id,
  identityCorrectionsPhase2_25Sources.eschmeyerLeporacanthicusGalaxias.id,
];
const husbandryCitationIds = [identityCorrectionsPhase2_25Sources.fishBaseLeporacanthicusGalaxias.id];

export const identityCorrectionsPhase2_25FieldReviews: CatalogFieldReview[] = [{
  speciesId: 'sp_0201',
  field: 'identity',
  proposedValue: {
    scientificName: 'Leporacanthicus galaxias',
    baseSpeciesKey: 'Leporacanthicus galaxias',
    variantKey: 'L240 / upper Orinoco form',
  },
  status: 'reviewed',
  resolution: 'supported',
  confidence: 'high',
  citationIds: identityCitationIds,
  conflictNotes: [
    'The Catfish Study Group review explicitly assigns L240 to upper-Orinoco forms of Leporacanthicus galaxias and separately labels captive L240 as L. galaxias.',
    'Eschmeyer’s Catalog of Fishes confirms Leporacanthicus galaxias as a currently valid species in the Orinoco River basin.',
    'This correction resolves identity only. It does not automatically validate or promote the legacy raw feeding, temperature, pH, tank-size, territoriality, or other husbandry fields for sp_0201.',
  ],
  reviewedAt,
}, {
  speciesId: 'sp_0201',
  field: 'water',
  proposedValue: 'freshwater',
  status: 'reviewed',
  resolution: 'supported',
  confidence: 'high',
  citationIds: husbandryCitationIds,
  conflictNotes: ['FishBase explicitly lists Leporacanthicus galaxias as freshwater. This is a separately reviewed field authority after identity resolution, not an inheritance from legacy raw data.'],
  reviewedAt,
}, {
  speciesId: 'sp_0201',
  field: 'temperature',
  proposedValue: { min: 22, max: 25 },
  status: 'reviewed',
  resolution: 'supported',
  confidence: 'high',
  citationIds: husbandryCitationIds,
  conflictNotes: ['FishBase lists 22–25°C for Leporacanthicus galaxias. The narrower direct FishBase range is used rather than the old raw catalog text.'],
  reviewedAt,
}, {
  speciesId: 'sp_0201',
  field: 'ph',
  proposedValue: { min: 6.2, max: 7.2 },
  status: 'reviewed',
  resolution: 'supported',
  confidence: 'high',
  citationIds: husbandryCitationIds,
  conflictNotes: ['FishBase lists pH 6.2–7.2 for Leporacanthicus galaxias.'],
  reviewedAt,
}, {
  speciesId: 'sp_0201',
  field: 'adult_size',
  proposedValue: { min: null, max: 21.1 },
  status: 'reviewed',
  resolution: 'supported',
  confidence: 'high',
  citationIds: husbandryCitationIds,
  conflictNotes: ['FishBase lists maximum length 21.1 cm SL for Leporacanthicus galaxias. This does not establish a minimum tank size by itself.'],
  reviewedAt,
}];

export const identityCorrectionsPhase2_25VerifiedSourceIds = Object.values(identityCorrectionsPhase2_25Sources).map(source => source.id);

export const resolvedCatalogIdentityCorrectionSpeciesIds = new Set(['sp_0201']);

// No catalog base object is used for automatic husbandry inheritance. L240 is
// accepted here as an exact L-number/locality form of the reviewed taxon only.
export const catalogIdentityCorrectionBaseSpeciesIds = {} as const;
