import type { Fish } from '../../types';
import type { SpeciesKnowledgeProfile } from './knowledge.types';

// Bounded exact-object water-layer facts. These references prove *only*
// surface activity; they cannot become authority for space, predation,
// feeding, group size, identity, or Compatibility verdicts.
// Unlisted species, variants and uncertain multi-layer claims stay unknown.
const directSurfaceClaims: Record<string, { taxon: string; sourceId: string; passage: string }> = {
  sp_0119: {
    taxon: 'Pantodon buchholzi',
    sourceId: 'seriouslyfish-pantodon-buchholzi',
    passage: 'Seriously Fish species overview and Notes: directly describes Pantodon buchholzi as a surface-dwelling species.',
  },
  sp_0117: {
    taxon: 'Osteoglossum bicirrhosum',
    sourceId: 'seriouslyfish-osteoglossum-bicirrhosum',
    passage: 'Seriously Fish Habitat: directly states chiefly a surface dweller; cross-checks its Behaviour surface-dweller avoidance.',
  },
  sp_0113: {
    taxon: 'Epiplatys annulatus',
    sourceId: 'aquendium-epiplatys-annulatus-zone',
    passage: 'Aquendium Clown Killifish exact-species Quick Facts: swimming level top; Care Summary describes holding at the water surface.',
  },
};

export const applyExactSpeciesSwimmingZoneEvidence = (
  fish: Pick<Fish, 'id' | 'scientificName'>,
  knowledge: SpeciesKnowledgeProfile['knowledge'] | undefined,
): SpeciesKnowledgeProfile['knowledge'] | undefined => {
  const claim = directSurfaceClaims[fish.id];
  const space = knowledge?.spaceAndGrowth;
  if (!claim || fish.scientificName !== claim.taxon || !space
    || space.evidence.reviewStatus !== 'reviewed'
    || (space.swimmingZone && space.swimmingZone !== 'unknown')) return knowledge;

  return {
    ...knowledge,
    spaceAndGrowth: {
      ...space,
      swimmingZone: 'surface',
      swimmingZoneEvidence: {
        confidence: 'verified',
        reviewStatus: 'reviewed',
        sourceIds: [claim.sourceId],
        reviewedAt: '2026-10-28',
        note: 'Exact-object ' + claim.taxon + ' surface-zone field only. ' + claim.passage,
      },
    },
  };
};
