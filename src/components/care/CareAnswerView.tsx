import { parseCareAnswer, distinctCareActions, splitCareEmphasis, explainCareTermsForBeginner } from './care-answer-presentation';
import type { AssistantAskOutput } from '../../modules/assistant/assistant.schema';
import { CheckCircle2, ListOrdered, AlertTriangle, Info, Sparkles, Activity } from 'lucide-react';
import type { ReactNode } from 'react';

export function CareAnswerView({ answer, isEn, hideFollowUp = false, concisePreview = false, hideHypotheses = false, observationControls, operationLimitProminent = true, isGeneralFact = false }: {
  answer: string; isEn: boolean; hideFollowUp?: boolean; compact?: boolean;
  /** Enabled only in the explicitly local 3000 / 3132 conversation preview. */
  concisePreview?: boolean;
  /** Presentation-only: reviewed species/environment facts are not diagnoses. */
  isGeneralFact?: boolean;
  /** A separate user-confirmed observation chooser renders these already-audited conditions as controls. */
  hideHypotheses?: boolean;
  /** User-confirmed, read-only options. Render early, before long steps. */
  observationControls?: ReactNode;
  /** Collapses procedural limitations when the user requested only an explanation, never removes the server safety gate. */
  operationLimitProminent?: boolean;
}) {
  const sections = parseCareAnswer(isEn?answer:explainCareTermsForBeginner(answer));
  // Rich text is always rendered as escaped React text nodes, never HTML.
  const inline = (value: string) => splitCareEmphasis(value).map((part, index) => part.strong
    ? <strong key={index} className="font-bold text-ink">{part.text}</strong>
    : <span key={index}>{part.text}</span>);

  // Separate warning/contraindication paragraphs from general explanation
  const warningKeywords = ['避免', '严禁', '切勿', '不要', '加重', '中毒', '恶化', '禁止', 'avoids', 'never', 'do not', 'worsen'];
  const warningParagraphs: string[] = [];
  const normalParagraphs: string[] = [];

  sections.reasons.forEach(paragraph => {
    const lower = paragraph.toLowerCase();
    if (warningKeywords.some(kw => lower.includes(kw))) {
      warningParagraphs.push(paragraph);
    } else {
      normalParagraphs.push(paragraph);
    }
  });

  // A concise first sentence is NOT a complete answer if it omits the
  // evidence/uncertainty boundary. Keep the full model-reviewed conclusion
  // visible on the first screen, especially for source-free clinical signs.
  // Optional details below may carry extra context, never a hidden caveat.
  const leadConclusion=sections.conclusion;
  const remainingConclusion='';
  if(concisePreview){
    return (
      <div data-care-answer-structured data-care-answer-concise className="min-w-0 space-y-3 text-left">
        {/* 1. 核心研判结论 (风格三：深湖青微晶卡) */}
        <section data-care-answer-decision className="rounded-2xl border border-[#1E3F4B]/15 bg-gradient-to-b from-white via-slate-50/80 to-[#F0F4F6]/60 p-3.5 sm:p-4 space-y-1.5 shadow-[0_4px_16px_rgba(30,63,75,0.04)]">
          <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#1E3F4B] uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5 text-[#1E3F4B]" />
            <span>{isEn ? (isGeneralFact?'Direct answer':'Core Assessment') : (isGeneralFact?'直接回答':'核心研判')}</span>
          </div>
          <p data-care-answer-key-point className="text-[14px] sm:text-[14.5px] font-semibold leading-relaxed text-slate-900 tracking-tight">
            {inline(leadConclusion)}
          </p>
        </section>

        {/* Show the source's reviewed IF-condition even in concise mode.
            This is not a user-authorized physical procedure. */}
        {Boolean(sections.sourceCondition) && (
          <section data-care-answer-source-condition className="border-l-2 border-[#1E3F4B]/60 pl-3 py-1 space-y-1 text-left">
            <div className="text-[11.5px] font-semibold text-slate-700">
              {isEn ? 'Evidence-backed condition · not a required action' : '专业资料支持的条件 · 并非必须操作'}
            </div>
            <p className="text-[13px] leading-relaxed text-slate-800">{inline(sections.sourceCondition)}</p>
          </section>
        )}

        {/* 2. 待补全依据 (Evidence Gap) */}
        {Boolean(sections.evidenceGap) && (
          <section data-care-answer-evidence-gap className="rounded-xl border border-amber-200/70 bg-amber-50/50 p-3 space-y-1 text-left">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              <span>{isEn ? 'Evidence Gap' : '待确证线索与依据'}</span>
            </div>
            <p className="text-[12.5px] leading-relaxed text-amber-950 font-normal">{inline(sections.evidenceGap)}</p>
          </section>
        )}

        {/* 3. 关键鉴别 (Distinctions) */}
        {sections.distinctions.length > 0 && (
          <section data-care-answer-distinction className="rounded-xl border border-slate-200/70 bg-white p-3 space-y-1.5 text-left">
            <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-slate-700">
              <Info className="h-3.5 w-3.5 text-slate-500 shrink-0" />
              <span>{isEn ? 'How to tell the difference' : (isGeneralFact?'判断要点':'病症关键鉴别要点')}</span>
            </div>
            {sections.distinctions.map((part, index) => (
              <p key={index} className="text-[13px] leading-relaxed text-slate-700">{inline(part)}</p>
            ))}
          </section>
        )}

        {/* 4. 推荐应对与实操观察动作 (Recommended Steps - 01/02/03 极简动线) */}
        {sections.steps.length > 0 && (
          <section data-care-answer-steps className="space-y-2 pt-1 text-left">
            <div className="flex items-center gap-1.5 text-[12px] font-bold text-slate-800">
              <CheckCircle2 className="h-4 w-4 text-[#1E3F4B] shrink-0" />
              <span>{isEn ? (isGeneralFact?'How to decide':'Immediate Action Plan') : (isGeneralFact?'如何判断':'应急处置与观察方案')}</span>
            </div>
            <ol className="space-y-1.5">
              {sections.steps.map((step, index) => (
                <li key={index} className="flex items-start gap-2.5 rounded-xl border border-slate-200/70 bg-white/90 p-2.5 text-[13px] leading-relaxed text-slate-800 shadow-2xs">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1E3F4B]/10 text-[#1E3F4B] border border-[#1E3F4B]/20 text-[10.5px] font-mono font-bold mt-0.5">
                    0{index + 1}
                  </span>
                  <span className="flex-1 min-w-0 font-medium">{inline(step)}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* 5. 不确定性边界 (Boundary Note) */}
        {Boolean(sections.boundaryNote) && (
          <div data-care-answer-boundary className="rounded-xl border border-slate-100 bg-slate-50/50 p-2.5 text-[12px] leading-relaxed text-slate-600">
            <strong className="font-semibold text-slate-700">{isEn ? 'Evidence limit: ' : '判断边界：'}</strong>
            {inline(sections.boundaryNote)}
          </div>
        )}

        {observationControls}

        {/* 6. 其他可能性展开 (Hypotheses) */}
        {!hideHypotheses && sections.possibilities.length > 0 && (
          <details data-care-answer-hypotheses className="rounded-xl border border-slate-200/60 bg-white p-2.5 text-left group">
            <summary className="cursor-pointer text-[12px] font-bold text-slate-700 flex items-center justify-between">
              <span>{isEn ? 'Other situations to compare' : '还有哪些可能原因 · 展开看看'}</span>
              <span className="text-[10px] text-slate-400 group-open:rotate-90 transition-transform">▸</span>
            </summary>
            <ol className="mt-2 space-y-1.5 list-decimal list-inside border-t border-slate-100 pt-2 text-[12.5px] text-slate-700 leading-relaxed">
              {sections.possibilities.slice(0, 3).map((item, i) => (
                <li key={i}>{inline(item)}</li>
              ))}
            </ol>
          </details>
        )}

        {/* 7. 紧急恶化求助指标 (Urgent Signs) */}
        {Boolean(sections.urgentSigns) && (
          <section data-care-answer-urgent-signs className="rounded-xl border border-rose-200/80 bg-rose-50/50 p-2.5 space-y-1 text-left">
            <h3 className="text-[11.5px] font-bold text-rose-800">
              {isEn ? 'When to seek urgent help' : '哪些情况需立即升级求助'}
            </h3>
            <p className="text-[12.5px] leading-relaxed text-rose-950">{inline(sections.urgentSigns)}</p>
          </section>
        )}

        {/* 8. 详细依据展开 (Reasons) */}
        {sections.reasons.length > 0 && (
          <details data-care-answer-reasons className="rounded-xl border border-slate-200/60 bg-white p-2.5 text-left group">
            <summary className="cursor-pointer font-bold text-[12px] text-slate-700 flex items-center justify-between">
              <span>{isEn ? (isGeneralFact?'Supporting facts':'Supporting context & medical evidence') : (isGeneralFact?'事实依据 · 查看详情':'依据与病理背景 · 查看详情')}</span>
              <span className="text-[10px] text-slate-400 group-open:rotate-90 transition-transform">▸</span>
            </summary>
            <div className="mt-2 space-y-2 text-[12.5px] leading-relaxed text-slate-700 border-t border-slate-100 pt-2">
              {sections.reasons.map((reason, index) => (
                <p key={index}>{inline(reason)}</p>
              ))}
            </div>
          </details>
        )}

        {Boolean(sections.permissionNote) && (
          <p data-care-answer-permission className="rounded-xl border border-amber-200/60 bg-amber-50/40 p-2.5 text-[12px] leading-relaxed text-amber-900">
            <strong>{isEn ? 'Important limit: ' : '操作限制：'}</strong>
            {inline(sections.permissionNote)}
          </p>
        )}
        {!hideFollowUp && Boolean(sections.followUp) && (
          <p data-care-answer-optional className="rounded-xl border border-slate-100 bg-slate-50/60 p-2.5 text-[12px] leading-relaxed text-slate-600">
            <strong className="font-medium text-slate-700">{isEn ? 'One optional detail: ' : '如果方便，可以再补充：'}</strong>
            {inline(sections.followUp)}
          </p>
        )}
      </div>
    );
  }

  return (
    <div data-care-answer-structured className="min-w-0 space-y-3.5 text-left">
      {/* 1. 核心诊断结论卡 (Core Diagnosis Conclusion) */}
      <section data-care-answer-decision className="rounded-2xl border border-slate-200/90 bg-slate-50/80 p-3.5 space-y-1.5 shadow-2xs">
        <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-slate-700 uppercase tracking-wider">
          <Sparkles className="h-3.5 w-3.5 text-slate-600" />
          <span>{isEn ? (isGeneralFact?'Direct answer':'Core Assessment') : (isGeneralFact?'直接回答':'核心研判')}</span>
        </div>
        <p data-care-answer-key-point className="text-[14px] sm:text-[14.5px] font-semibold leading-relaxed text-slate-900 tracking-tight">
          {inline(sections.conclusion)}
        </p>
      </section>

      {/* A reviewed source condition belongs in the visible answer.
          Rendering it does not confer permission to perform the action. */}
      {Boolean(sections.sourceCondition) && (
        <section data-care-answer-source-condition className="border-l-2 border-[#1E3F4B]/50 pl-3 py-1 space-y-1 text-left">
          <div className="text-[11.5px] font-semibold text-slate-700">
            {isEn ? 'Evidence-backed condition · not a required action' : '专业资料支持的条件 · 并非必须操作'}
          </div>
          <p className="text-[13px] leading-relaxed text-slate-800">{inline(sections.sourceCondition)}</p>
        </section>
      )}

      {Boolean(sections.evidenceGap) && (
        <section data-care-answer-evidence-gap className="rounded-xl border border-amber-200/70 bg-amber-50/50 p-3 space-y-1 text-left">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
            <span>{isEn ? 'Evidence Gap' : '待确证线索与依据'}</span>
          </div>
          <p className="text-[12.5px] leading-relaxed text-amber-950 font-normal">{inline(sections.evidenceGap)}</p>
        </section>
      )}

      {sections.distinctions.length > 0 && (
        <section data-care-answer-distinction className="rounded-xl border border-slate-200/70 bg-white p-3 space-y-1.5 text-left">
          <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-slate-700">
            <Info className="h-3.5 w-3.5 text-slate-500 shrink-0" />
            <span>{isEn ? 'How to tell the difference' : (isGeneralFact?'判断要点':'病症关键鉴别要点')}</span>
          </div>
          {sections.distinctions.map((part, index) => (
            <p key={index} className="text-[13px] leading-relaxed text-slate-700">{inline(part)}</p>
          ))}
        </section>
      )}

      {/* 2. 即时处置抢救步骤 (Actionable Treatment Protocol) */}
      {sections.steps.length > 0 && (
        <section data-care-answer-steps className="space-y-2 pt-1 text-left">
          <div className="flex items-center gap-1.5 text-[12px] font-extrabold text-slate-800">
            <CheckCircle2 className="h-4 w-4 text-slate-700 shrink-0" />
            <span>{isEn ? (isGeneralFact?'How to decide':'Immediate Action Plan') : (isGeneralFact?'如何判断':'应急观察与处置步骤')}</span>
          </div>
          <ol className="space-y-1.5">
            {sections.steps.map((step, index) => (
              <li key={index} className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-[13px] leading-relaxed text-slate-800">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[10.5px] font-black text-slate-800 mt-0.5">
                  {index + 1}
                </span>
                <span className="flex-1 min-w-0 font-medium">{inline(step)}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

       {Boolean(sections.boundaryNote)&&(
         <p data-care-answer-boundary className="text-[12px] leading-5 text-slate-600">
           <strong className="font-semibold">{isEn?'Evidence limit: ':'判断边界：'}</strong>
           {inline(sections.boundaryNote)}
         </p>
       )}
       {/* 3. 关键禁忌与排查注意 (Contraindications & Key Cautions) */}
      {warningParagraphs.length > 0 && (
        <section data-care-answer-warnings className="rounded-[18px] border border-amber-300 bg-amber-50/70 p-3.5 shadow-2xs text-left">
          <div className="flex items-center gap-1.5 mb-2 text-amber-900">
            <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
            <h3 className="text-[11.5px] font-black uppercase tracking-wider text-amber-900">
              {isEn ? 'Key Contraindications & Cautions' : '关键禁忌与排查注意'}
            </h3>
          </div>
          <div className="space-y-1.5">
            {warningParagraphs.map((warn, index) => (
              <p key={index} className="text-[13px] font-medium leading-relaxed text-amber-950 flex items-start gap-1.5">
                <span className="text-amber-700 font-bold shrink-0">!</span>
                <span>{inline(warn)}</span>
              </p>
            ))}
          </div>
        </section>
      )}

      {/* 4. 病理机制与深度说明 (Pathological Rationale) */}
      {normalParagraphs.length > 0 && (
        <details data-care-answer-reasons className="rounded-[16px] border border-slate-200/80 bg-white p-3.5 shadow-2xs text-left" open={false}>
          <summary className="cursor-pointer text-[12px] font-bold text-slate-700 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-slate-500" />
              <span>{isEn ? 'Pathological Mechanism & Evidence' : '病理机制与详细成因说明'}</span>
            </span>
            <span className="text-[10px] text-slate-400 font-normal">{isEn ? 'Click to expand/collapse' : '点击展开/折叠'}</span>
          </summary>
          <div className="mt-2.5 pt-2.5 border-t border-slate-100 space-y-2 text-[13px] leading-relaxed text-slate-700">
            {normalParagraphs.map((para, index) => (
              <p key={index}>{inline(para)}</p>
            ))}
          </div>
        </details>
      )}

      {!hideFollowUp && Boolean(sections.followUp) && (
        <div data-care-answer-optional className="rounded-xl bg-slate-100/70 border border-slate-200/60 p-3 text-[12px] leading-relaxed text-slate-600">
          <strong className="font-bold text-slate-800">{isEn ? 'Recommended Follow-up: ' : '建议复盘关注：'}</strong>
          {inline(sections.followUp)}
        </div>
      )}
    </div>
  );
}
export function CareAnswerActions({actions,onClick,isEn}:{
 actions:AssistantAskOutput['suggestedActions'];
 onClick:(action:AssistantAskOutput['suggestedActions'][number])=>void;isEn:boolean;
}) {
 return <div className="flex flex-wrap gap-2 pt-1">
  {distinctCareActions(actions).map((action,index)=><button type="button"
    key={action.type+'-'+(action.careGuideId||action.speciesId||index)}
    onClick={()=>onClick(action)}
    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/95 px-3.5 py-1.5 text-[11.5px] font-bold text-[#1E3F4B] hover:bg-[#1E3F4B] hover:text-white hover:border-[#1E3F4B] shadow-2xs active:scale-95 transition-all cursor-pointer">
      {action.type==='open_care'? (isEn?'Open full care guide':'查看完整养护指南') : action.label}
    </button>)}
 </div>;
}
