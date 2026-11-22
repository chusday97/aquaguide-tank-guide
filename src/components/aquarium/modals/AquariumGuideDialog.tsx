import React from 'react';
import {
  Dialog,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { AdaptiveTaskContent } from '@/src/components/common/AdaptiveTaskContent';
import { HelpCircle, Info, ChevronLeft } from 'lucide-react';

export interface AquariumGuideDialogProps {
  isGuideOpen: boolean;
  setIsGuideOpen: (open: boolean) => void;
  isEn: boolean;
}

export const AquariumGuideDialog: React.FC<AquariumGuideDialogProps> = ({
  isGuideOpen,
  setIsGuideOpen,
  isEn,
}) => {
  return (
    <Dialog open={isGuideOpen} onOpenChange={setIsGuideOpen}>
      <AdaptiveTaskContent className="p-5">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsGuideOpen(false)}
              className="flex md:hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-100 transition-all cursor-pointer"
              aria-label="返回"
              title="返回"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <DialogTitle className="font-sans text-lg sm:text-xl text-slate-900 font-extrabold flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-slate-700" />
              {isEn ? 'Water Change & Aging Tips' : '换水与囤水提示'}
            </DialogTitle>
          </div>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          <div className="relative h-28 overflow-hidden rounded-sm border border-accent/15 bg-gradient-to-b from-sky-50 to-emerald-50">
            <div className="absolute left-5 top-5 h-12 w-10 animate-bounce rounded-b-lg rounded-t-sm border-2 border-accent/35 bg-white/70">
              <div className="absolute -right-4 top-4 h-2 w-8 rotate-[-18deg] rounded-full bg-accent/30" />
            </div>
            <div className="absolute left-20 top-7 h-12 w-24 rounded-sm border-2 border-accent/25 bg-white/60">
              <div className="absolute inset-x-1 bottom-1 h-5 animate-pulse rounded-sm bg-sky-200/70" />
              <div className="absolute left-4 top-5 h-2 w-2 animate-ping rounded-full bg-accent/40" />
              <div className="absolute right-5 top-4 h-2 w-2 animate-ping rounded-full bg-accent/30 [animation-delay:500ms]" />
            </div>
            <div className="absolute right-5 top-5 h-14 w-8 rounded-full border-2 border-ink/15 bg-white/70">
              <div className="absolute bottom-2 left-1/2 h-7 w-2 -translate-x-1/2 animate-pulse rounded-full bg-red-400/70" />
            </div>
            <div className="absolute bottom-3 left-4 right-4 text-[10px] font-bold text-ink/50">
              囤水 → 除氯 → 对温 → 少量换水
            </div>
          </div>
          <div className="bg-blue-50 p-3 rounded-sm border border-blue-100">
            <h4 className="text-sm font-bold text-blue-800 mb-1 flex items-center gap-1">
              <Info className="w-4 h-4 text-blue-600" /> 囤水小贴士
            </h4>
            <p className="text-xs text-blue-900/80 leading-relaxed font-medium">
              {isEn ? 'Age water 24 hours prior to remove chlorine and match tank temp.' : '换水前建议提前 24 小时囤水，除氯并调到接近缸内水温后再换。冬季或温差较大时，优先保证新水温度稳定。'}
            </p>
          </div>
          <div className="bg-bg p-3 rounded-sm border border-border">
            <h4 className="text-sm font-bold text-ink mb-1 flex items-center gap-1">
              <Info className="w-4 h-4 text-accent" /> 新鱼入缸换水方法
            </h4>
            <p className="text-xs text-ink/80 leading-relaxed font-medium">
              {isEn ? 'Acclimate new fish carefully. Do not feed or change water for 3 days.' : '新鱼入缸前需严格过温过水。建议入缸后前三天不喂食、不换水，保持水质稳定，减少应激。第四天可进行第一次少量换水（约10%）。'}
            </p>
          </div>
          <div className="bg-bg p-3 rounded-sm border border-border">
            <h4 className="text-sm font-bold text-ink mb-1 flex items-center gap-1">
              <Info className="w-4 h-4 text-accent" /> 周期换水方法
            </h4>
            <p className="text-xs text-ink/80 leading-relaxed font-medium">
              {isEn ? 'Change 20%-30% water weekly or bi-weekly. Never change 100% at once.' : '根据过滤系统能力和生物密度，建议每周或每两周换水 20%-30%。切忌一次性全缸换水，以免破坏硝化系统。'}
            </p>
          </div>
          <div className="bg-bg p-3 rounded-sm border border-border">
            <h4 className="text-sm font-bold text-ink mb-1 flex items-center gap-1">
              <Info className="w-4 h-4 text-accent" /> 温度控制
            </h4>
            <p className="text-xs text-ink/80 leading-relaxed font-medium">
              {isEn ? 'Match new water temp within 1-2°C. Pre-heat in winter.' : '换水时，新水温度应与缸内水温尽量保持一致，温差不应超过 1-2°C。冬季换水建议提前加热新水。'}
            </p>
          </div>
        </div>
      </AdaptiveTaskContent>
    </Dialog>
  );
};
