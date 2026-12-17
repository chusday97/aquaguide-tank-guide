import type { HouseholdCareGuideCopy } from './householdCareGuideTypes';
import { householdCareGuidesBatchA } from './householdCareGuidesBatchA';
import { householdCareGuidesBatchB } from './householdCareGuidesBatchB';
import { householdCareGuidesBatchC } from './householdCareGuidesBatchC';

export type { HouseholdCareGuideCopy, HouseholdCareStepCopy } from './householdCareGuideTypes';

export const householdCareGuidesList: HouseholdCareGuideCopy[] = [
  ...householdCareGuidesBatchA,
  ...householdCareGuidesBatchB,
  ...householdCareGuidesBatchC,
].sort((a, b) => a.id.localeCompare(b.id));

const householdCareGuideMap = new Map<string, HouseholdCareGuideCopy>(
  householdCareGuidesList.map(item => [item.id, item])
);

export const getHouseholdCareGuide = (id: string): HouseholdCareGuideCopy | undefined =>
  householdCareGuideMap.get(id);
