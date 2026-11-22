import type { AssistantAskOutput } from '../../modules/assistant/assistant.schema';

/**
 * Beginner-only editorial glossary for the displayed answer. This never
 * modifies the actual independently approved Writer claim, citation IDs,
 * server conversation history or the scientific/operation decision.
 * Only familiar synonyms and short TERM DEFINITIONS are allowed; no new
 * reasons, diagnoses, probabilities, actions or numerical thresholds.
 */
export const explainCareTermsForBeginner=(answer:string):string=>{
 let text=answer
  .replace(/水质条件不稳定|水质不稳定/gu,'水质变化比较大')
  .replace(/水质参数/gu,'测出来的水质数值')
  .replace(/过滤效率/gu,'过滤效果');
 const once=(word:string,meaning:string)=>{
  const index=text.indexOf(word);
  if(index<0)return;
  const tail=text.slice(index+word.length);
  // The source-approved Writer may already have included a clear glossary.
  if(/^[（(]/u.test(tail))return;
  text=text.slice(0,index)+word+'（'+meaning+'）'+tail;
 };
 once('鱼鳔','鱼身体里和上浮、下沉有关的器官');
 once('应激','身体受到刺激或压力时的反应');
 once('融叶','水草叶片逐渐发黄、变薄或透明的现象');
 once('溶解氧','溶在水里的氧气');
 return text;
};

/** Presentation only: never create new medical facts from a model answer. */
export const parseCareAnswer = (raw: string) => {
  const clean = raw
    .replace(/[（(]\s*care:care_\d{2}:[a-z0-9:_-]+\s*[）)]/giu, '')
    .replace(/[ \t]+(?=[。；，])/gu, '')
    .trim();
  const sections: Record<string, string> = {};
   // Both older evidence-state labels and newer beginner-friendly labels
   // remain structural only. Never let a trust boundary be swallowed by
   // the opening paragraph after a user-visible wording change.
   const pattern = /(?:^|\n)\s*#{0,3}\s*(结论|核心结论|直接回答|可以先考虑|一个可能的线索|一般来说|目前能确认的是|现有证据能说明的一般关系|目前有依据的迹象|目前有依据的一般规律|目前只能核实到的描述|可考虑的条件性处理|条件性处理|资料适用条件（不是要求你现在操作）|资料适用条件|来源边界|判断边界|尚不能确认|还不能确定|还差哪条依据|原因|排查原因|补充说明|为什么这样说|本轮对照的可信一般条件关系|如何区分|怎么区分|可参考的相关迹象|还可以留意|如何缩小范围|可能性(?:（[^）\n]{1,60}）)?|优先排查方向(?:（[^）\n]{1,60}）)?|需及时求助的情况|危险信号|优先级|下一步|处置方案|即时处置|建议|追问|注意事项|关键禁忌|来源|操作限制|操作权限|Conclusion|Reason|Next steps|Follow-up|Source|Action authority)\s*[:：]?/gimu;
  const matches = [...clean.matchAll(pattern)];
  if (!matches.length) {
    // Ordinary LLM prose is not a templated answer. Split only on existing
    // sentence/paragraph boundaries; never invent headings, facts or actions.
    // A one-sentence error/notice stays intact.
    const blocks=clean.split(/\n{2,}/u).map(x=>x.trim()).filter(Boolean);
    const sentences=blocks.flatMap(block=>{
      const parts=block.match(/[^。！？!?]+[。！？!?]?/gu)??[block];
      return parts.map(x=>x.trim()).filter(Boolean);
    });
     if(sentences.length<=1) return {conclusion:clean,reasons:[],distinctions:[],possibilities:[],urgentSigns:'',steps:[],followUp:'',sourceNote:'',sourceCondition:'',permissionNote:'',boundaryNote:'',evidenceGap:'',unlabeled:true};
    return {
      conclusion:sentences[0],
      reasons:sentences.slice(1),
       distinctions:[],possibilities:[],urgentSigns:'',steps:[],followUp:'',sourceNote:'',sourceCondition:'',permissionNote:'',boundaryNote:'',evidenceGap:'',unlabeled:true,
    };
  }
  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const end = i + 1 < matches.length ? matches[i + 1].index! : clean.length;
    const value = clean.slice(match.index! + match[0].length, end).trim();
    sections[/(?:可能性|优先排查方向)/u.test(match[1])?'可能性':match[1].toLowerCase()] = value;
  }
  const splitLines = (value: string) => value
    .split(/\n+/).map(line => line.replace(/^\s*(?:[•·*-]|\d+[.、])\s*/u, '').trim()).filter(Boolean);
  const firstKey = matches[0][1].toLowerCase();
  return {
    conclusion: sections['结论'] || sections['核心结论'] || sections['直接回答']
     ||sections['可以先考虑']||sections['一个可能的线索']
     ||sections['一般来说']||sections['目前能确认的是']
     ||sections['现有证据能说明的一般关系']||sections['目前有依据的迹象']
     ||sections['目前有依据的一般规律']||sections['目前只能核实到的描述']
     ||sections.conclusion || (firstKey !== '结论' && firstKey !== '直接回答' ? clean.split('\n')[0] : ''),
     reasons: splitLines(sections['原因'] || sections['排查原因'] || sections['补充说明']
      ||sections['为什么这样说']||sections['本轮对照的可信一般条件关系']||sections.reason || ''),
     distinctions:splitLines(sections['如何区分'] || sections['怎么区分']
      ||sections['可参考的相关迹象']||sections['还可以留意']||sections['如何缩小范围']|| ''),
    possibilities: splitLines(sections['可能性'] || ''),
    urgentSigns:sections['需及时求助的情况'] || sections['危险信号'] || sections['优先级'] || '',
    steps: splitLines(sections['下一步'] || sections['处置方案'] || sections['即时处置'] || sections['建议'] || sections['next steps'] || ''),
    sourceCondition: sections['可考虑的条件性处理'] || sections['条件性处理']
      ||sections['资料适用条件（不是要求你现在操作）']||sections['资料适用条件']||'',
    followUp: sections['追问'] || sections['follow-up'] || '',
     sourceNote:sections['来源'] || sections.source || '',
     boundaryNote:sections['来源边界'] || sections['判断边界'] || sections['还不能确定'] || sections['尚不能确认'] || '',
     evidenceGap:sections['还差哪条依据'] || '',
    permissionNote:sections['操作限制'] || sections['操作权限'] || sections['action authority'] || '',
  };
};

/** A small, optional observation continuation for source-free symptom
 * replies. The UI never asserts either option is true: clicking one is an
 * explicit USER report, not model evidence or treatment permission.
 * If the vetted model differentiators are missing (e.g. model timeout),
 * recover only the read-only self-righting distinction already expressed
 * in the visible answer; never synthesize a disease or a rescue plan. */
export const getCareAnswerObservationBranches=(answer:string,risk:string,userQuestion:string)=>{
 if(/^(?:补充|另外|我观察到|我确认)/u.test(userQuestion.trim()))return [];
 const parsed=parseCareAnswer(answer);
  // Model-generated conditions can contain unsupported causal theories
  // (e.g. "fish was startled"). Never turn such a theory into an
  // "I observed..." user-confirmation control. For posture questions,
  // offer only the directly visible self-righting distinction already
  // present in the reviewed answer. Neither choice is asserted as true.
  if(risk==='high'
   &&/(?:翻肚皮|肚皮朝上|侧翻|能否自行翻正|无法自行翻正)/u.test(parsed.conclusion)
   &&/(?:翻正|姿态|平衡)/u.test(parsed.steps.join(' ')+' '+parsed.conclusion))
   return ['这条鱼持续无法自行翻正','这条鱼能自行翻正并恢复游动'];
  // Other cause-only model guesses are never selectable observations.
  // Keep the free-text conversation available; do not turn a theory
  // into a fake firsthand report just to provide clickable controls.
  return [];
};

/** Escaped text-only markdown inline emphasis. No HTML injection or extra LLM. */
export const splitCareEmphasis=(value:string)=>
 value.split(/(\*\*[^*\n]+\*\*)/gu).filter(Boolean).map(part=>({
   text:part.startsWith('**')&&part.endsWith('**')?part.slice(2,-2):part,
   strong:part.startsWith('**')&&part.endsWith('**'),
 }));
/** Never show indistinguishable duplicate CTAs for the same destination. */
export const distinctCareActions = (actions: AssistantAskOutput['suggestedActions']) => {
  const seen = new Set<string>();
  return actions.filter(action => {
    if (action.type === 'none' || (action.type === 'open_care' && !action.careGuideId)) return false;
    const key = action.type === 'open_care'
      ? action.type // multiple guides belong in the guide list, not indistinguishable primary CTAs
      : action.type + ':' + (action.speciesId || '');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};
