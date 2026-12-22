import React from 'react';
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { AdaptiveTaskContent } from '@/src/components/common/AdaptiveTaskContent';
import { Button } from '@/components/ui/button';
import { FishSymbol, Plus, Camera, Info, Sparkles, ChevronLeft } from 'lucide-react';
import { Aquarium } from '@/src/types';
import { fishData } from '@/src/data/fishData';
import {
  getSpeciesDisplayImage,
  getSpeciesImageClass,
  getSpeciesImageSurfaceClass,
} from '@/src/lib/speciesVisual';

export interface TankRosterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeAquarium: Aquarium | null;
  onFocusSpecies?: (speciesId: string) => void;
  onViewSpeciesDetail?: (speciesId: string) => void;
  onAddSpecies?: () => void;
  renderCare?: (speciesId: string) => React.ReactNode;
  isEn?: boolean;
}

export const TankRosterDialog: React.FC<TankRosterDialogProps> = ({
  open,
  onOpenChange,
  activeAquarium,
  onFocusSpecies,
  onViewSpeciesDetail,
  onAddSpecies,
  renderCare,
  isEn = false,
}) => {
  if (!activeAquarium) return null;

  const fishes = activeAquarium.fishes || [];
  const totalCount = fishes.reduce((sum, f) => sum + (f.quantity || 1), 0);
  const uniqueSpeciesIds = Array.from(new Set(fishes.map((f) => f.fishId)));

  return (
    <Dialog modal={false} open={open} onOpenChange={onOpenChange}>
      <AdaptiveTaskContent sceneSide className="flex min-h-0 flex-col p-0">
        <DialogHeader className="shrink-0 border-b border-slate-100/90 bg-white px-4 sm:px-5 py-3.5 text-left">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="flex md:hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-100 transition-all cursor-pointer"
              aria-label="返回"
              title="返回"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1E3F4B] text-white shadow-2xs">
              <FishSymbol className="h-4.5 w-4.5" />
            </div>
            <div>
              <DialogTitle className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                {isEn ? 'Tank Livestock Roster' : '缸内在养名册'}
              </DialogTitle>
              <DialogDescription className="text-xs font-medium text-slate-500">
                {isEn
                  ? `${uniqueSpeciesIds.length} species · ${totalCount} residents total`
                  : `共收录 ${uniqueSpeciesIds.length} 个物种 · ${totalCount} 条水族居民`}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 overscroll-contain">
          {uniqueSpeciesIds.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3">
                <FishSymbol className="h-7 w-7" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">
                {isEn ? 'No fish recorded yet' : '鱼缸里还没有添加生物'}
              </h3>
              <p className="mt-1 text-xs text-slate-500 max-w-[240px]">
                {isEn
                  ? 'Add fish or plants to enable compatibility checks & 3D swimming!'
                  : '添加缸内现有生物，开启相容性分析与 3D 伴游仿真！'}
              </p>
              <Button
                type="button"
                onClick={() => {
                  onOpenChange(false);
                  onAddSpecies?.();
                }}
                className="mt-4 rounded-full bg-[#1E3F4B] text-white text-xs font-bold h-9 px-4 shadow-sm hover:bg-[#2A5B6C] transition-colors cursor-pointer"
              >
                <Plus className="mr-1 h-3.5 w-3.5" />
                {isEn ? 'Record First Resident' : '立即记录第一条生物'}
              </Button>
            </div>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {uniqueSpeciesIds.map((uId) => {
                const fishInfo = fishData.find((f) => f.id === uId || f.name === uId);
                const count = fishes
                  .filter((f) => f.fishId === uId)
                  .reduce((s, f) => s + (f.quantity || 1), 0);
                const displayName = fishInfo?.name || String(uId);

                return (
                  <div
                    key={uId}
                    className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-slate-300 transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-50 border border-slate-100 overflow-hidden p-1">
                        {fishInfo ? (
                          <img
                            src={getSpeciesDisplayImage(fishInfo)}
                            alt={displayName}
                            className={`h-full w-full object-contain ${getSpeciesImageSurfaceClass(
                              fishInfo
                            )} ${getSpeciesImageClass(fishInfo)}`}
                          />
                        ) : (
                          <FishSymbol className="h-6 w-6 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-[13.5px] font-bold text-slate-900 truncate">
                            {displayName}
                          </h4>
                          <span className="shrink-0 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/60 px-1.5 py-0.2 text-[9.5px] font-mono font-bold">
                            ×{count}
                          </span>
                        </div>
                        <p className="text-[10.5px] font-medium text-slate-400 italic truncate mt-0.5">
                          {fishInfo?.scientificName || '已在养水族'}
                        </p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="text-[10px] text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded-md font-medium">
                            {fishInfo?.waterTemperature || '适温 22-26°C'}
                          </span>
                          <span className="text-[10px] text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded-md font-medium">
                            {fishInfo?.phLevel || 'pH 6.5-7.5'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onOpenChange(false);
                          onFocusSpecies?.(uId);
                        }}
                        title={isEn ? 'Focus 3D camera' : '镜头聚焦'}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition-colors cursor-pointer"
                      >
                        <Camera className="h-3 w-3 text-slate-600" />
                        <span>{isEn ? 'Focus' : '聚焦'}</span>
                      </button>
                      {fishInfo && (
                        <button
                          type="button"
                          onClick={() => {
                            onOpenChange(false);
                            onViewSpeciesDetail?.(uId);
                          }}
                          title={isEn ? 'View Encyclopedia' : '查看图鉴'}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          <Info className="h-3 w-3 text-slate-500" />
                          <span>{isEn ? 'Detail' : '档案'}</span>
                        </button>
                      )}
                    </div>
                    {renderCare && <details className="w-full min-w-0 border-t border-slate-100 pt-2">
                      <summary className="cursor-pointer text-xs font-semibold text-[#1E3F4B] py-2">{isEn ? 'Care for this species' : '专属养护'}</summary>
                      <div className="mt-2">{renderCare(uId)}</div>
                    </details>}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <DialogFooter className="shrink-0 border-t border-slate-100 bg-slate-50/80 p-3 px-5 sm:flex sm:justify-end">
          <Button
            type="button"
            onClick={() => {
              onOpenChange(false);
              onAddSpecies?.();
            }}
            className="w-full sm:w-auto h-10 rounded-full bg-[#1E3F4B] text-white font-bold text-xs shadow-sm hover:bg-[#2A5B6C] transition-colors cursor-pointer"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            {isEn ? 'Record More Residents' : '记录新生物入缸'}
          </Button>
        </DialogFooter>
      </AdaptiveTaskContent>
    </Dialog>
  );
};
