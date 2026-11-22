import React from 'react';
import { ResponsiveSideDrawer } from '@/src/components/common/ResponsiveSideDrawer';
import {
  Layers3,
  AlertTriangle,
  CheckCircle2,
  History,
  ArrowLeftRight,
  Compass,
  Droplets,
} from 'lucide-react';
import { Aquarium } from '@/src/types';

export interface EcoReportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeAquarium: Aquarium | null;
  conflicts: any[];
  tankRiskItems: any[];
  tankTimelineItems: any[];
  totalStockedQuantity: number;
  isEn: boolean;
  onOpenConflicts: () => void;
  onNavigateToCompatibility: () => void;
}

export const EcoReportDialog: React.FC<EcoReportDialogProps> = ({
  open,
  onOpenChange,
  activeAquarium,
  conflicts,
  tankRiskItems,
  tankTimelineItems,
  totalStockedQuantity,
  isEn,
  onOpenConflicts,
  onNavigateToCompatibility,
}) => {
  if (!activeAquarium) return null;

  return (
    <ResponsiveSideDrawer
      isOpen={open}
      onClose={() => onOpenChange(false)}
      title={isEn ? 'Ecological Specimen Archive' : '亚克力生态玻片 · 生态档案'}
      subtitle={isEn
        ? 'Lucite specimen audit, 3-tier water column strata, and timeline registry'
        : '生物共生核查、立体泳层垂直水深解剖与全生命周期采集签'}
      icon={<Layers3 className="h-5 w-5 text-[#0F766E]" />}
      className="border border-white/80 outline outline-1 outline-slate-200/80 shadow-[0_24px_64px_rgba(30,63,75,0.14)]"
    >
      <div className="space-y-4 pb-6">
        {/* Slide 1: 生物共生核查 · 标本展示台 (Biological Symbiosis Specimen Plate) */}
        <section className="rounded-[22px] bg-white p-5 border border-white/90 outline outline-1 outline-slate-200/80 shadow-[0_8px_24px_rgba(30,63,75,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] space-y-4">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFF6F8] text-[#1E3F4B] shadow-2xs">
                <Compass className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-[15px] font-black text-[#1E3F4B] tracking-tight">
                  {isEn ? 'Biological Symbiosis Audit' : '生物共生核查 · 标本展示台'}
                </h3>
                <p className="text-[10.5px] font-medium text-slate-400">
                  {isEn ? 'Live specimens in active environment' : '缸内在养物种标本与相容性指标'}
                </p>
              </div>
            </div>

            {/* 状态徽标 */}
            {conflicts.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  onOpenChange(false);
                  onOpenConflicts();
                }}
                className="flex items-center gap-1.5 rounded-full bg-amber-500/10 text-amber-800 border border-amber-300/40 px-3 py-1 text-[11px] font-black hover:bg-amber-500/20 transition-colors cursor-pointer"
              >
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                <span>{conflicts.length} 处参数干涉</span>
              </button>
            ) : activeAquarium.fishes.length === 0 ? (
              <span className="rounded-full bg-slate-100 text-slate-500 px-3 py-1 text-[11px] font-bold">
                {isEn ? 'Awaiting Specimens' : '待置入物种标本'}
              </span>
            ) : (
              <span className="flex items-center gap-1.5 rounded-full bg-[#CCFBF1] text-[#0F766E] border border-[#99F6E4] px-3 py-1 text-[11px] font-black">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#0F766E]" />
                <span>{isEn ? 'No listed conflicts · compatibility not established' : '暂无已列明冲突 · 不代表混养已获审核通过'}</span>
              </span>
            )}
          </div>

          {/* 标本台与数据概览 */}
          {activeAquarium.fishes.length > 0 ? (
            <div className="space-y-3">
              {/* 3联晶莹标本卡 */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-[16px] bg-[#F8FAFC] p-3 text-center border border-slate-100 shadow-2xs">
                  <div className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">{isEn ? 'Species' : '标本种类'}</div>
                  <div className="mt-1 text-[17px] font-black text-[#1E3F4B] font-mono">
                    {activeAquarium.fishes.length} <span className="text-[11px] font-medium text-slate-500">种</span>
                  </div>
                </div>
                <div className="rounded-[16px] bg-[#F8FAFC] p-3 text-center border border-slate-100 shadow-2xs">
                  <div className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">{isEn ? 'Total Count' : '活体总数'}</div>
                  <div className="mt-1 text-[17px] font-black text-[#1E3F4B] font-mono">
                    {totalStockedQuantity} <span className="text-[11px] font-medium text-slate-500">尾</span>
                  </div>
                </div>
                <div className="rounded-[16px] bg-[#F8FAFC] p-3 text-center border border-slate-100 shadow-2xs">
                  <div className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">{isEn ? 'Load review' : '负荷评估'}</div>
                  <div className="mt-1 text-[15px] font-bold text-slate-700">
                    {totalStockedQuantity === 0 ? (isEn ? 'Unstocked' : '尚无存量') : (isEn ? 'Not yet assessed' : '待核实')}
                  </div>
                </div>
              </div>

              {/* 冲突干涉条目展示 (若有) */}
              {conflicts.length > 0 && (
                <div className="space-y-2 pt-1">
                  {tankRiskItems
                    .filter((item) => item.severity !== 'info')
                    .map((risk, idx) => (
                      <div
                        key={idx}
                        className="rounded-[16px] bg-amber-500/5 p-3 text-left border border-amber-300/30"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12.5px] font-black text-amber-900 flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                            {risk.title}
                          </span>
                          <span className="rounded-full bg-white/80 px-2 py-0.5 text-[9.5px] font-black text-amber-800 border border-amber-200">
                            {risk.group}
                          </span>
                        </div>
                        <p className="mt-1 text-[11.5px] text-amber-900/80 leading-relaxed font-medium">
                          {risk.detail}
                        </p>
                        {risk.nextStep && (
                          <div className="mt-2 text-[11px] font-bold text-[#1E3F4B] bg-white/90 rounded-[10px] px-2.5 py-1.5 border border-slate-200/60 shadow-2xs">
                            {risk.group === '混养风险' && risk.title === '群体数量还不够'
                              ? (isEn
                                ? 'Group size needs review. Do not add fish based on this warning alone; verify species identity, tank capacity, conditions and direct pairing evidence first.'
                                : '群体数量不足是风险提醒，不代表允许补鱼；请先通过混养测算核实身份、容量、水质及配对来源。')
                              : (isEn ? 'Conditional next step: ' : '条件建议（需核实）：') + risk.nextStep}
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              )}
            </div>
          ) : (
            <div className="py-6 text-center text-slate-400 text-xs">
              {isEn ? 'No specimen in this aquarium' : '当前鱼缸暂无生物标本。点击下方操作坞【记录生物】添加后开始核查相容性。'}
            </div>
          )}

          {/* 底部导航微操作 */}
          <div className="pt-2 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onOpenChange(false);
                onNavigateToCompatibility();
              }}
              className="flex-1 flex items-center justify-center gap-2 rounded-[14px] border border-slate-200 bg-[#F8FAFC] py-2.5 px-3 text-[12px] font-black text-[#1E3F4B] hover:bg-[#EFF6F8] transition-colors shadow-2xs cursor-pointer"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 text-[#0F766E]" />
              <span>{isEn ? 'Simulate Prospective Species' : '开启混养演练测算'}</span>
            </button>
            {activeAquarium.fishes.length > 0 && conflicts.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onOpenChange(false);
                  onOpenConflicts();
                }}
                className="flex items-center justify-center gap-1 rounded-[14px] bg-[#1E3F4B] text-white py-2.5 px-4 text-[12px] font-black hover:bg-[#2A5B6C] transition-colors shadow-2xs cursor-pointer"
              >
                <span>{isEn ? 'Solutions' : '查看方案'}</span>
              </button>
            )}
          </div>
        </section>

        {/* Slide 2: 立体泳层水体分布 · 垂直水深解剖 (3-Tier Water Column Stratification) */}
        <section className="rounded-[22px] bg-white p-5 border border-white/90 outline outline-1 outline-slate-200/80 shadow-[0_8px_24px_rgba(30,63,75,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFF6F8] text-[#1E3F4B] shadow-2xs">
                <Droplets className="h-4 w-4 text-sky-600" />
              </span>
              <div>
                <h3 className="text-[15px] font-black text-[#1E3F4B] tracking-tight">
                  {isEn ? 'Water Column Stratification' : '立体泳层水体分布 · 垂直水深解剖'}
                </h3>
                <p className="text-[10.5px] font-medium text-slate-400">
                  {isEn ? 'Vertical spatial volume occupancy' : '水体垂直生态位空间分配'}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-[#EFF6F8] text-[#1E3F4B] px-2.5 py-0.5 text-[10.5px] font-mono font-black">
              {activeAquarium.dimensions?.height || 35}cm 深
            </span>
          </div>

          {/* 3层垂直水深剖面图 */}
          <div className="space-y-2">
            {/* 表水层 */}
            <div className="rounded-[16px] bg-gradient-to-r from-sky-50 to-blue-50/40 p-3 border border-sky-100/80 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-100 text-sky-700 text-xs font-black">
                  ▲
                </span>
                <div>
                  <div className="text-[12.5px] font-black text-[#1E3F4B]">表水层 (0 - 15 cm)</div>
                  <div className="text-[10.5px] font-medium text-slate-500">溶氧充沛 · 上层鱼类活动区</div>
                </div>
              </div>
              <span className="text-[11px] font-mono font-bold text-sky-800 bg-white/90 px-2 py-0.5 rounded-full border border-sky-200/60">
                适宜
              </span>
            </div>

            {/* 中水层 */}
            <div className="rounded-[16px] bg-gradient-to-r from-teal-50 to-emerald-50/40 p-3 border border-teal-100/80 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-100 text-[#0F766E] text-xs font-black">
                  ●
                </span>
                <div>
                  <div className="text-[12.5px] font-black text-[#1E3F4B]">中水层 (15 - 30 cm)</div>
                  <div className="text-[10.5px] font-medium text-slate-500">水流平缓 · 群游灯鱼核心活动区</div>
                </div>
              </div>
              <span className="text-[11px] font-mono font-bold text-[#0F766E] bg-white/90 px-2 py-0.5 rounded-full border border-teal-200/60">
                主密度区
              </span>
            </div>

            {/* 底栖层 */}
            <div className="rounded-[16px] bg-gradient-to-r from-amber-50/40 to-slate-50 p-3 border border-slate-200/80 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-200 text-slate-700 text-xs font-black">
                  ▼
                </span>
                <div>
                  <div className="text-[12.5px] font-black text-[#1E3F4B]">底栖层 (底砂附着区)</div>
                  <div className="text-[10.5px] font-medium text-slate-500">沉木底床 · 鼠鱼/米虾除藻生态区</div>
                </div>
              </div>
              <span className="text-[11px] font-mono font-bold text-slate-700 bg-white/90 px-2 py-0.5 rounded-full border border-slate-200/60">
                底栖洁净
              </span>
            </div>
          </div>
        </section>

        {/* Slide 3: 成长与养护记录 · 标本采集签 (Specimen Collection & Care Registry) */}
        <section className="rounded-[22px] bg-white p-5 border border-white/90 outline outline-1 outline-slate-200/80 shadow-[0_8px_24px_rgba(30,63,75,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFF6F8] text-[#1E3F4B] shadow-2xs">
                <History className="h-4 w-4 text-[#0F766E]" />
              </span>
              <div>
                <h3 className="text-[15px] font-black text-[#1E3F4B] tracking-tight">
                  {isEn ? 'Collection & Care Registry' : '成长与养护记录 · 标本采集签'}
                </h3>
                <p className="text-[10.5px] font-medium text-slate-400">
                  {isEn ? 'Sequential life history and maintenance log' : '全生命周期入缸、换水与巡检记录'}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-[#EFF6F8] text-[#1E3F4B] px-2.5 py-0.5 text-[10.5px] font-mono font-black">
              {tankTimelineItems.length} 份签单
            </span>
          </div>

          {tankTimelineItems.length > 0 ? (
            <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1 app-scrollbar">
              {tankTimelineItems.map((event, idx) => (
                <div
                  key={idx}
                  className="rounded-[16px] bg-[#F8FAFC] p-3 text-left border border-slate-100 shadow-2xs flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-black text-[#1E3F4B] truncate">
                        {event.title}
                      </span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[9.5px] font-bold text-slate-500 border border-slate-200">
                        {event.type}
                      </span>
                    </div>
                    {event.description && (
                      <p className="mt-1 text-[11px] font-medium text-slate-500 truncate">
                        {event.description}
                      </p>
                    )}
                  </div>
                  <span className="text-[10.5px] font-mono font-medium text-slate-400 shrink-0">
                    {event.date}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-6 text-center text-slate-400 text-xs">
              {isEn ? 'No maintenance records logged' : '尚无养护记录，完成今日巡检或登记换水后将自动生成标本采集签'}
            </div>
          )}
        </section>
      </div>
    </ResponsiveSideDrawer>
  );
};
