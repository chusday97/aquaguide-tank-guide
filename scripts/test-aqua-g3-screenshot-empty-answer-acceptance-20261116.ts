/**
 * Screenshot P0: a safe but content-free ModelScope/source-gap draft cannot
 * become a completed Aqua answer. Two unrelated prompts exercise the same
 * generic defect. A genuine bounded conditional answer and a focused
 * read-only update must survive. This provides NO canned runtime answer.
 */
import assert from 'node:assert/strict';
import {evaluateSinglepassSourceGap}
 from './aqua-rag-m0-singlepass-source-gap';
const empty=(question:string)=>JSON.stringify({
 questionAnchor:question.slice(0,8),
 directAnswer:'当前描述还不足以确认本缸的具体原因；先对照可观察到的变化。',
 possibilities:[],nextCheck:'确认是否伴随其他异常行为。',followUp:null
});
const cases=[
 {question:'鱼缸里的鱼最近不怎么活动，可能是什么原因？',task:'cause'},
 {question:'水草新叶逐渐透明，可能是什么原因？',task:'cause'},
 {question:'鱼缸里的鱼最近不怎么活动，下一步应该重点看什么？',task:'observation'},
 {question:'我的水族箱过滤器最近流量好像不稳定，怎样观察更有用？',task:'observation'},
] as const;
for(const row of cases){
 const answer=evaluateSinglepassSourceGap(empty(row.question),row.question,{
  task:row.task,subjectQuote:row.question.slice(0,12),
  target:'当前用户问题',searchTerms:[]});
 assert.equal(answer.accepted,false,JSON.stringify(answer));
 assert.equal(answer.answer,null,'safe-but-empty text must not count as answer');
 assert.ok(['no_safe_useful_material','no_substantive_causal_answer',
  'no_specific_observation'].includes(answer.reason),answer.reason);
}
const observation='补充：薄膜只在缸角出现，其他区域暂时没看到。下一步重点观察什么？';
const usefulCheck=evaluateSinglepassSourceGap(JSON.stringify({
 questionAnchor:observation.slice(0,12),
 directAnswer:'当前描述还不足以确认具体原因；先对照可观察到的变化。',
 possibilities:[],nextCheck:'记录薄膜面积变化及是否出现扩散趋势',followUp:null
}),observation,{task:'observation',subjectQuote:observation.slice(0,12),
 target:'用户报告薄膜分布',searchTerms:[]});
assert.equal(usefulCheck.accepted,true,
 'a specific, user-grounded read-only comparison remains usable');
assert.ok(usefulCheck.answer?.includes('薄膜面积变化'));
const question='鱼缸水面透明薄膜出现了两种不同形态，可能怎样区分？';
const bounded=evaluateSinglepassSourceGap(JSON.stringify({
 questionAnchor:question.slice(0,10),
 directAnswer:'水面的透明薄膜可从连续膜层与局部泡点两种可见状态区分，但不能凭一次描述确认本缸原因。',
 possibilities:[
  {situation:'水面形成整片连续薄层且多处可见',
   possibility:'可能是表面漂浮物在局部形成连续膜层的待核方向',
   whatToCheck:'观察膜层是否在缸角形成连续区域'},
  {situation:'泡点集中在出水附近并随着水流散开',
   possibility:'可能是局部气泡聚集形成的表面现象，尚需核对',
   whatToCheck:'比较水面泡点是否仅在出水附近出现'},
 ],nextCheck:'对照连续膜层与泡点在水面的实际位置和自然变化',followUp:null
}),question,{task:'cause',subjectQuote:question.slice(0,12),
 target:'区分两种具体形态',searchTerms:[]});
assert.equal(bounded.accepted,true,
 'two distinct, individually checked read-only conditions cannot be erased by non-answer gate');
assert.equal(bounded.selectedPossibilities,2);
assert.doesNotMatch(bounded.answer??'',/已核验RAG来源\s*\[S\d+\]/u);
console.log('AQUA_SCREENSHOT_EMPTY_REPLY_NO_FAKE_SUCCESS_AND_USEFUL_OBSERVATIONS_PRESERVED_PASS');
