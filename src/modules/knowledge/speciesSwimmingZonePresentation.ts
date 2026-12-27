import type { SpeciesSocialKnowledge, SpeciesSpaceKnowledge, SpeciesSwimmingZone } from './knowledge.types';

/** Select only an actually present, reviewed species activity-zone fact. */
export const resolveReviewedSpeciesSwimmingZone = (
  space: SpeciesSpaceKnowledge | null | undefined,
  social: SpeciesSocialKnowledge | null | undefined,
): Exclude<SpeciesSwimmingZone, 'unknown'> | null => {
  for (const field of [space, social]) {
    const evidence = field?.swimmingZoneEvidence ?? field?.evidence;
    if (!field || evidence?.reviewStatus !== 'reviewed'
      || evidence.confidence === 'unknown'
      || !evidence.sourceIds.length) continue;
    const zone = field.swimmingZone;
    if (zone && zone !== 'unknown') return zone;
  }
  return null;
};
