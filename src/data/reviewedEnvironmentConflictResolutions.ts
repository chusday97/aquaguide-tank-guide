export type ReviewedTemperatureAuthorityResolution = {
  speciesId: string;
  status: 'resolved';
  policy: 'contextual_caution_outside_core';
  contextualRangeC: { min: number; max: number };
  sourceIds: string[];
  resolution: string;
};

const temperatureAuthorityResolutions: Record<string, ReviewedTemperatureAuthorityResolution> = {
  sp_0451: {
    speciesId: 'sp_0451',
    status: 'resolved',
    policy: 'contextual_caution_outside_core',
    contextualRangeC: { min: 20, max: 28 },
    sourceIds: ['batch03-fishbase-astronotus-ocellatus', 'seriouslyfish-astronotus-ocellatus'],
    resolution: 'FishBase 22–25°C remains the core reviewed runtime range. SeriouslyFish 20–28°C is retained as reviewed contextual husbandry guidance; values outside the core but inside 20–28°C are caution, while values outside the contextual range remain hard temperature conflicts.',
  },
  sp_0473: {
    speciesId: 'sp_0473',
    status: 'resolved',
    policy: 'contextual_caution_outside_core',
    contextualRangeC: { min: 21, max: 27 },
    sourceIds: ['fishipedia-nannostomus-beckfordi-husbandry', 'seriouslyfish-nannostomus-beckfordi-husbandry'],
    resolution: 'Fishipedia 24–26°C remains the core aquarium-maintenance range. Seriously Fish 21–27°C is retained as reviewed contextual husbandry guidance; values outside the core but inside 21–27°C are caution, while values outside the contextual range remain hard temperature conflicts.',
  },
};

export const getReviewedTemperatureAuthorityResolution = (
  speciesId: string,
): ReviewedTemperatureAuthorityResolution | undefined => temperatureAuthorityResolutions[speciesId];
