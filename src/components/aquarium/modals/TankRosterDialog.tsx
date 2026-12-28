import React from 'react';
import { ResponsiveSideDrawer } from '@/src/components/common/ResponsiveSideDrawer';
import { Aquarium } from '@/src/types';
import { runtimeFishData as fishData } from '@/src/data/runtimeContentCatalog';
import { getCleanSpeciesProfile } from '@/src/services/aquarium/clean-profile.service';
import { getSpeciesDisplayImage } from '@/src/lib/speciesVisual';
import { SlidingNumber } from '@/src/components/common/AquaMotionPrimitives';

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
    <ResponsiveSideDrawer
      isOpen={open}
      onClose={() => onOpenChange(false)}
      title={isEn ? 'Tank Residents' : '缸内居民'}
      subtitle={
        isEn
          ? `${uniqueSpeciesIds.length} species · ${totalCount} residents total`
          : `${uniqueSpeciesIds.length} 种共 ${totalCount} 尾 · 点选聚焦 3D 或查看档案`
      }
      footer={
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onOpenChange(false);
              onAddSpecies?.();
            }}
            className="!h-auto !min-h-0 text-[12px] text-[#536A74] hover:text-[#162A33] transition-colors cursor-pointer"
          >
            + {isEn ? 'Add Resident' : '添加新生物'}
          </button>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="!h-8 !min-h-0 rounded-full bg-[#162A33] px-5 text-[12px] font-medium text-white shadow-[0_10px_22px_-10px_rgba(22,42,51,0.45)] hover:bg-[#102128] active:scale-[0.98] transition-all cursor-pointer"
          >
            {isEn ? 'Done' : '完成'}
          </button>
        </div>
      }
    >
      {uniqueSpeciesIds.length === 0 ? (
        <div className="py-16 text-center">
          <div className="text-[14px] font-medium text-[#162A33]">
            {isEn ? 'No residents recorded yet' : '鱼缸里还没有添加生物'}
          </div>
          <p className="mx-auto mt-2 max-w-[240px] text-[11.5px] text-[#92A6B0]">
            {isEn
              ? 'Add fish or plants to unlock care briefs & 3D swimming.'
              : '添加缸内生物后，即可开启整缸照护看板与 3D 伴游。'}
          </p>
        </div>
      ) : (
        <div>
          {/* Giant Ultra-Light Hero Readout (ZERO card box) */}
          <div className="flex items-baseline justify-between pb-5">
            <div className="text-[36px] font-extralight leading-none tracking-[-0.03em] text-[#162A33] tabular-nums">
              <SlidingNumber value={totalCount} />
              <span className="ml-1.5 text-[12.5px] font-normal text-[#92A6B0]">
                {isEn ? 'residents' : '尾在养'}
              </span>
            </div>
            <span className="text-[11px] text-[#0369A1]">
              {uniqueSpeciesIds.length} {isEn ? 'species' : '个物种'}
            </span>
          </div>

          {/* Unboxed Floating Specimen List separated only by 0.5px hairlines */}
          <div className="divide-y divide-[#162A33]/[0.07]">
            {uniqueSpeciesIds.map((uId) => {
              const fishInfo = fishData.find((f) => f.id === uId || f.name === uId);
              const count = fishes
                .filter((f) => f.fishId === uId)
                .reduce((s, f) => s + (f.quantity || 1), 0);
              const displayName = fishInfo?.name || String(uId);
              const imgUrl = fishInfo ? getSpeciesDisplayImage(fishInfo) : null;

              return (
                <div key={uId} className="py-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3.5">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={displayName}
                          loading="lazy"
                          className="h-9 w-12 shrink-0 object-contain"
                        />
                      ) : (
                        <span className="h-9 w-12 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2">
                          <h4 className="truncate text-[13px] font-medium text-[#162A33]">
                            {displayName}
                          </h4>
                          <span className="shrink-0 text-[12px] font-normal text-[#92A6B0] tabular-nums">
                            ×{count}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-[10.5px] text-[#92A6B0]">
                          {(() => {
                            if (!fishInfo) return isEn ? 'Recorded in tank' : '缸内记录';
                            const clean = getCleanSpeciesProfile(fishInfo, isEn);
                            return (
                              [clean.hasTemp ? clean.tempText : '', clean.phText || '']
                                .filter(Boolean)
                                .join(' · ') || (isEn ? 'Recorded in tank' : '缸内记录')
                            );
                          })()}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3.5 text-[11.5px]">
                      <button
                        type="button"
                        onClick={() => {
                          onOpenChange(false);
                          onFocusSpecies?.(uId);
                        }}
                        className="!h-auto !min-h-0 text-[#536A74] hover:text-[#162A33] transition-colors cursor-pointer"
                      >
                        {isEn ? 'Focus' : '聚焦'}
                      </button>
                      {fishInfo && (
                        <button
                          type="button"
                          onClick={() => {
                            onOpenChange(false);
                            onViewSpeciesDetail?.(uId);
                          }}
                          className="!h-auto !min-h-0 text-[#0369A1] hover:text-[#162A33] transition-colors cursor-pointer"
                        >
                          {isEn ? 'Profile' : '档案'}
                        </button>
                      )}
                    </div>
                  </div>

                  {renderCare && (
                    <details className="mt-2.5 pl-[62px]">
                      <summary className="cursor-pointer select-none text-[11px] text-[#536A74] hover:text-[#162A33]">
                        {isEn ? 'Species care checklist ▾' : '查看专属养护 ▾'}
                      </summary>
                      <div className="mt-2">{renderCare(uId)}</div>
                    </details>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </ResponsiveSideDrawer>
  );
};
