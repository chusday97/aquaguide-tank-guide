import assert from 'node:assert/strict';
import {evaluateSinglepassSourceGap} from './aqua-rag-m0-singlepass-source-gap';
const samples=[
 {question:'补充：薄膜只在缸角出现，其他区域暂时没看到。下一步重点观察什么？',
  anchor:'薄膜只在缸角出现，其他区域暂时没看到',
  check:'记录薄膜面积变化及是否出现扩散趋势'},
 {question:'补充：水草只有新叶变黄，老叶没有变化。下一步重点看什么？',
  anchor:'水草只有新叶变黄，老叶没有变化',
  check:'观察新叶和老叶的颜色变化是否持续不同'},
];
for(const s of samples){
 const draft=JSON.stringify({
  questionAnchor:s.question.slice(0,15),
  directAnswer:'当前描述还不足以确认具体原因；先对照可观察到的变化。',
  possibilities:[],nextCheck:s.check,followUp:null,
 });
 const out=evaluateSinglepassSourceGap(draft,s.question,{
  task:'observation',subjectQuote:s.question.slice(0,15),target:'重点观察什么',searchTerms:['可见变化'],
 });
 assert.equal(out.accepted,true,JSON.stringify(out));
 assert.ok(out.answer?.includes('根据你补充的「'+s.anchor+'」'),out.answer||'');
 assert.ok(out.answer?.includes(s.check));
 assert.doesNotMatch(out.answer||'',/已确诊|一定是|已经发生感染|加药|换水/);
}
console.log('AQUA_SOURCEFREE_GENERAL_USER_UPDATE_2_SCENARIOS_PASS');
