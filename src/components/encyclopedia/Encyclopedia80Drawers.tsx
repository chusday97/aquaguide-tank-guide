import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowLeftRight, Sparkles, ChevronsUpDown, Heart, Settings, X, Plus, Check, ArrowRight, ExternalLink } from 'lucide-react';
import { Draggable80Sheet } from '../common/Draggable80Sheet';
import { lazyWithRecovery } from '../../lib/lazyWithRecovery';
import { AquaMascotAvatar } from '../care/AquaMascotAvatar';
import type { Fish, Aquarium } from '../../types';
import { cn } from '@/lib/utils';
import { getSpeciesDisplayImage } from '../../lib/speciesVisual';
import { taskRoutes } from '../../services/navigation/task-routes';

const CompatibilityRiskCalculator = lazyWithRecovery(() => import('../CompatibilityRiskCalculator').then(m => ({ default: m.CompatibilityRiskCalculator })), 'compatibility-calculator');
const CareQaPanel = lazyWithRecovery(() => import('../care/CareQaPanel').then(m => ({ default: m.CareQaPanel })), 'aqua-care-qa');

export interface Encyclopedia80DrawersProps {
  activeDrawer: 'search' | 'compatibility' | 'ai' | 'pagination' | 'wishlist' | 'settings' | null;
  onClose: () => void;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  filteredFishes: Fish[];
  onSelectFish: (fish: Fish) => void;
  onAddFishToTank: (fish: Fish) => void;
  onAddToCompatibility: (fish: Fish) => void;
  calculatorSpeciesIds: string[];
  onCalculatorSpeciesIdsChange: (ids: string[]) => void;
  ownedFishIds: Set<string>;
  aquariumSnapshots: Aquarium[];
  currentAquarium: Aquarium | null;
  targetAquariumId?: string;
  currentResultPage: number;
  resultPageCount: number;
  resultItemCount: number;
  onGoToPage: (page: number) => void;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  categories: string[];
  wishlistFishIds: Set<string>;
  wishlistFishes: Fish[];
  onToggleWishlist: (fish: Fish) => void;
  viewMode: 'scene' | 'browse' | 'compatibility';
  onViewModeChange: (mode: 'scene' | 'browse' | 'compatibility') => void;
  isEn?: boolean;
}

export function Encyclopedia80Drawers({
  activeDrawer,
  onClose,
  searchTerm,
  onSearchChange,
  filteredFishes,
  onSelectFish,
  onAddFishToTank,
  onAddToCompatibility,
  calculatorSpeciesIds,
  onCalculatorSpeciesIdsChange,
  ownedFishIds,
  aquariumSnapshots,
  currentAquarium,
  targetAquariumId,
  currentResultPage,
  resultPageCount,
  resultItemCount,
  onGoToPage,
  selectedCategory,
  onSelectCategory,
  categories,
  wishlistFishIds,
  wishlistFishes,
  onToggleWishlist,
  viewMode,
  onViewModeChange,
  isEn = false,
}: Encyclopedia80DrawersProps) {
  const navigate = useNavigate();
  if (!activeDrawer) return null;

  // 1. 搜索与生态位筛选抽屉
  if (activeDrawer === 'search') {
    const quickTags = ['全部', '温和群游', '上层浮水', '中层穿梭', '底层异型鼠鱼', '新手耐养', '水草共生'];
    return (
      <Draggable80Sheet
        isOpen={true}
        onClose={onClose}
        title={isEn ? 'Species Search & Filters' : '物种精准搜索与标签过滤'}
        subtitle={isEn ? `Showing ${filteredFishes.length} matching species` : `当前匹配到 ${filteredFishes.length} 种水族生物`}
        icon={<Search className="h-5 w-5" />}
      >
        <div className="flex flex-col gap-4">
          {/* 大号清透搜索输入框 */}
          <div className="relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              autoFocus
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={isEn ? 'Search common name, scientific name, layer, or traits...' : '搜索中文俗名、拉丁学名、适温、pH 或水层特征...'}
              className="w-full h-12 pl-11 pr-10 rounded-2xl bg-[#EFF6F8]/80 border border-[#1E3F4B]/15 text-[15px] font-bold text-[#1E3F4B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E3F4B]/30 focus:bg-white transition-all shadow-2xs"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* 快捷生态标签胶囊 */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-500 mr-1">快捷标签:</span>
            {quickTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  if (tag === '全部') onSearchChange('');
                  else onSearchChange(tag);
                }}
                className={cn(
                  "px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer shadow-2xs",
                  (searchTerm === tag || (tag === '全部' && !searchTerm))
                    ? "bg-[#1E3F4B] text-white"
                    : "bg-[#EFF6F8] text-[#1E3F4B] hover:bg-slate-200/70"
                )}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* 搜索结果卡片流 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
            {filteredFishes.slice(0, 36).map((fish) => {
              const imgUrl = getSpeciesDisplayImage(fish);
              return (
                <div
                  key={fish.id}
                  onClick={() => {
                    onSelectFish(fish);
                    onClose();
                  }}
                  className="group relative flex items-center gap-3 p-3 rounded-2xl bg-white border border-slate-200/90 hover:border-[#1E3F4B]/40 hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="h-14 w-14 rounded-xl bg-[#EFF6F8]/60 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                    <img
                      src={imgUrl}
                      alt={fish.name}
                      className="h-full w-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform"
                      loading="lazy"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-black text-[#1E3F4B] truncate">
                      {fish.name}
                    </div>
                    <div className="text-[10px] text-slate-400 italic truncate">
                      {fish.scientificName}
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500 mt-1 flex items-center gap-2">
                      <span>{(fish as any).temperature?.min || (fish as any).minTemp || 22}-{(fish as any).temperature?.max || (fish as any).maxTemp || 28}°C</span>
                      <span>·</span>
                      <span>pH {(fish as any).ph?.min || (fish as any).minPh || 6.0}-{(fish as any).ph?.max || (fish as any).maxPh || 7.5}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddToCompatibility(fish);
                      onClose();
                    }}
                    title="选入混养对比"
                    className="h-7 w-7 rounded-full bg-[#EFF6F8] hover:bg-[#1E3F4B] hover:text-white text-[#1E3F4B] flex items-center justify-center shrink-0 transition-all cursor-pointer"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </Draggable80Sheet>
    );
  }

  // 2. 混养测算抽屉
  if (activeDrawer === 'compatibility') {
    return (
      <Draggable80Sheet
        isOpen={true}
        onClose={onClose}
        title={isEn ? 'Instant Compatibility Sandbox' : '⇄ 智能混养快速对撞'}
        subtitle={isEn ? 'Simulate territorial, temperature and parameter conflicts in place' : '在当前阅读位置即时验算物种冲突与生态兼容'}
        icon={<ArrowLeftRight className="h-5 w-5" />}
        footer={
          <div className="flex items-center justify-between gap-3">
            <span className="text-[12px] font-medium text-slate-500">
              提示：可直接在此面板调配生物组合，或前往完整工作台。
            </span>
            <button
              type="button"
              onClick={() => {
                onViewModeChange('compatibility');
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1E3F4B] hover:bg-[#2A5B6C] text-white text-[12px] font-black shadow-xs transition-colors cursor-pointer"
            >
              <span>前往全屏混养工作台</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        }
      >
        <div className="py-1">
          <React.Suspense fallback={<p role="status" className="p-6 text-center text-sm text-slate-500">{isEn ? 'Loading compatibility…' : '正在加载混养测算…'}</p>}>
          <CompatibilityRiskCalculator
            speciesIds={calculatorSpeciesIds}
            onSpeciesIdsChange={onCalculatorSpeciesIdsChange}
            preferredSpeciesIds={Array.from(ownedFishIds)}
            aquariums={aquariumSnapshots}
            activeAquariumId={currentAquarium?.id || targetAquariumId}
          />
          </React.Suspense>
        </div>
      </Draggable80Sheet>
    );
  }

  // 3. Aqua AI 智能水境顾问抽屉
  if (activeDrawer === 'ai') {
    return (
      <Draggable80Sheet
        isOpen={true}
        onClose={onClose}
        title={isEn ? 'Aqua Care Advisor' : 'Aqua 养鱼顾问'}
        subtitle={isEn ? 'Ask questions about species care, temperament, and tank setups' : '针对图鉴物种的饲养难点、混养脾气与造景搭配即时解答'}
        icon={<AquaMascotAvatar size={32} variant="circle" />}
      >
        <div className="h-full min-h-[460px]">
          <React.Suspense fallback={<p role="status" className="p-6 text-center text-sm text-slate-500">{isEn ? 'Loading Aqua…' : '正在加载 Aqua…'}</p>}>
          <CareQaPanel
            isEn={isEn}
            aquariumSummary={currentAquarium?.name || '图鉴水族箱'}
            selectedSpeciesIds={calculatorSpeciesIds}
            onOpenGuide={(guideId) => {
              onClose();
              navigate(taskRoutes.care.topic(guideId));
            }}
            onOpenCompatibility={() => {
              onViewModeChange('compatibility');
              onClose();
            }}
            onOpenAquarium={() => {
              onClose();
              navigate('/aquarium');
            }}
            onOpenSpecies={(id) => {
              const target = filteredFishes.find(f => f.id === id);
              if (target) {
                onSelectFish(target);
              } else {
                navigate(`/encyclopedia?species=${encodeURIComponent(id)}&source=qa`);
              }
              onClose();
            }}
            onClose={onClose}
          />
          </React.Suspense>
        </div>
      </Draggable80Sheet>
    );
  }

  // 4. 分类大纲与跳页导航抽屉
  if (activeDrawer === 'pagination') {
    const pageNumbers = Array.from({ length: resultPageCount }, (_, i) => i);
    return (
      <Draggable80Sheet
        isOpen={true}
        onClose={onClose}
        title={isEn ? 'Category Atlas & Quick Jump' : '↕ 分类大纲与快速跳页'}
        subtitle={isEn ? `Page ${currentResultPage + 1} of ${resultPageCount} (${resultItemCount} species total)` : `当前第 ${currentResultPage + 1} 页 / 共 ${resultPageCount} 页 (共 ${resultItemCount} 种生物)`}
        icon={<ChevronsUpDown className="h-5 w-5" />}
      >
        <div className="flex flex-col gap-6">
          {/* 科属分类大纲网格 */}
          <div>
            <h3 className="text-[13px] font-black text-[#1E3F4B] mb-2.5 flex items-center gap-1.5">
              <span>水族生物科属大纲</span>
              <span className="text-[11px] font-normal text-slate-400">（点击直接直达分类首屏）</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat);
                      onGoToPage(0);
                      onClose();
                    }}
                    className={cn(
                      "p-3 rounded-2xl border text-left transition-all cursor-pointer shadow-2xs",
                      isSelected
                        ? "bg-[#1E3F4B] border-[#1E3F4B] text-white"
                        : "bg-white border-slate-200/90 text-slate-800 hover:border-[#1E3F4B]/40 hover:bg-[#EFF6F8]"
                    )}
                  >
                    <div className="text-[13px] font-black">{cat}</div>
                    <div className={cn("text-[10px] mt-0.5", isSelected ? "text-slate-200" : "text-slate-400")}>
                      {isSelected ? '当前激活' : '快速直达'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 数字快速跳页矩阵 */}
          <div>
            <h3 className="text-[13px] font-black text-[#1E3F4B] mb-2.5 flex items-center gap-1.5">
              <span>快速跳转至指定页码</span>
              <span className="text-[11px] font-normal text-slate-400">（点击数字立即切页）</span>
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              {pageNumbers.map((pageIdx) => {
                const isCurrent = pageIdx === currentResultPage;
                return (
                  <button
                    key={pageIdx}
                    type="button"
                    onClick={() => {
                      onGoToPage(pageIdx);
                      onClose();
                    }}
                    className={cn(
                      "h-10 min-w-10 px-2 rounded-xl text-[13px] font-black transition-all cursor-pointer shadow-2xs flex items-center justify-center",
                      isCurrent
                        ? "bg-[#1E3F4B] text-white shadow-xs scale-105"
                        : "bg-white border border-slate-200/90 text-[#1E3F4B] hover:bg-[#EFF6F8]"
                    )}
                  >
                    {pageIdx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Draggable80Sheet>
    );
  }

  // 5. 心仪种草清单抽屉
  if (activeDrawer === 'wishlist') {
    return (
      <Draggable80Sheet
        isOpen={true}
        onClose={onClose}
        title={isEn ? 'My Wishlist & Favorites' : '♡ 我的心仪种草清单'}
        subtitle={isEn ? `Saved ${wishlistFishIds.size} favorite species` : `已收藏 ${wishlistFishIds.size} 种水族生物`}
        icon={<Heart className="h-5 w-5 text-rose-500 fill-rose-500" />}
        footer={
          wishlistFishes.length > 0 ? (
            <div className="flex items-center justify-between gap-3">
              <span className="text-[12px] font-medium text-slate-500">
                可批量带入混养测算，提前校验新宠生态兼容。
              </span>
              <button
                type="button"
                onClick={() => {
                  onCalculatorSpeciesIdsChange(Array.from(wishlistFishIds));
                  onViewModeChange('compatibility');
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1E3F4B] hover:bg-[#2A5B6C] text-white text-[12px] font-black shadow-xs transition-colors cursor-pointer"
              >
                <span>一键将心仪生物带入混养测算</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : undefined
        }
      >
        {wishlistFishes.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <Heart className="h-10 w-10 mx-auto mb-2 text-slate-300" />
            <div className="text-[14px] font-bold text-slate-700">暂无收藏的生物</div>
            <div className="text-[11px] mt-1">在图鉴卡片右上角点击爱心，即可收录到此处。</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {wishlistFishes.map((fish) => {
              const imgUrl = getSpeciesDisplayImage(fish);
              return (
                <div
                  key={fish.id}
                  onClick={() => {
                    onSelectFish(fish);
                    onClose();
                  }}
                  className="group relative flex items-center gap-3 p-3 rounded-2xl bg-white border border-slate-200/90 hover:border-[#1E3F4B]/40 hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="h-14 w-14 rounded-xl bg-[#EFF6F8]/60 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                    <img
                      src={imgUrl}
                      alt={fish.name}
                      className="h-full w-full object-contain mix-blend-multiply"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-black text-[#1E3F4B] truncate">
                      {fish.name}
                    </div>
                    <div className="text-[10px] text-slate-400 italic truncate">
                      {fish.scientificName}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1">
                      {fish.category || '淡水鱼'} · {fish.housingMode || '群游'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist(fish);
                    }}
                    title="移出心愿单"
                    className="p-1.5 rounded-full hover:bg-slate-100 text-rose-500"
                  >
                    <Heart className="h-4 w-4 fill-current" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </Draggable80Sheet>
    );
  }

  // 6. 图鉴显示偏好设置抽屉
  if (activeDrawer === 'settings') {
    return (
      <Draggable80Sheet
        isOpen={true}
        onClose={onClose}
        title={isEn ? 'Atlas Display & Scientific Settings' : '⚙️ 图鉴显示与参数偏好设置'}
        subtitle={isEn ? 'Configure presentation modes and environmental metrics' : '自定义生息画卷呈现模式与水质科学基准'}
        icon={<Settings className="h-5 w-5" />}
      >
        <div className="flex flex-col gap-6 max-w-xl">
          {/* 模式切换 */}
          <div>
            <h3 className="text-[13px] font-black text-[#1E3F4B] mb-2">生息画卷呈现模式</h3>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onViewModeChange('browse');
                  onClose();
                }}
                className={cn(
                  "p-3 rounded-2xl border text-center transition-all cursor-pointer shadow-2xs",
                  viewMode === 'browse'
                    ? "bg-[#1E3F4B] text-white border-[#1E3F4B]"
                    : "bg-white text-slate-700 border-slate-200/90 hover:bg-[#EFF6F8]"
                )}
              >
                <div className="text-[13px] font-black">沉浸画卷</div>
                <div className="text-[10px] opacity-70 mt-0.5">生息标本与水深刻度</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  onViewModeChange('scene');
                  onClose();
                }}
                className={cn(
                  "p-3 rounded-2xl border text-center transition-all cursor-pointer shadow-2xs",
                  viewMode === 'scene'
                    ? "bg-[#1E3F4B] text-white border-[#1E3F4B]"
                    : "bg-white text-slate-700 border-slate-200/90 hover:bg-[#EFF6F8]"
                )}
              >
                <div className="text-[13px] font-black">3D 生态场景</div>
                <div className="text-[10px] opacity-70 mt-0.5">全景漫游与水族生境</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  onViewModeChange('compatibility');
                  onClose();
                }}
                className={cn(
                  "p-3 rounded-2xl border text-center transition-all cursor-pointer shadow-2xs",
                  viewMode === 'compatibility'
                    ? "bg-[#1E3F4B] text-white border-[#1E3F4B]"
                    : "bg-white text-slate-700 border-slate-200/90 hover:bg-[#EFF6F8]"
                )}
              >
                <div className="text-[13px] font-black">混养对撞舱</div>
                <div className="text-[10px] opacity-70 mt-0.5">多维冲突数学验算</div>
              </button>
            </div>
          </div>

          {/* 科学基准指标 */}
          <div className="rounded-2xl bg-[#EFF6F8]/70 border border-[#1E3F4B]/15 p-4">
            <h4 className="text-[12px] font-black text-[#1E3F4B] mb-1">权威科学标定体系</h4>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              AquaGuide 图鉴数据依据 FishBase 国际鱼类数据库与水族学科研实证校准，水温基准范围为 14°C - 32°C，pH 范围为 5.0 - 8.5。
            </p>
          </div>
        </div>
      </Draggable80Sheet>
    );
  }

  return null;
}
