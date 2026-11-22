import { useState } from 'react';
import { ChevronLeft, ChevronRight, Check, X, Sparkles, Heart } from 'lucide-react';

export function CareGuidePreviewShowcase() {
  const urlParam = new URLSearchParams(window.location.search).get('concept') || 'A';
  const [concept, setConcept] = useState<'A' | 'B' | 'C'>(urlParam as 'A' | 'B' | 'C');
  const [activeStep, setActiveStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const steps = [
    {
      id: 1,
      title: '观察设备状态与水温',
      shortAction: '查设备',
      image: '/care-guides-handdrawn/34_spine_deformity_scoliosis_step_1_1x1.jpg',
    },
    {
      id: 2,
      title: '核对日常饲料营养配方',
      shortAction: '验饵料',
      image: '/care-guides-handdrawn/34_spine_deformity_scoliosis_step_2_1x1.jpg',
    },
    {
      id: 3,
      title: '按需设置局部避难缓流',
      shortAction: '缓水流',
      image: '/care-guides-handdrawn/34_spine_deformity_scoliosis_step_3_1x1.jpg',
    },
  ];

  const toggleCheck = (idx: number) => {
    setCompletedSteps(prev => 
      prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]
    );
  };

  return (
    <div className="min-h-screen bg-[#EDECE8] p-4 sm:p-8 flex flex-col items-center justify-center font-sans antialiased text-[#191918]">
      {/* Concept Switcher Toolbar */}
      <div className="mb-6 flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-white/90 p-1.5 shadow-sm border border-neutral-200/80 backdrop-blur-md">
        <span className="text-xs font-bold text-neutral-400 px-3">预览方案:</span>
        <button
          type="button"
          onClick={() => setConcept('A')}
          className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
            concept === 'A'
              ? 'bg-[#191918] text-white shadow-xs'
              : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
          }`}
        >
          方案 A · 大图步进画报 (Hero Slide)
        </button>
        <button
          type="button"
          onClick={() => setConcept('B')}
          className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
            concept === 'B'
              ? 'bg-[#191918] text-white shadow-xs'
              : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
          }`}
        >
          方案 B · 三格连环画卷 (Filmstrip)
        </button>
        <button
          type="button"
          onClick={() => setConcept('C')}
          className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
            concept === 'C'
              ? 'bg-[#191918] text-white shadow-xs'
              : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
          }`}
        >
          方案 C · 纯按键动作清单 (Action Deck)
        </button>
      </div>

      {/* Main Preview Container */}
      <div className="w-full max-w-[820px] rounded-3xl bg-white shadow-2xl border border-neutral-200/90 overflow-hidden flex flex-col">
        {/* Top Minimal Bar */}
        <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4 bg-[#FAF9F6]">
          <div className="flex items-center gap-2.5">
            <span className="rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2.5 py-0.5">
              观察排查
            </span>
            <h1 className="text-sm sm:text-base font-black text-neutral-900 tracking-tight">
              鱼脊柱弯曲、游动吃力
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-neutral-600 hover:bg-black/10 transition-colors">
              <Heart className="h-4 w-4" />
            </button>
            <button type="button" className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-neutral-600 hover:bg-black/10 transition-colors">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* ============================================================ */}
        {/* CONCEPT A: 大图步进画报 (Hero Slide) */}
        {/* 特点：居中巨幅手绘卡片，文字减到极致，依靠按钮推进 */}
        {/* ============================================================ */}
        {concept === 'A' && (
          <div className="p-6 sm:p-8 flex flex-col items-center justify-between min-h-[540px] bg-[#FAF9F6]">
            {/* Step Indicators */}
            <div className="flex items-center gap-2">
              {steps.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === activeStep ? 'w-8 bg-[#191918]' : 'w-2 bg-neutral-300'
                  }`}
                  aria-label={`Step ${idx + 1}`}
                />
              ))}
            </div>

            {/* Giant Centered Artwork */}
            <div className="my-4 relative w-full max-w-[420px] aspect-square rounded-2xl bg-white p-4 shadow-sm border border-neutral-200/80 flex flex-col items-center justify-center group">
              <img
                src={steps[activeStep].image}
                alt={steps[activeStep].title}
                className="max-h-[310px] w-full object-contain"
              />
              <span className="absolute bottom-3 right-3 rounded-full bg-black/5 px-2.5 py-1 text-[10px] font-mono font-bold text-neutral-500">
                0{activeStep + 1} / 03
              </span>
            </div>

            {/* Ultra-Minimal Action Headline */}
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 shadow-2xs border border-neutral-200/60 mb-4">
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
              <span className="text-xs sm:text-sm font-bold text-neutral-800">
                第 {activeStep + 1} 步：{steps[activeStep].title}
              </span>
            </div>

            {/* Action Buttons as primary control */}
            <div className="w-full flex items-center justify-between gap-3 pt-3 border-t border-neutral-200/60 max-w-lg">
              <button
                type="button"
                disabled={activeStep === 0}
                onClick={() => setActiveStep(prev => Math.max(0, prev - 1))}
                className="flex items-center gap-1 px-4 py-2.5 rounded-xl border border-neutral-300 bg-white text-xs font-bold text-neutral-700 hover:bg-neutral-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>上一步</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (activeStep < steps.length - 1) {
                    setActiveStep(prev => prev + 1);
                  } else {
                    alert('已完成 3 步排查');
                  }
                }}
                className="flex-1 flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#191918] text-white text-xs sm:text-sm font-black hover:bg-black transition-colors shadow-sm"
              >
                {activeStep < steps.length - 1 ? (
                  <>
                    <span>下一步：{steps[activeStep + 1].shortAction}</span>
                    <ChevronRight className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    <span>标记全部已排查</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* CONCEPT B: 三格连环画卷 (Filmstrip) */}
        {/* 特点：3步画解同时展现，一目了然，点哪张放大哪张 */}
        {/* ============================================================ */}
        {concept === 'B' && (
          <div className="p-6 sm:p-8 flex flex-col justify-between min-h-[540px] bg-[#FAF9F6]">
            {/* Filmstrip 3-Card Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-auto">
              {steps.map((step, idx) => {
                const isSelected = idx === activeStep;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={`relative flex flex-col rounded-2xl bg-white p-3 text-left transition-all ${
                      isSelected
                        ? 'ring-2 ring-[#191918] shadow-md -translate-y-1'
                        : 'border border-neutral-200/80 opacity-75 hover:opacity-100 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                        isSelected ? 'bg-[#191918] text-white' : 'bg-neutral-100 text-neutral-600'
                      }`}>
                        STEP 0{step.id}
                      </span>
                      <span className="text-[11px] font-bold text-neutral-400">
                        {step.shortAction}
                      </span>
                    </div>

                    <div className="aspect-square w-full rounded-xl bg-neutral-50 p-2 flex items-center justify-center overflow-hidden">
                      <img
                        src={step.image}
                        alt={step.title}
                        className="h-full w-full object-contain"
                      />
                    </div>

                    <div className="mt-3 text-center">
                      <span className="inline-block w-full py-1.5 rounded-xl border border-neutral-200 bg-white text-xs font-bold text-neutral-800 shadow-2xs">
                        {step.title}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Bottom Global Action Buttons */}
            <div className="pt-6 border-t border-neutral-200/60 flex items-center justify-between gap-3">
              <button
                type="button"
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-neutral-300 bg-white text-xs font-bold text-neutral-700 hover:bg-neutral-50 transition-colors"
              >
                <Sparkles className="h-4 w-4 text-emerald-600" />
                <span>问 Aqua AI 深入诊断</span>
              </button>

              <button
                type="button"
                className="flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-xl bg-[#191918] text-white text-xs sm:text-sm font-black hover:bg-black transition-colors shadow-sm"
              >
                <Check className="h-4 w-4" />
                <span>标记 3 步已全部核验</span>
              </button>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* CONCEPT C: 纯按键动作清单 (Action Deck) */}
        {/* 特点：左侧大图占 65%，右侧除了可勾选按钮无多余字 */}
        {/* ============================================================ */}
        {concept === 'C' && (
          <div className="grid grid-cols-1 sm:grid-cols-12 min-h-[520px]">
            {/* Left: 65% Giant Focus Stage */}
            <div className="sm:col-span-7 bg-[#F7F6F2] p-6 flex flex-col items-center justify-center border-b sm:border-b-0 sm:border-r border-neutral-200/80">
              <div className="relative aspect-square w-full max-w-[340px] rounded-2xl bg-white p-4 shadow-sm border border-neutral-200/80 flex items-center justify-center">
                <img
                  src={steps[activeStep].image}
                  alt={steps[activeStep].title}
                  className="max-h-[280px] w-full object-contain"
                />
                <span className="absolute top-3 left-3 rounded-md bg-[#191918] px-2 py-0.5 text-[10px] font-mono font-bold text-white">
                  STEP 0{activeStep + 1}
                </span>
              </div>
            </div>

            {/* Right: 35% Pure Interactive Checklist Buttons */}
            <div className="sm:col-span-5 p-6 flex flex-col justify-between bg-white">
              <div className="space-y-3">
                <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-neutral-400 block">
                  ACTION CHECKLIST // 实操核验
                </span>

                {/* 3 Clickable Action Checklist Buttons */}
                <div className="space-y-2.5 pt-1">
                  {steps.map((step, idx) => {
                    const isDone = completedSteps.includes(idx);
                    const isCurrent = idx === activeStep;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => {
                          setActiveStep(idx);
                          toggleCheck(idx);
                        }}
                        className={`w-full flex items-center justify-between p-3.5 rounded-2xl border text-left transition-all ${
                          isCurrent
                            ? 'border-[#191918] bg-[#FAF9F6] shadow-xs ring-1 ring-[#191918]'
                            : 'border-neutral-200 hover:border-neutral-400 bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold transition-colors ${
                            isDone
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-neutral-300 bg-white text-neutral-400'
                          }`}>
                            {isDone ? <Check className="h-3.5 w-3.5" /> : `0${step.id}`}
                          </span>
                          <span className={`text-xs font-bold ${isDone ? 'line-through text-neutral-400' : 'text-neutral-900'}`}>
                            {step.title}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Primary Confirm Button */}
              <div className="pt-4 border-t border-neutral-100">
                <button
                  type="button"
                  className="w-full flex items-center justify-center gap-1.5 py-3 rounded-xl bg-[#191918] text-white text-xs sm:text-sm font-black hover:bg-black transition-colors shadow-sm"
                >
                  <Check className="h-4 w-4" />
                  <span>完成核验 ({completedSteps.length}/3)</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
