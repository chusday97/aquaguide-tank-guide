import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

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
  const tips = [
    {
      num: '01',
      title: isEn ? 'Age & Dechlorinate' : '提前 24 小时囤水',
      desc: isEn
        ? 'Age water 24 hours prior to remove chlorine and match tank temperature.'
        : '换水前提前静置囤水，除氯并静置到接近缸内水温，避免直接冲入自来水。',
    },
    {
      num: '02',
      title: isEn ? 'New Fish First 3 Days' : '新鱼入缸前三日静养',
      desc: isEn
        ? 'Acclimate carefully. Skip feeding and water changes for the first 3 days.'
        : '入缸前过温过水，前三天不喂食、不换水，第四天起再少量换水约 10%。',
    },
    {
      num: '03',
      title: isEn ? 'Weekly Partial Change' : '每周少量规律换水',
      desc: isEn
        ? 'Change 20%–30% weekly or bi-weekly. Never replace 100% at once.'
        : '按生物密度每周换水 20%–30% 即可，切忌一次性全缸换水冲垮硝化系统。',
    },
    {
      num: '04',
      title: isEn ? 'Match Temperature' : '新旧水温差不超过 2°C',
      desc: isEn
        ? 'Keep new water within 1–2°C of tank water; pre-heat in winter.'
        : '新水温度尽量与缸内保持一致，冬季提前加热或兑温水，防止鱼只受凉起白点。',
    },
  ];

  return (
    <Dialog open={isGuideOpen} onOpenChange={setIsGuideOpen}>
      <DialogContent
        surface="blocking"
        className="flex max-h-[86dvh] w-[min(460px,calc(100vw-24px))] max-w-[460px] flex-col overflow-hidden rounded-[28px] bg-gradient-to-b from-[#FFFFFF] via-[#FAFDFE] to-[#F2F7FA] p-0 ring-1 ring-[#162A33]/[0.06] shadow-[0_28px_64px_-24px_rgba(22,42,51,0.18)]"
      >
        <DialogHeader className="shrink-0 px-7 pt-6 pb-3 pr-14 text-left">
          <DialogTitle className="font-serif text-[16.5px] font-semibold tracking-[0.02em] text-[#162A33]">
            {isEn ? 'Water Change & Aging Guide' : '换水与囤水指南'}
          </DialogTitle>
          <DialogDescription className="mt-1 text-[11px] text-[#92A6B0]">
            {isEn ? 'Age · Dechlorinate · Match Temp · Partial Change' : '囤水 → 除氯 → 对温 → 少量换水'}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-7 pb-7">
          <div className="divide-y divide-[#162A33]/[0.07]">
            {tips.map((tip) => (
              <div key={tip.num} className="flex items-start gap-3.5 py-3.5">
                <span className="mt-0.5 text-[11px] font-medium text-[#0369A1] tabular-nums">
                  {tip.num}
                </span>
                <div>
                  <h4 className="text-[13px] font-medium text-[#162A33]">{tip.title}</h4>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[#536A74]">{tip.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
