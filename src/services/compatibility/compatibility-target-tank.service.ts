import type { Aquarium } from '../../types';

/** Never substitute a global/active aquarium for a user-selected comparison target. */
export const requireCompatibilityTargetTank = (aquariums: readonly Aquarium[], requestedTankId: string): Aquarium => {
  const tank = requestedTankId && aquariums.find(item => item.id === requestedTankId);
  if (!tank) throw new Error('Selected aquarium is missing; please select a tank again.');
  return tank;
};
