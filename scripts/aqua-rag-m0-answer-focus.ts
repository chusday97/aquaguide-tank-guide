/**
 * Independent question→answer focus guard. Does not use a list of fish,
 * equipment or disease keywords and never upgrades a model claim to fact.
 *
 * This is a conservative surface-alignment *lower bound*; a paraphrase may
 * be scientifically valid yet flagged for review. "pass" means anchored and
 * on topic, NOT verified causal truth.
 */
export type AquaFocusAssessment={
 status:'pass'|'review'|'fail';
 reason:'focus_surface_anchored'|'focus_observation_words_anchored'|'focus_needs_paraphrase_review'|'central_phenomenon_not_addressed'|'question_too_short';
 questionFocus:string;
 overlap:number;
 matched:string[];
};
const normalized=(text:string)=>text.normalize('NFKC')
 .replace(/\s+/gu,'').replace(/[：:。！？!?、，,；;“”「」『』（）()]/gu,'');
/** Extract the user's primary reported situation, not the generic task tail.
 * Works on new questions without knowing the species/device or condition.
 */
export const extractAquaQuestionFocus=(question:string)=>{
 const raw=question.trim().replace(/^(?:补充|另外补充|再补充)[：:]\s*/u,'');
 const core=(raw.split(/[，,。！？!?；;\n]/u)[0]??raw)
  .replace(/^(?:为什么|为何|请问|想知道|我想知道)/u,'').trim();
 return core.slice(0,95);
};
const gramsOf=(value:string)=>{
 const chars=[...normalized(value)];
 return [...new Set(chars.slice(0,-1).map((c,i)=>c+chars[i+1])
  .filter(x=>/^[\p{Script=Han}]{2}$/u.test(x)))];
};
/** Strip self-quotation and presentation so that merely repeating the
 * question or a source-disclaimer cannot earn "answered" credit. */
const answerCore=(answer:string,question:string)=>{
 const sentences=answer.split(/\n/u)
  .filter(s=>!/^(?:来源[：:]|下一步[：:]|参考来源|实际处理过程|Aqua AI)/u.test(s.trim()));
 let content=sentences.join(' ');
 content=content.replaceAll(question,'');
 const focus=extractAquaQuestionFocus(question);
 content=content.replaceAll('「'+focus+'」','');
 // The model can echo a LONGER literal part of the user question inside
 // 「...」 while retaining the original focus. Remove copied user spans,
 // but keep independently added explanations outside those quotes.
 content=content.replace(/「([^」]{3,150})」/gu,(whole:string,quote:string)=>
  question.includes(quote.trim())?'':whole);
 content=content.replace(/根据你补充的「[^」]{1,120}」[，,]?/gu,'');
 content=content.replace(/根据你确认的「[^」]{1,120}」[，,]?/gu,'');
 return normalized(content);
};
export const assessAquaQuestionAnswerFocus=(
 question:string,answer:string,
):AquaFocusAssessment=>{
 const questionFocus=extractAquaQuestionFocus(question);
 const grams=gramsOf(questionFocus);
 if(grams.length<3)return{
  status:'review',reason:'question_too_short',questionFocus,
  overlap:0,matched:[],
 };
 const body=answerCore(answer,question);
 const matched=grams.filter(x=>body.includes(x));
 const overlap=Number((matched.length/grams.length).toFixed(3));
 // A source may express the same observed phenomenon with other words. // paraphrase: 薄膜/薄层, or 躲/躲避. Independently require TWO actually
 // reproduced observation words, including one multi-character word.
 // This is question relevance only, never scientific fact approval.
 const pieces=[...new Intl.Segmenter('zh-CN',{granularity:'word'})
  .segment(questionFocus)].filter(x=>x.isWordLike
   &&/^[\p{Script=Han}]+$/u.test(x.segment)
   &&!/^(?:的|了|在|里|就|到|很|有|是|只|前|后|上|下|还|和|或|而|但|却|把|我|你)$/u.test(x.segment))
  .map(x=>x.segment);
 const focusWords=[...new Set(pieces)];
 const matchedWords=focusWords.filter(x=>body.includes(x)); // 过滤+桶 is just one entity split by the word segmenter. A second
 // independent observation must occur elsewhere in the user's focus;
 // matching adjacent pieces of one noun does not answer the question.
 const matchedPositions=focusWords.flatMap((x,i)=>body.includes(x)?[i]:[]);
 const distinctFocusSpans=matchedPositions.length>=2
  &&matchedPositions[matchedPositions.length-1]-matchedPositions[0]>=2;
 // Merely repeating the subject plus a generic observation is not a
 // causal explanation. Preserve word-based paraphrase matching only when
 // a 'why' question also receives an explanatory relationship.
 const asksCause=/(?:为什么|为何|什么原因|怎么回事)/u.test(question);
 const explains=/(?:可能.{0,26}(?:与|因为|由|受到|有关|相关|导致|引起)|原因(?:包括|可能)|由于|因为|相关|有关|导致|引起|所致)/u.test(body);
 const wordPass=distinctFocusSpans&&matchedWords.length>=2
  &&(matchedWords.some(x=>x.length>=2)
   // Chinese segmentation may split 脱壳 into two single-character words;
   // require at least one independently shared adjacent bigram too.
   ||(matchedWords.length>=3&&matched.length>=1&&overlap>=.06))
  &&matchedWords.length/Math.max(1,focusWords.length)>=.22
  &&(!asksCause||explains);
 const gramPass=matched.length>=2&&overlap>=0.34;
 const status=gramPass||wordPass?'pass'
  :matched.length===0?'fail':'review';
 return{
  status,reason:status==='pass'?(gramPass?'focus_surface_anchored':'focus_observation_words_anchored')
   :status==='fail'?'central_phenomenon_not_addressed'
   :'focus_needs_paraphrase_review',
  questionFocus,overlap,matched,
 };
};
