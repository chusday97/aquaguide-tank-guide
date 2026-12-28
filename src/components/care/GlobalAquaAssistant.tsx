import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUp, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { Aquarium } from '../../types';
import { runtimeFishData as fishData } from '../../data/runtimeContentCatalog';
import { getCleanSpeciesProfile, getCleanTankMetrics } from '../../services/aquarium/clean-profile.service';
import { CareQaPanel } from './CareQaPanel';
import { AquaMascotAvatar } from './AquaMascotAvatar';
import { CompatibilityPairIcon } from '../compatibility/CompatibilityPairIcon';
import { MagneticWrapper } from '../common/AquaMotionPrimitives';
import { CompatibilityRiskCalculator } from '../CompatibilityRiskCalculator';
import { getCurrentAquaGuideRepository } from '../../services/repository/repository-provider';
import { getAquariumNavigationSnapshot } from '../../services/aquarium/aquarium-navigation.service';
import { selectAquariumSnapshot } from '../../services/aquarium/aquarium-selection.service';
import {
  getCompatibilitySelection,
  setCompatibilitySelection,
  subscribeCompatibilitySelection,
} from '../../services/compatibility/compatibility-selection.service';
import { notifyAquariumStoreChanged } from '../../services/store/aqua-global-store';
import { reviewSpeciesAdditions } from '../../services/aquarium/species-addition.service';
import { recordExistingLivestock } from '../../services/aquarium/livestock-recording.service';
import { getTankCompatibilityAddPolicy } from '../../services/compatibility/compatibility.service';
import { requireCompatibilityTargetTank } from '../../services/compatibility/compatibility-target-tank.service';
import { getCompatibilityTankSettingsPanel } from '../../services/compatibility/compatibility-missing-explanation.service';
import { loadAppStateFromStorage } from '../../services/storage/local-app-state';
import { taskRoutes } from '../../services/navigation/task-routes';
import { openGlobalSpeciesDetail } from '../layout/GlobalSpeciesDetailModal';

export const AQUA_ASSISTANT_OPEN_EVENT = 'aquaguide:open-aqua-assistant';
export const COMPATIBILITY_MODAL_OPEN_EVENT = 'aquaguide:open-compatibility-modal';

export function openGlobalAquaAssistant(prompt = '') {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<{ prompt?: string }>(AQUA_ASSISTANT_OPEN_EVENT, {
      detail: { prompt },
    })
  );
}

export function openGlobalCompatibilityModal(speciesIds?: string[]) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<{ speciesIds?: string[] }>(COMPATIBILITY_MODAL_OPEN_EVENT, {
      detail: { speciesIds },
    })
  );
}

type ActivePanel = 'none' | 'ai' | 'compatibility';

export function GlobalAquaAssistant() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isEn = Boolean(i18n.resolvedLanguage?.startsWith('en') || i18n.language?.startsWith('en'));

  const [activePanel, setActivePanel] = useState<ActivePanel>('none');
  const [hasOpenedAi, setHasOpenedAi] = useState(false);
  const [hasOpenedCompat, setHasOpenedCompat] = useState(false);
  const [initialPrompt, setInitialPrompt] = useState('');
  const [hasExternalDialogOpen, setHasExternalDialogOpen] = useState(false);

  // Floating side-dock & standalone back-to-top states
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isDockIdle, setIsDockIdle] = useState(false);
  const [isDockScrolling, setIsDockScrolling] = useState(false);
  const [isDockCollapsed, setIsDockCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem('aquaguide:side-dock-collapsed') === '1';
    } catch {
      return false;
    }
  });
  const idleTimerRef = useRef<number | null>(null);
  const scrollScaleTimerRef = useRef<number | null>(null);

  const wakeDock = useCallback(() => {
    setIsDockIdle(false);
    if (idleTimerRef.current != null) window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(() => {
      setIsDockIdle(true);
    }, 2500);
  }, []);

  const toggleDockCollapsed = useCallback(() => {
    setIsDockCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('aquaguide:side-dock-collapsed', next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
    wakeDock();
  }, [wakeDock]);

  useEffect(() => {
    const readScrollTop = () => {
      const desktopScroller = document.querySelector<HTMLElement>('.desktop-workspace-scroll');
      const desktopTop = desktopScroller ? desktopScroller.scrollTop : 0;
      const winTop = window.scrollY || document.documentElement.scrollTop || 0;
      return Math.max(desktopTop, winTop);
    };

    const handleScroll = () => {
      setShowBackToTop(readScrollTop() > 160);
      setIsDockScrolling(true);
      if (scrollScaleTimerRef.current != null) window.clearTimeout(scrollScaleTimerRef.current);
      scrollScaleTimerRef.current = window.setTimeout(() => {
        setIsDockScrolling(false);
      }, 180);
      wakeDock();
    };

    setShowBackToTop(readScrollTop() > 160);
    wakeDock();

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('scroll', handleScroll, { passive: true, capture: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('scroll', handleScroll, true);
      if (idleTimerRef.current != null) window.clearTimeout(idleTimerRef.current);
      if (scrollScaleTimerRef.current != null) window.clearTimeout(scrollScaleTimerRef.current);
    };
  }, [location.pathname, wakeDock]);

  const handleBackToTop = useCallback(() => {
    const desktopScroller = document.querySelector<HTMLElement>('.desktop-workspace-scroll');
    if (desktopScroller && desktopScroller.scrollTop > 0) {
      desktopScroller.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if ((window.scrollY || document.documentElement.scrollTop || 0) > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    wakeDock();
  }, [wakeDock]);

  // Compatibility calculator state (kept in sync with Compatibility page selection storage)
  const [aquariums, setAquariums] = useState<Aquarium[]>([]);
  const [activeAquarium, setActiveAquarium] = useState<Aquarium | null>(null);
  const [compatTankState, setCompatTankState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [compatSpeciesIds, setCompatSpeciesIds] = useState<string[]>(() =>
    getCompatibilitySelection().filter((id) => fishData.some((fish) => fish.id === id))
  );

  useEffect(() => {
    return subscribeCompatibilitySelection(() => {
      setCompatSpeciesIds(
        getCompatibilitySelection().filter((id) => fishData.some((fish) => fish.id === id))
      );
    });
  }, []);

  const isHiddenRoute =
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/_preview');

  const openAiPanel = (prompt = '') => {
    setInitialPrompt(prompt);
    setHasOpenedAi(true);
    setActivePanel('ai');
  };

  const openCompatibilityPanel = (incomingSpeciesIds?: string[]) => {
    if (incomingSpeciesIds && incomingSpeciesIds.length > 0) {
      const valid = incomingSpeciesIds.filter((id) => fishData.some((fish) => fish.id === id));
      if (valid.length > 0) {
        setCompatSpeciesIds(valid);
        setCompatibilitySelection(valid);
      }
    } else {
      const stored = getCompatibilitySelection().filter((id) => fishData.some((fish) => fish.id === id));
      if (stored.length > 0) {
        setCompatSpeciesIds(stored);
      }
    }
    setHasOpenedCompat(true);
    setActivePanel('compatibility');
  };

  const closePanel = () => {
    setActivePanel('none');
  };

  useEffect(() => {
    const onOpenAi = (event: Event) => {
      const custom = event as CustomEvent<{ prompt?: string }>;
      openAiPanel(custom.detail?.prompt ?? '');
    };
    const onOpenCompat = (event: Event) => {
      const custom = event as CustomEvent<{ speciesIds?: string[] }>;
      openCompatibilityPanel(custom.detail?.speciesIds);
    };
    window.addEventListener(AQUA_ASSISTANT_OPEN_EVENT, onOpenAi);
    window.addEventListener(COMPATIBILITY_MODAL_OPEN_EVENT, onOpenCompat);
    return () => {
      window.removeEventListener(AQUA_ASSISTANT_OPEN_EVENT, onOpenAi);
      window.removeEventListener(COMPATIBILITY_MODAL_OPEN_EVENT, onOpenCompat);
    };
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    let timer: number | null = null;
    const checkDialogs = () => {
      timer = null;
      const dialogs = document.querySelectorAll('[role="dialog"], [role="alertdialog"]');
      let externalOpen = false;
      for (let i = 0; i < dialogs.length; i += 1) {
        const el = dialogs[i] as HTMLElement;
        if (el.closest('[data-global-aqua-panel="true"]')) continue;
        if (el.getAttribute('aria-hidden') === 'true') continue;
        if (el.getAttribute('data-state') === 'closed') continue;
        if (el.offsetWidth > 0 || el.offsetHeight > 0) {
          externalOpen = true;
          break;
        }
      }
      setHasExternalDialogOpen((prev) => (prev === externalOpen ? prev : externalOpen));
    };
    const scheduleCheck = () => {
      if (timer !== null) return;
      timer = window.setTimeout(checkDialogs, 80);
    };
    checkDialogs();
    // Only watch direct portal mounts/unmounts under document.body (never subtree style/class mutations!)
    const observer = new MutationObserver(scheduleCheck);
    observer.observe(document.body, {
      childList: true,
      subtree: false,
    });
    const onInteraction = () => scheduleCheck();
    window.addEventListener('click', onInteraction, true);
    window.addEventListener('keydown', onInteraction, true);
    return () => {
      observer.disconnect();
      window.removeEventListener('click', onInteraction, true);
      window.removeEventListener('keydown', onInteraction, true);
      if (timer !== null) window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (activePanel === 'none') return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActivePanel('none');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePanel]);

  // Refresh live aquarium list whenever either Compatibility or Aqua AI panel opens
  useEffect(() => {
    if (activePanel === 'none') return;
    let cancelled = false;
    if (activePanel === 'compatibility') setCompatTankState('loading');
    void (async () => {
      try {
        const repository = await getCurrentAquaGuideRepository();
        const next = await repository.getAquariums();
        if (cancelled) return;
        const nav = getAquariumNavigationSnapshot();
        setAquariums(next);
        setActiveAquarium((prev) =>
          selectAquariumSnapshot(next, [prev?.id || '', nav.currentAquariumId]) || null
        );
        if (activePanel === 'compatibility') setCompatTankState('ready');
      } catch {
        if (!cancelled) {
          if (activePanel === 'compatibility') {
            setAquariums([]);
            setActiveAquarium(null);
            setCompatTankState('error');
          }
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activePanel]);

  const handleCompatSpeciesChange = (ids: string[]) => {
    setCompatSpeciesIds(ids);
    setCompatibilitySelection(ids);
  };

  const handleCompatTankChange = (aquariumId: string) => {
    const tank = aquariums.find((item) => item.id === aquariumId);
    if (!tank) return;
    setActiveAquarium(tank);
  };

  const handleAddToAquarium = async (
    items: { fishId: string; quantity: number }[],
    aquariumId: string
  ) => {
    const repository = await getCurrentAquaGuideRepository();
    const current = requireCompatibilityTargetTank(await repository.getAquariums(), aquariumId);
    const normalized = items
      .filter((item) => fishData.some((fish) => fish.id === item.fishId))
      .map((item) => ({
        fishId: item.fishId,
        quantity: Math.max(1, Number(item.quantity) || 1),
      }));
    const review = reviewSpeciesAdditions({
      aquarium: current,
      items: normalized,
      speciesCatalog: fishData,
    });
    if (!review || ['block', 'complete_information'].includes(getTankCompatibilityAddPolicy(review.status))) {
      throw new Error(t('encyclopedia.addCombinationBlocked'));
    }
    const result = await recordExistingLivestock({
      repository,
      aquarium: current,
      items: normalized,
      speciesCatalog: fishData,
      operationId: `compatibility:${crypto.randomUUID()}`,
    });
    if (result.failedItems.length > 0) {
      throw new Error(t('encyclopedia.addCombinationBlocked'));
    }
    setActiveAquarium(result.aquarium);
    setAquariums((existing) =>
      existing.map((item) => (item.id === result.aquarium.id ? result.aquarium : item))
    );
    notifyAquariumStoreChanged();
    return {
      message: t('encyclopedia.addedManyToTank', {
        count: result.savedItems.length,
        tankName: result.aquarium.name,
        names: '',
      }),
    };
  };

  const handleRequestTankInfo = (missingRuleCodes: string[], aquariumId: string) => {
    const panel = getCompatibilityTankSettingsPanel(missingRuleCodes);
    if (!panel) return;
    closePanel();
    navigate(taskRoutes.aquarium.settingsForCompatibility(panel, aquariumId, compatSpeciesIds));
  };

  const { tankSpeciesIds, aquariumSummary, tankDiagnosis } = useMemo(() => {
    if (activePanel !== 'ai') {
      return {
        tankSpeciesIds: [] as string[],
        aquariumSummary: '',
        tankDiagnosis: null as {
          tankName: string;
          summaryLine: string;
          prompt: string;
          displayPrompt: string;
          speciesIds: string[];
          aquarium?: Aquarium;
        } | null,
      };
    }
    const appState = loadAppStateFromStorage();
    const fallbackTank =
      appState.aquariums.find((aq) => aq.id === appState.currentAquariumId) ||
      appState.aquariums[0] ||
      null;
    const tank = activeAquarium || fallbackTank;
    if (!tank) {
      return {
        tankSpeciesIds: [] as string[],
        aquariumSummary: '',
        tankDiagnosis: null as {
          tankName: string;
          summaryLine: string;
          prompt: string;
          displayPrompt: string;
          speciesIds: string[];
          aquarium?: Aquarium;
        } | null,
      };
    }
    const ids = (tank.fishes || []).map((f) => f.fishId);
    const cleanMetrics = getCleanTankMetrics(tank);
    const volumeL = cleanMetrics.effectiveLiters;
    const l = cleanMetrics.lengthCm || 0;
    const waterLabel = tank.waterType === 'Saltwater' ? '海水缸' : '淡水缸';
    const tempVal = tank.targetTemperature ? `${tank.targetTemperature}°C` : '未设水温';
    const filterVal = tank.equipment?.filter || '未设过滤';
    const heaterVal = tank.equipment?.heater ? '有加热棒' : '无加热棒';
    const oxygenVal = tank.equipment?.oxygen ? '有增氧' : '无增氧';
    const stockedProfiles = (tank.fishes || [])
      .map((item) => {
        const sp = fishData.find((f) => f.id === item.fishId);
        if (!sp) return null;
        return {
          sp,
          qty: item.quantity || 1,
          clean: getCleanSpeciesProfile(sp, isEn),
        };
      })
      .filter((row): row is NonNullable<typeof row> => Boolean(row));

    const speciesNames = stockedProfiles.map(({ sp, qty, clean }) => {
      const specs = [
        clean.hasTemp ? `适温${clean.tempText}` : '',
        clean.phText || '',
      ].filter(Boolean);
      return specs.length > 0
        ? `${sp.name}×${qty}（${specs.join('，')}）`
        : `${sp.name}×${qty}`;
    });
    const tempRanges = stockedProfiles
      .map((row) => row.clean.tempRange)
      .filter((r): r is NonNullable<typeof r> => Boolean(r));
    const sharedTempText =
      tempRanges.length > 0 && Math.max(...tempRanges.map((r) => r.min)) <= Math.min(...tempRanges.map((r) => r.max))
        ? `${Math.max(...tempRanges.map((r) => r.min))}–${Math.min(...tempRanges.map((r) => r.max))}°C`
        : '';

    const speciesText = speciesNames.length > 0 ? speciesNames.join('、') : '暂未入缸生物';
    const sizeText =
      volumeL > 0
        ? `实际有效水体约${volumeL}L${l > 0 ? `（缸长${l}cm）` : ''}`
        : '未填尺寸';
    const richSummary = `${tank.name}（${waterLabel}，${sizeText}，当前水温${tempVal}，${filterVal}，${heaterVal}，${oxygenVal}；缸内生物及核实参数：${speciesText}${sharedTempText ? `；整缸共同适温区间：${sharedTempText}` : ''}）`;
    const prompt = isEn
      ? `Please diagnose my current aquarium "${tank.name}" (${waterLabel}, ${sizeText}, ${tempVal}, ${filterVal}, ${heaterVal}, ${oxygenVal}; livestock: ${speciesText}). Check water/temperature fit, stocking load, compatibility risks, and give the top 3 actionable maintenance steps.`
      : `请帮我全面诊断一下我现在的鱼缸「${tank.name}」：${waterLabel}，${sizeText}，水温${tempVal}，${filterVal}、${heaterVal}、${oxygenVal}；当前缸内生物：${speciesText}${sharedTempText ? `（共同适温${sharedTempText}）` : ''}。请按大白话帮我排查：1）水温和设备是否合适；2）密度与空间压力；3）混养风险和最优先要调整的养护动作。`;
    const displayPrompt = isEn
      ? `Diagnose my tank: ${tank.name}`
      : `一键诊断鱼缸：${tank.name}（${volumeL > 0 ? `${volumeL}L · ` : ''}${stockedProfiles.length}种生物）`;
    return {
      tankSpeciesIds: ids,
      aquariumSummary: richSummary,
      tankDiagnosis: {
        tankName: tank.name,
        summaryLine: `${volumeL > 0 ? `${volumeL}L · ` : ''}${speciesNames.length > 0 ? `${speciesNames.length}种生物` : '空缸配置'}`,
        prompt,
        displayPrompt,
        speciesIds: ids,
        aquarium: tank,
      },
    };
  }, [activeAquarium, activePanel, location.pathname, isEn]);

  if (isHiddenRoute) return null;

  const isAnyOpen = activePanel !== 'none';
  const isAiOpen = activePanel === 'ai';
  const isCompatOpen = activePanel === 'compatibility';
  const hideDock = isAnyOpen || hasExternalDialogOpen;

  return (
    <>
      {/* Standalone Back-to-Top Floating Button (Left Edge, independent from right tool dock) */}
      <button
        type="button"
        onClick={handleBackToTop}
        onPointerEnter={wakeDock}
        onPointerDown={wakeDock}
        aria-label={isEn ? 'Back to top' : '回到顶部'}
        title={isEn ? 'Back to top' : '回到顶部'}
        className={`fixed bottom-[82px] left-4 md:bottom-6 md:left-6 z-[65] flex h-10 w-10 items-center justify-center rounded-full border border-[#162A33]/12 bg-white/90 text-[#162A33] shadow-[0_8px_22px_-8px_rgba(22,42,51,0.24),0_2px_5px_rgba(22,42,51,0.08)] backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white hover:opacity-100 active:scale-90 cursor-pointer ${
          hideDock || !showBackToTop
            ? 'scale-75 translate-y-2 opacity-0 pointer-events-none'
            : isDockIdle
              ? 'scale-100 translate-y-0 opacity-35'
              : 'scale-100 translate-y-0 opacity-100'
        }`}
      >
        <ArrowUp className="h-[18px] w-[18px]" strokeWidth={2.4} />
      </button>

      {/* Collapsible, Idle-Fading Right-Edge Tool Dock: 混养测算 + 问 Aqua */}
      <aside
        aria-label={isEn ? 'Quick tools' : '快捷工具侧边栏'}
        onPointerEnter={wakeDock}
        onPointerDown={wakeDock}
        onFocusCapture={wakeDock}
        className={`fixed bottom-[82px] md:bottom-6 z-[70] flex flex-col items-end transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] origin-bottom-right ${
          isDockCollapsed ? 'right-0' : 'right-3 md:right-5'
        } ${
          hideDock
            ? 'scale-75 opacity-0 pointer-events-none translate-y-2'
            : isDockIdle
              ? 'opacity-35 hover:opacity-100'
              : 'opacity-100'
        }`}
      >
        <div
          className={`flex flex-col items-center backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isDockCollapsed
              ? 'gap-0 rounded-l-full rounded-r-none border border-r-0 border-[#162A33]/12 bg-white/80 p-0 text-[#48626E] shadow-[0_6px_16px_-8px_rgba(22,42,51,0.22)] hover:bg-white'
              : `gap-1.5 rounded-full border border-[#162A33]/10 bg-white/88 p-1.5 shadow-[0_10px_28px_-8px_rgba(22,42,51,0.24),0_2px_6px_rgba(22,42,51,0.08)] ${
                  isDockScrolling ? 'scale-[0.92]' : 'scale-100'
                }`
          }`}
        >
          <div
            className={`flex flex-col items-center gap-1.5 overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isDockCollapsed
                ? 'max-h-0 max-w-0 opacity-0 scale-75 pointer-events-none'
                : 'max-h-[140px] max-w-[60px] opacity-100 scale-100'
            }`}
          >
            <MagneticWrapper strength={0.2}>
              <button
                type="button"
                onClick={() => openCompatibilityPanel()}
                aria-label={isEn ? 'Open Compatibility Check' : '打开混养测算'}
                aria-expanded={isCompatOpen}
                title={isEn ? 'Mix Check' : '混养测算'}
                className="flex items-center justify-center gap-1.5 rounded-full bg-[#162A33] p-1.5 text-white shadow-[0_6px_16px_-6px_rgba(22,42,51,0.35)] hover:bg-[#1E3F4B] hover:scale-[1.04] active:scale-95 transition-all duration-200 cursor-pointer"
              >
                <CompatibilityPairIcon size={30} variant="circle" />
              </button>
            </MagneticWrapper>

            <MagneticWrapper strength={0.2}>
              <button
                type="button"
                onClick={() => openAiPanel('')}
                aria-label={isEn ? 'Open Aqua AI Assistant' : '打开 Aqua 养鱼顾问'}
                aria-expanded={isAiOpen}
                title={isEn ? 'Ask Aqua' : '问 Aqua'}
                className="flex items-center justify-center gap-1.5 rounded-full bg-[#0E7490] p-1.5 text-white shadow-[0_6px_16px_-6px_rgba(14,116,144,0.38)] hover:bg-[#0C647D] hover:scale-[1.04] active:scale-95 transition-all duration-200 cursor-pointer"
              >
                <AquaMascotAvatar size={30} variant="circle" />
              </button>
            </MagneticWrapper>
          </div>

          <button
            type="button"
            onClick={toggleDockCollapsed}
            aria-label={
              isDockCollapsed
                ? (isEn ? 'Expand quick tools' : '展开侧边工具')
                : (isEn ? 'Collapse quick tools' : '收起侧边工具')
            }
            aria-expanded={!isDockCollapsed}
            title={isDockCollapsed ? (isEn ? 'Expand' : '展开') : (isEn ? 'Collapse' : '收起')}
            className={`flex items-center justify-center transition-colors cursor-pointer ${
              isDockCollapsed
                ? 'h-9 w-5 rounded-l-full text-[#48626E] hover:text-[#162A33]'
                : 'h-5 w-8 rounded-full bg-[#162A33]/[0.06] text-[#48626E] hover:bg-[#162A33]/[0.12] hover:text-[#162A33]'
            }`}
          >
            {isDockCollapsed ? (
              <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.5} />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.5} />
            )}
          </button>
        </div>
      </aside>

      {/* Panel 1: Aqua AI Assistant Floating Popover (Desktop) / 90dvh Bottom Sheet (Mobile) */}
      {hasOpenedAi && (
        <div
          data-global-aqua-panel="true"
          aria-hidden={!isAiOpen}
          inert={!isAiOpen}
          className={`fixed inset-0 z-[80] flex items-end md:items-end justify-center md:justify-end transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isAiOpen ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <div
            onClick={closePanel}
            className={`fixed inset-0 bg-neutral-950/35 backdrop-blur-[2px] transition-opacity duration-300 ease-out ${
              isAiOpen ? 'opacity-100' : 'opacity-0'
            }`}
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-label={isEn ? 'Aqua Care Advisor' : 'Aqua 养鱼顾问'}
            className={`relative z-10 flex w-full flex-col overflow-hidden bg-[#F7F5F0] shadow-[0_-16px_44px_rgba(22,38,44,0.20)] md:shadow-[0_24px_64px_rgba(22,38,44,0.24)] h-[90dvh] rounded-t-[28px] md:mb-6 md:mr-6 md:h-[min(78dvh,680px)] md:w-[420px] md:rounded-[26px] md:border md:border-black/5 origin-bottom md:origin-bottom-right transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isAiOpen
                ? 'translate-y-0 scale-100 opacity-100'
                : 'translate-y-full md:translate-y-4 md:scale-90 opacity-0'
            }`}
          >
            <div className="md:hidden mx-auto mt-2.5 mb-0.5 h-1 w-10 shrink-0 rounded-full bg-slate-300/80" />

            <div className="flex items-center justify-between bg-[#F7F5F0] px-5 py-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <AquaMascotAvatar size={32} variant="circle" />
                <div>
                  <h2 className="text-[15px] font-bold tracking-tight text-slate-900">
                    {isEn ? 'Aqua Care Advisor' : 'Aqua 养鱼顾问'}
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    {isEn ? 'Practical fishkeeping help anywhere' : '全站随时呼出 · 大白话养鱼解答'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closePanel}
                aria-label={isEn ? 'Collapse assistant' : '收起浮窗'}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-500 hover:bg-white hover:text-slate-900 shadow-2xs transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-hidden bg-[#F7F5F0]">
              <CareQaPanel
                isEn={isEn}
                aquariumSummary={aquariumSummary}
                selectedSpeciesIds={tankSpeciesIds}
                initialQuestion={initialPrompt}
                tankDiagnosis={tankDiagnosis}
                onOpenGuide={(guideId) => {
                  closePanel();
                  navigate(taskRoutes.care.topic(guideId));
                }}
                onOpenCompatibility={(speciesIds) => {
                  openCompatibilityPanel(speciesIds);
                }}
                onOpenAquarium={() => {
                  closePanel();
                  navigate('/aquarium');
                }}
                onOpenSpecies={(speciesId) => {
                  closePanel();
                  openGlobalSpeciesDetail(speciesId);
                }}
                onClose={closePanel}
              />
            </div>
          </aside>
        </div>
      )}

      {/* Panel 2: Compatibility Calculator Floating Modal — unmounted when closed to avoid keeping 3000-line DOM tree alive across pages */}
      {isCompatOpen && (
        <div
          data-global-aqua-panel="true"
          aria-hidden={!isCompatOpen}
          inert={!isCompatOpen}
          className={`fixed inset-0 z-[80] flex items-end md:items-end justify-center md:justify-end transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isCompatOpen ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <div
            onClick={closePanel}
            className={`fixed inset-0 bg-neutral-950/35 backdrop-blur-[2px] transition-opacity duration-300 ease-out ${
              isCompatOpen ? 'opacity-100' : 'opacity-0'
            }`}
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-label={isEn ? 'Compatibility Check' : '混养测算'}
            className={`relative z-10 flex w-full flex-col overflow-hidden bg-[#F7F5F0] shadow-[0_-16px_44px_rgba(22,38,44,0.20)] md:shadow-[0_24px_64px_rgba(22,38,44,0.24)] h-[90dvh] rounded-t-[28px] md:mb-6 md:mr-6 md:h-[min(86dvh,780px)] md:w-[min(92vw,760px)] md:rounded-[26px] md:border md:border-black/5 origin-bottom md:origin-bottom-right transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isCompatOpen
                ? 'translate-y-0 scale-100 opacity-100'
                : 'translate-y-full md:translate-y-4 md:scale-90 opacity-0'
            }`}
          >
            <div className="md:hidden mx-auto mt-2.5 mb-0.5 h-1 w-10 shrink-0 rounded-full bg-slate-300/80" />

            <div className="flex items-center justify-between bg-[#F7F5F0] px-5 py-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <CompatibilityPairIcon size={32} variant="circle" />
                <div>
                  <h2 className="text-[15px] font-bold tracking-tight text-slate-900">
                    {isEn ? 'Compatibility Check' : '混养测算'}
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    {isEn
                      ? 'Check water, temperament & tank risks anywhere'
                      : '跨页随时测算 · 水质、性情与混养风险'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const target =
                      compatSpeciesIds.length > 0
                        ? `/compatibility?species=${encodeURIComponent(compatSpeciesIds.join(','))}`
                        : '/compatibility';
                    closePanel();
                    navigate(target);
                  }}
                  aria-label={isEn ? 'Open full compatibility page' : '进入完整混养页'}
                  title={isEn ? 'Open full compatibility page' : '进入完整混养页'}
                  className="hidden md:flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-500 hover:bg-white hover:text-slate-900 shadow-2xs transition-colors cursor-pointer"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={closePanel}
                  aria-label={isEn ? 'Collapse compatibility check' : '收起浮窗'}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-500 hover:bg-white hover:text-slate-900 shadow-2xs transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 bg-gradient-to-b from-white via-[#FAFDFE] to-[#F3F8FB]">
              {compatTankState === 'loading' && aquariums.length === 0 ? (
                <div className="rounded-2xl bg-white px-5 py-8 text-center text-sm text-slate-600">
                  {isEn ? 'Loading tanks...' : '正在读取鱼缸资料…'}
                </div>
              ) : (
                <CompatibilityRiskCalculator
                  speciesIds={compatSpeciesIds}
                  onSpeciesIdsChange={handleCompatSpeciesChange}
                  preferredSpeciesIds={activeAquarium?.fishes.map((item) => item.fishId) || []}
                  aquariums={aquariums}
                  activeAquariumId={activeAquarium?.id}
                  onAquariumChange={handleCompatTankChange}
                  onAddToAquarium={handleAddToAquarium}
                  onRequestTankInfo={handleRequestTankInfo}
                  onEditTankSettings={(panel, aquariumId) => {
                    closePanel();
                    navigate(
                      taskRoutes.aquarium.settingsForCompatibility(panel, aquariumId, compatSpeciesIds)
                    );
                  }}
                  onCreateTank={() => {
                    closePanel();
                    navigate(taskRoutes.aquarium.create('compatibility'));
                  }}
                  onViewAquarium={() => {
                    closePanel();
                    navigate('/aquarium');
                  }}
                  onRecordExistingObservation={(id) => {
                    closePanel();
                    navigate('/aquarium?tank=' + encodeURIComponent(id) + '&action=observe-existing');
                  }}
                  onBrowseAtlas={() => {
                    closePanel();
                    navigate('/encyclopedia?mode=browse');
                  }}
                  onBrowseSpecies={(id) => {
                    closePanel();
                    navigate(taskRoutes.encyclopedia.species(id, 'compatibility-alternative'));
                  }}
                />
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
