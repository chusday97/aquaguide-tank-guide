import type { Aquarium } from '../../types';

export const selectAquariumSnapshot = (
  aquariums: Aquarium[],
  preferredIds: Array<string | null | undefined>,
) => {
  for (const id of preferredIds) {
    if (!id) continue;
    const match = aquariums.find(aquarium => aquarium.id === id);
    if (match) return match;
  }
  return aquariums[0];
};
/** A parent-controlled calculator must not use stale local selection or
 * silently fall back to a different tank. Uncontrolled previews are separate. */
export const selectCalculatorAquarium = (
  aquariums: Aquarium[],
  activeAquariumId: string,
  selectedAquariumId: string,
  isParentControlled: boolean,
): Aquarium | null => {
  if (isParentControlled) {
    return aquariums.find(aquarium => aquarium.id === activeAquariumId) || null;
  }
  return selectAquariumSnapshot(aquariums, [selectedAquariumId, activeAquariumId]) || null;
};

