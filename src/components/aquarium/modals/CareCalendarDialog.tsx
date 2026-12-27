import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { ChevronRight, ChevronLeft, Loader2 } from 'lucide-react';
import {
  format,
  subMonths,
  addMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  getDay,
  differenceInCalendarDays,
} from 'date-fns';

export interface CareCalendarDialogProps {
  [key: string]: any;
}

export const CareCalendarDialog: React.FC<CareCalendarDialogProps> = (props) => {
  const {
    isEn,
    isCalendarOpen,
    setIsCalendarOpen,
    setSelectedWaterChangeDate,
    setWaterChangeFeedback,
    setWaterChangeError,
    latestWaterChangeDate,
    nextSuggestedWaterChangeDate,
    shortestCycle = 7,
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

  const selectedHasWater = Boolean(waterChangeHistory?.includes(selectedWaterChangeDate));
  const selectedHasPatrol = Boolean(
    (diagnosisRecords || []).some(
      (r: any) =>
        r.problemType === '巡检' &&
        (getLocalDayKey
          ? getLocalDayKey(r.createdAt || '') === selectedWaterChangeDate
          : r.createdAt?.startsWith(selectedWaterChangeDate))
    )
  );
  const selectedHasFeeding = Boolean(
    (feedingRecords || []).some(
      (r: any) => r.aquariumId === activeId && r.createdAt?.startsWith(selectedWaterChangeDate)
    )
  );

  // Compute gentle water-change rhythm progress (replaces 4 stat boxes!)
  const daysElapsed = latestWaterChangeDate
    ? Math.max(0, differenceInCalendarDays(new Date(), new Date(latestWaterChangeDate)))
    : null;
  const cycleDays = Math.max(1, Number(shortestCycle) || 7);
  const rhythmPct = daysElapsed == null ? 0 : Math.min(100, Math.round((daysElapsed / cycleDays) * 100));
  const daysLeft = daysElapsed == null ? null : cycleDays - daysElapsed;

  const subtitleText =
    daysLeft != null
      ? daysLeft <= 0
        ? (isEn ? 'Water change recommended today' : '建议今日换水')
        : (isEn ? `Next water change in ${daysLeft}d` : `距下次换水还有 ${daysLeft} 天`)
      : nextSuggestedWaterChangeDate
        ? (isEn ? `Next suggested: ${nextSuggestedWaterChangeDate}` : `下次建议换水：${nextSuggestedWaterChangeDate}`)
        : (isEn ? `Suggested every ${cycleDays} days` : `建议每 ${cycleDays} 天换水 1/3`);

  const selectedSummaryParts: string[] = [];
  if (selectedHasWater) selectedSummaryParts.push(isEn ? 'Water changed' : '已换水');
  if (selectedHasFeeding) selectedSummaryParts.push(isEn ? 'Fed' : '已喂食');
  if (selectedHasPatrol) selectedSummaryParts.push(isEn ? 'Observed' : '已观察');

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
      <DialogContent
        surface="blocking"
        className="flex max-h-[88dvh] w-[min(440px,calc(100vw-24px))] max-w-[440px] flex-col overflow-hidden rounded-[28px] bg-gradient-to-b from-[#FFFFFF] via-[#FAFDFE] to-[#F2F7FA] p-0 ring-1 ring-[#162A33]/[0.06] shadow-[0_28px_64px_-24px_rgba(22,42,51,0.18)]"
      >
        <DialogHeader className="shrink-0 px-7 pt-6 pb-2 pr-14 text-left">
          <div className="flex items-center justify-between gap-2">
            <div>
              <DialogTitle className="font-serif text-[16.5px] font-semibold tracking-[0.02em] text-[#162A33] tabular-nums">
                {format(calendarMonth, isEn ? 'MMMM yyyy' : 'yyyy年 M月')}
              </DialogTitle>
              <DialogDescription className="mt-1 text-[11px] text-[#92A6B0]">
                {subtitleText}
              </DialogDescription>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label={isEn ? 'Previous month' : '上个月'}
                onClick={() => setCalendarMonth(subMonths(calendarMonth, 1))}
                className="inline-flex !h-7 !w-7 !min-h-0 items-center justify-center rounded-full text-[#536A74] hover:bg-[#162A33]/[0.05] hover:text-[#162A33] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label={isEn ? 'Next month' : '下个月'}
                disabled={startOfMonth(addMonths(calendarMonth, 1)) > startOfMonth(new Date())}
                onClick={() => setCalendarMonth(addMonths(calendarMonth, 1))}
                className="inline-flex !h-7 !w-7 !min-h-0 items-center justify-center rounded-full text-[#536A74] hover:bg-[#162A33]/[0.05] hover:text-[#162A33] disabled:opacity-30 transition-colors cursor-pointer"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-7 py-3">
          {/* 2px Gradient Water-Change Rhythm Line (replaces 4 stat boxes!) */}
          <div className="mb-5">
            <div className="mb-1.5 flex items-baseline justify-between">
              <span className="text-[10.5px] text-[#92A6B0]">{isEn ? 'Cycle rhythm' : '本周期换水节律'}</span>
              <span className="text-[11.5px] font-normal text-[#162A33] tabular-nums">
                {daysElapsed == null ? `每 ${cycleDays} 天` : `第 ${Math.min(daysElapsed, cycleDays)} / ${cycleDays} 天`}
              </span>
            </div>
            <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#162A33]/[0.07]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#7DD3FC] to-[#162A33] transition-all duration-300"
                style={{ width: `${daysElapsed == null ? 18 : Math.max(8, rhythmPct)}%` }}
              />
            </div>
          </div>

          {waterChangeFeedback && (
            <p className="mb-3 text-[11px] font-medium text-sky-700">{waterChangeFeedback}</p>
          )}
          {waterChangeError && (
            <p role="alert" className="mb-3 text-[11px] font-medium text-rose-600">{waterChangeError}</p>
          )}

          {/* Open-Air Borderless Calendar Grid */}
          <div className="mb-2 grid grid-cols-7 text-center">
            {(isEn ? ['S', 'M', 'T', 'W', 'T', 'F', 'S'] : ['日', '一', '二', '三', '四', '五', '六']).map((d, idx) => (
              <div key={idx} className="text-[10.5px] font-normal text-[#92A6B0]">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1.5 text-center">
            {Array.from({ length: getDay(startOfMonth(calendarMonth)) }).map((_, i) => (
              <div key={`empty-${i}`} className="h-8" />
            ))}
            {eachDayOfInterval({ start: startOfMonth(calendarMonth), end: endOfMonth(calendarMonth) }).map((date) => {
              const dateStr = format(date, 'yyyy-MM-dd');
              const isChanged = waterChangeHistory?.includes(dateStr);
              const hasPatrol = (diagnosisRecords || []).some(
                (r: any) =>
                  r.problemType === '巡检' &&
                  (getLocalDayKey ? getLocalDayKey(r.createdAt || '') === dateStr : r.createdAt?.startsWith(dateStr))
              );
              const hasFeeding = (feedingRecords || []).some(
                (r: any) => r.aquariumId === activeId && r.createdAt?.startsWith(dateStr)
              );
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
                  className="relative flex !h-8 !min-h-0 flex-col items-center justify-center cursor-pointer disabled:cursor-default"
                >
                  <span
                    className={`flex h-[26px] w-[26px] items-center justify-center rounded-full text-[12px] tabular-nums transition-all ${
                      isSelected
                        ? 'bg-[#162A33] font-medium text-white'
                        : isChanged
                          ? 'ring-[1.2px] ring-sky-400 text-sky-700 font-medium'
                          : isToday
                            ? 'ring-1 ring-[#162A33]/35 text-[#162A33] font-medium'
                            : isFuture
                              ? 'text-[#C2CFD6]'
                              : 'text-[#162A33] hover:bg-[#162A33]/[0.05]'
                    }`}
                  >
                    {format(date, 'd')}
                  </span>
                  {(hasFeeding || hasPatrol) && (
                    <span
                      className={`absolute bottom-0 h-[3px] w-[3px] rounded-full ${
                        hasPatrol ? 'bg-[#F4845F]' : 'bg-[#F4845F]/80'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Bare 1-line Selected Day Snapshot separated by 0.5px hairline */}
          <div className="mt-4 flex items-center justify-between border-t border-[#162A33]/[0.07] pt-3.5 text-[11.5px]">
            <div className="text-[#536A74] tabular-nums">
              <span className="font-medium text-[#162A33]">{selectedWaterChangeDate}</span>
              {' · '}
              {selectedSummaryParts.length > 0
                ? selectedSummaryParts.join(' · ')
                : (isEn ? 'No logs yet' : '暂无养护记录')}
            </div>
            <div className="flex items-center gap-3 text-[10px] text-[#92A6B0]">
              <span className="inline-flex items-center gap-1">
                <i className="inline-block h-2 w-2 rounded-full ring-[1.2px] ring-sky-400" />
                换水
              </span>
              <span className="inline-flex items-center gap-1">
                <i className="inline-block h-1 w-1 rounded-full bg-[#F4845F]" />
                喂食/观察
              </span>
            </div>
          </div>
        </div>

        <DialogFooter className="shrink-0 flex-row items-center justify-between gap-2 bg-transparent px-7 pt-2 pb-6">
          <button
            type="button"
            onClick={() => {
              const todayStr = format(new Date(), 'yyyy-MM-dd');
              setCalendarMonth(new Date());
              setSelectedWaterChangeDate(todayStr);
            }}
            className="!h-auto !min-h-0 text-[12px] text-[#536A74] hover:text-[#162A33] transition-colors cursor-pointer"
          >
            {isEn ? 'Today' : '回到今天'}
          </button>
          <button
            type="button"
            disabled={isWaterChangeSaving || (isFutureWaterChangeDate ? isFutureWaterChangeDate(selectedWaterChangeDate) : false)}
            className={`!h-8 !min-h-0 inline-flex items-center rounded-full px-5 text-[12px] font-medium text-white shadow-[0_10px_22px_-10px_rgba(22,42,51,0.45)] active:scale-[0.98] disabled:opacity-45 transition-all cursor-pointer ${
              selectedWaterDateHasRecord ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#162A33] hover:bg-[#102128]'
            }`}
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
                setWaterChangeFeedback(
                  wasRecorded
                    ? `已取消 ${format(new Date(selectedWaterChangeDate), 'yyyy/MM/dd')} 的换水记录。`
                    : `已记录换水，下次建议约 ${cycleDays} 天后。`
                );
              } catch {
                setWaterChangeError(isEn ? 'Could not save the water-change record. Try again.' : '换水记录没有保存成功，请重试。');
              } finally {
                setIsWaterChangeSaving(false);
              }
            }}
          >
            {isWaterChangeSaving && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
            {isWaterChangeSaving
              ? (isEn ? 'Saving…' : '保存中…')
              : selectedWaterDateHasRecord
                ? (isEn ? 'Remove Log' : '取消这天换水')
                : (isEn ? 'Log Water Change' : '记录今日换水')}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
