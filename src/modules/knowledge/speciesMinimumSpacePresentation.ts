import type { SpeciesSpaceKnowledge } from './knowledge.types';

export type SpeciesMinimumSpacePresentation = {
  label: string;
  value: string;
  authority: 'reviewed_volume' | 'reviewed_length' | 'unverified';
};

// Only reviewed, source-bound space claims can become public numeric advice.
// Never parse a legacy free-text tank size or supply a generic 60 L minimum.
export const getSpeciesMinimumSpacePresentation = (
  space: SpeciesSpaceKnowledge | null | undefined,
  isEn: boolean,
): SpeciesMinimumSpacePresentation => {
  const evidence = space?.evidence;
  const isReviewed = evidence?.reviewStatus === 'reviewed'
    && evidence.confidence === 'verified'
    && evidence.sourceIds.length > 0;
  if (isReviewed && space?.minVolumeLiters != null
    && Number.isFinite(space.minVolumeLiters) && space.minVolumeLiters > 0) {
    return {
      label: isEn ? 'Tank Volume' : '建议水体规格',
      value: '≥ ' + space.minVolumeLiters + ' L',
      authority: 'reviewed_volume',
    };
  }
  if (isReviewed && space?.minTankLengthCm != null
    && Number.isFinite(space.minTankLengthCm) && space.minTankLengthCm > 0) {
    return {
      label: isEn ? 'Minimum Tank Length' : '最低缸长',
      value: '≥ ' + space.minTankLengthCm + ' cm',
      authority: 'reviewed_length',
    };
  }
  return {
    label: isEn ? 'Minimum Tank Space' : '最低水体要求',
    value: isEn ? 'Not yet verified' : '待核验',
    authority: 'unverified',
  };
};
