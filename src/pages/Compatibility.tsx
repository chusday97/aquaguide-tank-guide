import { useEffect, useState } from 'react';
import { ArrowLeft, Calculator, BookOpen, Droplets } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import i18n from '../i18n';
import type { Aquarium } from '../types';
import { fishData } from '../data/fishData';
import { SmartBackButton } from '../components/common/SmartBackButton';
import { StandardSubpageHeader } from '../components/common/StandardSubpageHeader';
import { PageShell } from '../components/layout/PageShell';
import { BackToTopButton } from '../components/common/BackToTopButton';
import { CompatibilityRiskCalculator } from '../components/CompatibilityRiskCalculator';
import { cn } from '@/lib/utils';
import { getCurrentAquaGuideRepository } from '../services/repository/repository-provider';
import { getAquariumNavigationSnapshot } from '../services/aquarium/aquarium-navigation.service';
import { selectAquariumSnapshot } from '../services/aquarium/aquarium-selection.service';
import { getCompatibilitySelection, setCompatibilitySelection } from '../services/compatibility/compatibility-selection.service';
import { reviewSpeciesAdditions } from '../services/aquarium/species-addition.service';
import { recordExistingLivestock } from '../services/aquarium/livestock-recording.service';
import { getTankCompatibilityAddPolicy } from '../services/compatibility/compatibility.service';
import { requireCompatibilityTargetTank } from '../services/compatibility/compatibility-target-tank.service';
import { getCompatibilityTankSettingsPanel } from '../services/compatibility/compatibility-missing-explanation.service';
import { taskRoutes } from '../services/navigation/task-routes';
import { popNavigation } from '../services/navigation/navigation-stack.service';

export default function Compatibility() {
  const { t, i18n } = useTranslation();
  const isEn = Boolean(i18n.resolvedLanguage?.startsWith('en') || i18n.language?.startsWith('en'));
  const navigate = useNavigate();
  const location = useLocation();
  const requestedTankId = new URLSearchParams(location.search).get('tank');
  const [aquariums, setAquariums] = useState<Aquarium[]>([]);
  const [activeAquarium, setActiveAquarium] = useState<Aquarium | null>(null);
  const [tankLoadState, setTankLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [speciesIds, setSpeciesIds] = useState<string[]>(() => {
    const params = new URLSearchParams(location.search);
    const fromUrl = (params.get('species') || '').split(',').filter(id => fishData.some(fish => fish.id === id));
    return fromUrl.length > 0 ? fromUrl : getCompatibilitySelection().filter(id => fishData.some(fish => fish.id === id));
  });
  const [isHeaderScrolled, setIsHeaderScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const top = window.scrollY || document.documentElement.scrollTop || 0;
      setIsHeaderScrolled(top > 180);
    };
    window.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    return () => {
      window.removeEventListener('scroll', handleScroll, { capture: true });
    };
  }, []);

  useEffect(() => {
    setCompatibilitySelection(speciesIds);
  }, [speciesIds]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const fromUrl = (params.get('species') || '').split(',').filter(id => fishData.some(fish => fish.id === id));
    if (fromUrl.length > 0) setSpeciesIds(current => current.join(',') === fromUrl.join(',') ? current : fromUrl);
  }, [location.search]);

  useEffect(() => {
    let cancelled = false;
    setTankLoadState('loading');
    void (async () => {
      try {
        const repository = await getCurrentAquaGuideRepository();
        const next = await repository.getAquariums();
        if (cancelled) return;
        const navigation = getAquariumNavigationSnapshot();
        setAquariums(next);
        // An explicitly requested tank is an identity constraint, never a fallback.
        setActiveAquarium(requestedTankId
          ? next.find(item => item.id === requestedTankId) || null
          : selectAquariumSnapshot(next, [navigation.currentAquariumId]) || null);
        setTankLoadState('ready');
      } catch {
        if (!cancelled) {
          setAquariums([]);
          setActiveAquarium(null);
          setTankLoadState('error');
        }
      }
    })();
    return () => { cancelled = true; };
  }, [requestedTankId]);


  const syncSpecies = (ids: string[]) => {
    setSpeciesIds(ids);
    const params = new URLSearchParams(location.search);
    if (ids.length > 0) params.set('species', ids.join(','));
    else params.delete('species');
    navigate({ pathname: '/compatibility', search: params.toString() ? `?${params.toString()}` : '' }, { replace: true });
  };

  const addToAquarium = async (items: { fishId: string; quantity: number }[], aquariumId: string) => {
    if (requestedTankId && aquariumId !== requestedTankId) {
      throw new Error(isEn ? 'Target tank changed; review your selection.' : '目标鱼缸已变化，请重新判断。');
    }
    const repository = await getCurrentAquaGuideRepository();
    // Re-read and require an exact tank identity before reviewing or writing.
    const current = requireCompatibilityTargetTank(await repository.getAquariums(), aquariumId);
    const normalized = items.filter(item => fishData.some(fish => fish.id === item.fishId)).map(item => ({ fishId: item.fishId, quantity: Math.max(1, Number(item.quantity) || 1) }));
    const review = reviewSpeciesAdditions({ aquarium: current, items: normalized, speciesCatalog: fishData });
    if (!review || ['block', 'complete_information'].includes(getTankCompatibilityAddPolicy(review.status))) {
      throw new Error(t('encyclopedia.addCombinationBlocked'));
    }
    const result = await recordExistingLivestock({ repository, aquarium: current, items: normalized, speciesCatalog: fishData, operationId: `compatibility:${crypto.randomUUID()}` });
    if (result.failedItems.length > 0) throw new Error(t('encyclopedia.addCombinationBlocked'));
    setActiveAquarium(result.aquarium);
    setAquariums(existing => existing.map(item => item.id === result.aquarium.id ? result.aquarium : item));
    return { message: t('encyclopedia.addedManyToTank', { count: result.savedItems.length, tankName: result.aquarium.name, names: '' }) };
  };

  const changeTargetTank = (aquariumId: string) => {
    const tank = aquariums.find(item => item.id === aquariumId);
    if (!tank) return;
    setActiveAquarium(tank);
    const params = new URLSearchParams(location.search);
    params.set('tank', aquariumId);
    navigate({ pathname: '/compatibility', search: `?${params.toString()}` }, { replace: true });
  };

  const openTankDetails = (missingRuleCodes: string[], aquariumId: string) => {
    const panel = getCompatibilityTankSettingsPanel(missingRuleCodes);
    if (!panel) return; // evidence gaps cannot be fixed by tank forms
    navigate(taskRoutes.aquarium.settingsForCompatibility(panel, aquariumId, speciesIds));
  };

  return (
    <PageShell
      layoutMode="standard"
      maxWidth="max-w-6xl"
      className="compatibility-page"
    >
      {/* ─── 移动端专属二级顶栏：遵循 Header Token，支持下滑紧凑收缩与吸顶常驻 ─── */}
      <div className={cn(
        "compatibility-mobile-header sticky top-0 z-40 flex md:hidden items-center justify-between gap-2 bg-bg/95 backdrop-blur-md transition-all duration-300 w-full",
        isHeaderScrolled
          ? "py-1 px-1.5 shadow-sm border-b border-slate-200/60"
          : "py-1.5 px-0 mb-1"
      )}>
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            data-action-id="compatibility.back"
            onClick={() => {
              const target = popNavigation();
              if (target) navigate(target);
              else navigate('/aquarium');
            }}
            aria-label={isEn ? 'Back' : '返回'}
            className={cn(
              "group flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-2.5 font-bold text-slate-800 shadow-2xs hover:bg-[#EFF6F8] cursor-pointer shrink-0 transition-all",
              isHeaderScrolled ? "h-7 text-[10.5px]" : "h-8 text-[11px]"
            )}
          >
            <span className={cn(
              "flex items-center justify-center rounded-full bg-[#1E3F4B] text-white shadow-2xs transition-all",
              isHeaderScrolled ? "h-4.5 w-4.5" : "h-5 w-5"
            )}>
              <ArrowLeft className={isHeaderScrolled ? "h-2.5 w-2.5 text-white" : "h-3 w-3 text-white"} />
            </span>
            {/* Only the arrow is visible; accessible name remains in aria-label. */}
          </button>
          <span className={cn(
            "font-serif font-bold text-slate-900 tracking-tight whitespace-nowrap transition-all",
            isHeaderScrolled ? "text-[15px]" : "text-[18px]"
          )}>
            {isEn ? 'Compatibility' : '混养诊断'}
          </span>
          <span className="rounded-full bg-slate-100 px-1.5 py-0.2 text-[9px] font-bold text-slate-700 border border-slate-200/80 truncate max-w-[100px]">
            {activeAquarium?.name || (isEn ? 'My Tank' : '我的鱼缸')}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => navigate('/encyclopedia?mode=browse')}
            aria-label={isEn ? 'Atlas' : '浏览图鉴'}
            title={isEn ? 'Atlas' : '浏览图鉴'}
            className={cn(
              "flex items-center justify-center rounded-full border border-slate-200 bg-white text-[#1E3F4B] shadow-2xs hover:bg-[#EFF6F8] cursor-pointer transition-all",
              isHeaderScrolled ? "h-7 w-7" : "h-8 w-8"
            )}
          >
            <BookOpen className={isHeaderScrolled ? "h-3.5 w-3.5 text-[#1E3F4B]" : "h-4 w-4 text-[#1E3F4B]"} />
          </button>
          <button
            type="button"
            onClick={() => navigate(taskRoutes.aquarium.settings('parameters'))}
            aria-label={isEn ? 'Tank' : '鱼缸档案'}
            title={isEn ? 'Tank' : '鱼缸档案'}
            className={cn(
              "flex items-center justify-center rounded-full border border-slate-200 bg-white text-[#1E3F4B] shadow-2xs hover:bg-[#EFF6F8] cursor-pointer transition-all",
              isHeaderScrolled ? "h-7 w-7" : "h-8 w-8"
            )}
          >
            <Droplets className={isHeaderScrolled ? "h-3.5 w-3.5 text-[#1E3F4B]" : "h-4 w-4 text-[#1E3F4B]"} />
          </button>
        </div>
      </div>

      {/* ─── 统一主页与全站标准体系的顶栏标头 (StandardSubpageHeader) ─── */}
      <StandardSubpageHeader
        className="hidden md:flex mb-2"
        variant="external"
        hideBackButton={false}
        backFallbackPath="/aquarium"
        eyebrow={null}
        title={isEn ? 'Evaluate Species Compatibility' : '先看能不能一起养'}
        subtitle={
          isEn
            ? 'Input desired species to cross-verify water tolerances, temperaments, swimming layers, and conflict mitigation.'
            : '输入心仪物种，实时交叉验算水质耐受、性情水层与冲突化解方案。'
        }
        actions={
          <div className="interactive-tank-tools flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/encyclopedia?mode=browse')}
              className="interactive-tank-tool"
              title={isEn ? 'Browse Species Atlas' : '物种图鉴'}
            >
              <BookOpen className="h-4 w-4 text-[#1E3F4B]" />
              <span>{isEn ? 'Species Atlas' : '物种图鉴'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate(taskRoutes.aquarium.settings('parameters'))}
              className="interactive-tank-tool"
              title={isEn ? 'Aquarium Profile' : '鱼缸档案'}
            >
              <Droplets className="h-4 w-4 text-[#1E3F4B]" />
              <span>{isEn ? 'Tank Profile' : '鱼缸档案'}</span>
            </button>
          </div>
        }
      />

      <section data-ui-block="compatibility-workspace" className="editorial-workspace mx-auto mt-1 sm:mt-4 w-full">
        {tankLoadState !== 'ready' || (requestedTankId && !activeAquarium) ? (
          <section role={tankLoadState === 'ready' ? 'alert' : 'status'}
            data-ui-block="compatibility-target-tank-gate"
            className="rounded-2xl bg-white px-5 py-8 text-sm text-slate-700">
            <h2 className="text-base font-bold text-slate-900">
              {tankLoadState === 'loading' ? '正在读取目标鱼缸…'
                : tankLoadState === 'error' ? '鱼缸资料暂时无法读取'
                : '原目标鱼缸不存在或已删除'}
            </h2>
            <p className="mt-2">{tankLoadState === 'ready'
              ? '已保留原物种候选，但不会自动将本次判断或入缸操作转向其他鱼缸。'
              : '暂不进行混养判断或生物写入。'}</p>
            <button type="button" onClick={() => navigate(taskRoutes.compatibility.with({ speciesIds }), { replace: true })}
              className="mt-4 rounded-full border border-slate-300 px-4 py-2 font-bold text-slate-800">
              重新选择目标鱼缸
            </button>
          </section>
        ) : <CompatibilityRiskCalculator
          speciesIds={speciesIds}
          onSpeciesIdsChange={syncSpecies}
          preferredSpeciesIds={activeAquarium?.fishes.map(item => item.fishId) || []}
          aquariums={aquariums}
          activeAquariumId={activeAquarium?.id}
          onAquariumChange={changeTargetTank}
          onAddToAquarium={addToAquarium}
          onRequestTankInfo={openTankDetails}
          onEditTankSettings={(panel, aquariumId) =>
            navigate(taskRoutes.aquarium.settingsForCompatibility(panel, aquariumId, speciesIds))}
          onCreateTank={() => navigate(taskRoutes.aquarium.create('compatibility'))}
          onViewAquarium={() => navigate('/aquarium')}
          onRecordExistingObservation={id => navigate('/aquarium?tank=' + encodeURIComponent(id) + '&action=observe-existing')}
          onBrowseAtlas={() => navigate('/encyclopedia?mode=browse')}
          onBrowseSpecies={id => navigate(taskRoutes.encyclopedia.species(id, 'compatibility-alternative'))}
        />}
      </section>
      <BackToTopButton threshold={180} />
    </PageShell>
  );
}
