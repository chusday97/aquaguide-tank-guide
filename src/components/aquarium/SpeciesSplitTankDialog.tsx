import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Minus, Plus, X } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Aquarium } from '../../types';
import { fishData } from '../../data/fishData';
import { getSpeciesDisplayImage } from '../../lib/speciesVisual';
import { getCleanTankMetrics } from '../../services/aquarium/clean-profile.service';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sourceAquarium: Aquarium;
  allAquariums: Aquarium[];
  initialSpeciesId?: string | null;
  isEn: boolean;
  onTransferToExisting: (input: {
    speciesId: string;
    quantity: number;
    targetAquariumId: string;
  }) => Promise<void>;
  onTransferToNewTank: (input: {
    speciesId: string;
    quantity: number;
    newTankName: string;
  }) => Promise<void>;
};

export function SpeciesSplitTankDialog({
  open,
  onOpenChange,
  sourceAquarium,
  allAquariums,
  initialSpeciesId,
  isEn,
  onTransferToExisting,
  onTransferToNewTank,
}: Props) {
  const speciesOptions = useMemo(() => {
    const grouped = new Map<string, number>();
    for (const row of sourceAquarium.fishes) {
      grouped.set(row.fishId, (grouped.get(row.fishId) || 0) + (row.quantity || 1));
    }
    return Array.from(grouped.entries()).map(([fishId, quantity]) => {
      const fish = fishData.find((f) => f.id === fishId);
      return {
        fishId,
        quantity,
        name: fish ? fish.name : fishId,
        image: fish ? getSpeciesDisplayImage(fish) : null,
      };
    });
  }, [sourceAquarium.fishes, isEn]);

  const otherAquariums = useMemo(
    () => allAquariums.filter((aq) => aq.id !== sourceAquarium.id),
    [allAquariums, sourceAquarium.id]
  );

  const [selectedSpeciesId, setSelectedSpeciesId] = useState<string>('');
  const [transferQty, setTransferQty] = useState<number>(1);
  const [mode, setMode] = useState<'existing' | 'new'>('new');
  const [targetTankId, setTargetTankId] = useState<string>('');
  const [newTankName, setNewTankName] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  const selectedSpecies = useMemo(
    () => speciesOptions.find((s) => s.fishId === selectedSpeciesId) || speciesOptions[0] || null,
    [speciesOptions, selectedSpeciesId]
  );

  useEffect(() => {
    if (!open) return;
    const defaultSpecies =
      (initialSpeciesId && speciesOptions.find((s) => s.fishId === initialSpeciesId)) ||
      speciesOptions[0] ||
      null;
    if (defaultSpecies) {
      setSelectedSpeciesId(defaultSpecies.fishId);
      setTransferQty(defaultSpecies.quantity);
      setNewTankName(
        isEn ? `${defaultSpecies.name} Tank` : `${defaultSpecies.name}专属缸`
      );
    }
    if (otherAquariums.length > 0) {
      setMode('existing');
      setTargetTankId(otherAquariums[0].id);
    } else {
      setMode('new');
      setTargetTankId('');
    }
  }, [open, initialSpeciesId, speciesOptions, otherAquariums, isEn]);

  const handleSelectSpecies = (fishId: string) => {
    const found = speciesOptions.find((s) => s.fishId === fishId);
    if (!found) return;
    setSelectedSpeciesId(found.fishId);
    setTransferQty(found.quantity);
    setNewTankName(isEn ? `${found.name} Tank` : `${found.name}专属缸`);
  };

  const handleSubmit = async () => {
    if (!selectedSpecies || submitting) return;
    const safeQty = Math.max(1, Math.min(selectedSpecies.quantity, transferQty));
    setSubmitting(true);
    try {
      if (mode === 'existing' && targetTankId) {
        await onTransferToExisting({
          speciesId: selectedSpecies.fishId,
          quantity: safeQty,
          targetAquariumId: targetTankId,
        });
      } else {
        const trimmedName =
          newTankName.trim() ||
          (isEn ? `${selectedSpecies.name} Tank` : `${selectedSpecies.name}专属缸`);
        await onTransferToNewTank({
          speciesId: selectedSpecies.fishId,
          quantity: safeQty,
          newTankName: trimmedName,
        });
      }
      onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (!selectedSpecies) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="w-[min(440px,calc(100vw-24px))] max-w-[440px] rounded-[20px] bg-white p-0 overflow-hidden ring-1 ring-[#162A33]/[0.08] shadow-[0_24px_54px_-20px_rgba(22,42,51,0.22)]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#162A33]/[0.07] px-5 py-4">
          <DialogHeader className="text-left space-y-0.5">
            <DialogTitle className="flex items-center gap-2 font-serif text-[17px] font-bold text-[#142730]">
              <ArrowLeftRight className="h-4 w-4 text-[#0E7490]" />
              {isEn ? 'Split / Move Species' : '物种分缸'}
            </DialogTitle>
            <DialogDescription className="text-[12px] text-[#647B86]">
              {isEn
                ? 'Move residents to another tank or start a dedicated new tank'
                : '把生物转移到其他鱼缸，或单独新开一缸养'}
            </DialogDescription>
          </DialogHeader>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label={isEn ? 'Close' : '关闭'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F3F6F8] text-[#5E7682] hover:bg-[#E7EEF2] hover:text-[#142730] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[72dvh] overflow-y-auto px-5 py-4 space-y-4">
          {/* Species Picker when tank has multiple species */}
          {speciesOptions.length > 1 && (
            <div>
              <p className="mb-2 text-[11.5px] font-semibold text-[#647B86]">
                {isEn ? 'Choose species to move' : '选择要分缸的生物'}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {speciesOptions.map((item) => {
                  const active = item.fishId === selectedSpecies.fishId;
                  return (
                    <button
                      key={item.fishId}
                      type="button"
                      onClick={() => handleSelectSpecies(item.fishId)}
                      className={`inline-flex !h-8 !min-h-0 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-semibold transition cursor-pointer ${
                        active
                          ? 'bg-[#162A33] text-white'
                          : 'bg-[#F4F7F8] text-[#35505B] hover:bg-[#E7EFF2]'
                      }`}
                    >
                      {item.image && (
                        <img
                          src={item.image}
                          alt=""
                          className="h-4 w-5 rounded object-contain bg-white/90 p-px"
                        />
                      )}
                      <span>{item.name}</span>
                      <span className={`text-[10.5px] tabular-nums ${active ? 'text-sky-200' : 'text-[#7A9096]'}`}>
                        ×{item.quantity}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Selected Species + Quantity Stepper */}
          <div className="flex items-center justify-between gap-3 rounded-[14px] bg-[#F5F8FA] px-3.5 py-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {selectedSpecies.image && (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1 ring-1 ring-[#162A33]/[0.06]">
                  <img
                    src={selectedSpecies.image}
                    alt={selectedSpecies.name}
                    className="h-full w-full object-contain"
                  />
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-bold text-[#142730]">{selectedSpecies.name}</p>
                <p className="text-[11px] text-[#647B86] tabular-nums">
                  {isEn
                    ? `Moving ${transferQty} of ${selectedSpecies.quantity}`
                    : `移出 ${transferQty} 尾（当前共 ${selectedSpecies.quantity} 尾）`}
                </p>
              </div>
            </div>

            <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white p-1 ring-1 ring-[#162A33]/[0.08]">
              <button
                type="button"
                disabled={transferQty <= 1}
                onClick={() => setTransferQty((q) => Math.max(1, q - 1))}
                aria-label={isEn ? 'Decrease quantity' : '减少数量'}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F2F6F8] text-[#162A33] hover:bg-[#E4EEF2] disabled:opacity-40 cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[24px] text-center text-[13px] font-bold text-[#162A33] tabular-nums">
                {transferQty}
              </span>
              <button
                type="button"
                disabled={transferQty >= selectedSpecies.quantity}
                onClick={() => setTransferQty((q) => Math.min(selectedSpecies.quantity, q + 1))}
                aria-label={isEn ? 'Increase quantity' : '增加数量'}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F2F6F8] text-[#162A33] hover:bg-[#E4EEF2] disabled:opacity-40 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Option 1: Move to Existing Tank */}
          {otherAquariums.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11.5px] font-semibold text-[#647B86]">
                {isEn ? 'Move into an existing tank' : '移入已有鱼缸'}
              </p>
              <div className="space-y-1.5">
                {otherAquariums.map((tank) => {
                  const active = mode === 'existing' && targetTankId === tank.id;
                  const metrics = getCleanTankMetrics(tank);
                  const totalCount = tank.fishes.reduce((n, f) => n + (f.quantity || 1), 0);
                  return (
                    <button
                      key={tank.id}
                      type="button"
                      onClick={() => {
                        setMode('existing');
                        setTargetTankId(tank.id);
                      }}
                      className={`flex w-full items-center justify-between gap-3 rounded-[12px] px-3.5 py-2.5 text-left transition cursor-pointer ${
                        active
                          ? 'bg-[#EFF6F8] ring-1.5 ring-[#0E7490]'
                          : 'bg-white ring-1 ring-[#162A33]/[0.09] hover:bg-[#F7FAFB]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-[#142730]">
                          🏠 {tank.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#647B86] tabular-nums">
                          {metrics.effectiveLiters > 0 ? `${metrics.effectiveLiters}L · ` : ''}
                          {isEn ? `${totalCount} residents` : `已有 ${totalCount} 条生物`}
                        </p>
                      </div>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                          active ? 'bg-[#0E7490] text-white' : 'ring-1 ring-[#162A33]/20'
                        }`}
                      >
                        {active && <Check className="h-3 w-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Option 2: Start a Dedicated New Tank */}
          <div className="space-y-2">
            <p className="text-[11.5px] font-semibold text-[#647B86]">
              {otherAquariums.length > 0
                ? (isEn ? 'Or start a new dedicated tank' : '或另起一个新缸养')
                : (isEn ? 'Start a new dedicated tank' : '另起一个新缸养')}
            </p>
            <div
              role="button"
              tabIndex={0}
              onClick={() => setMode('new')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setMode('new');
              }}
              className={`rounded-[12px] p-3.5 transition cursor-pointer ${
                mode === 'new'
                  ? 'bg-[#EFF6F8] ring-1.5 ring-[#0E7490]'
                  : 'bg-white ring-1 ring-[#162A33]/[0.09] hover:bg-[#F7FAFB]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[#142730]">
                  ✨ {isEn ? 'Create new tank & move' : '新建专属鱼缸并移入'}
                </span>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                    mode === 'new' ? 'bg-[#0E7490] text-white' : 'ring-1 ring-[#162A33]/20'
                  }`}
                >
                  {mode === 'new' && <Check className="h-3 w-3" />}
                </span>
              </div>
              {mode === 'new' && (
                <input
                  type="text"
                  value={newTankName}
                  onChange={(e) => setNewTankName(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  placeholder={isEn ? 'Enter new tank name' : '输入新鱼缸名称'}
                  className="mt-2.5 h-10 w-full rounded-[10px] bg-white px-3 text-[13px] text-[#142730] ring-1 ring-[#162A33]/[0.12] focus:outline-none focus:ring-2 focus:ring-[#0E7490]"
                />
              )}
            </div>
          </div>
        </div>

        {/* Bottom Primary Confirm Bar */}
        <div className="border-t border-[#162A33]/[0.07] bg-white px-5 py-3.5">
          <button
            type="button"
            disabled={submitting || (mode === 'existing' && !targetTankId)}
            onClick={() => void handleSubmit()}
            className="flex h-11 w-full items-center justify-center rounded-[12px] bg-[#162A33] text-[13.5px] font-semibold text-white transition hover:bg-[#1E3F4B] disabled:opacity-50 active:scale-[0.99] cursor-pointer"
          >
            {submitting
              ? (isEn ? 'Moving...' : '正在分缸...')
              : mode === 'existing'
                ? (isEn ? `Move ${transferQty} to selected tank` : `确认移入（${transferQty} 尾）`)
                : (isEn ? `Create tank & move ${transferQty}` : `新建鱼缸并分缸（${transferQty} 尾）`)}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
