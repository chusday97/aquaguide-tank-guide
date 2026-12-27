import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ResponsiveSideDrawer } from '../common/ResponsiveSideDrawer';
import type { AquariumFish, Fish } from '../../types';
import { createLivestockRemovalAttempt, markLivestockRemovalSubmitted } from '../../services/aquarium/livestock-removal-attempt.service';
import { normalizeSpeciesBatches } from '../../services/aquarium/species-batches.service';
import { LivestockBatchCard } from './LivestockBatchCard';
import { SurfaceHeader } from '../common/SurfaceHeader';
import { AdaptiveDetailContent } from '../common/AdaptiveDetailContent';
import { useTranslation } from 'react-i18next';
import { QuantityStepper } from '../forms/QuantityStepper';
import { getLifeType } from '../../modules/species/species.service';

type RemovalDraft = {
  record: AquariumFish;
  fish: Fish;
  batchId: string;
  quantity: number;
  operationId: string;
  submitted: boolean;
};

type Props = {
  open: boolean;
  aquariumName: string;
  records: AquariumFish[];
  species: Fish[];
  onOpenChange: (open: boolean) => void;
  onOpenDetail: (fish: Fish, record: AquariumFish) => void;
  onSave: (recordId: string, nextRecord: AquariumFish | null) => Promise<void>;
  onRemove: (input: {
    aquariumFishId: string;
    batchId: string;
    quantity: number;
    operationId: string;
  }) => Promise<void>;
  onAdd: () => void;
  startedAt?: string;
  startedAtConfirmed: boolean;
  aquariumAgeDays: number;
  isSavingStartedAt?: boolean;
  onConfirmStartedAt: (value: string) => Promise<void>;
};

export function LivestockRosterDialog({
  open,
  aquariumName,
  records,
  species,
  onOpenChange,
  onOpenDetail,
  onSave,
  onRemove,
  onAdd,
  startedAt,
  startedAtConfirmed,
  aquariumAgeDays,
  isSavingStartedAt = false,
  onConfirmStartedAt,
}: Props) {
  const { i18n } = useTranslation();
  const isEn = i18n.language !== 'zh-CN';
  const [removal, setRemoval] = useState<RemovalDraft | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);
  const [removeError, setRemoveError] = useState('');
  const [startedAtDraft, setStartedAtDraft] = useState(startedAt || '');
  const [startedAtError, setStartedAtError] = useState('');
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [isEditingDirty, setIsEditingDirty] = useState(false);
  const [isRosterCloseConfirmOpen, setIsRosterCloseConfirmOpen] = useState(false);
  const speciesById = useMemo(() => new Map(species.map(item => [item.id, item])), [species]);
  const visibleRecords = useMemo(() => records
    .map(record => ({ record, fish: speciesById.get(record.fishId) }))
    .filter((item): item is { record: AquariumFish; fish: Fish } => Boolean(item.fish)), [records, speciesById]);
  const displayedRecords = editingRecordId
    ? visibleRecords.filter(item => item.record.id === editingRecordId)
    : visibleRecords;

  useEffect(() => {
    if (!removal) return;
    const current = records.find(item => item.id === removal.record.id);
    if (!current) setRemoval(null);
  }, [records, removal]);

  useEffect(() => setStartedAtDraft(startedAt || ''), [startedAt]);
  useEffect(() => {
    if (!open) {
      setEditingRecordId(null);
      setIsEditingDirty(false);
      setIsRosterCloseConfirmOpen(false);
    }
  }, [open]);
  useEffect(() => {
    if (editingRecordId && !visibleRecords.some(item => item.record.id === editingRecordId)) {
      setEditingRecordId(null);
      setIsEditingDirty(false);
    }
  }, [editingRecordId, visibleRecords]);

  const batches = removal ? normalizeSpeciesBatches(removal.record) : [];
  const selectedBatch = batches.find(batch => batch.id === removal?.batchId);

  const beginRemoval = (record: AquariumFish, fish: Fish) => {
    const firstBatch = normalizeSpeciesBatches(record)[0];
    setRemoveError('');
    setRemoval({
      record,
      fish,
      batchId: firstBatch.id,
      quantity: 1,
      ...createLivestockRemovalAttempt(),
    });
  };

  const confirmRemoval = async () => {
    if (!removal || !selectedBatch || isRemoving) return;
    if (!Number.isInteger(removal.quantity) || removal.quantity < 1 || removal.quantity > selectedBatch.quantity) {
      setRemoveError(`请输入 1–${selectedBatch.quantity} 之间的整数。`);
      return;
    }
    setIsRemoving(true);
    setRemoveError('');
    setRemoval(current => current ? markLivestockRemovalSubmitted(current) : current);
    try {
      await onRemove({
        aquariumFishId: removal.record.id,
        batchId: removal.batchId,
        quantity: removal.quantity,
        operationId: removal.operationId,
      });
      setRemoval(null);
    } catch (error) {
      setRemoveError('移出失败，请稍后重试。');
    } finally {
      setIsRemoving(false);
    }
  };

  const requestRosterOpenChange = (next: boolean) => {
    if (!next && editingRecordId && isEditingDirty) {
      setIsRosterCloseConfirmOpen(true);
      return;
    }
    if (!next) {
      setEditingRecordId(null);
      setIsEditingDirty(false);
    }
    onOpenChange(next);
  };

  return (
    <>
      <ResponsiveSideDrawer
        isOpen={open}
        onClose={() => requestRosterOpenChange(false)}
        title={editingRecordId ? (isEn ? 'Manage livestock state' : '调整缸内物种体态') : (isEn ? 'Tank livestock' : '缸内生物名册')}
        subtitle={editingRecordId
          ? (isEn ? 'Update one batch at a time, then review and save.' : '按批次调整，确认修改摘要后再保存。')
          : `${aquariumName} · ${visibleRecords.length} ${isEn ? 'species' : '种'} · ${visibleRecords.reduce((sum, item) => sum + item.record.quantity, 0)} ${isEn ? 'animals' : '只/条'}`}
      >
        <div className="space-y-4 py-1">
          {!editingRecordId && (
            <div className="border-b border-[#162A33]/[0.08] pb-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <label className="min-w-[160px] flex-1 border-b border-[#162A33]/14 pb-1">
                  <span className="block text-[10.5px] text-[#92A6B0]">{isEn ? 'Aquarium start date' : '建缸日期'}</span>
                  <input
                    type="date"
                    value={startedAtDraft}
                    max={new Date().toISOString().slice(0, 10)}
                    onChange={event => setStartedAtDraft(event.target.value)}
                    className="mt-0.5 w-full bg-transparent text-[13px] font-normal text-[#162A33] outline-none tabular-nums"
                  />
                </label>
                <button
                  type="button"
                  disabled={!startedAtDraft || isSavingStartedAt}
                  onClick={() => {
                    setStartedAtError('');
                    void onConfirmStartedAt(startedAtDraft).catch(() => setStartedAtError('日期保存失败，请重试。'));
                  }}
                  className="!h-8 !min-h-0 rounded-full bg-[#162A33] px-4 text-[11.5px] font-medium text-white hover:bg-[#102128] disabled:opacity-45 transition-all cursor-pointer"
                >
                  {isSavingStartedAt ? (isEn ? 'Saving…' : '保存中…') : startedAtConfirmed ? (isEn ? 'Update' : '更新日期') : (isEn ? 'Confirm' : '确认日期')}
                </button>
              </div>
              {!startedAtConfirmed && (
                <p className="mt-2 text-[11px] leading-relaxed text-amber-700">
                  {isEn ? 'Inferred from older records. Confirm to unlock milestones.' : '该日期由旧记录推算，确认或修改后将解锁百日纪念。'}
                </p>
              )}
              {startedAtError && <p role="alert" className="mt-1.5 text-[11px] text-rose-600">{startedAtError}</p>}
            </div>
          )}

          {displayedRecords.length > 0 ? (
            <div className="grid grid-cols-1 gap-3">
              {displayedRecords.map(({ record, fish }) => (
                <div key={record.id} className="relative min-w-0">
                  {!editingRecordId && (
                    <button
                      type="button"
                      aria-label={isEn ? `Remove ${fish.name} from aquarium` : `将${fish.name}移出鱼缸`}
                      title={isEn ? 'Remove from aquarium' : '移出鱼缸'}
                      onClick={() => beginRemoval(record, fish)}
                      className="absolute right-2.5 top-2.5 z-10 flex !h-7 !w-7 !min-h-0 items-center justify-center rounded-full text-[#92A6B0] hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <LivestockBatchCard
                    fish={fish}
                    record={record}
                    reproductiveApplicable={['fish', 'invertebrate', 'reptile'].includes(getLifeType(fish))}
                    isEditing={editingRecordId === record.id}
                    onEditingChange={editing => {
                      setEditingRecordId(editing ? record.id : null);
                      if (!editing) setIsEditingDirty(false);
                    }}
                    onDirtyChange={setIsEditingDirty}
                    onOpenDetail={() => onOpenDetail(fish, record)}
                    onSave={next => onSave(record.id, next)}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="py-14 text-center">
              <p className="text-[14px] font-medium text-[#162A33]">鱼缸里还没有生物</p>
              <p className="mx-auto mt-1.5 max-w-[26ch] text-[11.5px] leading-relaxed text-[#92A6B0]">
                先添加一种生物，之后可以在这里查看数量、体态和入缸批次。
              </p>
              <button
                type="button"
                onClick={onAdd}
                className="mt-5 !h-8 !min-h-0 rounded-full bg-[#162A33] px-5 text-[12px] font-medium text-white shadow-[0_10px_22px_-10px_rgba(22,42,51,0.45)] hover:bg-[#102128] cursor-pointer"
              >
                记录已有生物
              </button>
            </div>
          )}
        </div>
      </ResponsiveSideDrawer>

      <Dialog open={isRosterCloseConfirmOpen} onOpenChange={setIsRosterCloseConfirmOpen}>
        <DialogContent
          surface="blocking"
          showCloseButton={false}
          className="w-[min(380px,calc(100vw-32px))] max-w-[380px] rounded-[28px] bg-gradient-to-b from-[#FFFFFF] via-[#FAFDFE] to-[#F2F7FA] px-7 py-6 ring-1 ring-[#162A33]/[0.06]"
        >
          <DialogHeader className="text-left">
            <DialogTitle className="font-serif text-[16.5px] font-semibold text-[#162A33]">
              {isEn ? 'Discard livestock changes?' : '放弃体态修改？'}
            </DialogTitle>
            <DialogDescription className="mt-1.5 text-[12px] leading-relaxed text-[#536A74]">
              {isEn ? 'Unsaved quantity and state changes will be lost.' : '关闭前，尚未保存的数量和体态调整将会丢失。'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 flex-row items-center justify-between gap-3 bg-transparent p-0">
            <button
              type="button"
              onClick={() => setIsRosterCloseConfirmOpen(false)}
              className="!h-auto !min-h-0 text-[12px] text-[#536A74] hover:text-[#162A33] cursor-pointer"
            >
              {isEn ? 'Continue editing' : '继续编辑'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRosterCloseConfirmOpen(false);
                setEditingRecordId(null);
                setIsEditingDirty(false);
                onOpenChange(false);
              }}
              className="!h-8 !min-h-0 rounded-full bg-rose-600 px-5 text-[12px] font-medium text-white hover:bg-rose-700 cursor-pointer"
            >
              {isEn ? 'Discard and close' : '放弃并关闭'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(removal)} onOpenChange={next => {
        if (!next && !isRemoving) {
          setRemoval(null);
          setRemoveError('');
        }
      }}>
        <DialogContent
          surface="blocking"
          showCloseButton={false}
          data-removal-operation-id={removal?.operationId}
          className="w-[min(420px,calc(100vw-32px))] max-w-[420px] rounded-[28px] bg-gradient-to-b from-[#FFFFFF] via-[#FAFDFE] to-[#F2F7FA] px-7 py-6 ring-1 ring-[#162A33]/[0.06]"
        >
          <DialogHeader className="text-left">
            <DialogTitle className="font-serif text-[16.5px] font-semibold text-[#162A33]">
              确认移出{removal?.fish.name}
            </DialogTitle>
            <DialogDescription className="mt-1.5 text-[12px] leading-relaxed text-[#536A74]">
              请先在现实中完成转缸、可靠送养或退回商家，再更新记录，请勿放生。
            </DialogDescription>
          </DialogHeader>
          {removal && (
            <div className="mt-4 space-y-4">
              {batches.length > 1 && (
                <div>
                  <div className="mb-2 text-[10.5px] text-[#92A6B0]">从哪一组移出</div>
                  <div className="flex flex-wrap gap-4">
                    {batches.map((batch, index) => (
                      <button
                        key={batch.id}
                        type="button"
                        aria-pressed={removal.batchId === batch.id}
                        disabled={removal.submitted}
                        onClick={() => setRemoval(current => current ? { ...current, batchId: batch.id, quantity: 1 } : current)}
                        className={`!h-auto !min-h-0 pb-1 text-[12px] cursor-pointer ${
                          removal.batchId === batch.id
                            ? 'border-b-[1.5px] border-[#0EA5E9] font-medium text-[#162A33]'
                            : 'text-[#8FA3AC] hover:text-[#162A33]'
                        }`}
                      >
                        第 {index + 1} 组 · {batch.quantity} 只
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between border-b border-[#162A33]/[0.07] pb-3">
                <span className="text-[12px] text-[#536A74]">移出数量</span>
                <QuantityStepper
                  label="移出数量"
                  min={1}
                  max={selectedBatch?.quantity ?? 1}
                  disabled={removal.submitted}
                  value={removal.quantity}
                  onChange={quantity => setRemoval(current => current ? { ...current, quantity } : current)}
                />
              </div>
              <p className="border-l-2 border-amber-400/70 pl-3 text-[11.5px] leading-relaxed text-[#536A74]">
                移出不是死亡记录，不会进入生命纪念；请确保接收缸水质稳定并缓慢过水。
              </p>
              {removeError && <p role="alert" className="text-[11.5px] text-rose-600">{removeError}</p>}
            </div>
          )}
          <DialogFooter className="mt-6 flex-row items-center justify-between gap-3 bg-transparent p-0">
            <button
              type="button"
              disabled={isRemoving}
              onClick={() => setRemoval(null)}
              className="!h-auto !min-h-0 text-[12px] text-[#536A74] hover:text-[#162A33] disabled:opacity-45 cursor-pointer"
            >
              暂不移出
            </button>
            <button
              type="button"
              disabled={isRemoving || !Number.isInteger(removal?.quantity)}
              onClick={() => void confirmRemoval()}
              className="!h-8 !min-h-0 rounded-full bg-rose-600 px-5 text-[12px] font-medium text-white hover:bg-rose-700 disabled:opacity-45 cursor-pointer"
            >
              {isRemoving ? '正在更新…' : `确认移出 ${removal?.quantity ?? 0} 只`}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
