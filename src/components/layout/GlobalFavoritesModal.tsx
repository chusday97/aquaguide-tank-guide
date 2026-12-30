import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronRight, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ResponsiveSideDrawer } from '../common/ResponsiveSideDrawer';
import { useWorkspaceNavigation } from './WorkspaceNavigationProvider';
import { openGlobalSpeciesDetail } from './GlobalSpeciesDetailModal';
import { runtimeFishData as fishData } from '../../data/runtimeContentCatalog';
import { runtimeCareTopicsData } from '../../data/runtimeContentCatalog';
import {
  getCareFavorites,
  getSpeciesFavoriteIds,
  subscribeToFavorites,
  toggleCareFavorite,
  toggleSpeciesFavorite,
  type CareFavoriteMap,
} from '../../services/favorites/favorites.service';
import { getSpeciesVisualSources, getSpeciesImageClass, getSpeciesImageSurfaceClass } from '../../lib/speciesVisual';
import { getCleanSpeciesProfile } from '../../services/aquarium/clean-profile.service';

interface GlobalFavoritesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GlobalFavoritesModal({ isOpen, onClose }: GlobalFavoritesModalProps) {
  const { i18n } = useTranslation();
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const { navigateToRoute } = useWorkspaceNavigation();

  const [activeTab, setActiveTab] = useState<'species' | 'care'>('species');
  const [speciesIds, setSpeciesIds] = useState<string[]>(() => getSpeciesFavoriteIds());
  const [careMap, setCareMap] = useState<CareFavoriteMap>(() => getCareFavorites());

  useEffect(() => {
    const sync = () => {
      setSpeciesIds(getSpeciesFavoriteIds());
      setCareMap(getCareFavorites());
    };
    sync();
    return subscribeToFavorites(sync);
  }, [isOpen]);

  const savedSpecies = useMemo(
    () =>
      speciesIds
        .map((id) => fishData.find((fish) => fish.id === id))
        .filter((item): item is (typeof fishData)[number] => Boolean(item)),
    [speciesIds],
  );

  const savedCareList = useMemo(() => {
    return Object.values(careMap).map((fav) => {
      const topic = runtimeCareTopicsData.find((t) => t.id === fav.id);
      return {
        id: fav.id,
        title: topic ? (isEn ? topic.titleEn || topic.title : topic.title) : fav.title,
        summary: topic ? (isEn ? topic.summaryEn || topic.summary : topic.summary) : '',
      };
    });
  }, [careMap, isEn]);

  const handleOpenSpecies = (fishId: string) => {
    onClose();
    openGlobalSpeciesDetail(fishId);
  };

  const handleOpenCare = (topicId: string) => {
    onClose();
    navigateToRoute(`/care?topic=${encodeURIComponent(topicId)}`);
  };

  return (
    <ResponsiveSideDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={isEn ? 'Saved & Wishlist' : '我的收藏'}
      subtitle={isEn ? 'Species you want to keep & bookmarked guides' : '意向种草生物与收藏的养护指南'}
    >
      <div className="space-y-4 pb-6">
        {/* Borderless Underline Tabs */}
        <div className="flex items-center gap-6 border-b border-[#162A33]/[0.08]">
          <button
            type="button"
            onClick={() => setActiveTab('species')}
            className={cn(
              'relative pb-2.5 text-[13px] transition-colors cursor-pointer',
              activeTab === 'species'
                ? 'font-semibold text-[#162A33]'
                : 'font-normal text-[#7B929C] hover:text-[#35505B]',
            )}
          >
            {isEn ? 'Wishlist' : '种草生物'}
            <span className="ml-1 text-[11px] tabular-nums opacity-70">{savedSpecies.length}</span>
            {activeTab === 'species' && (
              <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#0EA5E9]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('care')}
            className={cn(
              'relative pb-2.5 text-[13px] transition-colors cursor-pointer',
              activeTab === 'care'
                ? 'font-semibold text-[#162A33]'
                : 'font-normal text-[#7B929C] hover:text-[#35505B]',
            )}
          >
            {isEn ? 'Care Guides' : '养护收藏'}
            <span className="ml-1 text-[11px] tabular-nums opacity-70">{savedCareList.length}</span>
            {activeTab === 'care' && (
              <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#0EA5E9]" />
            )}
          </button>
        </div>

        {/* Species Wishlist */}
        {activeTab === 'species' ? (
          savedSpecies.length > 0 ? (
            <div className="divide-y divide-[#162A33]/[0.06]">
              {savedSpecies.map((fish) => {
                const visual = getSpeciesVisualSources(fish);
                return (
                  <div
                    key={fish.id}
                    className="flex items-center justify-between gap-2 py-3"
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenSpecies(fish.id)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left transition hover:opacity-80 cursor-pointer"
                    >
                      <img
                        src={visual.thumbnail}
                        alt={fish.name}
                        className={`h-9 w-11 shrink-0 rounded-lg object-contain ${getSpeciesImageSurfaceClass(fish)} ${getSpeciesImageClass(fish)}`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13.5px] font-medium text-[#162A33]">
                          {fish.name}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-[#7B929C]">
                          {(() => {
                            const clean = getCleanSpeciesProfile(fish, isEn);
                            return `${clean.tempText} · ${clean.temperamentLabel} · ${clean.difficultyLabel}`;
                          })()}
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#96AAB3]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSpeciesFavorite(fish.id)}
                      aria-label={isEn ? `Remove ${fish.name}` : `移除 ${fish.name}`}
                      title={isEn ? 'Remove' : '移除种草'}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#96AAB3] transition hover:bg-rose-50 hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-10 text-center">
              <p className="text-[13px] text-[#7B929C]">
                {isEn ? 'No saved species yet.' : '还没有种草的生物'}
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigateToRoute('/encyclopedia');
                }}
                className="mt-4 inline-flex items-center rounded-full bg-[#162A33] px-4 py-2 text-[12px] font-medium text-white transition hover:bg-[#1E3F4B] active:scale-95 cursor-pointer"
              >
                {isEn ? 'Browse Atlas' : '去图鉴逛逛'}
              </button>
            </div>
          )
        ) : savedCareList.length > 0 ? (
          <div className="divide-y divide-[#162A33]/[0.06]">
            {savedCareList.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 py-3"
              >
                <button
                  type="button"
                  onClick={() => handleOpenCare(item.id)}
                  className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left transition hover:opacity-80 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="truncate text-[13.5px] font-medium text-[#162A33]">
                      {item.title}
                    </div>
                    {item.summary && (
                      <div className="mt-0.5 truncate text-[11px] text-[#7B929C]">
                        {item.summary}
                      </div>
                    )}
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#96AAB3]" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    toggleCareFavorite({
                      id: item.id,
                      title: item.title,
                      favoritedAt: new Date().toISOString(),
                    })
                  }
                  aria-label={isEn ? 'Remove bookmark' : '取消收藏'}
                  title={isEn ? 'Remove' : '取消收藏'}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#96AAB3] transition hover:bg-rose-50 hover:text-rose-500 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-10 text-center">
            <p className="text-[13px] text-[#7B929C]">
              {isEn ? 'No bookmarked care guides yet.' : '还没有收藏养护指南'}
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                navigateToRoute('/care');
              }}
              className="mt-4 inline-flex items-center rounded-full bg-[#162A33] px-4 py-2 text-[12px] font-medium text-white transition hover:bg-[#1E3F4B] active:scale-95 cursor-pointer"
            >
              {isEn ? 'Browse Care Guides' : '浏览养护百科'}
            </button>
          </div>
        )}
      </div>
    </ResponsiveSideDrawer>
  );
}
