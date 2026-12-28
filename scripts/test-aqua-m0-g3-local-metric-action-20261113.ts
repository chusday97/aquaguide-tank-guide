import assert from 'node:assert/strict';
import {classifyAquaClaimEvidence} from './aqua-rag-m0-claim-evidence-tier';
import {reviewAquaUnverifiedCausalClaim} from './aqua-rag-m0-causal-claim-review';
import {evaluateSinglepassSourceGap} from './aqua-rag-m0-singlepass-source-gap';
const question='这些鱼只有傍晚会靠近浮萍下方，白天会分散活动，接下来重点观察什么？';
const speculative='可能与趋凉或浮萍处微环境溶氧较高有关';
const evidence=classifyAquaClaimEvidence({question,claim:speculative,
 condition:'如果傍晚水温下降且溶氧增加',
 readOnlyCheck:'比较早晚同一位置的水面波动和鱼群密度变化'});
assert.notEqual(evidence.tier,'general_possibility',
 'Unmeasured locally HIGHER oxygen must not be authorized by the word 可能');
const reviewed=reviewAquaUnverifiedCausalClaim({question,claim:speculative,
 condition:'如果傍晚水温下降且溶氧增加',
 readOnlyCheck:'比较早晚同一位置的水面波动和鱼群密度变化'});
assert.notEqual(reviewed.decision,'allow_unverified_hypothesis');
for(const q of ['鱼缸里的气泡石偶发嗡鸣，出气量基本不变','过滤桶轻微嗡鸣，出水仍正常']){
 const possibility='可能与环境声音或外部水流变化有关';
 const raw={questionAnchor:q,
  directAnswer:'目前不能凭单一嗡鸣确定内部故障原因。',
  possibilities:[{situation:'如果声音只在某些运行状态出现',
   possibility,whatToCheck:'观察不同气泵功率或阀门开度下的声音变化'},
   {situation:'如果声响有时出现有时消失',
    possibility:'可能与周围环境声响变化有关',whatToCheck:'记录正常运行时声音出现的时间'}],
  nextCheck:'观察不同气泵功率或阀门开度下的声音变化',followUp:null};
 const answer=evaluateSinglepassSourceGap(JSON.stringify(raw),q,
  {task:'cause',subjectQuote:q,target:q,searchTerms:[]},
  {enforcePostProjectionFocus:true});
 assert.doesNotMatch(answer.answer??'',/不同气泵功率或阀门开度/u,
  'Read-only observation must not secretly require a device-control experiment');
}
const normal=classifyAquaClaimEvidence({question:'鱼群黄昏聚在植物附近，白天分散',claim:'可能与光照变化或寻找遮蔽处有关',
 condition:'如果白天明亮而黄昏变暗',readOnlyCheck:'记录自然昼夜变化中鱼群靠近水草的位置'});
assert.equal(normal.tier,'general_possibility',
 'The negative rules must not broadly ban natural light/behavior observation');
console.log('AQUA_G3_UNMEASURED_LOCAL_METRIC_AND_HIDDEN_CONTROL_PASS');
