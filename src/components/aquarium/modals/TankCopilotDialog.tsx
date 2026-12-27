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
import { AdaptiveTaskContent } from '@/src/components/common/AdaptiveTaskContent';
import { Sparkles } from 'lucide-react';
import { Aquarium } from '@/src/types';

export interface TankCopilotDialogProps {
  [key: string]: any;
}

export const TankCopilotDialog: React.FC<TankCopilotDialogProps> = (props) => {
  const {
    isEn,
    t,
    activeAquarium,
    isTankCopilotOpen,
    setIsTankCopilotOpen,
    tankCopilotStep,
    tankCopilotGoal,
    setTankCopilotGoal,
    setTankCopilotError,
    tankCopilotError,
    setTankCopilotResult,
    setTankCopilotAnswers,
    tankCopilotResult,
    tankCopilotNeedsAnswers,
    tankCopilotMissingQuestions,
    tankCopilotAnswers,
    tankCopilotAllowedCandidates,
    tankCopilotActionView,
    isTankCopilotPrimaryDisabled,
    handleTankCopilotPrimaryAction,
    tankCopilotHasAnswer,
    tankCopilotPrimaryLabel,
  } = props;

  if (!activeAquarium) return null;

  return (
    <Dialog open={isTankCopilotOpen} onOpenChange={setIsTankCopilotOpen}>
      <AdaptiveTaskContent>
        <DialogHeader className="shrink-0 px-7 pt-6 pb-2 pr-14 text-left">
          <DialogTitle className="font-serif text-[16.5px] font-semibold tracking-[0.02em] text-[#162A33]">
            {isEn ? 'AI Tank Copilot' : '建缸规划助手'}
          </DialogTitle>
          <DialogDescription className="mt-1 text-[11px] leading-relaxed text-[#92A6B0]">
            {isEn ? 'Tell me what you want to keep, and I will organize a safe plan.' : '告诉我想养什么，按 3 步补齐条件并生成安全方案'}
          </DialogDescription>
        </DialogHeader>
        <div className="app-scrollbar-hidden min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-7 py-3">
          <div className="space-y-4">
            {/* Slim 2px 3-segment progress hairline (replaces 3 clunky step boxes) */}
            <div>
              <div className="grid grid-cols-3 gap-1.5">
                {[1, 2, 3].map((step) => (
                  <div
                    key={step}
                    className={`h-[2px] rounded-full transition-colors ${
                      tankCopilotStep >= step ? 'bg-[#162A33]' : 'bg-[#162A33]/10'
                    }`}
                  />
                ))}
              </div>
              <div className="mt-2 flex items-center justify-between text-[10.5px] text-[#92A6B0]">
                <span className={tankCopilotStep === 1 ? 'font-medium text-[#162A33]' : ''}>1. {isEn ? 'Goal' : '说目标'}</span>
                <span className={tankCopilotStep === 2 ? 'font-medium text-[#162A33]' : ''}>2. {isEn ? 'Details' : '补条件'}</span>
                <span className={tankCopilotStep === 3 ? 'font-medium text-[#162A33]' : ''}>3. {isEn ? 'Plan' : '看方案'}</span>
              </div>
            </div>

            <section className="border-t border-[#162A33]/[0.07] pt-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-black text-ink">{isEn ? 'What tank do you want to build?' : '你想建什么样的缸？'}</div>
                  <div className="text-[11px] font-bold text-ink/45">
                    当前参考：{activeAquarium.name} · {activeAquarium.waterType === 'Saltwater' ? '海水' : activeAquarium.waterType === 'Freshwater' ? '淡水' : '水体未设置'} · {activeAquarium.targetTemperature ? `${activeAquarium.targetTemperature}°C` : '温度未设置'}
                  </div>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-[11px] font-black text-ink/45">
                  {isEn ? 'Max 3 steps to plan' : '最多 3 步到方案'}
                </span>
              </div>
              <div>
                <Input
                  value={tankCopilotGoal}
                  onChange={(event) => {
                    setTankCopilotGoal(event.target.value);
                    setTankCopilotError('');
                  }}
                  placeholder={isEn ? 'e.g. Small beginner freshwater tank, low-tech planted tank, shrimp tank' : '例如：新手小型淡水缸、低维护草缸、虾缸'}
                  className="h-11 rounded-full border-border bg-white px-4 text-sm font-bold"
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {(isEn ? ['Beginner freshwater tank', 'Low-maintenance planted tank', 'Shrimp tank', 'Display schooling tank'] : ['新手小型淡水缸', '低维护草缸', '虾缸', '观赏鱼群游缸']).map(goal => (
                  <button
                    key={goal}
                    type="button"
                    className="rounded-full border border-border bg-white px-3 py-1.5 text-[11px] font-black text-ink/58 hover:border-accent/40 hover:text-accent cursor-pointer"
                    onClick={() => {
                      setTankCopilotGoal(goal);
                      setTankCopilotResult(null);
                      setTankCopilotAnswers({});
                      setTankCopilotError('');
                    }}
                  >
                    {goal}
                  </button>
                ))}
              </div>
              {tankCopilotError && (
                <div className="mt-3 rounded-[14px] bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700">
                  {tankCopilotError}
                </div>
              )}
            </section>

            {tankCopilotResult ? (
              <>
                <section className="rounded-[20px] border border-[#1E3F4B]/10 bg-[#F4F7F8] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm font-black text-accent">{isEn ? 'Goal Interpretation' : '目标理解'}</div>
                  </div>
                  <p className="mt-2 text-sm font-bold leading-relaxed text-ink">
                    {tankCopilotResult.source === 'model'
                      ? tankCopilotResult.goalUnderstanding
                      : 'AI 暂不可用，请查看下方建议。'}
                  </p>
                  {tankCopilotNeedsAnswers && (
                    <div className="mt-3 rounded-[16px] bg-white/85 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-black text-amber-700">{isEn ? 'Step 2: Key Information' : '第 2 步：补充关键信息'}</div>
                        <span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-black text-amber-700">
                          {tankCopilotMissingQuestions?.length} 项
                        </span>
                      </div>
                      <div className="mt-3 grid gap-3">
                        {tankCopilotMissingQuestions?.map((question: any, index: number) => (
                          <label key={question.id} className="grid gap-1.5">
                            <span className="text-[11px] font-black text-ink/60">
                              {index + 1}. {question.prompt}
                            </span>
                            <Input
                              value={tankCopilotAnswers[question.id] || ''}
                              onChange={(event) => {
                                const nextValue = event.target.value;
                                setTankCopilotAnswers((prev: any) => ({
                                  ...prev,
                                  [question.id]: nextValue,
                                }));
                              }}
                              placeholder={isEn ? "Write 'unsure' if not certain" : "不知道也可以写“不确定”"}
                              className="h-10 rounded-full border-border bg-white px-3 text-xs font-bold"
                            />
                          </label>
                        ))}
                      </div>
                      <p className="mt-3 text-[11px] font-bold leading-relaxed text-ink/45">
                        补充后重新生成，方案会更贴近你的鱼缸。
                      </p>
                    </div>
                  )}
                </section>

                {!tankCopilotNeedsAnswers && Boolean(tankCopilotResult.planSummary?.trim()) && (
                  <section className="rounded-[20px] border border-border bg-white p-4">
                    <div className="text-sm font-black text-ink">{isEn ? 'Recommended Direction' : '推荐方向'}</div>
                    <div className="mt-3 rounded-[14px] bg-bg px-3 py-2 text-xs font-bold leading-relaxed text-ink/65">
                      {tankCopilotResult.planSummary}
                    </div>
                  </section>
                )}

                {!tankCopilotNeedsAnswers && tankCopilotAllowedCandidates?.length > 0 && (
                  <section className="rounded-[20px] border border-border bg-white p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-black text-ink">{isEn ? 'Candidate Species' : '候选生物'}</div>
                    </div>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {tankCopilotAllowedCandidates.map((candidate: any) => (
                        <div key={candidate.speciesId} className="rounded-[16px] bg-bg p-3">
                          <div className="flex items-center justify-between gap-2">
                            <div className="truncate text-sm font-black text-ink">{candidate.name}</div>
                            {candidate.recommendedQuantity > 0 && (
                              <span className="shrink-0 rounded-full bg-white px-2 py-1 text-[10px] font-black text-accent">
                                x{candidate.recommendedQuantity}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 line-clamp-2 text-[11px] font-bold leading-relaxed text-ink/50">
                            {candidate.reason}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {!tankCopilotNeedsAnswers && (
                  <section className="rounded-[20px] border border-border bg-white p-4">
                    <div className="text-sm font-black text-ink">{isEn ? 'Next step' : '下一步'}</div>
                    <div className="mt-3 rounded-[16px] bg-[#F4F7F8] px-3 py-3">
                      <div className="text-xs font-black text-[#1E3F4B]">{isEn ? 'Recommended First' : '建议先做'}</div>
                      <div className="mt-1 text-sm font-black text-ink">{tankCopilotActionView?.label}</div>
                      <div className="mt-1 text-[11px] font-bold leading-relaxed text-ink/55">
                        {tankCopilotActionView?.description}
                      </div>
                    </div>
                    {tankCopilotResult.blockedExplanation?.length > 0 && (
                      <details data-disclosure-purpose="alternative_plan" className="mt-3 rounded-[14px] bg-rose-50/70 px-3 py-2 text-xs font-bold text-rose-700">
                        <summary className="cursor-pointer">{isEn ? 'Not recommended' : '不建议'}</summary>
                        <div className="mt-2 grid gap-1.5">
                          {tankCopilotResult.blockedExplanation.map((reason: string) => (
                            <div key={reason}>• {reason}</div>
                          ))}
                        </div>
                      </details>
                    )}
                  </section>
                )}
              </>
            ) : (
              <section className="rounded-[20px] border border-dashed border-border bg-white p-5 text-center">
                <div className="text-sm font-black text-ink">{isEn ? 'No setup plan generated yet' : '还没有生成方案'}</div>
                <p className="mt-2 text-xs font-bold leading-relaxed text-ink/45">
                  输入你的目标，获取搭建建议。
                </p>
              </section>
            )}
          </div>
        </div>
        <DialogFooter className="shrink-0 border-t border-border/70 px-5 pb-5 pt-4 sm:justify-end">
          <Button
            type="button"
            className="h-11 rounded-full bg-accent px-6 text-sm font-black text-white"
            disabled={isTankCopilotPrimaryDisabled}
            onClick={handleTankCopilotPrimaryAction}
            title={tankCopilotNeedsAnswers && !tankCopilotHasAnswer ? '先补充至少一项信息' : undefined}
          >
            {tankCopilotPrimaryLabel}
          </Button>
        </DialogFooter>
      </AdaptiveTaskContent>
    </Dialog>
  );
};
