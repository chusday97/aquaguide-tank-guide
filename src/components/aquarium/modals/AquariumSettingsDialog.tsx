import React from 'react';
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AdaptiveTaskContent } from '@/src/components/common/AdaptiveTaskContent';
import { Settings, ChevronRight, ChevronLeft } from 'lucide-react';
import { Aquarium } from '@/src/types';

export interface AquariumSettingsDialogProps {
  [key: string]: any;
}

export const AquariumSettingsDialog: React.FC<AquariumSettingsDialogProps> = (props) => {
  const {
    isEn,
    t,
    isSettingsOpen,
    setIsSettingsOpen,
    settingsForm,
    settingsEstimatedWaterLiters,
    configuredSettingCount,
    settingsBodyRef,
    settingItems,
    activeSettingsPanel,
    settingPanelRefs,
    openSettingsPanel,
    renderSettingsPanel,
    handleSaveAquariumSettings,
    isSettingsSaving,
  } = props;

  return (
    <Dialog modal={false} open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
      <AdaptiveTaskContent sceneSide data-surface="aquarium-right-settings" className="min-h-0">
        <DialogHeader className="shrink-0 border-b border-[#1E3F4B]/8 bg-[#FAF9F6]/90 px-4 sm:px-6 py-3.5 sm:py-4 backdrop-blur-md">
          <div className="flex items-center gap-2.5 pr-10">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1E3F4B]/8 text-[#1E3F4B]">
              <Settings className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="font-serif text-[16px] font-bold text-[#1E3F4B] tracking-tight">
                {isEn ? 'Tank Settings' : '鱼缸设置'}
              </DialogTitle>
              <DialogDescription className="text-[11.5px] font-medium text-[#6A8389]">
                {isEn ? 'Adjust tank size, water params & equipment' : '调整尺寸、水质与设备配置'}
              </DialogDescription>
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
            {[
              settingsForm?.waterType === 'Saltwater' ? '海水' : settingsForm?.waterType === 'Freshwater' ? '淡水' : '水体未记录',
              settingsForm?.targetTemperature ? `目标 ${settingsForm.targetTemperature}°C` : '温度未记录',
              settingsEstimatedWaterLiters > 0 ? `约 ${settingsEstimatedWaterLiters}L` : '水量未设',
              `已配 ${configuredSettingCount || 0} 项`,
            ].map(item => (
              <span key={item} className="rounded-full bg-white border border-[#1E3F4B]/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#526D74]">
                {item}
              </span>
            ))}
          </div>
        </DialogHeader>

        <div ref={settingsBodyRef} className="app-scrollbar-hidden min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[#FAF9F6]">
          <div className="grid gap-2.5 p-4 pb-6">
            <section className="grid gap-2.5">
              {settingItems?.map((item: any) => {
                const isActive = activeSettingsPanel === item.id;
                return (
                  <div key={item.id} ref={node => { if (settingPanelRefs?.current) settingPanelRefs.current[item.id] = node; }} className={`grid scroll-mt-4 overflow-hidden rounded-2xl border transition-all ${isActive ? 'border-[#1E3F4B]/25 bg-white shadow-[0_6px_20px_rgba(30,63,75,0.06)]' : 'border-[#1E3F4B]/8 bg-white/90 hover:border-[#1E3F4B]/20'}`}>
                    <button
                      type="button"
                      onClick={() => openSettingsPanel(item.id)}
                      className="group flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors cursor-pointer"
                    >
                      <span className="min-w-0">
                        <span className="flex items-center gap-2">
                          <span className="text-[14px] font-bold text-[#1E3F4B]">{item.title}</span>
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            item.configured ? 'bg-[#1E3F4B]/8 text-[#1E3F4B]' : 'bg-amber-50 text-amber-800 border border-amber-200/70'
                          }`}>
                            {item.configured ? '已配置' : '待配置'}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-[11.5px] text-[#6A8389]">{item.summary}</span>
                      </span>
                      <span className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${isActive ? 'bg-[#1E3F4B] text-white' : 'bg-[#F3F5F5] text-[#4E6970] group-hover:bg-[#1E3F4B] group-hover:text-white'}`}>
                        {isActive ? '收起' : '修改'}
                        <ChevronRight className={`h-3.5 w-3.5 transition-transform ${isActive ? 'rotate-90' : ''}`} />
                      </span>
                    </button>
                    {isActive && (
                      <div className="border-t border-[#1E3F4B]/8 bg-[#FAF9F6]/60 px-3 pb-3 pt-2">
                        {renderSettingsPanel(item.id)}
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          </div>
        </div>

        <DialogFooter className="shrink-0 flex-row items-center gap-2.5 border-t border-[#1E3F4B]/8 bg-white px-4 pb-[calc(16px+env(safe-area-inset-bottom))] pt-3 sm:px-6">
          <Button variant="outline" onClick={() => setIsSettingsOpen(false)} className="h-10 flex-1 rounded-full border-[#1E3F4B]/15 bg-white text-sm font-semibold text-[#4E6970] hover:bg-[#F4F7F8] sm:flex-none sm:min-w-[112px]">
            {isEn ? "Cancel" : "取消"}
          </Button>
          <Button
            onClick={() => void handleSaveAquariumSettings()}
            disabled={isSettingsSaving}
            className="h-10 flex-[1.5] rounded-full bg-[#1E3F4B] text-sm font-semibold text-white hover:bg-[#162F38] sm:flex-none sm:min-w-[136px]"
          >
            {isSettingsSaving ? (isEn ? 'Saving…' : '保存中…') : (isEn ? 'Save Settings' : '保存设置')}
          </Button>
        </DialogFooter>
      </AdaptiveTaskContent>
    </Dialog>
  );
};
