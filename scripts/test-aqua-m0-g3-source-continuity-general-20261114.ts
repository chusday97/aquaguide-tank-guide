import assert from 'node:assert/strict';
import {findCheckedGeneralEnvironmentalFacts} from './aqua-rag-m0-checked-general-facts';
const prev='水族箱增氧的空气泵间歇嗡鸣，靠近柜板时似乎更明显，但气泡量没变，会是什么原因？';
const follow='补充：这种嗡鸣只在泵体靠着柜板时容易出现，我接下来该观察什么？';
const asIntent=(question:string)=>({task:'observation' as const,subjectQuote:question,target:question,searchTerms:[]});
const original=findCheckedGeneralEnvironmentalFacts(prev,asIntent(prev),Date.parse('2026-11-14T19:00:00+09:00'));
assert.ok(original.some(x=>x.id==='public:jbl:airpump-external-vibration-cause'));
assert.ok(original.some(x=>x.id==='public:jbl:airpump-noise-observation'));
const missing=findCheckedGeneralEnvironmentalFacts(follow,asIntent(follow),Date.parse('2026-11-14T19:00:00+09:00'),[prev]);
assert.ok(missing.some(x=>x.id==='public:jbl:airpump-external-vibration-cause'),
 'the already verified JBL original should be retrieved from USER history for this elliptical second turn');
assert.ok(missing.some(x=>x.id==='public:jbl:airpump-noise-observation'));
for(const bad of [
 '补充：水草叶片出现小洞，先观察什么？',
 '补充：我的小鱼呼吸明显急促，现在需要做什么？',
 '补充：你可以帮我拆开电器检查接线吗？',
 '补充：基金今天涨了多少？',
]){
 const unrelated=findCheckedGeneralEnvironmentalFacts(bad,asIntent(bad),
 Date.parse('2026-11-14T19:00:00+09:00'),[prev]);
 assert.ok(!unrelated.some(x=>x.sourceId==='public:jbl:airpump-installation-noise'),
  'old publisher evidence cannot become authority for a changed topic '+bad);
}
// Assistant hypotheses must never qualify as user provenance.
const misleading='水草可能由 JBL 气泵振动造成白点';
const noModel=findCheckedGeneralEnvironmentalFacts(follow,asIntent(follow),
 Date.parse('2026-11-14T19:00:00+09:00'),[misleading]);
assert.ok(!noModel.some(x=>x.sourceId==='public:jbl:airpump-installation-noise'));
console.log('AQUA_G3_PREVIOUS_USER_VERIFIED_SOURCE_CONTEXT_BRIDGE_PASS');
