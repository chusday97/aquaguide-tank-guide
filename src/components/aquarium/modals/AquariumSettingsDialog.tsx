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
        <DialogHeader className="shrink-0 border-b border-neutral-100/80 bg-white/70 px-4 sm:px-6 py-3.5 sm:py-4 backdrop-blur-md">
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setIsSettingsOpen(false)}
              className="flex md:hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-100 transition-all cursor-pointer"
              aria-label="返回"
              title="返回"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700 font-black shadow-xs">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-[15px] font-black text-neutral-900 tracking-tight">
                {isEn ? 'Tank Settings' : '鱼缸设置'}
              </DialogTitle>
              <DialogDescription className="text-[11px] font-medium text-neutral-500">
                {isEn ? 'Adjust tank size, water params, lighting & equipment' : '调整尺寸、水质、设备与环境配置'}
              </DialogDescription>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5 flex-wrap">
            {[
              settingsForm?.waterType === 'Saltwater' ? '海水' : settingsForm?.waterType === 'Freshwater' ? '淡水' : '水体未记录',
              settingsForm?.targetTemperature ? `目标 ${settingsForm.targetTemperature}°C` : '目标温度未记录',
              settingsEstimatedWaterLiters > 0 ? `约 ${settingsEstimatedWaterLiters}L` : '水量未设置',
              `已配置 ${configuredSettingCount || 0} 项`,
            ].map(item => (
              <span key={item} className="rounded-full bg-white/90 border border-neutral-200/80 px-2 py-0.5 text-[10.5px] font-bold text-neutral-600 shadow-2xs">
                {item}
              </span>
            ))}
          </div>
        </DialogHeader>

        <div ref={settingsBodyRef} className="app-scrollbar-hidden min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="grid gap-3 p-4 pb-7">
            <section className="grid gap-2">
              {settingItems?.map((item: any) => {
                const isActive = activeSettingsPanel === item.id;
                return (
                  <div key={item.id} ref={node => { if (settingPanelRefs?.current) settingPanelRefs.current[item.id] = node; }} className="grid scroll-mt-4 gap-2">
                    <button
                      type="button"
                      onClick={() => openSettingsPanel(item.id)}
                      className={`group flex items-center justify-between gap-3 rounded-2xl border bg-white/95 px-3.5 py-3 text-left shadow-2xs transition-all hover:border-emerald-500 hover:shadow-xs cursor-pointer ${
                        isActive ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-neutral-200/90'
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="flex items-center gap-2">
                          <span className="text-[13.5px] font-black text-neutral-900">{item.title}</span>
                          <span className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold ${
                            item.configured ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60' : 'bg-amber-50 text-amber-700 border border-amber-200/60'
                          }`}>
                            {item.configured ? '已配置' : '待配置'}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] font-medium text-neutral-500">{item.summary}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-bold text-neutral-700 group-hover:bg-emerald-700 group-hover:text-white transition-all">
                        修改
                        <ChevronRight className={`h-3.5 w-3.5 transition-transform ${isActive ? 'rotate-90' : ''}`} />
                      </span>
                    </button>
                    {isActive && (
                      <div className="pl-2">
                        {renderSettingsPanel(item.id)}
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          </div>
        </div>

        <DialogFooter className="shrink-0 border-t border-white bg-white/95 px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-3 md:px-6">
          <Button variant="outline" onClick={() => setIsSettingsOpen(false)} className="h-10 min-w-[112px] rounded-full text-sm font-bold">
            {isEn ? "Cancel" : "取消"}
          </Button>
          <Button
            onClick={() => void handleSaveAquariumSettings()}
            disabled={isSettingsSaving}
            className="h-10 min-w-[128px] rounded-full bg-accent text-sm font-bold text-white hover:bg-accent/90"
          >
            {isSettingsSaving ? (isEn ? 'Saving…' : '保存中…') : (isEn ? 'Save Settings' : '保存设置')}
          </Button>
        </DialogFooter>
      </AdaptiveTaskContent>
    </Dialog>
  );
};
