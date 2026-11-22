import React from 'react';
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { AdaptiveTaskContent } from '@/src/components/common/AdaptiveTaskContent';
import { AlertTriangle } from 'lucide-react';
import { fishData } from '@/src/data/fishData';
import { getSpeciesDisplayImage } from '@/src/lib/speciesVisual';
import { getSpeciesImageClass } from '@/src/lib/speciesVisual';

export interface ConflictDetailsDialogProps {
  [key: string]: any;
}

export const ConflictDetailsDialog: React.FC<ConflictDetailsDialogProps> = (props) => {
  const {
    isEn,
    t,
    isConflictDialogOpen,
    setIsConflictDialogOpen,
    activeTankRisk,
    tankRiskItems,
    activeTankRiskIndex,
    setActiveTankRiskIndex,
    openAquariumSettings,
    setIsTankArchiveExpanded,
  } = props;

  return (
    <Dialog open={isConflictDialogOpen} onOpenChange={setIsConflictDialogOpen}>
      <AdaptiveTaskContent>
        <DialogHeader className="shrink-0 border-b border-border bg-white px-5 pb-4 pt-5 text-left">
          <div className="flex items-center gap-2 text-amber-700">
            <AlertTriangle className="h-5 w-5" />
            <DialogTitle className="text-xl font-black">{isEn ? "Aquarium Risk Resolution" : "鱼缸风险处理"}</DialogTitle>
          </div>
          <DialogDescription>{isEn ? "Review highest priority risk & steps, then switch to others if needed." : "先看最重要的风险和具体处理步骤，需要时再切换其他风险。"}</DialogDescription>
        </DialogHeader>
        {activeTankRisk ? (
          <div className="app-scrollbar-hidden min-h-0 overflow-y-auto px-4 py-4 md:px-5">
            {tankRiskItems?.length > 1 && (
              <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
                {tankRiskItems.map((item: any, index: number) => (
                  <button
                    key={`${item.group}-${item.title}`}
                    type="button"
                    onClick={() => setActiveTankRiskIndex(index)}
                    aria-pressed={activeTankRiskIndex === index}
                    className={`min-h-10 shrink-0 rounded-full px-3 text-xs font-black cursor-pointer ${activeTankRiskIndex === index ? 'bg-ink text-white' : 'border border-border bg-white text-ink/60'}`}
                  >
                    {item.title}
                  </button>
                ))}
              </div>
            )}
            <div className="grid gap-4 md:grid-cols-[220px_minmax(0,1fr)]">
              <div className="rounded-[22px] bg-white p-4 shadow-sm">
                <div className="text-[10px] font-black text-rose-600">{activeTankRisk.group}</div>
                <h3 className="mt-1 text-lg font-black text-ink">{activeTankRisk.title}</h3>
                <div className="mt-4 flex min-h-[150px] items-center justify-center gap-2 rounded-[18px] bg-emerald-50/70 p-3">
                  {activeTankRisk.subjects?.slice(0, 3).map((subject: any, index: number) => {
                    const fish = fishData.find(item => item.id === subject.id);
                    if (!fish) return null;
                    return (
                      <div key={subject.id} className={index === 0 ? 'w-28' : 'w-16'}>
                        <div className={`${index === 0 ? 'h-24' : 'h-14'} flex items-center justify-center rounded-2xl bg-white`}>
                          <img src={getSpeciesDisplayImage(fish)} alt={subject.name} className={`h-full w-full object-contain p-1 ${getSpeciesImageClass(fish)}`} />
                        </div>
                        <div className="mt-1 truncate text-center text-[10px] font-black text-ink">{subject.name} ×{subject.quantity}</div>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs font-semibold leading-5 text-ink/60">{activeTankRisk.detail}</p>
              </div>
              <div className="rounded-[22px] border border-emerald-100 bg-white p-4">
                <div className="text-[11px] font-black text-emerald-800">{isEn ? "Follow These 3 Steps Now" : "现在按这 3 步做"}</div>
                <ol className="mt-3 grid gap-3">
                  {activeTankRisk.actionSteps?.map((step: string, index: number) => (
                    <li key={step} className="grid grid-cols-[28px_minmax(0,1fr)] gap-2 text-sm font-semibold leading-6 text-ink/75">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-700 text-xs font-black text-white">{index + 1}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
                <div className="mt-4 rounded-2xl bg-rose-50 px-3 py-2.5">
                  <div className="text-xs font-black text-rose-800">{isEn ? "Avoid Doing This Temporarily" : "暂时不要这样做"}</div>
                  <ul className="mt-2 grid gap-1.5 text-xs font-semibold leading-5 text-rose-900/75">
                    {activeTankRisk.avoidActions?.map((item: string) => <li key={item}>• {item}</li>)}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsConflictDialogOpen(false);
                    if (activeTankRisk.primaryAction === 'open_settings') openAquariumSettings();
                    else setIsTankArchiveExpanded(true);
                  }}
                  className="mt-4 min-h-12 w-full rounded-2xl bg-emerald-700 px-4 text-sm font-black text-white hover:bg-emerald-800 cursor-pointer"
                >
                  {activeTankRisk.primaryLabel}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="px-5 py-10 text-center text-sm font-bold text-ink/55">{isEn ? "No active risks require action right now." : "当前没有需要处理的风险。"}</div>
        )}
      </AdaptiveTaskContent>
    </Dialog>
  );
};
