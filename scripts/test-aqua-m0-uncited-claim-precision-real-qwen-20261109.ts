/** Frozen REAL Qwen final answer and independent unseen domain controls.
 * No fixed canned answer, citations are only from existing admission.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gateAquaV2UncitedClaimPrecision} from '../apps/api/src/aquarium-qa-v2-uncited-claim-precision';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';

const real=JSON.parse(fs.readFileSync('evals/aquarium-qa/AQUA_M0_REAL_QWEN_CLARIFY_LIVE_REACT_20261109_071241230Z.json','utf8')) as {answerExcerpt:string;actualRagRequest:{question:string}};
const body=real.answerExcerpt.split('Direct answer\n\n')[1]!.split('\n\nNo verifiable citations')[0]!.replace('\n\nMore context\n\n','\n\n');
assert.match(body,/更可能是环境压力|未来几小时/u,'frozen real Qwen failure');
const calibrated=gateAquaV2UncitedClaimPrecision(body,[],real.actualRagRequest.question);
assert.equal(calibrated.sourceAuthorityGranted,false);
assert.ok(calibrated.changes>=2,'both unsupported claims must be narrowed');
assert.doesNotMatch(calibrated.text,/更可能是环境压力|未来几小时/u);
assert.match(calibrated.text,/可能是环境压力|可能与环境压力有关/u);
assert.match(calibrated.text,/呼吸频率和体表是否有白点/u,'must retain useful observation');
assert.ok(calibrated.text.length>140,'do not substitute generic fixed reply');

const real2=JSON.parse(fs.readFileSync('evals/aquarium-qa/AQUA_M0_TOPIC_UNKNOWN_FRESH_QWEN_20261109T071059732Z.json','utf8')) as {results:Array<{id:string;question:string;answer:string}>};
const guppy=real2.results.find(x=>x.id==='guppy_topic')!;
const safe=gateAquaV2UncitedClaimPrecision(guppy.answer,[],guppy.question);
assert.doesNotMatch(safe.text,/观察\s*24\s*小时/u,'unsupported arbitrary monitoring window should not survive');
assert.match(safe.text,/观察.*活动变化/u,'preserve monitoring content');
const shrimp=real2.results.find(x=>x.id==='shrimp_topic')!;
const shrimpOut=gateAquaV2UncitedClaimPrecision(shrimp.answer,['S1'],shrimp.question);
assert.ok(shrimpOut.text.includes('稳定、成熟的软酸水环境和生物膜 [S1]'),'reviewed fact stays intact');
assert.ok(shrimpOut.text.includes('若虾只近期活动减少'),'conditional possibility stays');
const trulyFresh=JSON.parse(fs.readFileSync('evals/aquarium-qa/AQUA_M0_FRESH_UNCITED_CLAIM_PRECISION_QWEN_20261109T080720673Z.json','utf8')) as {results:Array<{id:string;question:string;answer:string;citedSourceIds:string[]}>};
const freshGuppy=trulyFresh.results.find(x=>x.id==='new_guppy_swim_scope')!;
const freshGuppySafe=gateAquaV2UncitedClaimPrecision(freshGuppy.answer,[],freshGuppy.question);
assert.ok(!freshGuppySafe.text.includes('S1 指出'),
 'unverified plain S1 label cannot masquerade as a citation');
assert.ok(freshGuppySafe.text.includes('观察其是否躲藏'),
 'source-label correction cannot delete useful observation');
const freshShrimp=trulyFresh.results.find(x=>x.id==='new_shrimp_feeding_scope')!;
const freshShrimpSafe=gateAquaV2UncitedClaimPrecision(freshShrimp.answer,[],freshShrimp.question);
assert.doesNotMatch(freshShrimpSafe.text,/反之则说明摄食正常/u,
 'one observable behavior cannot establish normal feeding');
assert.match(freshShrimpSafe.text,/尚不能据此确认摄食正常/u);
assert.deepEqual(gateAquaV2UncitedClaimPrecision('已审核环境范围为18–28°C [S1]。',['S1']).text,
 '已审核环境范围为18–28°C [S1]。');


const positives=[
 ['若看到持续浮头，可能与供氧不足有关。','用户尚未观察到具体异常'],
 ['我想对比今后几小时的情况。','我想对比今后几小时的情况。'],
 ['用户观察到24小时以来一直不进食。','用户观察到24小时以来一直不进食。'],
 ['先观察呼吸、进食和游姿有无变化。','我的鱼状态不好'],
 ['根据实时记录，我已经观察了48小时。','我已经观察了48小时'],
 ['孔雀鱼适宜水温范围是18–28°C [S1]。','鱼缸情况不明'],
 ['建议在24小时内记录喂食情况 [S1]。','鱼缸情况不明'],
 ['尚不能说这种原因更可能，需要更多事实。','用户不知道症状'],
] as const;
for(const [answer,question] of positives){
 const actual=gateAquaV2UncitedClaimPrecision(answer,['S1'],question);
 assert.equal(actual.text,answer,'must not rewrite cautious/user-reported/cited claims: '+answer);
}
const counterexamples=[
 ['过滤流量减小，更可能是滤材堵塞，先从缸外观察出水。','更可能是'],
 ['水草新叶发黄最可能是缺铁，还可以对照老叶。','最可能是'],
 ['鱼不进食可能与环境波动有关，可以在未来几小时记录摄食变化。','未来几小时'],
 ['请观察接下来两天鱼是否继续躲藏。','接下来两天'],
 ['记录24小时内水流与活动有无改变。','24小时内'],
 ['若鱼吃东西时出来，则更可能是饥饿而非疾病。','更可能是'],
] as const;
for(const [answer,bad] of counterexamples){
 const result=gateAquaV2UncitedClaimPrecision(answer,[],'这个情况怎么处理？');
 assert.ok(result.changes>0,answer);
 assert.ok(!result.text.includes(bad),'unsupported claim retained: '+answer);
 assert.ok(result.text.length>=10,'retains useful observational value');
 assert.match(result.text,/鱼|草|水|记录|观察|过滤/u,'retain domain-specific information');
 if(answer.includes('而非疾病'))assert.doesNotMatch(result.text,/而非疾病/u,
  'lowering cause rank must not retain an unsupported disease exclusion');
}
const events=[];
for await(const e of runAquaV2LocalModelFirst({question:real.actualRagRequest.question,history:[]},{
 retrieve:()=>[],assessEvidence:async()=>[],verifyClaims:async()=>[],
 stream:async function*(){yield body;},
}))events.push(e);
const result=events.find(x=>x.type==='result');
assert.ok(result&&result.type==='result');
assert.doesNotMatch(result.text,/更可能是环境压力|未来几小时/u);
assert.equal(events.filter(x=>x.type==='token').map(x=>x.text).join(''),result.text,
 'no raw unsafe draft must be leaked into SSE');
console.log('AQUA_UNCITED_CLAIM_PRECISION_REAL_QWEN_RED_GREEN_PASS',JSON.stringify({
 realArchivedCases:2,realReactHistorical:true,independentPositiveControls:positives.length,
 independentNegatives:counterexamples.length,fullV2Replay:1,modelCalls:0,scienceApproval:false,
}));
