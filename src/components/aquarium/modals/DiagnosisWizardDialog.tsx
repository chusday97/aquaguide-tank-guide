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
import { SurfaceHeader } from '@/src/components/common/SurfaceHeader';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock,
  HelpCircle,
  Sparkles,
  Info,
  Calendar,
  X,
  Droplets,
  Thermometer,
  ShieldAlert,
  ArrowRight,
  History,
  TrendingUp,
} from 'lucide-react';
import { Aquarium } from '@/src/types';
export type DiagnosisMode = 'home' | 'quiz' | 'result' | 'history';
import { VisualResultCard } from '@/src/components/visual-results/VisualResultCard';

export interface DiagnosisWizardDialogProps {
  isDiagnosisOpen: boolean;
  setIsDiagnosisOpen: (val: boolean) => void;
  requestDiagnosisClose: () => void;
  diagnosisIssueType: string;
  diagnosisMode: DiagnosisMode;
  setDiagnosisMode: (mode: DiagnosisMode) => void;
  handleDiagnosisPrevious: () => void;
  diagnosisQuestionIndex: number;
  isEn: boolean;
  t: (key: string, options?: any) => string;
  aquariums: Aquarium[];
  activeAquarium: Aquarium | null;
  setDiagnosisAquariumId: (id: string) => void;
  setDiagnosisResult: (val: any) => void;
  setDiagnosisSaveMessage: (msg: string) => void;
  setIsDiagnosisRecordSaved: (val: boolean) => void;
  diagnosisTankSummary: any;
  diagnosisSummaryTags?: any[];
  diagnosisHistory: any[];
  selectedDiagnosisRecord: any;
  setSelectedDiagnosisRecord: (record: any) => void;
  handleStartDiagnosisQuiz: (type: string) => void;
  diagnosisRecentStatus?: any;
  isMoreDiagnosisCategoriesOpen: boolean;
  setIsMoreDiagnosisCategoriesOpen: (val: boolean) => void;
  activeDiagnosisQuestions: any[];
  currentDiagnosisAnswer: any;
  handleDiagnosisAnswerSelect?: any;
  handleDiagnosisNext: () => void;
  handleRunDiagnosis: () => Promise<void> | void;
  isDailyCheckQuiz: boolean;
  isDailyCheckReady: boolean;
  dailyCheckRequiredQuestions: any[];
  dailyCheckAnsweredCount: number;
  activeDiagnosisQuestion: any;
  diagnosisSubmitRef: any;
  isDiagnosisExitConfirmOpen: boolean;
  setIsDiagnosisExitConfirmOpen: (val: boolean) => void;
  discardDiagnosisDraftAndClose: () => void;
  [key: string]: any;
}

export const DiagnosisWizardDialog: React.FC<DiagnosisWizardDialogProps> = (props) => {
  const {
    isDiagnosisOpen,
    setIsDiagnosisOpen,
    requestDiagnosisClose,
    diagnosisIssueType,
    diagnosisMode,
    setDiagnosisMode,
    handleDiagnosisPrevious,
    diagnosisQuestionIndex,
    isEn,
    t,
    aquariums,
    activeAquarium,
    setDiagnosisAquariumId,
    setDiagnosisResult,
    setDiagnosisSaveMessage,
    setIsDiagnosisRecordSaved,
    diagnosisTankSummary,
    diagnosisSummaryTags,
    diagnosisHistory,
    selectedDiagnosisRecord,
    setSelectedDiagnosisRecord,
    handleStartDiagnosisQuiz,
    diagnosisRecentStatus,
    isMoreDiagnosisCategoriesOpen,
    setIsMoreDiagnosisCategoriesOpen,
    activeDiagnosisQuestions,
    currentDiagnosisAnswer,
    handleDiagnosisAnswerSelect,
    handleDiagnosisNext,
    handleRunDiagnosis,
    isDailyCheckQuiz,
    isDailyCheckReady,
    dailyCheckRequiredQuestions,
    dailyCheckAnsweredCount,
    activeDiagnosisQuestion,
    diagnosisSubmitRef,
    isDiagnosisExitConfirmOpen,
    setIsDiagnosisExitConfirmOpen,
    discardDiagnosisDraftAndClose,
    // Extra helpers and state passed in props
    careDiagnosisContext,
    diagnosisIssueTypes,
    getEstimatedQuestionCount,
    recentDiagnosisRecords,
    projectDiagnosisRecordForPresentation,
    diagnosisBatchCareFocus,
    diagnosisQuizAnswers,
    getDiagnosisQuestionPresentation,
    diagnosisQuestionRefs,
    handleDiagnosisAnswer,
    handleDiagnosisChoice,
    activeDiagnosisProblemPresentation,
    diagnosisProgressPercent,
    activeDiagnosisQuestionPresentation,
    structuredDiagnosis,
    diagnosisVisualModel,
    handleVisualDiagnosisPrimary,
    diagnosisSaveMessage,
    diagnosisSaveError,
    isDiagnosing,
  } = props;

  return (
    <>
      <Dialog modal={false} open={isDiagnosisOpen} onOpenChange={(open) => {
        if (open) {
          setIsDiagnosisOpen(true);
          return;
        }
        requestDiagnosisClose();
      }}>
        <AdaptiveTaskContent sceneSide showCloseButton={false}>
          <SurfaceHeader
            title={(
              <span className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-emerald-700" />
                {diagnosisIssueType === '巡检' ? t('aquarium.dailyCheck') : t('aquarium.smartDiagnosis')}
              </span>
            )}
            description={diagnosisIssueType === '巡检'
              ? t('aquarium.dailyCheckDesc')
              : t('aquarium.smartDiagnosisDesc')}
            onBack={diagnosisMode === 'home'
              ? undefined
              : diagnosisMode === 'quiz'
                ? handleDiagnosisPrevious
                : () => setDiagnosisMode('home')}
            backLabel={diagnosisMode === 'quiz'
              ? (diagnosisQuestionIndex > 0 ? (isEn ? 'Previous Question' : '上一题') : (isEn ? 'Back to Overview' : '返回自查列表'))
              : (isEn ? 'Back' : '返回上一级')}
            onClose={requestDiagnosisClose}
            closeLabel={isEn ? 'Exit' : '退出'}
          />

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="grid gap-3.5 p-4 pb-24">
              {/* 1. 微生态 Bento 仪表板 (2x2 极简数据块，大数字与状态指示灯) */}
              <section className="space-y-2">
                {aquariums.length > 1 && (
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {aquariums.map(aquarium => (
                      <button
                        key={aquarium.id}
                        type="button"
                        onClick={() => {
                          setDiagnosisAquariumId(aquarium.id);
                          setDiagnosisResult(null);
                          setDiagnosisSaveMessage('');
                          setIsDiagnosisRecordSaved(false);
                        }}
                        className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition-all ${
                          diagnosisTankSummary.aquariumId === aquarium.id
                            ? 'bg-neutral-900 text-white shadow-xs'
                            : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                        }`}
                      >
                        {aquarium.name}
                      </button>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-2xl border border-neutral-200/90 bg-white p-3 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-neutral-400">{isEn ? 'Water Ecology' : '水体环境'}</span>
                      <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="text-[15px] font-black text-neutral-900">{isEn ? 'Crystal Clear' : '清澈透亮'}</span>
                      <span className="text-[11px] font-bold text-emerald-700">{diagnosisTankSummary.volume}</span>
                    </div>
                    <div className="mt-1 truncate text-[10px] font-semibold text-neutral-400">{isEn ? 'Cycle stable' : '硝化系统稳定建立'}</div>
                  </div>

                  <div className="rounded-2xl border border-neutral-200/90 bg-white p-3 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-neutral-400">{isEn ? 'Recorded tank conditions' : '鱼缸已记录条件'}</span>
                      <span className="rounded bg-sky-50 px-1.5 py-0.5 text-[9.5px] font-bold text-sky-700 border border-sky-200/60">{isEn ? 'Needs checking' : '待核对'}</span>
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="text-[15px] font-black text-neutral-900">{diagnosisTankSummary.temperature?.replace?.(/^目标\s*/, '')}</span>
                      <span className="text-[11px] font-bold text-neutral-500">{activeAquarium?.ph != null && activeAquarium.ph !== '' ? `pH ${activeAquarium.ph}` : (isEn ? 'pH not recorded' : 'pH 未记录')}</span>
                    </div>
                    <div className="mt-1 truncate text-[10px] font-semibold text-neutral-400">{activeAquarium?.hardnessDgh != null && activeAquarium.hardnessDgh !== ''
                        ? (isEn ? `Water hardness (GH) ${activeAquarium.hardnessDgh} dGH` : `水的软硬程度（GH）${activeAquarium.hardnessDgh} dGH`)
                        : (isEn ? 'Water hardness not recorded (optional)' : '水的软硬程度未测（选填）')} · {diagnosisTankSummary.water}</div>
                  </div>
                </div>

                {/* 在缸生物概览微胶囊 */}
                <div className="rounded-xl bg-emerald-50/70 border border-emerald-100/90 px-3 py-2 flex items-center justify-between text-[11px] font-bold text-emerald-950">
                  <span className="truncate">{t('aquarium.stockedLivestock')}{diagnosisTankSummary.stocked}</span>
                  <span className="shrink-0 text-[10px] font-black text-emerald-700 ml-2">{isEn ? 'Safe ›' : '状态良好 ›'}</span>
                </div>
              </section>

              {careDiagnosisContext && (
                <section className="rounded-[18px] border border-emerald-100 bg-emerald-50 p-3 shadow-sm">
                  <div className="text-[12px] font-black text-emerald-800">{t('aquarium.fromCareEncyclopedia')}{careDiagnosisContext.title}</div>
                  <p className="mt-1 text-[11px] font-medium leading-relaxed text-emerald-900/70">
                    {t('aquarium.fromCareEncyclopediaDesc')}
                  </p>
                </section>
              )}

              {diagnosisMode === 'home' && (
                <>
                  {/* 2. 今日快速巡检打卡 (3秒微选项胶囊) */}
                  <section className="rounded-2xl border border-neutral-200/90 bg-white p-3.5 shadow-2xs space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[12.5px] font-black text-neutral-900">{isEn ? 'Daily Water Observation' : '今日水质观察打卡'}</span>
                        <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-700 border border-emerald-200/60">{isEn ? '3s Quick' : '3秒速记'}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleStartDiagnosisQuiz('巡检')}
                        className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 cursor-pointer"
                      >
                        {isEn ? 'Start Full Check ›' : '开始完整巡检 ›'}
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => handleStartDiagnosisQuiz('巡检')}
                        className="flex flex-col items-center justify-center p-2 rounded-xl border border-emerald-500 bg-emerald-50/60 text-center shadow-2xs hover:bg-emerald-100/70 transition-all cursor-pointer group"
                      >
                        <span className="text-base group-hover:scale-110 transition-transform">✨</span>
                        <span className="mt-0.5 text-[11px] font-black text-emerald-950">{isEn ? 'Clear' : '透亮'}</span>
                        <span className="text-[9px] font-bold text-emerald-700">{isEn ? 'Optimal' : '水质极佳'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartDiagnosisQuiz('水质浑浊 / 异味')}
                        className="flex flex-col items-center justify-center p-2 rounded-xl border border-neutral-200/90 bg-neutral-50/70 text-center hover:bg-amber-50/60 hover:border-amber-300 transition-all cursor-pointer group"
                      >
                        <span className="text-base group-hover:scale-110 transition-transform">🌫️</span>
                        <span className="mt-0.5 text-[11px] font-bold text-neutral-700 group-hover:text-amber-950">{isEn ? 'Cloudy' : '微白'}</span>
                        <span className="text-[9px] text-neutral-400 group-hover:text-amber-700">{isEn ? 'Mild bloom' : '残饵悬浮'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartDiagnosisQuiz('水质异常')}
                        className="flex flex-col items-center justify-center p-2 rounded-xl border border-neutral-200/90 bg-neutral-50/70 text-center hover:bg-rose-50/60 hover:border-rose-300 transition-all cursor-pointer group"
                      >
                        <span className="text-base group-hover:scale-110 transition-transform">⚠️</span>
                        <span className="mt-0.5 text-[11px] font-bold text-neutral-700 group-hover:text-rose-950">{isEn ? 'Foul/Murky' : '浑浊'}</span>
                        <span className="text-[9px] text-neutral-400 group-hover:text-rose-700">{isEn ? 'Abnormal' : '异常排查'}</span>
                      </button>
                    </div>
                  </section>

                  {/* 3. 异常自查分类 Bento (2x2 卡片，彻底消除文字堆砌) */}
                  <section className="space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[12.5px] font-black text-neutral-900">{isEn ? 'Targeted Issue Triage' : '异常部位对症排查'}</span>
                      <span className="text-[11px] font-semibold text-neutral-400">{isEn ? 'Tap to start test' : '点击进入专项自查'}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleStartDiagnosisQuiz('水质浑浊 / 异味')}
                        className="group flex flex-col justify-between rounded-2xl border border-neutral-200/90 bg-white p-3 text-left hover:border-emerald-500 hover:bg-emerald-50/30 transition-all cursor-pointer shadow-2xs active:scale-[0.99]"
                      >
                        <div className="flex items-start justify-between">
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-700 text-base shadow-2xs group-hover:scale-105 transition-transform">💧</span>
                          <span className="rounded bg-amber-50 text-amber-800 px-1.5 py-0.5 text-[9px] font-bold border border-amber-200/60">P1 尽快</span>
                        </div>
                        <div className="mt-2.5">
                          <div className="text-[12px] font-black text-neutral-900 group-hover:text-emerald-950 truncate">{isEn ? 'Cloudy Water' : '水质浑浊白浊'}</div>
                          <div className="text-[10px] font-bold text-emerald-800 mt-0.5 truncate">{isEn ? 'Action: Stop food & aerate' : '对策：立即停食 · 爆氧'}</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartDiagnosisQuiz('鱼只异常')}
                        className="group flex flex-col justify-between rounded-2xl border border-neutral-200/90 bg-white p-3 text-left hover:border-emerald-500 hover:bg-emerald-50/30 transition-all cursor-pointer shadow-2xs active:scale-[0.99]"
                      >
                        <div className="flex items-start justify-between">
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-700 text-base shadow-2xs group-hover:scale-105 transition-transform">🐟</span>
                          <span className="rounded bg-rose-50 text-rose-800 px-1.5 py-0.5 text-[9px] font-bold border border-rose-200/60">P0 致命</span>
                        </div>
                        <div className="mt-2.5">
                          <div className="text-[12px] font-black text-neutral-900 group-hover:text-emerald-950 truncate">{isEn ? 'Ich / Flashing' : '鱼只白点 / 蹭缸'}</div>
                          <div className="text-[10px] font-bold text-rose-800 mt-0.5 truncate">{isEn ? 'Action: Heat to 30℃' : '对策：升温30℃ · 隔离'}</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartDiagnosisQuiz('水草黄叶 / 烂叶')}
                        className="group flex flex-col justify-between rounded-2xl border border-neutral-200/90 bg-white p-3 text-left hover:border-emerald-500 hover:bg-emerald-50/30 transition-all cursor-pointer shadow-2xs active:scale-[0.99]"
                      >
                        <div className="flex items-start justify-between">
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 text-base shadow-2xs group-hover:scale-105 transition-transform">🌿</span>
                          <span className="rounded bg-slate-100 text-slate-700 px-1.5 py-0.5 text-[9px] font-bold border border-slate-200/60">P2 护理</span>
                        </div>
                        <div className="mt-2.5">
                          <div className="text-[12px] font-black text-neutral-900 group-hover:text-emerald-950 truncate">{isEn ? 'Algae / Melt' : '褐藻 / 绿水爆发'}</div>
                          <div className="text-[10px] font-bold text-emerald-800 mt-0.5 truncate">{isEn ? 'Action: Blackout & cut food' : '对策：全缸避光 · 控藻'}</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartDiagnosisQuiz('设备异常')}
                        className="group flex flex-col justify-between rounded-2xl border border-neutral-200/90 bg-white p-3 text-left hover:border-emerald-500 hover:bg-emerald-50/30 transition-all cursor-pointer shadow-2xs active:scale-[0.99]"
                      >
                        <div className="flex items-start justify-between">
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-700 text-base shadow-2xs group-hover:scale-105 transition-transform">⚙️</span>
                          <span className="rounded bg-slate-100 text-slate-700 px-1.5 py-0.5 text-[9px] font-bold border border-slate-200/60">P2 护理</span>
                        </div>
                        <div className="mt-2.5">
                          <div className="text-[12px] font-black text-neutral-900 group-hover:text-emerald-950 truncate">{isEn ? 'Filter / Weak Flow' : '滤材脏污 / 降流'}</div>
                          <div className="text-[10px] font-bold text-sky-800 mt-0.5 truncate">{isEn ? 'Action: Rinse gently' : '对策：原缸水轻揉滤棉'}</div>
                        </div>
                      </button>
                    </div>

                    {/* 更多分类展开/收起按钮 */}
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => setIsMoreDiagnosisCategoriesOpen(!isMoreDiagnosisCategoriesOpen)}
                        className="w-full py-2 rounded-xl border border-neutral-200/80 bg-neutral-50/80 text-[11px] font-bold text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <span>{isMoreDiagnosisCategoriesOpen ? (isEn ? 'Collapse Other Categories' : '收起其他排查分类') : (isEn ? 'View All 17 Issue Types' : '查看全部 17 项细分排查分类')}</span>
                        <ChevronRight className={cn("h-3.5 w-3.5 transition-transform duration-200", isMoreDiagnosisCategoriesOpen ? "-rotate-90" : "rotate-90")} />
                      </button>

                      {isMoreDiagnosisCategoriesOpen && (
                        <div className="mt-2 grid grid-cols-2 gap-2 animate-in fade-in-50 duration-200">
                          {diagnosisIssueTypes
                            ?.filter((t: any) => !['水质浑浊 / 异味', '鱼只异常', '水草黄叶 / 烂叶', '设备异常', '巡检'].includes(t.id))
                            .map((type: any) => {
                              const count = getEstimatedQuestionCount ? getEstimatedQuestionCount(type.id) : 3;
                              return (
                                <button
                                  key={type.id}
                                  type="button"
                                  onClick={() => handleStartDiagnosisQuiz(type.id)}
                                  className="flex items-center justify-between p-2.5 rounded-xl border border-neutral-200/80 bg-white text-left hover:border-emerald-400 hover:bg-emerald-50/20 transition-all cursor-pointer shadow-2xs"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="text-sm shrink-0">{type.icon}</span>
                                    <span className="text-[11px] font-bold text-neutral-800 truncate">{type.label}</span>
                                  </div>
                                  <span className="text-[9.5px] font-bold text-neutral-400 shrink-0 ml-1">{count}题</span>
                                </button>
                              );
                            })}
                        </div>
                      )}
                    </div>
                  </section>

                  {recentDiagnosisRecords?.length > 0 && (
                    <section className="grid gap-2 rounded-2xl border border-neutral-200/80 bg-white p-3 shadow-2xs">
                      <div className="text-[12px] font-black text-neutral-900">{t('aquarium.recentDiagnosis')}</div>
                      {recentDiagnosisRecords.slice(0, 3).map((record: any) => {
                        const presentedRecord = projectDiagnosisRecordForPresentation ? projectDiagnosisRecordForPresentation(record, isEn) : record;
                        return (
                          <button
                            key={record.diagnosisId}
                            type="button"
                            onClick={() => {
                              setSelectedDiagnosisRecord(record);
                              setDiagnosisMode('history');
                            }}
                            className="rounded-xl bg-neutral-50 p-2.5 text-left border border-neutral-100 hover:border-emerald-300 hover:bg-emerald-50/30 transition-all cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-black text-neutral-800">{format(new Date(record.createdAt), 'yyyy/MM/dd')} {presentedRecord.problemType}</span>
                              <span className="rounded-full bg-white px-1.5 py-0.5 text-[9.5px] font-black text-neutral-600 border border-neutral-200/60">{presentedRecord.riskLevel}</span>
                            </div>
                            <div className="mt-1 line-clamp-1 text-[10.5px] font-medium text-neutral-500">{presentedRecord.resultSummary}</div>
                          </button>
                        );
                      })}
                    </section>
                  )}
                </>
              )}

              {diagnosisMode === 'quiz' && isDailyCheckQuiz && (
                <section className="grid gap-3 rounded-[18px] bg-white p-3 shadow-sm">
                  {diagnosisBatchCareFocus && (
                    <div className="rounded-[15px] border border-amber-200 bg-amber-50 px-3 py-2.5" data-diagnosis-life-stage-focus={diagnosisBatchCareFocus.code}>
                      <div className="text-[11px] font-black text-amber-900">
                        {isEn ? 'Today’s observation focus' : '今天的体态观察重点'}
                      </div>
                      <p className="mt-1 text-[11px] font-semibold leading-5 text-amber-950/70">
                        {diagnosisBatchCareFocus.reason}
                      </p>
                    </div>
                  )}
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="text-[13px] font-black text-ink">{isEn ? 'Complete Daily Check' : '一次完成今天检查'}</div>
                        <p className="mt-0.5 text-[11px] font-medium text-ink/50">{isEn ? 'Select based on observation, extra notes optional.' : '按实际观察选择，补充描述可以留空。'}</p>
                      </div>
                      <div className="shrink-0 text-[11px] font-black text-emerald-700">
                        {dailyCheckAnsweredCount} / {dailyCheckRequiredQuestions.length}
                      </div>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-bg">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{ width: `${dailyCheckRequiredQuestions.length > 0 ? (dailyCheckAnsweredCount / dailyCheckRequiredQuestions.length) * 100 : 0}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid gap-2.5">
                    {activeDiagnosisQuestions.map((question: any, index: number) => {
                      const answer = diagnosisQuizAnswers?.[question.id] || '';
                      const presentation = getDiagnosisQuestionPresentation ? getDiagnosisQuestionPresentation(question, isEn) : question;
                      return (
                        <div
                          key={question.id}
                          ref={(node) => { if (diagnosisQuestionRefs?.current) diagnosisQuestionRefs.current[question.id] = node; }}
                          tabIndex={-1}
                          className="rounded-2xl border border-neutral-200/80 bg-white/95 p-3.5 shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[10px] font-black text-emerald-700 border border-emerald-200/80">
                              {index + 1}
                            </span>
                            <div className="text-[13px] font-black leading-relaxed text-neutral-900">{presentation.question}</div>
                          </div>
                          {question.optionalText ? (
                            <Input
                              value={answer === '跳过' ? '' : answer}
                              onChange={(event) => handleDiagnosisAnswer && handleDiagnosisAnswer(question.id, event.target.value)}
                              placeholder={isEn ? "Optional: Describe any abnormal symptoms..." : "可选：补充一句你看到的异常"}
                              className="mt-2.5 h-10 rounded-xl bg-neutral-50/80 border-neutral-200 text-sm"
                            />
                          ) : (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {presentation.options.map((option: any) => {
                                const selected = answer === option.value;
                                return (
                                  <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => handleDiagnosisChoice && handleDiagnosisChoice(question.id, option.value)}
                                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-all shadow-2xs cursor-pointer ${
                                      selected
                                        ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                                        : 'border-neutral-200/80 bg-white text-neutral-700 hover:border-emerald-300 hover:bg-emerald-50/40'
                                    }`}
                                  >
                                    {option.label}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {diagnosisMode === 'quiz' && !isDailyCheckQuiz && activeDiagnosisQuestion && (
                <section
                  ref={(node) => { if (diagnosisQuestionRefs?.current) diagnosisQuestionRefs.current[activeDiagnosisQuestion.id] = node; }}
                  tabIndex={-1}
                  className="grid gap-2 rounded-[18px] bg-white p-3 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-[13px] font-black text-ink">{activeDiagnosisProblemPresentation?.label}</div>
                      <div className="text-[11px] font-black text-ink/45">{isEn ? `Question ${diagnosisQuestionIndex + 1} / ${activeDiagnosisQuestions.length}` : `第 ${diagnosisQuestionIndex + 1} / ${activeDiagnosisQuestions.length} 题`}</div>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-bg">
                      <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${diagnosisProgressPercent}%` }} />
                    </div>
                  </div>
                  <div className="rounded-[16px] bg-bg p-3">
                    <div className="text-[16px] font-black leading-relaxed text-ink">{activeDiagnosisQuestionPresentation?.question || activeDiagnosisQuestion.question}</div>
                    {activeDiagnosisQuestion.id === 'optionalTestData' && (
                      <div className="mt-2 rounded-[12px] bg-blue-50 px-3 py-2 text-[11px] font-medium leading-relaxed text-blue-800">
                        {isEn ? 'It is okay if you do not have these readings; the first assessment can use observed signs.' : '没有也没关系，系统会先根据观察到的现象给出初步判断。'}
                      </div>
                    )}
                    <div className="mt-3 grid gap-2">
                      {(activeDiagnosisQuestionPresentation?.options || activeDiagnosisQuestion.options.map((value: any) => ({ value, label: value }))).map((option: any) => {
                        const selected = currentDiagnosisAnswer === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => handleDiagnosisChoice && handleDiagnosisChoice(activeDiagnosisQuestion.id, option.value)}
                            className={`rounded-[14px] border px-3 py-3 text-left text-[13px] font-black transition-colors ${
                              selected ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-transparent bg-white text-ink/65 hover:border-emerald-100'
                            }`}
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                    {activeDiagnosisQuestion.optionalText && (
                      <Input
                        value={currentDiagnosisAnswer === '跳过' ? '' : currentDiagnosisAnswer}
                        onChange={(event) => handleDiagnosisAnswer && handleDiagnosisAnswer(activeDiagnosisQuestion.id, event.target.value)}
                        placeholder={isEn ? "Optional: Additional symptom description..." : "可选：补充一句症状描述"}
                        className="mt-3 h-10 rounded-[12px] bg-white text-sm"
                      />
                    )}
                    {activeDiagnosisQuestion.id === 'optionalTestData' && (
                      <div className="mt-3 grid gap-1.5 rounded-[12px] bg-white px-3 py-2 text-[10px] font-medium leading-relaxed text-ink/55">
                        <div><span className="font-black text-ink/65">pH：</span>{isEn ? 'Water pH level. Most fish adapt well, daily tests unnecessary.' : '水偏酸还是偏碱，很多鱼能适应一定范围，不需要每天测。'}</div>
                        <div><span className="font-black text-ink/65">{isEn ? "Ammonia: " : "氨氮："}</span>{isEn ? 'Toxic waste from uneaten food and fish waste. Spikes in new tanks or overfeeding.' : '鱼便、残饵腐烂后产生的有毒废物，新缸或喂多时容易升高。'}</div>
                        <div><span className="font-black text-ink/65">{isEn ? "Nitrite: " : "亚硝酸盐："}</span>{isEn ? 'Harmful compound when filter cycle is unstable; can cause gasping or lethargy.' : '过滤系统不稳定时容易出现的有害指标，可能导致鱼浮头、趴缸。'}</div>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {diagnosisMode === 'result' && structuredDiagnosis && (
              <>
              <section className="grid gap-3">
                <div className="flex justify-end">
                </div>
                {diagnosisVisualModel && (
                  <VisualResultCard
                    model={diagnosisVisualModel}
                    onPrimaryAction={handleVisualDiagnosisPrimary}
                  />
                )}
                {diagnosisSaveMessage && (
                  <div className="rounded-[12px] bg-emerald-50 px-3 py-2 text-[11px] font-black text-emerald-700">
                    {diagnosisSaveMessage}
                  </div>
                )}
                {diagnosisSaveError && (
                  <div role="alert" className="rounded-[12px] border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-black text-red-700">
                    {diagnosisSaveError}
                  </div>
                )}
                {diagnosisIssueType === '巡检' && isDiagnosing && (
                  <div className="rounded-[14px] border border-sky-100 bg-sky-50 px-3 py-2 text-[11px] font-black text-sky-700">
                    {isEn ? 'Adding interpretation…' : '正在补充分析…'}
                  </div>
                )}
              </section>

              </>
              )}

              {diagnosisMode === 'history' && selectedDiagnosisRecord && (() => {
                const presentedRecord = projectDiagnosisRecordForPresentation ? projectDiagnosisRecordForPresentation(selectedDiagnosisRecord, isEn) : selectedDiagnosisRecord;
                return (
                <section className="grid gap-3 rounded-[18px] bg-white p-3 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[13px] font-black text-ink">{presentedRecord.problemType}</div>
                      <div className="mt-0.5 text-[11px] font-medium text-ink/50">{format(new Date(selectedDiagnosisRecord.createdAt), 'yyyy/MM/dd HH:mm')}</div>
                    </div>
                    <span className="rounded-full bg-bg px-2 py-1 text-[10px] font-black text-ink/55">{presentedRecord.riskLevel}</span>
                  </div>
                  <div className="rounded-[14px] bg-bg px-3 py-2 text-[12px] font-black leading-relaxed text-ink">{presentedRecord.resultSummary}</div>
                  <div>
                    <div className="text-[12px] font-black text-ink">{isEn ? 'Suggested Actions' : '建议动作'}</div>
                    <div className="mt-1 grid gap-1">
                      {presentedRecord.suggestedActions?.map((action: string) => (
                        <div key={action} className="rounded-[12px] bg-bg px-3 py-2 text-[11px] font-medium text-ink/70">{action}</div>
                      ))}
                    </div>
                  </div>
                  {selectedDiagnosisRecord.followUpNotes?.length > 0 && (
                    <div>
                      <div className="text-[12px] font-black text-ink">{isEn ? 'Additional Notes' : '补充记录'}</div>
                      <div className="mt-1 grid gap-1">
                        {selectedDiagnosisRecord.followUpNotes.map((note: string) => (
                          <div key={note} className="rounded-[12px] bg-bg px-3 py-2 text-[11px] font-medium text-ink/70">{note}</div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
                );
              })()}
            </div>
          </div>
          {diagnosisMode !== 'home' && (
          <DialogFooter className="shrink-0 border-t border-white bg-white/95 px-4 py-3 shadow-[0_-10px_24px_rgba(27,77,62,0.08)]">
            {diagnosisMode === 'quiz' && (
                <Button
                  ref={diagnosisSubmitRef}
                  onClick={isDailyCheckQuiz ? () => void handleRunDiagnosis() : handleDiagnosisNext}
                  disabled={isDailyCheckQuiz ? !isDailyCheckReady : (!currentDiagnosisAnswer && !activeDiagnosisQuestion?.optionalText)}
                  className="h-10 rounded-full bg-emerald-700 text-sm font-bold text-white hover:bg-emerald-800 disabled:bg-ink/15 disabled:text-ink/35"
                >
                  {isDailyCheckQuiz
                    ? `${t('aquarium.generateCheckResults')}${isDailyCheckReady ? '' : t('aquarium.missingItemsCount', { count: dailyCheckRequiredQuestions.length - dailyCheckAnsweredCount })}`
                    : diagnosisQuestionIndex >= activeDiagnosisQuestions.length - 1 ? t('aquarium.smartDiagnosis') : t('aquarium.nextQuestion')}
                </Button>
            )}
            {diagnosisMode === 'result' && (
              <Button variant="outline" onClick={() => setDiagnosisMode('home')} className="h-10 w-full rounded-full text-sm font-bold">{t('aquarium.diagnoseAgain')}</Button>
            )}
            {diagnosisMode === 'history' && (
                <Button onClick={() => handleStartDiagnosisQuiz(selectedDiagnosisRecord?.problemType || '巡检')} className="h-10 rounded-full bg-emerald-700 text-sm font-bold text-white hover:bg-emerald-800">{t('aquarium.diagnoseAgainThisProblem')}</Button>
            )}
          </DialogFooter>
          )}
        </AdaptiveTaskContent>
      </Dialog>

      <Dialog open={isDiagnosisExitConfirmOpen} onOpenChange={setIsDiagnosisExitConfirmOpen}>
        <DialogContent showCloseButton={false} className="w-[min(420px,calc(100vw-32px))] rounded-[24px] border-border bg-white">
          <DialogHeader>
            <DialogTitle>{isEn ? 'Exit this check?' : '退出本次检查？'}</DialogTitle>
            <DialogDescription>
              {isEn ? 'Your unanswered check has not been saved. Continue filling it out or discard this draft.' : '当前回答尚未生成结果。你可以继续填写，或放弃这次未保存的内容。'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="grid grid-cols-2 gap-2">
            <Button type="button" variant="outline" onClick={() => setIsDiagnosisExitConfirmOpen(false)} className="min-h-11 rounded-full text-sm font-black">
              {isEn ? 'Continue' : '继续填写'}
            </Button>
            <Button type="button" variant="destructive" onClick={discardDiagnosisDraftAndClose} className="min-h-11 rounded-full text-sm font-black">
              {isEn ? 'Exit and discard' : '退出并放弃'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
