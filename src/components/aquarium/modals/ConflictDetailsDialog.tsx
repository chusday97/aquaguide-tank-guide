import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { fishData } from '@/src/data/fishData';
import { getSpeciesDisplayImage } from '@/src/lib/speciesVisual';

export interface ConflictDetailsDialogProps {
  [key: string]: any;
}

export const ConflictDetailsDialog: React.FC<ConflictDetailsDialogProps> = (props) => {
  const {
    isEn,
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
      <DialogContent
        surface="blocking"
        className="flex max-h-[86dvh] w-[min(520px,calc(100vw-24px))] max-w-[520px] flex-col overflow-hidden rounded-[28px] bg-gradient-to-b from-[#FFFFFF] via-[#FAFDFE] to-[#F2F7FA] p-0 ring-1 ring-[#162A33]/[0.06] shadow-[0_28px_64px_-24px_rgba(22,42,51,0.18)]"
      >
        <DialogHeader className="shrink-0 px-7 pt-6 pb-2 pr-14 text-left">
          <DialogTitle className="font-serif text-[16.5px] font-semibold tracking-[0.02em] text-[#162A33]">
            {isEn ? 'Risk Resolution' : '鱼缸风险处理'}
          </DialogTitle>
          <DialogDescription className="mt-1 text-[11px] text-[#92A6B0]">
            {isEn ? 'Start with the highest-priority risk and follow step by step.' : '先处理最核心的一项风险，按步骤稳步调整。'}
          </DialogDescription>
        </DialogHeader>

        {activeTankRisk ? (
          <div className="min-h-0 flex-1 overflow-y-auto px-7 py-3">
            {tankRiskItems?.length > 1 && (
              <div className="mb-4 flex items-center gap-4 overflow-x-auto app-scrollbar-hidden border-b border-[#162A33]/[0.07] pb-2">
                {tankRiskItems.map((item: any, index: number) => (
                  <button
                    key={`${item.group}-${item.title}`}
                    type="button"
                    onClick={() => setActiveTankRiskIndex(index)}
                    aria-pressed={activeTankRiskIndex === index}
                    className={`!h-auto !min-h-0 shrink-0 pb-1 text-[12px] transition-colors cursor-pointer ${
                      activeTankRiskIndex === index
                        ? 'border-b-[1.5px] border-[#0EA5E9] font-medium text-[#162A33]'
                        : 'text-[#92A6B0] hover:text-[#162A33]'
                    }`}
                  >
                    {item.title}
                  </button>
                ))}
              </div>
            )}

            {/* Unboxed Floating Affected Specimens + Risk Title */}
            <div className="pb-4 border-b border-[#162A33]/[0.07]">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                <span className="text-[10.5px] text-rose-600">{activeTankRisk.group}</span>
              </div>
              <h3 className="mt-1 text-[15px] font-medium text-[#162A33]">{activeTankRisk.title}</h3>
              {activeTankRisk.subjects?.length > 0 && (
                <div className="mt-3.5 flex flex-wrap items-center gap-5">
                  {activeTankRisk.subjects.slice(0, 3).map((subject: any) => {
                    const fish = fishData.find((item) => item.id === subject.id);
                    if (!fish) return null;
                    return (
                      <div key={subject.id} className="flex items-center gap-2.5">
                        <img
                          src={getSpeciesDisplayImage(fish)}
                          alt={subject.name}
                          className="h-8 w-11 object-contain"
                        />
                        <span className="text-[12px] text-[#162A33]">
                          {subject.name} <span className="text-[#92A6B0]">×{subject.quantity}</span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
              <p className="mt-3 text-[12px] leading-relaxed text-[#536A74]">{activeTankRisk.detail}</p>
            </div>

            {/* Clean Numbered Action Steps (Zero nested boxes) */}
            <div className="py-4">
              <div className="text-[11px] text-[#92A6B0]">{isEn ? 'Recommended steps' : '建议处理步骤'}</div>
              <ol className="mt-3 space-y-2.5">
                {activeTankRisk.actionSteps?.map((step: string, index: number) => (
                  <li key={step} className="flex items-start gap-3 text-[12.5px] leading-relaxed text-[#162A33]">
                    <span className="mt-0.5 text-[11px] font-medium text-[#0369A1] tabular-nums">
                      0{index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              {activeTankRisk.avoidActions?.length > 0 && (
                <div className="mt-4 border-l-2 border-rose-400/70 pl-3.5">
                  <div className="text-[11px] font-medium text-rose-700">
                    {isEn ? 'Avoid for now' : '暂时不要这样做'}
                  </div>
                  <ul className="mt-1 space-y-1 text-[11.5px] leading-relaxed text-[#536A74]">
                    {activeTankRisk.avoidActions.map((item: string) => (
                      <li key={item}>· {item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="px-7 py-12 text-center text-[12.5px] text-[#92A6B0]">
            {isEn ? 'No active risks require action right now.' : '当前没有需要处理的风险。'}
          </div>
        )}

        {activeTankRisk && (
          <DialogFooter className="shrink-0 flex-row items-center justify-between gap-3 bg-transparent px-7 pt-2 pb-6">
            <button
              type="button"
              onClick={() => setIsConflictDialogOpen(false)}
              className="!h-auto !min-h-0 text-[12px] text-[#536A74] hover:text-[#162A33] transition-colors cursor-pointer"
            >
              {isEn ? 'Later' : '稍后处理'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsConflictDialogOpen(false);
                if (activeTankRisk.primaryAction === 'open_settings') openAquariumSettings();
                else setIsTankArchiveExpanded(true);
              }}
              className="!h-8 !min-h-0 rounded-full bg-[#162A33] px-5 text-[12px] font-medium text-white shadow-[0_10px_22px_-10px_rgba(22,42,51,0.45)] hover:bg-[#102128] active:scale-[0.98] transition-all cursor-pointer"
            >
              {activeTankRisk.primaryLabel}
            </button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};
