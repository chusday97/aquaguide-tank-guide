import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Heart, Search, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AquaMascotAvatar } from '../care/AquaMascotAvatar';
import { useGlobalSettings } from '../common/GlobalSettingsProvider';
import { useWorkspaceNavigation } from './WorkspaceNavigationProvider';
import { GlobalSearchModal } from './GlobalSearchModal';
import { GlobalFavoritesModal } from './GlobalFavoritesModal';
import { GlobalStickySubBarSlot } from './GlobalStickySubBarProvider';
import {
  getCareFavorites,
  getSpeciesFavoriteIds,
  subscribeToFavorites,
} from '../../services/favorites/favorites.service';

interface GlobalBrandHeaderProps {
  variant?: 'mobile' | 'desktop';
}

export function GlobalBrandHeader({ variant = 'mobile' }: GlobalBrandHeaderProps) {
  const location = useLocation();
  const { i18n } = useTranslation();
  const isEn = Boolean(i18n.language?.startsWith('en'));

  const desktopTitle = location.pathname.startsWith('/encyclopedia')
    ? (isEn ? 'Aquarium Atlas' : '水族图鉴')
    : location.pathname.startsWith('/care')
      ? (isEn ? 'Care Guide' : '养护百科')
      : location.pathname.startsWith('/collection')
        ? (isEn ? 'Collection' : '我的水族册')
        : (isEn ? 'My Tank' : '我的鱼缸');
  const { navigateToRoute } = useWorkspaceNavigation();
  const { isOpen: isSettingsOpen, openSettings } = useGlobalSettings();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);

  const [favoriteTotal, setFavoriteTotal] = useState<number>(() => {
    const speciesCount = getSpeciesFavoriteIds().length;
    const careCount = Object.keys(getCareFavorites()).length;
    return speciesCount + careCount;
  });

  useEffect(() => {
    const syncCounts = () => {
      const speciesCount = getSpeciesFavoriteIds().length;
      const careCount = Object.keys(getCareFavorites()).length;
      setFavoriteTotal(speciesCount + careCount);
    };
    syncCounts();
    return subscribeToFavorites(syncCounts);
  }, []);

  useEffect(() => {
    const openSearch = () => setIsSearchOpen(true);
    const openFavorites = () => setIsFavoritesOpen(true);
    window.addEventListener('aquaguide:open-global-search', openSearch);
    window.addEventListener('aquaguide:open-global-favorites', openFavorites);
    return () => {
      window.removeEventListener('aquaguide:open-global-search', openSearch);
      window.removeEventListener('aquaguide:open-global-favorites', openFavorites);
    };
  }, []);

  return (
    <>
    <header
      data-testid="global-brand-header"
      aria-label={isEn ? 'AquaGuide Global Header' : 'AquaGuide 顶部导航栏'}
      className={cn(
        'sticky top-0 z-40 w-full shrink-0 border-b border-[#162A33]/[0.06] bg-white/95',
        variant === 'mobile' && 'pt-[env(safe-area-inset-top)]',
      )}
    >
      <div
        className={cn(
          'mx-auto flex h-[52px] w-full items-center justify-between gap-3',
          variant === 'mobile' ? 'max-w-xl px-4' : 'max-w-[1280px] px-6',
        )}
      >
        {/* Left: Mobile shows Brand Icon + Name; Desktop shows AquaGuide wordmark (icon lives in C1 left dock) */}
        {variant === 'mobile' ? (
          <button
            type="button"
            onClick={() => navigateToRoute('/aquarium')}
            aria-label={isEn ? 'AquaGuide Home' : 'AquaGuide 首页'}
            className="group flex min-w-0 items-center gap-2.5 text-left transition-opacity hover:opacity-85 active:scale-[0.98] cursor-pointer"
          >
            <AquaMascotAvatar
              size={28}
              variant="rounded"
              className="shrink-0 shadow-[0_4px_12px_-2px_rgba(22,42,51,0.22)]"
            />
            <span className="truncate font-serif text-[16px] font-bold tracking-tight text-[#162A33]">
              AquaGuide
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigateToRoute('/aquarium')}
            aria-label={isEn ? 'AquaGuide Home' : 'AquaGuide 首页'}
            className="flex min-w-0 items-baseline gap-2 text-left transition-opacity hover:opacity-80 cursor-pointer"
          >
            <span className="truncate font-serif text-[17px] font-bold tracking-tight text-[#162A33]">
              AquaGuide
            </span>
            <span className="text-[11px] font-normal text-[#8FA3AC]">
              · {desktopTitle}
            </span>
          </button>
        )}

        {/* Right: Fixed 3 Global Modals (Search · Favorites · Settings) */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            data-action-id="global.search"
            onClick={() => setIsSearchOpen(true)}
            aria-label={isEn ? 'Search' : '全局搜索'}
            title={isEn ? 'Search' : '全局搜索'}
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-full transition-all active:scale-95 cursor-pointer',
              isSearchOpen
                ? 'bg-[#EAF3F8] text-[#0369A1]'
                : 'text-[#35505B] hover:bg-[#F2F7FA] hover:text-[#162A33]',
            )}
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.85} />
          </button>

          <button
            type="button"
            data-action-id="global.favorites"
            onClick={() => setIsFavoritesOpen(true)}
            aria-label={isEn ? 'Saved & Wishlist' : '我的收藏'}
            title={isEn ? 'Saved & Wishlist' : '我的收藏'}
            className={cn(
              'relative flex h-9 w-9 items-center justify-center rounded-full transition-all active:scale-95 cursor-pointer',
              isFavoritesOpen
                ? 'bg-[#FFF1F2] text-rose-500'
                : 'text-[#35505B] hover:bg-[#F2F7FA] hover:text-[#162A33]',
            )}
          >
            <Heart
              className={cn(
                'h-[18px] w-[18px]',
                favoriteTotal > 0 ? 'fill-rose-500 text-rose-500' : 'text-current',
              )}
              strokeWidth={1.85}
            />
            {favoriteTotal > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-semibold leading-none text-white tabular-nums">
                {favoriteTotal > 99 ? '99+' : favoriteTotal}
              </span>
            )}
          </button>

          <button
            type="button"
            data-action-id="global.settings"
            onClick={openSettings}
            aria-label={isEn ? 'App Settings' : '应用设置'}
            title={isEn ? 'App Settings' : '应用设置'}
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-full transition-all active:scale-95 cursor-pointer',
              isSettingsOpen
                ? 'bg-[#EAF3F8] text-[#0369A1]'
                : 'text-[#35505B] hover:bg-[#F2F7FA] hover:text-[#162A33]',
            )}
          >
            <Settings className="h-[18px] w-[18px]" strokeWidth={1.85} />
          </button>
        </div>
      </div>
      <GlobalStickySubBarSlot variant={variant} />
    </header>
    <GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    <GlobalFavoritesModal isOpen={isFavoritesOpen} onClose={() => setIsFavoritesOpen(false)} />
    </>
  );
}
