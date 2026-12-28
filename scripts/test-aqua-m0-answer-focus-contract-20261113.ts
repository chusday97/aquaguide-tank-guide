import assert from 'node:assert/strict';
import {assessAquaQuestionAnswerFocus,extractAquaQuestionFocus} from './aqua-rag-m0-answer-focus';
import {evaluateAquaAnswerQuality} from './aqua-rag-m0-universal-answer-quality';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';

const questions=[
 ['过滤桶持续有轻微嗡嗡声，但出水还在，怎样区分可能的情况？',
  '结论：滤桶内的滤材状态通常难以从外部直接看清，出水变慢或水变浑浊值得观察。\n下一步：观察出水变化。','not_pass'],
 ['抱卵的观赏虾经常躲在莫丝深处，先观察什么才有用？',
  '结论：淡水虾脱壳后会躲避，也可能被较大的鱼捕食。\n下一步：观察是否被其他鱼追逐。','not_pass'],
 ['过滤桶持续有轻微嗡嗡声，但出水还在，怎样区分可能的情况？',
  '结论：过滤桶有持续嗡嗡声，可能与运行中的振动有关，但不能确认具体故障部件。\n下一步：只观察嗡嗡声的位置和强弱是否变化。','pass'],
 ['抱卵的观赏虾经常躲在莫丝深处，先观察什么才有用？',
  '结论：抱卵观赏虾躲在莫丝里面，可先在不抓取它的前提下观察卵是否仍附着。\n下一步：观察莫丝中腹部卵和活动变化。','pass'],
 ['水草叶尖有点透明，叶柄还是完整的，可能有哪些原因？',
  '结论：叶尖透明但叶柄完好，可能与叶片生长阶段或环境条件有关。\n下一步：记录叶尖变化。','not_fail'],
 ['为什么一些小型鱼白天待在阴影里，晚上反而更爱出来活动？',
  '结论：部分小型鱼白天在阴影里，夜间更活跃，可能与躲避强光和活动节律有关。\n下一步：观察白天与夜间位置。','pass'],
 ['补充：只有刚长出来的叶尖透明，老叶看起来还完整。下一步应该先看什么？',
  '结论：根据你补充的「只有刚长出来的叶尖透明，老叶看起来还完整」，建议先比较新叶透明面积是否扩大。\n下一步：记录新叶变化。','not_fail'],
] as const;
for(const [question,answer,expected] of questions){
 const audit=assessAquaQuestionAnswerFocus(question,answer);
 if(expected==='not_pass')assert.notEqual(audit.status,'pass',JSON.stringify({question,audit}));
 else if(expected==='not_fail')assert.notEqual(audit.status,'fail',JSON.stringify({question,audit}));
 else assert.equal(audit.status,expected,JSON.stringify({question,audit}));
}

const qEcho='鱼缸里的气泵工作时声音忽大忽小，气泡数量却基本不变，可能是什么原因？';
const modelEcho='结论：针对你描述的「鱼缸里的气泵工作时声音忽大忽小，气泡数量却基本不变」，目前还不能确定具体原因。\\n优先观察：观察气泵运行时的声音变化是否与气泡变化一致。';
assert.notEqual(assessAquaQuestionAnswerFocus(qEcho,modelEcho).status,'pass',
 'copying the entire reported phenomenon in a quoted clause cannot earn answer focus PASS');
const sourceParaphrases=[
 {q:'鱼缸玻璃内侧出现很薄的绿色膜，但缸水仍然清澈，应该先怎么区分？',
  a:'结论：如果水仍清澈，只是玻璃或缸内表面覆盖绿色薄层，应把附着藻与整缸绿水区分开。 [S1]\n下一步：观察绿色薄层所在的玻璃表面。'},
 {q:'补充：绿色只附着在前玻璃上，水本身还是透明的，下一步重点观察什么？',
  a:'结论：如果水仍清澈，只是玻璃或缸内表面覆盖绿色薄层，应把附着藻与整缸绿水区分开。 [S1]\n下一步：记录这种表现是否持续、范围有无变化。'},
 {q:'鱼缸里的樱花虾刚脱壳就躲到沉木下面，这种表现怎么理解？',
  a:'结论：淡水虾脱壳后身体短时较柔软，有时会躲避一段时间。 [S1] 同缸虾躲藏时可以观察是否被追逐。 [S2]\n下一步：观察是否正常活动。'},
];
for(const {q,a}of sourceParaphrases){
 assert.equal(assessAquaQuestionAnswerFocus(q,a).status,'pass',
  'independent matched observation predicates should allow a bounded supported paraphrase');
}
const source={id:'s1',title:'Excerpt',publisher:'Publisher',
 url:'https://example.org/fish',sourceOrigin:'external_ephemeral' as const,
 tier:'authoritative' as const};
const scored=(question:string,answer:string,questionFocusPilot:boolean)=>
 evaluateAquaAnswerQuality({question,questionFocusPilot,
  answer:assistantAskOutputSchema.parse({
   answer,answerMode:'evidence_answer',risk:'low',
   requiresClarification:false,mentionedSpeciesIds:[],suggestedActions:[],
   sources:[source],grounding:{canonicalUnitIds:[],externalEvidenceIds:['s1']},
  }),
 });
for(const [question,answer]of questions.slice(0,2)){
 const before=scored(question,answer,false);
 const after=scored(question,answer,true);
 assert.notEqual(after.questionCoverage,'pass',
  'sourced text about same broad entity must not count as answering user focus');
 assert.ok(after.issueCodes.some(x=>x==='answer_misses_central_user_phenomenon'
  ||x==='question_focus_needs_semantic_review'));
 console.log('AQUA_QUESTION_FOCUS_QA_RED_GREEN',JSON.stringify({
  question,legacyQuestionCoverage:before.questionCoverage,
  newQuestionCoverage:after.questionCoverage,issueCodes:after.issueCodes,
 }));
}
// Do not disguise repetition of user wording as an answer.
// The only visible content is the exact original question plus a generic deferral.
const copied='结论：抱卵的观赏虾经常躲在莫丝深处，先观察什么才有用？目前不知道原因。\n下一步：继续观察。';
assert.notEqual(assessAquaQuestionAnswerFocus(questions[1][0],copied).status,'pass');
assert.equal(extractAquaQuestionFocus(questions[1][0]),
 '抱卵的观赏虾经常躲在莫丝深处');
const actualOffFocus=[
 {
  question:'过滤桶持续有轻微嗡嗡声，但出水还在，怎样区分可能的情况？',
  answer:'结论：滤桶内的滤材状态通常难以从外部直接看清，出水水流变慢或缸水变浑浊是可以先核对的可见线索；不等于已经确认滤材堵塞。 [S1] 若过滤桶出水变小，同时缸水出现浑浊，可分别记录这两项可见变化；单凭这些现象还不能确认滤桶故障部件。 [S1]\n可能性与依据：一般养护资料说明，过滤器长期累积杂质会降低过滤效率，因此是出水变弱时值得核对的可能因素之一；尚不能据此认定本缸滤材堵塞或批准拆机。 [S1]\n下一步：观察并对照：过滤桶出水比以前明显变慢，但缸水仍然清澈；过滤桶出水变小，而且缸水同时出现浑浊。',
  expected:'review',
 },
 {
  question:'抱卵的观赏虾经常躲在莫丝深处，先观察什么才有用？',
  answer:'结论：淡水虾脱壳后身体短时较柔软，有时会躲避一段时间；躲藏本身不能证明得病，也不能证明整个缸一定安全。 [S1] 小型淡水虾可能受到体型更大鱼类的捕食压力；同缸虾躲藏时应观察是否被追逐，但不能单凭躲藏认定必须转缸。 [S2]\n下一步：观察并对照：躲藏处出现透明蜕壳，虾仍会出来觅食且没有明显失衡；虾主要在鱼靠近时躲入水草、石缝或躲避区。',
  expected:'fail',
 },
] as const;
for(const {question,answer,expected}of actualOffFocus){
 const legacy=scored(question,answer,false);
 const focus=scored(question,answer,true);
 assert.equal(legacy.status,'pass','must reproduce old real QA false PASS');
 assert.equal(focus.status,expected,'new focus gate should close the real wrong-topic QA');
 console.log('AQUA_REAL_QA_FIRST_DIVERGENCE_RED_GREEN',JSON.stringify({
  q:question,legacy:legacy.status,after:focus.status,issues:focus.issueCodes,
 }));
}
console.log('AQUA_GENERIC_QUESTION_FOCUS_INDEPENDENT_QA_PASS');
