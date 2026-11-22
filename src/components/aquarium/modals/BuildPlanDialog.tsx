import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AdaptiveTaskContent } from '@/src/components/common/AdaptiveTaskContent';
import { TagPill } from '@/src/components/product/TagPill';
import { Layers3 } from 'lucide-react';
import { Aquarium } from '@/src/types';

export interface BuildPlanDialogProps {
  [key: string]: any;
}

export const BuildPlanDialog: React.FC<BuildPlanDialogProps> = (props) => {
  const {
    isEn,
    t,
    isBuildPlanOpen,
    setIsBuildPlanOpen,
    adaptedBuildPlans,
    selectedBuildTemplate,
    setSelectedBuildTemplateId,
    getTemplateVisualImages,
    selectedAdaptedBuildPlan,
    getTemplateEnvironmentSummary,
    getTemplateLayoutSummary,
    handleApplyBuildTemplate,
  } = props;

  if (!selectedBuildTemplate || !selectedAdaptedBuildPlan) return null;

  return (
    <Dialog open={isBuildPlanOpen} onOpenChange={setIsBuildPlanOpen}>
      <AdaptiveTaskContent>
        <DialogHeader className="shrink-0 border-b border-neutral-100/80 bg-white/70 px-6 py-4 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700 font-black shadow-xs">
              <Layers3 className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-[15px] font-black text-neutral-900 tracking-tight">鱼缸搭建方案</DialogTitle>
              <DialogDescription className="text-[11px] font-medium text-neutral-500">
                方案作为规划参考，确认后可直接同步至鱼缸配置
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="grid gap-3.5 p-4 pb-6">
            <div className="grid grid-cols-5 gap-1.5">
              {['新手', '草缸', '虾缸', '低维护', '进阶'].map(filter => (
                <span key={filter} className="rounded-full bg-white/90 border border-neutral-200/80 px-2 py-1 text-center text-[10.5px] font-bold text-neutral-600 shadow-2xs">
                  {filter}
                </span>
              ))}
            </div>

            <section className="grid gap-2 rounded-2xl border border-neutral-200/80 bg-white/95 p-3.5 shadow-2xs">
              <div>
                <div className="text-[13px] font-black text-neutral-900">{isEn ? 'Select a setup plan name first' : '精选开缸模版'}</div>
                <p className="mt-0.5 text-[11px] font-medium text-neutral-500">{isEn ? 'Once selected, details will display below.' : '选中方案后，即刻展示水体、造景与建议生物组合'}</p>
              </div>
              <div className="grid gap-2">
                {adaptedBuildPlans?.map((plan: any) => {
                  const template = plan.template;
                  const isSelected = selectedBuildTemplate.id === template.id;
                  return (
                    <button
                      key={template.id}
                      type="button"
                      onClick={() => setSelectedBuildTemplateId(template.id)}
                      className={`flex items-center justify-between gap-3 rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/70 text-emerald-950 shadow-xs ring-1 ring-emerald-500/20'
                          : 'border-neutral-200/90 bg-white/95 text-neutral-900 hover:border-emerald-300'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate text-[14px] font-black">{template.name}</div>
                        <div className="mt-0.5 truncate text-[10px] font-bold opacity-55">
                          当前 {plan.currentVolumeLiters}L / {plan.currentLengthCm || '未设长度'}cm · 要求 {template.minVolumeLiters}L+ / {template.minLengthCm}cm+
                        </div>
                        <div className="mt-1 line-clamp-1 text-[10px] font-bold opacity-70">
                          {plan.coreConfigSummary} · {plan.livestockSummary}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${plan.statusTone}`}>
                          {plan.statusLabel}
                        </span>
                        {isSelected && <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-black text-white">{isEn ? 'Selected' : '已选'}</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="overflow-hidden rounded-[20px] bg-white shadow-sm">
              <div className="relative aspect-[16/9] overflow-hidden" style={{ background: selectedBuildTemplate.visualGradient }}>
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(255,255,255,0.72),transparent_28%),linear-gradient(to_top,rgba(0,0,0,0.36),transparent_64%)]" />
                <div className="absolute inset-x-4 top-6 flex items-end justify-center gap-3">
                  {getTemplateVisualImages && getTemplateVisualImages(selectedBuildTemplate).slice(0, 5).map((src: string, index: number) => (
                    <span key={`${src}-detail-${index}`} className="flex h-20 w-20 items-end justify-center rounded-full bg-white/16 backdrop-blur-[1px]">
                      <img src={src} alt="" className="max-h-20 max-w-full object-contain drop-shadow-[0_12px_16px_rgba(0,0,0,0.2)]" referrerPolicy="no-referrer" />
                    </span>
                  ))}
                </div>
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {selectedBuildTemplate.benefitTags?.map((tag: string) => (
                      <span key={tag} className="rounded-full bg-white/84 px-2.5 py-1 text-[10px] font-black text-emerald-800 backdrop-blur-sm">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-[19px] font-black leading-tight text-white drop-shadow-sm">{selectedBuildTemplate.name}</h3>
                      <p className="mt-1 line-clamp-2 text-[11px] font-medium leading-relaxed text-white/82">{selectedBuildTemplate.tagline}</p>
                    </div>
                    <TagPill tone={selectedBuildTemplate.difficulty === '新手' ? 'normal' : 'warning'}>{selectedBuildTemplate.difficulty}</TagPill>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 p-3">
                {[
                  { label: '适配状态', value: selectedAdaptedBuildPlan.statusLabel },
                  { label: '当前鱼缸', value: `${selectedAdaptedBuildPlan.currentVolumeLiters}L · ${selectedAdaptedBuildPlan.currentLengthCm || '长度未设置'}cm` },
                  { label: '环境参数', value: getTemplateEnvironmentSummary ? getTemplateEnvironmentSummary(selectedBuildTemplate) : '' },
                  { label: '适配生物', value: selectedAdaptedBuildPlan.livestockSummary },
                ].map(item => (
                  <div key={item.label} className="rounded-[14px] bg-bg px-3 py-2">
                    <div className="text-[10px] font-black text-ink/42">{item.label}</div>
                    <div className="mt-1 text-[12px] font-black leading-snug text-ink">{item.value}</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="grid gap-3 rounded-[18px] bg-white p-3 shadow-sm">
              <div>
                <h3 className="text-[14px] font-black text-ink">{isEn ? 'A. Active Tank Compatibility Results' : 'A. 当前鱼缸适配结果'}</h3>
                <p className="mt-0.5 text-[11px] font-medium text-ink/50">{selectedAdaptedBuildPlan.summary}</p>
              </div>
              <div className={`grid gap-2 rounded-[16px] p-3 ${selectedAdaptedBuildPlan.status === 'unsuitable' ? 'bg-red-50' : selectedAdaptedBuildPlan.status === 'caution' ? 'bg-amber-50' : 'bg-emerald-50/70'}`}>
                {[
                  { title: '最低要求', value: `${selectedBuildTemplate.minVolumeLiters}L+ · ${selectedBuildTemplate.minLengthCm}cm+` },
                  { title: '推荐水量', value: `${selectedBuildTemplate.recommendedVolumeLiters}L` },
                  { title: '自动修正', value: selectedAdaptedBuildPlan.autoFixes?.join(' ') || '当前无需额外缩减。' },
                  { title: '应用前风险', value: selectedAdaptedBuildPlan.riskItems?.join(' ') || '适配方案未发现高风险。' },
                ].map(item => (
                  <div key={item.title} className="grid gap-0.5">
                    <div className="text-[10px] font-black text-emerald-800/55">{item.title}</div>
                    <div className="text-[12px] font-black leading-snug text-ink">{item.value}</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="grid gap-3 rounded-[18px] bg-white p-3 shadow-sm">
              <div>
                <h3 className="text-[14px] font-black text-ink">{isEn ? 'B. Reference Plan Summary' : 'B. 规划参考摘要'}</h3>
                <p className="mt-0.5 text-[11px] font-medium text-ink/50">{isEn ? 'Review the reference configuration. Nothing is written until you record the real setup.' : '这里展示参考配置；只有你实际记录后，环境或生物才会写入鱼缸。'}</p>
              </div>
              <div className="grid gap-2 rounded-[16px] bg-emerald-50/70 p-3">
                {[
                  { title: '基础配置', value: selectedAdaptedBuildPlan.coreConfigSummary },
                  { title: '水体环境', value: getTemplateEnvironmentSummary ? getTemplateEnvironmentSummary(selectedBuildTemplate) : '' },
                  { title: '造景结构', value: getTemplateLayoutSummary ? getTemplateLayoutSummary(selectedBuildTemplate) : '' },
                  { title: '推荐生物', value: selectedAdaptedBuildPlan.livestockSummary },
                ].map(item => (
                  <div key={item.title} className="grid gap-0.5">
                    <div className="text-[10px] font-black text-emerald-800/55">{item.title}</div>
                    <div className="text-[12px] font-black leading-snug text-ink">{item.value}</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="grid gap-3 rounded-[18px] bg-white p-3 shadow-sm">
              <details data-disclosure-purpose="advanced_data">
                <summary className="cursor-pointer list-none text-[14px] font-black text-ink">
                  C. 配置明细
                  <span className="ml-2 text-[11px] font-bold text-ink/45">{isEn ? 'Tap to expand' : '点击展开'}</span>
                </summary>
                <p className="mt-1 text-[11px] font-medium text-ink/50">{isEn ? 'Expand to view detailed substrate, plants, hardscape, equipment, and tips.' : '需要确认或微调时，再看具体底砂、水草、硬景、设备和维护提醒。'}</p>
                <div className="mt-3 grid gap-3">
                  {[
                    { title: '底砂', items: [selectedBuildTemplate.baseSubstrate] },
                    { title: '水草', items: selectedBuildTemplate.basePlants || [] },
                    { title: '硬景', items: selectedBuildTemplate.baseHardscape || [] },
                    { title: '设备', items: selectedBuildTemplate.baseEquipment || [] },
                    { title: '生物推荐', items: selectedAdaptedBuildPlan.appliedSpecies?.length > 0 ? selectedAdaptedBuildPlan.appliedSpecies.map((item: any) => `${item.name} ${item.quantity}`) : ['当前适配方案暂不新增生物'] },
                    { title: '维护提醒', items: selectedBuildTemplate.maintenance || [] },
                  ].map(section => (
                    <div key={section.title} className="grid gap-1.5">
                      <div className="text-[12px] font-black text-ink">{section.title}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {section.items.map(item => (
                          <span key={`${section.title}-${item}`} className="rounded-full bg-bg px-2.5 py-1 text-[11px] font-bold text-ink/64">
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </details>
              <div className="rounded-[14px] border border-amber-100 bg-amber-50 px-3 py-2 text-[11px] font-medium leading-relaxed text-amber-900">
                <span className="font-black">{isEn ? 'Key Notes:' : '主要提醒：'}</span>{selectedBuildTemplate.caution}
              </div>
            </section>
          </div>
        </div>

        <DialogFooter className="shrink-0 border-t border-white bg-white/90 px-4 py-3">
          <Button variant="outline" onClick={() => setIsBuildPlanOpen(false)} className="h-10 rounded-full text-sm font-bold">{isEn ? 'Close' : '暂不评估'}</Button>
          <Button
            onClick={() => handleApplyBuildTemplate(selectedAdaptedBuildPlan)}
            disabled={!selectedAdaptedBuildPlan.canApply}
            className={`h-10 rounded-full text-sm font-bold text-white ${
              selectedAdaptedBuildPlan.status === 'unsuitable'
                ? 'bg-ink/30'
                : selectedAdaptedBuildPlan.status === 'caution'
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-emerald-700 hover:bg-emerald-800'
            }`}
          >
            {selectedAdaptedBuildPlan.ctaLabel}
          </Button>
        </DialogFooter>
      </AdaptiveTaskContent>
    </Dialog>
  );
};
