import { useEffect, useState } from 'react';
import type { Fish } from '../../types';
import { fishData } from '../../data/fishData';
import { getSpeciesDisplayImage } from '../../lib/speciesVisual';
import { UnifiedSpeciesDetailDialog } from '../encyclopedia/UnifiedSpeciesDetailDialog';
import { toggleSpeciesFavorite } from '../../services/favorites/favorites.service';
import {
  getCompatibilitySelection,
  setCompatibilitySelection,
} from '../../services/compatibility/compatibility-selection.service';
import {
  useLiveAquariums,
  useLiveCompatibilityIds,
  useLiveFavoriteIds,
} from '../../services/store/aqua-global-store';
import { openGlobalCompatibilityModal } from '../care/GlobalAquaAssistant';
import { useWorkspaceNavigation } from './WorkspaceNavigationProvider';
import { taskRoutes } from '../../services/navigation/task-routes';

export const GLOBAL_SPECIES_DETAIL_EVENT = 'aquaguide:open-species-detail';

export function openGlobalSpeciesDetail(speciesId: string) {
  if (typeof window === 'undefined' || !speciesId) return;
  window.dispatchEvent(
    new CustomEvent<{ speciesId: string }>(GLOBAL_SPECIES_DETAIL_EVENT, {
      detail: { speciesId },
    })
  );
}

export function GlobalSpeciesDetailModal() {
  const { navigateToRoute } = useWorkspaceNavigation();
  const [detailFish, setDetailFish] = useState<Fish | null>(null);
  const { activeAquarium } = useLiveAquariums();
  const favoriteIds = useLiveFavoriteIds();
  const compatIds = useLiveCompatibilityIds();

  useEffect(() => {
    const handleOpen = (event: Event) => {
      const speciesId = (event as CustomEvent<{ speciesId?: string }>).detail?.speciesId;
      if (!speciesId) return;
      const found = fishData.find((f) => f.id === speciesId);
      if (!found) return;
      setDetailFish(found);
    };
    window.addEventListener(GLOBAL_SPECIES_DETAIL_EVENT, handleOpen);
    return () => window.removeEventListener(GLOBAL_SPECIES_DETAIL_EVENT, handleOpen);
  }, []);

  if (!detailFish) return null;

  const owned = Boolean(
    activeAquarium?.fishes.some((item) => item.fishId === detailFish.id)
  );
  const inCalculator = compatIds.includes(detailFish.id);
  const inWishlist = favoriteIds.includes(detailFish.id);

  return (
    <UnifiedSpeciesDetailDialog
      fish={detailFish}
      open={Boolean(detailFish)}
      source="atlas"
      aquariumContext={activeAquarium}
      imageSrc={getSpeciesDisplayImage(detailFish)}
      owned={owned}
      inCalculator={inCalculator}
      inWishlist={inWishlist}
      onOpenChange={(open) => {
        if (!open) setDetailFish(null);
      }}
      onSelectSpecies={(nextFish) => setDetailFish(nextFish)}
      onAddToTank={(fish) => {
        setDetailFish(null);
        navigateToRoute(taskRoutes.aquarium.addSpecies(fish.id));
      }}
      onAddToCalculator={(fish) => {
        const current = getCompatibilitySelection();
        const next = current.includes(fish.id) ? current : [...current, fish.id];
        setCompatibilitySelection(next);
        setDetailFish(null);
        openGlobalCompatibilityModal(next);
      }}
      onToggleWishlist={(fishId) => {
        toggleSpeciesFavorite(fishId);
      }}
      onGoCalculator={() => {
        const current = getCompatibilitySelection();
        const next = current.includes(detailFish.id) ? current : [...current, detailFish.id];
        setCompatibilitySelection(next);
        setDetailFish(null);
        openGlobalCompatibilityModal(next);
      }}
      onViewInTank={() => {
        setDetailFish(null);
        navigateToRoute('/aquarium');
      }}
      onOpenTankSettings={(panel) => {
        setDetailFish(null);
        navigateToRoute(taskRoutes.aquarium.settings(panel));
      }}
    />
  );
}
