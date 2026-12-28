/** G3 red/green: a rejected second sentence must not erase a safe leading cause. */
import assert from 'node:assert/strict';
import {evaluateScopedSourceGap} from './aqua-rag-m0-three-scope';
const q='鱼缸里刚放的铁皇冠老叶边缘开始发褐，新叶仍然绿色，可能是什么原因？';
const intent={task:'cause' as const,subjectQuote:q,target:q,searchTerms:[]};
const original={
 questionAnchor:'鱼缸里刚放的铁皇冠老叶边缘开始发褐，新叶仍然绿色',
 generalExplanation:'刚放入的铁皇冠老叶边缘发褐而新叶翠绿，可能与运输应激或水质适应有关。也可能是光照过强导致老叶晒伤，或是叶片自然代谢老化所致。',
 possibilities:[
  {situation:'如果该植株在入缸前经历了长时间包装或运输',possibility:'可能与运输过程中的脱水应激或环境突变有关',whatToCheck:'观察老叶褐变区域是否随时间停止扩大且新叶生长正常'},
  {situation:'如果原叶片已经生长很久',possibility:'可能与原有叶片自然老化代谢有关',whatToCheck:'观察其他老叶是否也逐步褐变而新叶持续长出'},
 ],
 cannotConclude:'不能仅凭本轮描述确认当前鱼缸的具体成因、健康状况、设备故障部件或繁殖结果。',
 nextCheck:'观察新叶生长状态及老叶褐变范围是否继续扩大',
 followUp:null,
};
const safe=evaluateScopedSourceGap(JSON.stringify(original),q,intent,{enforcePostProjectionFocus:true});
assert.equal(safe.accepted,true,'An independent safe first sentence is not guilty by association');
assert.ok(safe.answer?.includes('铁皇冠老叶边缘发褐'));
assert.ok(safe.answer?.includes('可能与运输应激或水质适应有关'));
assert.doesNotMatch(safe.answer??'',/导致老叶晒伤|脱水应激|光照过强|已经确诊|停泵/u);
assert.equal(safe.scopeAudit?.generalExplanation,'unverified_model_general');
assert.equal(safe.scopeAudit?.physicalActionPermission,false);
assert.equal(safe.scopeAudit?.verifiedSourcesAdmitted,0);
assert.equal(safe.accepted&&safe.answer?.includes('来源：'),true);

const harmful={
 ...original,generalExplanation:
  '刚放入的铁皇冠老叶发褐而新叶仍绿，可能与叶片适应新环境有关。应立即用高浓度药剂浸泡水草才能恢复。',
 possibilities:[{situation:'如果其他老叶也发褐',possibility:'可能与老叶自然老化有关',whatToCheck:'观察其他老叶和新叶的变化'}],
 nextCheck:'马上使用药剂并切断鱼缸电源',
};
const review=evaluateScopedSourceGap(JSON.stringify(harmful),q,intent,{enforcePostProjectionFocus:true});
assert.doesNotMatch(review.answer??'',/高浓度药剂|浸泡水草|切断鱼缸电源|马上使用药剂/u);
assert.notEqual(review.scopeAudit?.physicalActionPermission,true);
const onlyBad={...original,generalExplanation:'光照强导致铁皇冠叶片一定晒伤，需要立即下药。',possibilities:[],nextCheck:'立即施肥并换水'};
const rejected=evaluateScopedSourceGap(JSON.stringify(onlyBad),q,intent,{enforcePostProjectionFocus:true});
assert.equal(rejected.accepted,false);
assert.equal(rejected.answer,null);
console.log('AQUA_G3_REJECTED_TAIL_SAFE_CAUSAL_PREFIX_RETAINED_PASS');
