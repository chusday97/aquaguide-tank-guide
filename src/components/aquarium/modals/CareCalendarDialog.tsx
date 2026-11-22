import React from 'react';
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { AdaptiveTaskContent } from '@/src/components/common/AdaptiveTaskContent';
import { Button } from '@/components/ui/button';
import { ChevronRight, ChevronLeft, Loader2 } from 'lucide-react';
import { format, subMonths, addMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, getDay } from 'date-fns';

export interface CareCalendarDialogProps {
  [key: string]: any;
}

export const CareCalendarDialog: React.FC<CareCalendarDialogProps> = (props) => {
  const {
    isEn,
    t,
    isCalendarOpen,
    setIsCalendarOpen,
    setSelectedWaterChangeDate,
    setWaterChangeFeedback,
    setWaterChangeError,
    latestWaterChangeDate,
    nextSuggestedWaterChangeDate,
    shortestCycle,
    waterChangedToday,
    waterChangeFeedback,
    waterChangeError,
    calendarMonth,
    setCalendarMonth,
    waterChangeHistory,
    diagnosisRecords,
    feedingRecords,
    activeId,
    selectedWaterChangeDate,
    isFutureWaterChangeDate,
    selectedWaterDateHasRecord,
    isWaterChangeSaving,
    setIsWaterChangeSaving,
    handleToggleWaterChangeDate,
    getLocalDayKey,
  } = props;

  return (
    <Dialog
      open={isCalendarOpen}
      onOpenChange={(open) => {
        setIsCalendarOpen(open);
        if (open) {
          setSelectedWaterChangeDate(format(new Date(), 'yyyy-MM-dd'));
          setWaterChangeFeedback('');
          setWaterChangeError('');
        }
      }}
    >
      <AdaptiveTaskContent>
        <DialogHeader className="shrink-0 border-b border-white px-4 pb-3 pt-3.5 sm:pt-4 text-left">
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setIsCalendarOpen(false)}
              className="flex md:hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-100 transition-all cursor-pointer"
              aria-label="返回"
              title="返回"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div>
              <DialogTitle className="text-lg sm:text-xl font-black text-ink">{isEn ? 'Aquarium Care & Health Calendar' : '鱼缸综合养护日历与档案'}</DialogTitle>
              <DialogDescription className="text-xs leading-relaxed text-ink/60">
                {isEn ? 'Track water changes, daily checks and feeding events in one calendar.' : '统览换水、每日巡检与喂食打卡记录，水质健康一目了然。'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="grid gap-4 p-4 pb-6">
            <section className="rounded-[18px] bg-white p-3 shadow-sm">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-[14px] bg-bg px-3 py-2">
                  <div className="text-[10px] font-black text-ink/42">{isEn ? 'Last Change' : '最近换水'}</div>
                  <div className="mt-1 text-[12px] font-black text-ink">{latestWaterChangeDate ? format(new Date(latestWaterChangeDate), 'yyyy/MM/dd') : '暂无记录'}</div>
                </div>
                <div className="rounded-[14px] bg-bg px-3 py-2">
                  <div className="text-[10px] font-black text-ink/42">{isEn ? 'Next Due' : '下次建议'}</div>
                  <div className="mt-1 text-[12px] font-black text-ink">{nextSuggestedWaterChangeDate}</div>
                </div>
                <div className="rounded-[14px] bg-bg px-3 py-2">
                  <div className="text-[10px] font-black text-ink/42">{isEn ? 'Cycle' : '周期'}</div>
                  <div className="mt-1 text-[12px] font-black text-ink">约 {shortestCycle} 天</div>
                </div>
                <div className={`rounded-[14px] px-3 py-2 ${waterChangedToday ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
                  <div className="text-[10px] font-black opacity-60">{isEn ? 'Today Status' : '今日状态'}</div>
                  <div className="mt-1 text-[12px] font-black">{waterChangedToday ? '今天已记录' : '今天未记录'}</div>
                </div>
              </div>
              {waterChangeFeedback && (
                <div className="mt-3 rounded-[14px] bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-800">
                  {waterChangeFeedback}
                </div>
              )}
              {waterChangeError && (
                <div role="alert" className="mt-3 rounded-[14px] border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-bold text-red-800">
                  {waterChangeError}
                </div>
              )}
            </section>

            <section className="rounded-[18px] bg-white p-3 shadow-sm">
              <div className="mb-3 flex items-center justify-between gap-2">
                <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full cursor-pointer" aria-label={isEn ? 'Previous month' : '上个月'} onClick={() => setCalendarMonth(subMonths(calendarMonth, 1))}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="text-center">
                  <div className="text-sm font-black text-ink">{format(calendarMonth, isEn ? 'MMMM yyyy' : 'yyyy年 MM月')}</div>
                  <button type="button" onClick={() => setCalendarMonth(new Date())} className="mt-0.5 text-[10px] font-bold text-accent cursor-pointer">
                    {isEn ? 'Today' : '回到今天'}
                  </button>
                </div>
                <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full cursor-pointer" aria-label={isEn ? 'Next month' : '下个月'} disabled={startOfMonth(addMonths(calendarMonth, 1)) > startOfMonth(new Date())} onClick={() => setCalendarMonth(addMonths(calendarMonth, 1))}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              <div className="mb-3 rounded-[14px] bg-sky-50 px-3 py-2 text-[11px] font-medium leading-relaxed text-sky-800">
                {isEn ? 'Tap date to select, then log or cancel water change below.' : '点击日期先选中，再用底部按钮记录或取消该日换水。'}
              </div>
              <div className="mb-2 grid grid-cols-7 gap-1 text-center">
                {(isEn ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['日', '一', '二', '三', '四', '五', '六']).map(d => (
                  <div key={d} className="text-[10px] font-bold text-ink/45">{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: getDay(startOfMonth(calendarMonth)) }).map((_, i) => (
                  <div key={`empty-${i}`} className="h-11" />
                ))}
                {eachDayOfInterval({ start: startOfMonth(calendarMonth), end: endOfMonth(calendarMonth) }).map(date => {
                  const dateStr = format(date, 'yyyy-MM-dd');
                  const isChanged = waterChangeHistory?.includes(dateStr);
                  const hasPatrol = (diagnosisRecords || []).some((r: any) => r.problemType === '巡检' && (getLocalDayKey ? getLocalDayKey(r.createdAt || '') === dateStr : r.createdAt?.startsWith(dateStr)));
                  const hasFeeding = (feedingRecords || []).some((r: any) => r.aquariumId === activeId && r.createdAt?.startsWith(dateStr));
                  const isToday = isSameDay(date, new Date());
                  const isSelected = selectedWaterChangeDate === dateStr;
                  const isFuture = isFutureWaterChangeDate ? isFutureWaterChangeDate(dateStr) : false;
                  return (
                    <button
                      key={dateStr}
                      type="button"
                      disabled={isFuture}
                      onClick={() => {
                        setSelectedWaterChangeDate(dateStr);
                        setWaterChangeFeedback('');
                        setWaterChangeError('');
                      }}
                      className={`relative flex h-11 flex-col items-center justify-center rounded-xl text-xs font-black transition-colors cursor-pointer ${
                        isSelected ? 'bg-emerald-50 text-emerald-800 ring-2 ring-emerald-400' :
                        isToday ? 'border border-emerald-500 text-emerald-700 bg-white' :
                        isFuture ? 'text-ink/25 hover:bg-bg' :
                        'text-ink hover:bg-bg bg-white'
                      }`}
                    >
                      <span className="text-[12px]">{format(date, 'd')}</span>
                      <div className="flex items-center gap-0.5 mt-0.5">
                        {isChanged && <span className="h-1.5 w-1.5 rounded-full bg-sky-500" title="已换水" />}
                        {hasPatrol && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" title="已巡检" />}
                        {hasFeeding && <span className="h-1.5 w-1.5 rounded-full bg-amber-500" title="已喂食" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 选定日期养护体征快照 */}
              <div className="mt-3 rounded-2xl border border-slate-200/90 bg-[#F8FAF9] p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-800 border-b border-slate-200/60 pb-1.5">
                  <span>{selectedWaterChangeDate} 养护体征快照</span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {selectedWaterChangeDate === format(new Date(), 'yyyy-MM-dd') ? '今天' : ''}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  <div className={`p-2 rounded-xl border flex flex-col gap-0.5 ${waterChangeHistory?.includes(selectedWaterChangeDate) ? 'bg-sky-50 border-sky-200 text-sky-900' : 'bg-white border-slate-200 text-slate-400'}`}>
                    <span className="text-[10px] opacity-70">换水状态</span>
                    <span className="font-bold">{waterChangeHistory?.includes(selectedWaterChangeDate) ? '💧 已完成换水' : '未记录换水'}</span>
                  </div>
                  <div className={`p-2 rounded-xl border flex flex-col gap-0.5 ${(diagnosisRecords || []).some((r: any) => r.problemType === '巡检' && (getLocalDayKey ? getLocalDayKey(r.createdAt || '') === selectedWaterChangeDate : r.createdAt?.startsWith(selectedWaterChangeDate))) ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-white border-slate-200 text-slate-400'}`}>
                    <span className="text-[10px] opacity-70">日常巡检</span>
                    <span className="font-bold">{(diagnosisRecords || []).some((r: any) => r.problemType === '巡检' && (getLocalDayKey ? getLocalDayKey(r.createdAt || '') === selectedWaterChangeDate : r.createdAt?.startsWith(selectedWaterChangeDate))) ? '🌿 巡检已完成' : '未记录巡检'}</span>
                  </div>
                  <div className={`p-2 rounded-xl border flex flex-col gap-0.5 ${(feedingRecords || []).some((r: any) => r.aquariumId === activeId && r.createdAt?.startsWith(selectedWaterChangeDate)) ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-white border-slate-200 text-slate-400'}`}>
                    <span className="text-[10px] opacity-70">喂食记录</span>
                    <span className="font-bold">{(feedingRecords || []).some((r: any) => r.aquariumId === activeId && r.createdAt?.startsWith(selectedWaterChangeDate)) ? '🍞 今日已喂食' : '未记录喂食'}</span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
        <DialogFooter className="shrink-0 border-t border-white bg-white/90 px-4 py-3">
          <Button variant="outline" className="min-h-11 rounded-full text-sm font-bold" onClick={() => setIsCalendarOpen(false)}>
            {selectedWaterDateHasRecord ? '关闭' : '取消'}
          </Button>
          <Button
            disabled={isWaterChangeSaving || (isFutureWaterChangeDate ? isFutureWaterChangeDate(selectedWaterChangeDate) : false)}
            className={`min-h-11 rounded-full text-sm font-bold text-white ${selectedWaterDateHasRecord ? 'bg-red-500 hover:bg-red-600' : 'bg-emerald-700 hover:bg-emerald-800'}`}
            onClick={() => {
              if (isWaterChangeSaving || (isFutureWaterChangeDate && isFutureWaterChangeDate(selectedWaterChangeDate))) {
                setWaterChangeError(isEn ? 'Only today or past water changes can be recorded.' : '只能记录今天或过去实际发生的换水。');
                return;
              }
              const wasRecorded = selectedWaterDateHasRecord;
              setIsWaterChangeSaving(true);
              setWaterChangeError('');
              setWaterChangeFeedback('');
              try {
                const saved = handleToggleWaterChangeDate(selectedWaterChangeDate);
                if (!saved) {
                  setWaterChangeError(isEn ? 'Could not save the water-change record. Try again.' : '换水记录没有保存成功，请重试。');
                  return;
                }
                setWaterChangeFeedback(wasRecorded
                  ? `已取消 ${format(new Date(selectedWaterChangeDate), 'yyyy/MM/dd')} 的换水记录。`
                  : `已记录换水，下次建议约 ${shortestCycle} 天后。`
                );
              } catch {
                setWaterChangeError(isEn ? 'Could not save the water-change record. Try again.' : '换水记录没有保存成功，请重试。');
              } finally {
                setIsWaterChangeSaving(false);
              }
            }}
          >
            {isWaterChangeSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isWaterChangeSaving
              ? (isEn ? 'Saving…' : '保存中…')
              : selectedWaterDateHasRecord
                ? (isEn ? 'Remove Log' : '取消这天记录')
                : (isEn ? 'Log Water Change' : '记录这天换水')}
          </Button>
        </DialogFooter>
      </AdaptiveTaskContent>
    </Dialog>
  );
};
