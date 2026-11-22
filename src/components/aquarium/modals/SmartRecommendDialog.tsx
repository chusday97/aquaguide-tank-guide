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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sparkles, Loader2 } from 'lucide-react';
import { Aquarium } from '@/src/types';
import { fishData } from '@/src/data/fishData';
import { getSpeciesDisplayImage } from '@/src/lib/speciesVisual';
import { getSpeciesImageClass, getSpeciesImageSurfaceClass } from '@/src/lib/speciesVisual';

export interface SmartRecommendDialogProps {
  [key: string]: any;
}

export const SmartRecommendDialog: React.FC<SmartRecommendDialogProps> = (props) => {
  const {
    isEn,
    t,
    isSmartRecommendOpen,
    setIsSmartRecommendOpen,
    setSmartSimulation,
    setSmartCandidateScopeIds,
    smartRecommendMode,
    setSmartRecommendMode,
    smartRecommendation,
    smartPreference,
    setSmartPreference,
    smartCandidateScope,
    openSmartSimulation,
    visibleSmartDirect,
    visibleSmartAdjustable,
    visibleSmartBlocked,
    smartSimulation,
    updateSmartSimulationQuantity,
    smartAddQuantity,
    isSmartSimulationSaving,
    confirmSmartSimulationAdd,
  } = props;

  return (
    <Dialog
      open={isSmartRecommendOpen}
      onOpenChange={(open) => {
        setIsSmartRecommendOpen(open);
        if (!open) {
          setSmartSimulation(null);
          setSmartCandidateScopeIds(null);
        }
      }}
    >
      <DialogContent className="flex max-h-[88dvh] w-[94vw] max-w-[920px] flex-col overflow-hidden rounded-[24px] border-border bg-white p-0">
        <DialogHeader className="shrink-0 border-b border-border/70 px-5 py-4 text-left">
          <DialogTitle className="flex items-center gap-2 text-xl font-black text-ink">
            <Sparkles className="h-5 w-5 text-accent" />
            {isEn ? 'Smart Livestock Recommendations' : '缸内生物智能推荐'}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {isEn ? 'Recommendations based on the current aquarium.' : '根据当前鱼缸提供推荐。'}
          </DialogDescription>
        </DialogHeader>
        <div className="app-scrollbar-hidden min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <div className="grid gap-4">
            <div className="grid gap-2 rounded-[20px] bg-bg p-2 sm:grid-cols-2">
              {[
                { id: 'existing_livestock', title: isEn ? 'Add to Existing Tank' : '已有生物推荐', desc: isEn ? 'Complement current tank species' : '基于当前缸内生物补充' },
                { id: 'empty_tank', title: isEn ? 'New Tank Setup' : '空缸搭配', desc: isEn ? 'Complete combination plan' : '生成完整组合方案' },
              ].map(mode => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    setSmartRecommendMode(mode.id);
                    setSmartSimulation(null);
                  }}
                  className={`rounded-[16px] px-4 py-3 text-left transition-colors cursor-pointer ${
                    smartRecommendMode === mode.id ? 'bg-accent text-white shadow-sm' : 'bg-white text-ink hover:bg-white/80'
                  }`}
                >
                  <span className="block text-sm font-black">{mode.title}</span>
                  <span className={`mt-1 block text-[11px] font-bold ${smartRecommendMode === mode.id ? 'text-white/68' : 'text-ink/45'}`}>{mode.desc}</span>
                </button>
              ))}
            </div>

            {smartRecommendation && (
              <div className="grid gap-3 rounded-[20px] border border-emerald-100 bg-emerald-50/60 p-4 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <div className="text-sm font-black text-ink">{isEn ? 'Current aquarium' : '当前鱼缸'}</div>
                  <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-black">
                    <span className="rounded-full bg-white px-2.5 py-1 text-ink/58">已有 {smartRecommendation.profile?.livestock?.length || 0} 种活体</span>
                  </div>
                </div>
                <div className="rounded-[16px] bg-white px-4 py-3 text-[12px] font-bold text-ink/62">
                  {smartRecommendation.localSummary}
                </div>
              </div>
            )}

            <div className="grid gap-2 rounded-[18px] border border-border/70 bg-white p-3">
              <Label className="text-[12px] font-black text-ink">{isEn ? 'What matters to you?' : '你更在意什么？'}</Label>
              <div className="flex flex-wrap gap-2">
                {['新手友好', '低维护', '群游', '清洁工具', '草缸友好'].map(keyword => (
                  <button
                    key={keyword}
                    type="button"
                    onClick={() => setSmartPreference((prev: string) => prev.includes(keyword) ? prev.replace(keyword, '').trim() : `${prev} ${keyword}`.trim())}
                    className={`rounded-full border px-3 py-1.5 text-[11px] font-black cursor-pointer ${
                      smartPreference?.includes(keyword) ? 'border-accent bg-emerald-50 text-accent' : 'border-border bg-white text-ink/55'
                    }`}
                  >
                    {keyword}
                  </button>
                ))}
              </div>
              <Input
                value={smartPreference}
                onChange={event => setSmartPreference(event.target.value)}
                className="h-10 rounded-full bg-bg text-sm font-bold"
                placeholder={isEn ? "e.g. Low maintenance, vibrant color, beginner friendly" : "例如：想要低维护、颜色明显、适合新手"}
              />
            </div>

            {smartRecommendation && (smartCandidateScope || smartRecommendation.mode === 'existing_livestock') && (
              <section className="grid gap-4">
                {[
                  { title: isEn ? 'Directly Compatible' : '可以直接加入', items: visibleSmartDirect || [], tone: 'text-emerald-700 bg-emerald-50 border-emerald-100' },
                  { title: isEn ? 'Adjustments Needed' : '调整后可以加入', items: visibleSmartAdjustable || [], tone: 'text-amber-700 bg-amber-50 border-amber-100' },
                  { title: isEn ? 'Not Recommended' : '不建议加入', items: visibleSmartBlocked || [], tone: 'text-rose-700 bg-rose-50 border-rose-100' },
                ].map(group => (
                  <div key={group.title} className="grid gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-black text-ink">{group.title}</h4>
                      <span className="text-[11px] font-black text-ink/38">{group.items.length} 个</span>
                    </div>
                    {group.items.length === 0 ? (
                      <div className="rounded-[16px] border border-dashed border-border bg-bg/50 px-4 py-3 text-xs font-bold text-ink/45">
                        暂无候选。
                      </div>
                    ) : (
                      <div className="grid gap-2 md:grid-cols-2">
                        {group.items.map((candidate: any) => {
                          const fish = fishData.find(item => item.id === candidate.speciesId);
                          return (
                            <button
                              key={candidate.speciesId}
                              type="button"
                              disabled={candidate.status === 'blocked'}
                              onClick={() => openSmartSimulation && openSmartSimulation(candidate)}
                              className="grid grid-cols-[64px_1fr] gap-3 rounded-[18px] border border-border/70 bg-white p-3 text-left shadow-sm transition-colors hover:border-accent disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
                            >
                              <span className={`flex h-16 w-16 items-center justify-center rounded-[16px] ${fish ? getSpeciesImageSurfaceClass(fish) : 'bg-bg'}`}>
                                {fish && <img src={getSpeciesDisplayImage(fish)} alt={candidate.name} className={`max-h-14 max-w-14 object-contain ${getSpeciesImageClass(fish)}`} referrerPolicy="no-referrer" />}
                              </span>
                              <span className="min-w-0">
                                <span className="flex items-center justify-between gap-2">
                                  <span className="truncate text-sm font-black text-ink">{candidate.name}</span>
                                  <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-black ${group.tone}`}>
                                    {candidate.status === 'direct' ? '可加入' : candidate.status === 'adjustable' ? '需调整' : '不建议'}
                                  </span>
                                </span>
                                <span className="mt-1 block text-[11px] font-bold text-ink/52">建议 x{candidate.recommendedQuantity} · 适配 {candidate.fitScore}</span>
                                <span className="mt-1 line-clamp-2 block text-[11px] font-medium leading-relaxed text-ink/55">{candidate.reason}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </section>
            )}

            {smartSimulation && (
              <div className="rounded-[22px] border border-accent/20 bg-emerald-50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-black text-ink">模拟添加：{smartSimulation.candidate?.name}</div>
                    <div className="mt-1 text-[11px] font-bold text-ink/55">{smartSimulation.conclusion}</div>
                  </div>
                  <div className="flex items-center gap-2 rounded-full bg-white px-2 py-1">
                    <button type="button" onClick={() => updateSmartSimulationQuantity(smartAddQuantity - 1)} className="h-7 w-7 rounded-full bg-bg text-sm font-black">-</button>
                    <span className="min-w-8 text-center text-sm font-black">{smartAddQuantity}</span>
                    <button type="button" onClick={() => updateSmartSimulationQuantity(smartAddQuantity + 1)} className="h-7 w-7 rounded-full bg-emerald-50 text-sm font-black text-accent">+</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        <DialogFooter className="shrink-0 border-t border-border/70 bg-white px-6 pb-[calc(20px+env(safe-area-inset-bottom))] pt-4">
          {smartSimulation ? (
            <div className="grid w-full gap-2 sm:grid-cols-[1fr_1fr]">
              <Button type="button" variant="outline" disabled={isSmartSimulationSaving} onClick={() => setSmartSimulation(null)} className="h-11 rounded-full text-sm font-black">
                取消模拟
              </Button>
              <Button type="button" disabled={isSmartSimulationSaving} onClick={confirmSmartSimulationAdd} className="h-11 rounded-full bg-accent text-sm font-black text-white">
                {isSmartSimulationSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSmartSimulationSaving ? '记录中…' : '已经实际入缸，记录下来'}
              </Button>
            </div>
          ) : (
            <Button type="button" variant="outline" onClick={() => setIsSmartRecommendOpen(false)} className="ml-auto h-11 rounded-full px-6 text-sm font-black">
              关闭
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
