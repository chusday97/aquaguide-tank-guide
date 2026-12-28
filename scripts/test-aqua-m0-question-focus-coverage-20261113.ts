import assert from 'node:assert/strict';
import {findCheckedGeneralEnvironmentalFacts} from './aqua-rag-m0-checked-general-facts';
import {assessAquaQuestionFocusCoverage} from './aqua-rag-m0-question-focus-coverage';
const cases=[
 ['过滤桶持续有轻微嗡嗡声，但出水还在，怎样区分可能的情况？',false],
 ['抱卵的观赏虾经常躲在莫丝深处，先观察什么才有用？',false],
 ['鱼缸玻璃内侧出现很薄的绿色膜，但缸水仍然清澈，应该先怎么区分？',true],
 ['鱼缸里的樱花虾刚脱壳就躲到沉木下面，这种表现怎么理解？',true], ['迷你鹦鹉鱼一直不产卵，我应该先观察哪些繁殖迹象？',true],
 ['水草叶片发黄，通常要观察哪些变化？',true],
] as const;
for(const [question,expected] of cases){
 const task=/(?:原因|为什么|可能)/u.test(question)?'cause':'observation';
 const intent={task:task as 'cause'|'observation',
  subjectQuote:question.slice(0,100),target:question,searchTerms:[question.slice(0,24)]};
 const facts=findCheckedGeneralEnvironmentalFacts(question,intent,Date.now());
 const decision=assessAquaQuestionFocusCoverage(question,facts);
 assert.equal(decision.covered,expected,JSON.stringify({question,decision}));
 console.log('AQUA_SOURCE_FOCUS_GUARD',JSON.stringify({
  question,covered:decision.covered,ratio:decision.ratio,
  matched:decision.matched,sourceCount:facts.length,
 }));
}
// Fresh causal quote that genuinely matches the PRIMARY fish/shrimp
// observation must not be discarded because extra user context dilutes
// n-gram ratios; the independent quote→claim/scope review runs later.
const shrimpCause='鱼缸里的米虾看到较大的鱼靠近就钻进石缝，但平时会出来觅食，可能为什么？';
const shrimpFacts=findCheckedGeneralEnvironmentalFacts(shrimpCause,
 {task:'cause',subjectQuote:shrimpCause,target:shrimpCause,searchTerms:[]});
assert.deepEqual(shrimpFacts.map(f=>f.id),
 ['public:aqueon:shrimp-fish-predation-vulnerability']);
assert.equal(assessAquaQuestionFocusCoverage(shrimpCause,shrimpFacts).covered,true,
 'A source quote with multiple matching primary-observation anchors must reach independent original-cause audit');
assert.equal(assessAquaQuestionFocusCoverage(
 '鱼缸里的米虾只是在水面漂着，但不进石缝',shrimpFacts).covered,false,
 'An unrelated primary observation must not inherit a citation just because 石缝 and 米虾 overlap');
const first='鱼缸玻璃内侧出现很薄的绿色膜，但缸水仍然清澈，应该先怎么区分？';
const follow='补充：绿色只附着在前玻璃上，水本身还是透明的，下一步重点观察什么？';
const request={task:'observation' as const,subjectQuote:follow,target:follow,searchTerms:[]};
const withHistory=findCheckedGeneralEnvironmentalFacts(follow,request,Date.now(),[first]);
assert.ok(withHistory.length>=2,'actual follow-up must reuse known checked green film facts');
assert.equal(findCheckedGeneralEnvironmentalFacts(follow,request,Date.now(),[]).length,0,
 'never import source facts from missing user history');
assert.equal(findCheckedGeneralEnvironmentalFacts(follow,request,Date.now(),
 ['我想知道手机屏幕贴膜的问题']).length,0,'do not drag unrelated context into aquarium');
assert.equal(assessAquaQuestionFocusCoverage(follow,withHistory).covered,true,
 'the follow-up observations must pass source focus without copied model claims');
console.log('AQUA_SOURCE_FASTPATH_FOCUS_4_CATEGORIES_PASS');
