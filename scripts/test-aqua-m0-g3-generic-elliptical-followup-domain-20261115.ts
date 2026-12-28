/** A truly elliptical aquarium follow-up must inherit the PREVIOUS USER
 * topic, not model-written facts. Also block explicit unrelated topic switch.
 */
import assert from 'node:assert/strict';
import {routeTypedConversationTopic,isAquaGroundedDocumentContinuation} from './aqua-rag-m0-typed-runner';
import {isAquaG3ReasonUpdateIntent} from './aqua-rag-m0-cross-turn-evidence';
const previous='一株刚放进缸里的水草，老叶片越来越透明，但还长嫩芽，这是什么情况？';
const history=[
 {role:'user' as const,content:previous},
 {role:'assistant' as const,content:'只解释通用知识，不把水草症状作为已证实缺肥。'}
];
for(const question of [
 '补充：新长的芽还是绿色，变透明的主要是旧叶。这样能确定是缺肥了吗？',
 '补充：旧叶还是透明的，新芽仍然在长。'
]){
 const r=routeTypedConversationTopic(question,history);
 assert.equal(r.outOfScope,false,'same USER observation with one strong repeated term must retain aquarium context');
 assert.equal(r.effectiveDomain,'aquarium');
}
for(const question of [
 '补充：今天准备投资股票和基金，可以推荐吗？',
 '补充：网页上我想设计一个透明按钮，怎么做？',
 '补充：想让我朋友帮忙写封邮件'
]){
 const r=routeTypedConversationTopic(question,history);
 assert.equal(r.outOfScope,true,'a new unrelated topic must not borrow aquarium source/authority');
}
const noAquariumUser=[
 {role:'user' as const,content:'我要制作一个网页按钮'},
 {role:'assistant' as const,content:'我鱼缸里的水草叶片发黄，是营养不足'}
];
assert.equal(routeTypedConversationTopic('补充：叶片还是透明的',noAquariumUser).outOfScope,true,
 'assistant content cannot invent previous USER aquarium topic');

// A multi-turn correction must preserve the aquarium DOMAIN from a connected
// sequence of USER observations even when an intermediate follow-up omitted
// "fish/tank". Do not inherit assistant prose or old source permission.
const deviceOriginal='鱼缸气泵放在柜子内，运行时会轻微晃动，偶尔碰到柜壁发出敲击声，这可能是什么原因？';
const deviceUpdate='补充：我看到机身运行时轻轻移动，敲击声和它碰到柜壁的时刻一致，这更支持还是削弱刚才的外部碰撞解释？';
const deviceCorrection='补充更正：我重新观察发现气泵其实没有碰到柜壁，只是声音从柜子里传来，这能直接排除外部碰撞吗？';
const deviceHistory=[
 {role:'user' as const,content:deviceOriginal},
 {role:'assistant' as const,content:'原文支持振动可能引起撞击，但不能确诊本缸。'},
 {role:'user' as const,content:deviceUpdate},
 {role:'assistant' as const,content:'你报告的现象与一般关系相容；个体仍未确定。'}
];
const corrected=routeTypedConversationTopic(deviceCorrection,deviceHistory);
assert.equal(corrected.outOfScope,false,'USER correction must reach aquarium chain rather than out-of-scope');
assert.equal(corrected.effectiveDomain,'aquarium');
assert.ok(['user_observation_topic_continuity','aquarium_or_grounded_followup']
 .includes(corrected.reason),
 'a directly recognized keeper device is valid without borrowing the preceding USER topic');
const interrupted=[
 deviceHistory[0],deviceHistory[1],
 {role:'user' as const,content:'补充：我还在制作一个网页里的透明按钮'},
 {role:'assistant' as const,content:'这是网页设计，不是鱼缸。'}
];
assert.equal(routeTypedConversationTopic('补充：透明按钮还要怎么设计',interrupted).outOfScope,true,
 'an intervening independent web UI topic cannot inherit the aquarium anchor');
const assistantOnlyBridge=[
 {role:'user' as const,content:'我想设计网页里的气泵仪表盘'},
 {role:'assistant' as const,content:deviceOriginal},
 {role:'user' as const,content:deviceUpdate},
 {role:'assistant' as const,content:deviceHistory[3].content}
];
const assistantOnlyEllipticalCorrection='补充更正：我重新观察发现其实没有碰到柜壁，只是声音从柜子里传来，这能直接排除之前的解释吗？';
assert.equal(routeTypedConversationTopic(assistantOnlyEllipticalCorrection,assistantOnlyBridge).outOfScope,true,
 'assistant utterances cannot fabricate an aquarium anchor for an otherwise domain-ambiguous USER correction');
assert.equal(routeTypedConversationTopic(
 '补充：今天准备投资股票和基金，可以推荐吗？',deviceHistory).outOfScope,true,
 'explicit subject switches must stop continuity even with a real aquarium history');
assert.equal(isAquaG3ReasonUpdateIntent(deviceCorrection),true,
 'an explicitly corrected USER observation asking whether it rules out prior source mechanism must re-enter source-ledger independent comparison');
assert.equal(isAquaG3ReasonUpdateIntent('补充：我重新核对，条件其实没有发生；这能排除吗？'),true);
assert.equal(isAquaG3ReasonUpdateIntent('补充：我重新核对了运动手表数据，想生成图表'),false,
 'a generic correction with no cause/decision request is not a source-evidence comparison');
// P0 BLIND React reproduced: “缸中的水生植物” is an explicit aquarium
// location even without the exact literal 鱼缸/水草. The followup shares
// plant anatomy with the previous USER and must not become off-topic.
const locativePlantFirst='我缸中的一株植物有几片旧叶在叶柄靠近根茎的地方松动脱落，但还有直立新叶。这是为什么？';
const locativePlantFollow='补充：只有连接根茎的旧叶叶柄附近松脱，新叶还是直立。这个新观察更支持哪种解释？';
const locativeHistory=[{role:'user' as const,content:locativePlantFirst},
 {role:'assistant' as const,content:'来源尚未证明全部机制，不能诊断。'}];
const rootRoute=routeTypedConversationTopic(locativePlantFirst,[]);
assert.equal(rootRoute.effectiveDomain,'aquarium',
 'explicit tank location + aquatic plant anatomy should keep domain without preselected species');
const continuationRoute=routeTypedConversationTopic(locativePlantFollow,locativeHistory);
assert.equal(continuationRoute.effectiveDomain,'aquarium',
 'new genuine plant petiole/rhizome USER observation must not be rejected');
assert.equal(continuationRoute.outOfScope,false);
for(const unrelated of ['缸中一片叶子可以做菜吗？我想要烹饪食谱',
 '补充：缸内的透明网页按钮应该怎么编程？']){
 assert.equal(routeTypedConversationTopic(unrelated,locativeHistory).outOfScope,true,
  'explicit unrelated domain must remain out of scope');
}
assert.equal(routeTypedConversationTopic('补充：新叶还是直立',[
 {role:'user',content:'我想设计一个网页'},
 {role:'assistant',content:locativePlantFirst}
]).outOfScope,true,'assistant prose cannot confer aquarium context');
// A genuine USER anaphora to reviewed aquarium aggression must retain its
// DOMAIN in the local G3 evidence chain, not inherit unsafe action permission.
const reviewedAggressionFirst='新合缸的两条小鱼会追着彼此跑，但追一阵就停下，随后还能各自游开。这算持续攻击吗？';
const reviewedAggressionFollow='补充：今天其中一条几次追咬另一条，后者一直躲到角落，不再主动出来。风险判断有什么改变？';
const aggressionHistory=[
 {role:'user' as const,content:reviewedAggressionFirst},
 {role:'assistant' as const,content:'来源只能说明持续攻击条件，不能签发隔离操作。'},
];
const aggressionRouted=routeTypedConversationTopic(reviewedAggressionFollow,aggressionHistory);
assert.equal(isAquaGroundedDocumentContinuation(reviewedAggressionFollow,aggressionHistory,aggressionRouted),true,
 'actual prior USER fish behavior plus explicit anaphora keeps the G3 source route');
assert.equal(isAquaGroundedDocumentContinuation('补充：今天投资股票和基金怎么样？',aggressionHistory,
 routeTypedConversationTopic('补充：今天投资股票和基金怎么样？',aggressionHistory)),false,
 'unrelated domain must remain excluded');
assert.equal(isAquaGroundedDocumentContinuation(reviewedAggressionFollow,[
 {role:'user',content:'我想做个网页里的动物动画'},
 {role:'assistant',content:reviewedAggressionFirst},
],routeTypedConversationTopic(reviewedAggressionFollow,[
 {role:'user',content:'我想做个网页里的动物动画'},
 {role:'assistant',content:reviewedAggressionFirst},
])),false,'assistant narration cannot provide the original USER fish identity');
console.log('AQUA_G3_GENERIC_ELLIPTICAL_USER_HISTORY_AQUARIUM_ROUTE_PASS');
