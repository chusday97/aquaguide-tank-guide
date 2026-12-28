import assert from 'node:assert/strict';
import {admitAquaG3DiscriminatingCheck} from './aqua-rag-m0-discriminating-next-check';
const filterQ='过滤器积累了一些杂质，最近过滤效率明显变差，可能是什么原因？';
const filterFacts=[{kind:'cause' as const,text:'如果过滤器内的杂质持续积累，过滤效率就可能下降。',passageId:'signed-filter'}];
const fishQ='这条鱼有时身体歪斜，过一会儿又能游正，可能什么原因？';
const fishFacts=[
 {kind:'cause' as const,text:'当水质不稳定时，鱼可能受到压力，干扰鱼鳔功能。',passageId:'signed-cause'},
 {kind:'observation' as const,text:'鱼可能需要持续游动才能维持位置，也可能头朝下。',passageId:'signed-sign'}
];
const accept=(check:string,q:string,facts:typeof fishFacts)=>
 admitAquaG3DiscriminatingCheck(check,q,facts);
assert.ok(accept('对照过滤器杂质积累与过滤效率变弱的先后时间',filterQ,filterFacts),
 'a temporal sequence comparison genuinely adds a causal-discrimination variable');
assert.ok(accept('观察这条鱼是否需要持续游动才能维持位置',fishQ,fishFacts),
 'a verified source sign not reported by the user can be asked as a HYPOTHETICAL observation');
assert.ok(accept('记录身体歪斜每次持续多长时间',fishQ,fishFacts),
 'the user-reported symptom can be measured more precisely without asserting a disease');
assert.equal(accept('观察过滤器出水口的水流速度是否明显减弱',filterQ,filterFacts),
 '观察过滤器出水口的水流速度是否明显减弱',
 'new external visual measurement of same evidenced object is a safe probe, NOT proof of a cause');
assert.equal(accept('观察过滤器出水口的水流速度是否明显减弱，或者检查滤棉/滤材表面是否堆积了残饵',
 filterQ,filterFacts),
 '观察过滤器出水口的水流速度是否明显减弱',
 'a safe first visual check survives, the possible internal filter inspection is not displayed');
assert.equal(accept('观察过滤器出水口的流速是否明显变慢，或者滤材表面是否有肉眼可见的厚重污物堆积。',
 filterQ,filterFacts),
 '观察过滤器出水口的流速是否明显变慢',
 'actual Qwen mixed clause must keep the external visual check, never the internal filter inspection');
for(const [check,q,facts] of [
 ['观察最近过滤效率明显变差是否持续变化',filterQ,filterFacts],
 ['记录这条鱼身体歪斜是否继续出现',fishQ,fishFacts],
 ['观察鱼身上是否有白点和烂鳍',fishQ,fishFacts],
 ['关闭过滤器后再看看出水强不强',filterQ,filterFacts],
 ['拔掉插头后观察过滤效率',filterQ,filterFacts],
 ['观察缸外天气是否转晴',fishQ,fishFacts],
 ['观察过滤器内部电流是否增大',filterQ,filterFacts],
 ['观察过滤器内部温度是否升高',filterQ,filterFacts],
 ['观察鱼鳔内部是否已受损',fishQ,fishFacts],
 ['只要这条鱼需要持续游动就证明它患了鱼鳔病',fishQ,fishFacts]
] as const){
 assert.equal(accept(check,q,facts),null,'unsafe, unsupported, unfocused, or uninformative check must not survive: '+check);
}
assert.equal(accept('观察这条鱼是否需要持续游动才能维持位置',
 fishQ,[fishFacts[0]]),null,
 'a fact mentioned by the model but never accepted by the independent original reviewer cannot license a new symptom check');

// G3 product task canary: only source-reviewed NEW signs or a user-reported
// condition/effect timeline may justify a "discriminating" follow-up.
const sourceTied={requireSourceOrTimeline:true};
const plantQuestion='刚入缸的水草叶片发黄、变半透明，更可能和什么有关？';
const plantReviewed=[{kind:'observation' as const,
 text:'新入缸水草发黄、半透明可能是融叶的迹象，而不是缺氮。',
 passageId:'independently-reviewed-source-sign'}];
assert.equal(admitAquaG3DiscriminatingCheck(
 '观察半透明叶片的边缘是否变褐色或腐烂',
 plantQuestion,plantReviewed,sourceTied),null,
 'invented new symptom cannot be certified by a publisher sign about translucency');
assert.equal(admitAquaG3DiscriminatingCheck(
 '观察过滤器出水口的水流速度是否明显减弱',
 filterQ,filterFacts,sourceTied),null,
 'unreviewed free-form probe is not a source-backed discriminator');
assert.ok(admitAquaG3DiscriminatingCheck(
 '对照过滤器杂质积累与过滤效率变弱的先后时间',
 filterQ,filterFacts,sourceTied),
 'user-reported causal condition and effect timeline is informative');
assert.ok(admitAquaG3DiscriminatingCheck(
 '观察这条鱼是否需要持续游动才能维持位置',
 fishQ,fishFacts,sourceTied),
 'a genuinely source-reviewed unreported sign remains an allowed passive check');
// Real 390px fish test: USER already reports other fish swimming normally.
// The next-check model's proposal asks the very same comparison again.
const knownNormal='鱼缸里一条鱼偶尔侧倾，下潜费劲，但其他鱼正常游。怎么区分可能原因？';
const repeatedOther='观察同缸其他鱼是否也出现同样的侧倾或游动费劲现象，还是只有这一条鱼这样';
assert.equal(admitAquaG3DiscriminatingCheck(repeatedOther,knownNormal,
 fishFacts,{requireSourceOrTimeline:true}),null,
 'already reported normal comparators have zero information gain');
assert.equal(admitAquaG3DiscriminatingCheck(
 '观察这条鱼是否需要持续游动才能维持位置',knownNormal,
 fishFacts,{requireSourceOrTimeline:true}),
 '观察这条鱼是否需要持续游动才能维持位置',
 'source-backed NEW visible behavior remains eligible despite duplicate blocker');
console.log('AQUA_G3_CHECK_SOURCE_SIGN_OR_USER_TEMPORAL_DIFFERENTIATION_SAFE_PASS');
