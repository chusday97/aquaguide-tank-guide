import { parseCareAnswer, distinctCareActions, splitCareEmphasis, explainCareTermsForBeginner } from './care-answer-presentation';
import type { AssistantAskOutput } from '../../modules/assistant/assistant.schema';
import { CheckCircle2, ListOrdered, AlertTriangle, Info, Sparkles, Activity } from 'lucide-react';
import type { ReactNode } from 'react';

export function CareAnswerView({ answer, currentQuestion, isEn, hideFollowUp = false, concisePreview = false, hideHypotheses = false, observationControls, operationLimitProminent = true, isGeneralFact = false, onFollowUpClick, onFocusInput }: {
  answer: string; currentQuestion?: string; isEn: boolean; hideFollowUp?: boolean; compact?: boolean;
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
  onFollowUpClick?: (followUp: string) => void;
  onFocusInput?: () => void;
}) {
  // Extract trailing `快捷追问：a | b | c` globally before any parsing so it never leaks as raw text
  const globalQrMatch = answer.match(/(?:^|[\s\n])快捷追问[：:]\s*([\s\S]+?)\s*$/u);
  const globalRawQuickChips = globalQrMatch
    ? globalQrMatch[1].replace(/\n+/g, ' ').split(/[｜|]/u).map(s => s.trim()).filter(Boolean)
    : [];
  const answerWithoutQuickChips = (globalQrMatch ? answer.slice(0, globalQrMatch.index) : answer).trim();

  // Restore line breaks when the model or SSE stream collapses bullets/steps/notes onto one line
  const normalizedAnswer = answerWithoutQuickChips
    .replace(/(?<=[。！？.!?;；：:）)])\s+[-•]\s+(?=\*\*|[\u4e00-\u9fa5A-Za-z])/gu, '\n- ')
    .replace(/(?<=[。！？.!?;；])\s*(\d+[.、]\s+)/gu, '\n$1')
    .replace(/(?<=[。！？.!?;；])\s*(温馨提示[：:]|注意事项[：:])/gu, '\n$1');

  const sections = parseCareAnswer(isEn ? normalizedAnswer : explainCareTermsForBeginner(normalizedAnswer));
  // Rich text is always rendered as escaped React text nodes, never HTML.
  const inline = (value: string) => splitCareEmphasis(value).map((part, index) => part.strong
    ? <strong key={index} className="font-extrabold text-[#1E3F4B]">{part.text}</strong>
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
    const rawQuickChips = globalRawQuickChips;
    const mainBody = normalizedAnswer
      .replace(/^结论[：:]\s*/u, '')
      .trim();

    const buildContextualQuickChips = (chips: string[], bodyText: string, en: boolean): string[] => {
      const isAdvisorQuestion = (chip: string): boolean => {
        if (en) return false;
        const soundsLikeUserAskingHow = /怎么|如何|能不能|可以吗|要不要|多久|几天|几分之一|最多|用什么|哪个/.test(chip);
        if (soundsLikeUserAskingHow) return false;
        return /有没有|是不是|吗[？?]?$|了吗|缸里.*还有|最近.*换水|平时.*喂|(?:现在|目前|当前|大概|实际|测出来).{0,6}(?:多少度|几度|多大|几升|几条|多少|什么情况)|(?:水温|温度|pH|GH|KH|TDS|氨|亚硝酸盐).{0,8}(?:多少度|几度|多少|高不高|低不低)|(?:鱼缸|缸).{0,4}(?:多大|几升|养了几条)|边界相接|边界重叠|硬着头皮|参考口径|审核来源/i.test(chip);
      };

      const normalizePrompt = (s: string) => s.replace(/[^\p{L}\p{N}]+/gu, '').toLowerCase();
      const normCur = normalizePrompt(currentQuestion || '');
      const isSameAsCurrent = (chip: string): boolean => {
        if (!normCur) return false;
        const normChip = normalizePrompt(chip);
        if (!normChip) return false;
        return normChip === normCur || normChip.includes(normCur) || normCur.includes(normChip);
      };

      const cleaned = chips.filter((chip) => {
        if (isSameAsCurrent(chip)) return false;
        if (isAdvisorQuestion(chip)) return false;
        if (/怎么困水才安全/.test(chip) && !/困水|除氯/.test(bodyText)) return false;
        if (/没试纸怎么[看判]/.test(chip) && !/试纸|氨|亚硝酸盐|测水/.test(bodyText)) return false;
        if (/身上没白点[，,\s]*(?:就是|但)?不吃食/.test(chip) && !/白点/.test(bodyText)) return false;
        return true;
      });

      const candidates: Array<[RegExp, string]> = en ? [
        [/fry|baby fish|guppy|育苗|鱼苗|孔雀鱼/i, '🍼 How should I feed the remaining fry safely?'],
        [/mix|compat|chase|bite|tankmate|混养|打架|追咬/i, '🐠 Which peaceful fish fit my tank best?'],
        [/temp|heater|°c|水温|加热|温差/i, '🌡️ How fast should I adjust the temperature?'],
        [/filter|media|cycle|硝化|过滤|滤材/i, '🫧 How should I clean filter media safely?'],
        [/water change|dechlor|换水|除氯|困水/i, '💧 How much water should I change each time?'],
        [/ich|fin rot|fungus|white spot|白点|烂尾|蒙眼|水霉|炸鳞/i, '🩺 When should I isolate vs treat the whole tank?'],
        [/gasp|oxygen|air|浮头|缺氧|打氧/i, '💨 How strong should the aeration flow be?'],
        [/feed|eat|starv|喂食|开口|拒食|停食/i, '🍤 How long should I pause feeding?'],
        [/cloudy|algae|oil|foam|绿水|发白|浑浊|油膜|泡沫/i, '✨ Will this clear up on its own or need action?'],
        [/quarantine|acclim|隔离|过水|新鱼/i, '⏳ How long should I keep them in quarantine?'],
      ] : [
        [/鱼苗|小鱼|育苗|开口|孔雀鱼/, '🍼 剩下的小鱼苗怎么喂才容易活？'],
        [/混养|打架|追咬|领地|咬鳍/, '🐠 那哪些温和的鱼更适合放一起？'],
        [/水温|加热|温差|°C|℃/, '🌡️ 调水温一次最多升/降几度比较安全？'],
        [/过滤|滤材|硝化|菌群/, '🫧 滤材平时怎么洗才不会伤菌群？'],
        [/换水|除氯|困水|自来水/, '💧 每次换水换几分之一比较稳妥？'],
        [/pH|酸碱|弱酸|弱碱/i, '💧 平时怎么保持 pH 稳定不波动？'],
        [/白点|烂尾|蒙眼|水霉|炸鳞|立鳞/, '🩺 这种情况要隔离单养还是全缸处理？'],
        [/浮头|缺氧|打氧|溶氧/, '💨 打氧开多大才不会把鱼吹累？'],
        [/喂食|开口|拒食|停食|残饵/, '🍤 停食观察大概几天恢复正常喂？'],
        [/油膜|泡沫|绿水|发白|浑浊|藻/, '✨ 需要手动清理还是稳住几天自己退？'],
        [/隔离|过水|新鱼|入缸/, '⏳ 隔离观察一般盯几天再进主缸？'],
        [/升|尺寸|空间|密度/, '📏 我这个缸最多还能再加几条鱼？'],
      ];

      // Strip trailing boilerplate disclaimers ("温馨提示：请结合实际水温与水质...")
      // so template words never trigger irrelevant temp/water-change follow-up chips.
      const coreTextForMatching = bodyText
        .split(/\n+/)
        .filter((line) => !/^(?:温馨提示|注意事项|免责声明)[：:]/u.test(line.trim()))
        .join('\n');

      const result = [...cleaned];
      for (const [pattern, suggestion] of candidates) {
        if (result.length >= 2) break;
        if (pattern.test(coreTextForMatching) && !isSameAsCurrent(suggestion) && !result.some(item => item === suggestion)) {
          result.push(suggestion);
        }
      }
      return Array.from(new Set(result)).slice(0, 2);
    };

    const quickChips = buildContextualQuickChips(rawQuickChips, mainBody, Boolean(isEn));

    // Check if the answer uses mainstream Markdown headings (`### `), lists, numbered steps, or is unlabeled
    const isMarkdownFormat = /(?:^|\n)(?:#{1,4}\s+|[-•*]\s+|\d+[.、]\s+)/u.test(mainBody) || sections.unlabeled;
    if (isMarkdownFormat) {
      const blocks = mainBody.split(/\n+/u).map(l => l.trim()).filter(Boolean);
      const renderedBlocks: ReactNode[] = [];
      let bulletBuffer: string[] = [];
      let numBuffer: string[] = [];
      let keyCounter = 0;

      const flushLists = () => {
        if (bulletBuffer.length > 0) {
          const items = [...bulletBuffer];
          bulletBuffer = [];
          renderedBlocks.push(
            <ul key={`ul-${keyCounter++}`} className="space-y-2 my-2 pl-0.5">
              {items.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-[14px] leading-relaxed text-slate-700">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1E3F4B]/70" />
                  <span className="flex-1 min-w-0">{inline(item)}</span>
                </li>
              ))}
            </ul>
          );
        }
        if (numBuffer.length > 0) {
          const items = [...numBuffer];
          numBuffer = [];
          renderedBlocks.push(
            <ol key={`ol-${keyCounter++}`} className="space-y-2 my-2" data-care-answer-steps>
              {items.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-[14px] leading-relaxed text-slate-700">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1E3F4B]/10 text-[#1E3F4B] text-[11px] font-bold mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="flex-1 min-w-0">{inline(item)}</span>
                </li>
              ))}
            </ol>
          );
        }
      };

      blocks.forEach((line, idx) => {
        if (/^#{1,4}\s+/u.test(line)) {
          flushLists();
          const title = line.replace(/^#{1,4}\s+/u, '').trim();
          renderedBlocks.push(
            <h3 key={`h-${keyCounter++}`} className="mt-4 mb-1.5 flex items-center gap-1.5 text-[14.5px] font-bold text-slate-900">
              <span>{title}</span>
            </h3>
          );
        } else if (/^[-•*]\s+/u.test(line)) {
          if (numBuffer.length > 0) flushLists();
          bulletBuffer.push(line.replace(/^[-•*]\s+/u, '').trim());
        } else if (/^\d+[.、]\s+/u.test(line)) {
          if (bulletBuffer.length > 0) flushLists();
          numBuffer.push(line.replace(/^\d+[.、]\s+/u, '').trim());
        } else if (/^(?:温馨提示|注意事项)[：:]/u.test(line)) {
          flushLists();
          renderedBlocks.push(
            <p
              key={`tip-${keyCounter++}`}
              className="mt-2.5 border-t border-[#162A33]/[0.06] pt-2.5 text-[12px] leading-relaxed text-[#7B929C]"
            >
              {inline(line)}
            </p>
          );
        } else {
          flushLists();
          const isLead = idx === 0;
          renderedBlocks.push(
            <p
              key={`p-${keyCounter++}`}
              data-care-answer-key-point={isLead ? true : undefined}
              className="text-[14px] font-normal leading-[1.72] text-[#35505B]"
            >
              {inline(line)}
            </p>
          );
        }
      });
      flushLists();

      return (
        <div data-care-answer-structured data-care-answer-concise className="min-w-0 space-y-2.5 text-left">
          <div data-care-answer-decision className="space-y-1.5">
            {renderedBlocks}
          </div>
          {observationControls}
          {!hideFollowUp && quickChips.length > 0 && onFollowUpClick && (
            <div data-care-answer-quick-chips className="flex flex-wrap gap-1.5 pt-1.5">
              {quickChips.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onFollowUpClick(chip)}
                  className="!h-auto !min-h-0 rounded-lg bg-[#F3F7F9] hover:bg-[#E5EFF3] px-2.5 py-1 text-[11.5px] leading-snug font-medium text-[#3D5863] ring-1 ring-[#162A33]/[0.07] transition-colors cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}
        </div>
      );
    }

    return (
      <div data-care-answer-structured data-care-answer-concise className="min-w-0 space-y-3 text-left">
        {/* 1. 自然客服主回复 (Warm Conversational Lead) */}
        <section data-care-answer-decision className="space-y-1.5">
          <p data-care-answer-key-point className="text-[14.5px] leading-relaxed text-slate-800">
            {inline(leadConclusion)}
          </p>
        </section>

        {/* 2. 养护小贴士 (Conditional Tip) */}
        {Boolean(sections.sourceCondition) && (
          <section data-care-answer-source-condition className="rounded-xl border border-[#1E3F4B]/15 bg-[#F4F7F8] px-3.5 py-2.5 space-y-1 text-left">
            <div className="text-[12px] font-semibold text-[#1E3F4B]">
              {isEn ? '📌 Care Tip' : '📌 养护小贴士'}
            </div>
            <p className="text-[13px] leading-relaxed text-slate-800">{inline(sections.sourceCondition)}</p>
          </section>
        )}

        {/* 3. 待补全依据 (Evidence Gap) */}
        {Boolean(sections.evidenceGap) && (
          <section data-care-answer-evidence-gap className="rounded-xl border border-amber-200/70 bg-amber-50/50 p-3 space-y-1 text-left">
            <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              <span>{isEn ? 'Missing Info' : '需要补充的信息'}</span>
            </div>
            <p className="text-[12.5px] leading-relaxed text-amber-950 font-normal">{inline(sections.evidenceGap)}</p>
          </section>
        )}

        {/* 4. 关键鉴别 (Distinctions) */}
        {sections.distinctions.length > 0 && (
          <section data-care-answer-distinction className="rounded-xl border border-slate-200/70 bg-slate-50/50 p-3 space-y-1.5 text-left">
            <div className="flex items-center gap-1.5 text-[12px] font-bold text-slate-700">
              <Info className="h-3.5 w-3.5 text-slate-500 shrink-0" />
              <span>{isEn ? 'How to tell the difference' : '区分要点'}</span>
            </div>
            {sections.distinctions.map((part, index) => (
              <p key={index} className="text-[13px] leading-relaxed text-slate-700">{inline(part)}</p>
            ))}
          </section>
        )}

        {/* 5. 常见原因与分情况处理 */}
        {!hideHypotheses && sections.possibilities.length > 0 && (
          <section data-care-answer-hypotheses className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 space-y-2 text-left">
            <div className="flex items-center gap-1.5 text-[12.5px] font-bold text-slate-800">
              <span>{isEn ? '💡 Common Situations & What To Do' : '💡 常见情况与应对建议'}</span>
            </div>
            <ul className="space-y-2 text-[13.5px] text-slate-700 leading-relaxed">
              {sections.possibilities.slice(0, 4).map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1E3F4B]" />
                  <span className="flex-1">{inline(item)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 6. 你可以先这样做 (Recommended Steps - Borderless) */}
        {sections.steps.length > 0 && (
          <section data-care-answer-steps className="space-y-2 pt-0.5 text-left">
            <div className="flex items-center gap-1.5 text-[13px] font-bold text-slate-900">
              <span>{isEn ? '👉 What you can do now' : '👉 你可以先这样做'}</span>
            </div>
            <ol className="space-y-2">
              {sections.steps.map((step, index) => (
                <li key={index} className="flex items-start gap-2.5 text-[14px] leading-relaxed text-slate-700">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1E3F4B]/10 text-[#1E3F4B] text-[11px] font-bold mt-0.5">
                    {index + 1}
                  </span>
                  <span className="flex-1 min-w-0">{inline(step)}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* 7. 边界说明（仅在非免责官腔时作为轻量脚注展示） */}
        {Boolean(sections.boundaryNote) && !/Merck\s*讨论的是|不能据此保证|不能作为/u.test(sections.boundaryNote) && (
          <div data-care-answer-boundary className="text-[12px] leading-relaxed text-slate-500 pt-0.5">
            {inline(sections.boundaryNote)}
          </div>
        )}

        {observationControls}

        {/* 8. 紧急恶化求助指标 (Urgent Signs) */}
        {Boolean(sections.urgentSigns) && (
          <section data-care-answer-urgent-signs className="rounded-xl border border-rose-200/80 bg-rose-50/50 p-2.5 space-y-1 text-left">
            <h3 className="text-[11.5px] font-bold text-rose-800">
              {isEn ? 'When to seek urgent help' : '⚠️ 出现这些情况建议及时求助'}
            </h3>
            <p className="text-[12.5px] leading-relaxed text-rose-950">{inline(sections.urgentSigns)}</p>
          </section>
        )}

        {/* 9. 补充背景说明 */}
        {sections.reasons.length > 0 && (
          <section data-care-answer-reasons className="space-y-1.5 text-left text-[13.5px] leading-relaxed text-slate-700">
            {sections.reasons.map((reason, index) => (
              <p key={index}>{inline(reason)}</p>
            ))}
          </section>
        )}

        {Boolean(sections.permissionNote) && (
          <p data-care-answer-permission className="rounded-xl border border-amber-200/60 bg-amber-50/40 p-2.5 text-[12px] leading-relaxed text-amber-900">
            <strong>{isEn ? 'Note: ' : '温馨提示：'}</strong>
            {inline(sections.permissionNote)}
          </p>
        )}
        {!hideFollowUp && Boolean(sections.followUp) && (
          <div data-care-answer-optional className="rounded-2xl bg-[#EEF4F6]/80 p-3 text-[13px] leading-relaxed text-slate-800 space-y-2">
            <div className="break-words">
              <strong className="font-semibold text-[#1E3F4B]">{isEn ? '💬 ' : '💬 补充聊聊：'}</strong>
              {inline(sections.followUp)}
            </div>
            {(onFocusInput || onFollowUpClick) && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onFocusInput ? onFocusInput() : onFollowUpClick?.('')}
                  className="rounded-full bg-white px-3 py-1 text-[11.5px] font-semibold text-[#1E3F4B] hover:bg-[#1E3F4B] hover:text-white shadow-2xs transition-colors cursor-pointer"
                >
                  {isEn ? 'Add details' : '去补充'}
                </button>
              </div>
            )}
          </div>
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
  return <div className="flex flex-wrap gap-2 pt-1 pl-10">
   {distinctCareActions(actions).map((action,index)=><button type="button"
     key={action.type+'-'+(action.careGuideId||action.speciesId||index)}
     onClick={()=>onClick(action)}
     className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF2F4] px-3.5 py-1.5 text-[12px] font-semibold text-[#1E3F4B] hover:bg-[#1E3F4B] hover:text-white active:scale-95 transition-all cursor-pointer">
       {action.type==='open_care'? (isEn?'Open full care guide':'查看完整图文指南') : action.label}
     </button>)}
  </div>;
}
