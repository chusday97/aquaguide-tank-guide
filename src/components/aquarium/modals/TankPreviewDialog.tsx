import React, { Suspense } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Aquarium } from '@/src/types';
import { fishData } from '@/src/data/fishData';
import { getSpeciesDisplayImage } from '@/src/lib/speciesVisual';
import { getSpeciesImageClass, getSpeciesImageSurfaceClass } from '@/src/lib/speciesVisual';

const ThreeAquarium = React.lazy(() =>
  import('../../ThreeAquarium').then((module) => ({ default: module.ThreeAquarium }))
);

export interface TankPreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeAquarium: Aquarium | null;
  active3DSpecies: string | null;
  setActive3DSpecies: (speciesId: string | null) => void;
  handleAquariumSpeciesSelect: (fishId: string | null) => void;
  tankVolumeLiters: number;
  totalStockedQuantity: number;
  isEn: boolean;
}

export const TankPreviewDialog: React.FC<TankPreviewDialogProps> = ({
  open,
  onOpenChange,
  activeAquarium,
  active3DSpecies,
  setActive3DSpecies,
  handleAquariumSpeciesSelect,
  tankVolumeLiters,
  totalStockedQuantity,
  isEn,
}) => {
  if (!activeAquarium) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="h-[92dvh] w-[96vw] max-w-[1180px] overflow-hidden rounded-[24px] border-border p-0 md:h-[calc(100dvh-24px)] md:w-[calc(100vw-32px)] md:max-w-[1480px]">
        <DialogHeader className="sr-only">
          <DialogTitle>{isEn ? 'Full Screen Preview' : '鱼缸全屏预览'}</DialogTitle>
          <DialogDescription>
            {isEn ? 'Enlarge to view current 3D tank scene.' : '放大查看当前鱼缸 3D 画面。'}
          </DialogDescription>
        </DialogHeader>
        <div className="grid h-full w-full bg-[#DDEAE8] md:grid-cols-[minmax(0,1fr)_280px]">
          <div id="aquarium-tank-preview" tabIndex={-1} className="relative min-h-0">
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-sky-100 to-emerald-100 text-xs font-bold text-accent">
                  正在加载鱼缸画面...
                </div>
              }
            >
              <ThreeAquarium
                aquarium={activeAquarium}
                activeSpecies={active3DSpecies}
                onSpeciesSelect={handleAquariumSpeciesSelect}
                framing="stage-cover"
              />
            </Suspense>
            <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-1.5 pointer-events-none">
              <div className="bg-white/82 backdrop-blur-sm px-2.5 py-1 rounded-sm text-[10px] font-bold text-ink shadow-sm border border-white/60">
                {activeAquarium.name}
              </div>
              <div className="bg-white/82 backdrop-blur-sm px-2.5 py-1 rounded-sm text-[10px] font-bold text-ink shadow-sm border border-white/60">
                {activeAquarium.waterType === 'Saltwater'
                  ? '海水'
                  : activeAquarium.waterType === 'Freshwater'
                  ? '淡水'
                  : '水体未记录'}{' '}
                ·{' '}
                {activeAquarium.targetTemperature
                  ? `目标 ${activeAquarium.targetTemperature}°C`
                  : '目标温度未记录'}{' '}
                · {tankVolumeLiters > 0 ? `约${tankVolumeLiters}L` : '尺寸未记录'}
              </div>
            </div>
            <div className="app-scrollbar-hidden absolute inset-x-3 bottom-3 z-20 flex gap-2 overflow-x-auto rounded-[18px] bg-white/82 p-2 shadow-lg backdrop-blur-md md:hidden">
              {Array.from(new Set(activeAquarium.fishes.map((item) => item.fishId))).map(
                (fishId) => {
                  const fishInfo = fishData.find((fish) => fish.id === fishId);
                  if (!fishInfo) return null;
                  const quantity = activeAquarium.fishes
                    .filter((item) => item.fishId === fishId)
                    .reduce((sum, item) => sum + (item.quantity || 1), 0);
                  return (
                    <button
                      key={fishId}
                      type="button"
                      onClick={() =>
                        setActive3DSpecies(active3DSpecies === fishId ? null : fishId)
                      }
                      className={`flex min-w-[128px] items-center gap-2 rounded-[14px] border p-2 text-left ${
                        active3DSpecies === fishId
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-white bg-white/88 text-ink/65'
                      }`}
                    >
                      <img
                        src={getSpeciesDisplayImage(fishInfo)}
                        alt={fishInfo.name}
                        className={`h-9 w-9 object-contain ${getSpeciesImageClass(fishInfo)}`}
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-[11px] font-black">
                          {fishInfo.name}
                        </span>
                        <span className="text-[9px] font-bold opacity-55">
                          {quantity} 只/条
                        </span>
                      </span>
                    </button>
                  );
                }
              )}
              {activeAquarium.fishes.length === 0 && (
                <div className="px-3 py-2 text-[11px] font-bold text-ink/45">
                  {isEn ? 'No species in tank yet.' : '还没有缸内物种。'}
                </div>
              )}
            </div>
          </div>
          <aside className="hidden min-h-0 border-l border-white/70 bg-white/78 p-4 backdrop-blur md:block">
            <div className="text-[18px] font-black text-ink">{activeAquarium.name}</div>
            <div className="mt-1 text-[12px] font-bold text-ink/48">
              {isEn ? 'Immersive Tank View' : '沉浸式鱼缸视图'}
            </div>
            <div className="mt-4 grid gap-2">
              {[
                `${
                  activeAquarium.waterType === 'Saltwater'
                    ? '海水'
                    : activeAquarium.waterType === 'Freshwater'
                    ? '淡水'
                    : '水体未记录'
                } · ${
                  activeAquarium.targetTemperature
                    ? `目标 ${activeAquarium.targetTemperature}°C`
                    : '目标温度未记录'
                }`,
                tankVolumeLiters > 0
                  ? `${activeAquarium.dimensions?.length}x${activeAquarium.dimensions?.width}x${activeAquarium.dimensions?.height}cm · 约${tankVolumeLiters}L`
                  : '尺寸未记录',
                `${activeAquarium.fishes.length} 条记录 · ${totalStockedQuantity} 只/条活体`,
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-[16px] bg-white px-3 py-2 text-[12px] font-black text-ink/70 shadow-sm"
                >
                  {item}
                </div>
              ))}
            </div>
            <div className="mt-5 text-[13px] font-black text-ink">
              {isEn ? 'Camera Angle' : '镜头切换'}
            </div>
            <div className="app-scrollbar-hidden mt-2 grid max-h-[48dvh] gap-2 overflow-y-auto">
              {Array.from(new Set(activeAquarium.fishes.map((f) => f.fishId))).map(
                (fishId) => {
                  const fishInfo = fishData.find((fish) => fish.id === fishId);
                  if (!fishInfo) return null;
                  const isActive = active3DSpecies === fishId;
                  const quantity = activeAquarium.fishes
                    .filter((item) => item.fishId === fishId)
                    .reduce((sum, item) => sum + (item.quantity || 1), 0);
                  return (
                    <button
                      key={fishId}
                      type="button"
                      onClick={() => setActive3DSpecies(isActive ? null : fishId)}
                      className={`grid grid-cols-[42px_1fr] items-center gap-2 rounded-[16px] border p-2 text-left transition-colors ${
                        isActive
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-border bg-white text-ink/64 hover:border-emerald-100'
                      }`}
                    >
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-[12px] ${getSpeciesImageSurfaceClass(
                          fishInfo
                        )}`}
                      >
                        <img
                          src={getSpeciesDisplayImage(fishInfo)}
                          alt={fishInfo.name}
                          className={`max-h-9 max-w-9 object-contain ${getSpeciesImageClass(
                            fishInfo
                          )}`}
                          referrerPolicy="no-referrer"
                        />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[12px] font-black">
                          {fishInfo.name}
                        </span>
                        <span className="block text-[10px] font-bold opacity-55">
                          {quantity} 只/条
                        </span>
                      </span>
                    </button>
                  );
                }
              )}
              {activeAquarium.fishes.length === 0 && (
                <div className="rounded-[16px] border border-dashed border-border bg-white px-3 py-5 text-center text-[12px] font-bold text-ink/42">
                  还没有活体生物。
                </div>
              )}
            </div>
          </aside>
        </div>
      </DialogContent>
    </Dialog>
  );
};
