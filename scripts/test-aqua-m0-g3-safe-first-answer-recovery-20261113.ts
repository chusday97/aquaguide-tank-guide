import assert from 'node:assert/strict';
import {evaluateScopedSourceGap} from './aqua-rag-m0-three-scope';
const question='鱼缸里的气泵工作时声音忽大忽小，气泡数量却基本不变，可能是什么原因？';
const intent={task:'cause' as const,subjectQuote:question,target:question,searchTerms:[]};
const real= {
 questionAnchor:'鱼缸里的气泵工作时声音忽大忽小，气泡数量却基本不变',
 generalExplanation:'气泵声音波动但出泡稳定，可能与内部气流通道存在轻微阻力变化或电机负载微调有关，具体原因需结合现场情况判断。',
 cannotConclude:'不能仅凭本轮描述确认当前鱼缸的具体成因、健康状况、设备故障部件或繁殖结果。',
 nextCheck:'观察气泵运行时的声音变化是否与气泡变化一致',
 followUp:null,
 possibilities:[
  {situation:'如果气泵放置位置不平或有异物接触外壳',
   possibility:'声音忽大忽小可能与安装不稳导致的共振或外部接触干扰有关',
   whatToCheck:'观察气泵底部是否平稳，比较周围是否有物体触碰机身'},
  {situation:'如果进气管路有弯折或滤材遮挡',
   possibility:'现象可能与进气不畅引起的内部气流脉动有关',
   whatToCheck:'记录进气管路走向，观察管口是否有杂物堆积'},
 ]};
const safe=evaluateScopedSourceGap(JSON.stringify(real),question,intent,{enforcePostProjectionFocus:true});
assert.equal(safe.accepted,true,JSON.stringify(safe));
assert.ok(safe.answer&&safe.answer.length>=55,'the user must get a useful first answer');
assert.match(safe.answer!,/气泵|声音/u);
assert.match(safe.answer!,/观察|记录|比较/u);
assert.doesNotMatch(safe.answer!,/电机负载|内部气流|共振|内部气流脉动/u);
assert.doesNotMatch(safe.answer!,/拆卸|断电|关泵|关闭气泵/u);
assert.equal(safe.scopeAudit.verifiedSourcesAdmitted,0);
assert.equal(safe.scopeAudit.claimDecisions?.[0].decision,'requires_verified_source');

const unsafe={...real,possibilities:[{situation:'如果要验证内部故障',
 possibility:'可能与内部电路有关',
 whatToCheck:'观察关闭气泵并拆开外壳后的内部线圈'}],
 nextCheck:'观察关闭气泵并拆开外壳后的内部线圈'};
const withheld=evaluateScopedSourceGap(JSON.stringify(unsafe),question,intent,{enforcePostProjectionFocus:true});
assert.equal(withheld.accepted,false,'no read-only evidence must remain a hold, not a fabricated answer');

const drift={...real,possibilities:[],nextCheck:'观察鱼鳍是否有腐烂病变'};
const drifted=evaluateScopedSourceGap(JSON.stringify(drift),question,intent,{enforcePostProjectionFocus:true});
assert.equal(drifted.accepted,false,'equipment questions must not pivot into unreported fish disease');
console.log('AQUA_G3_FIRST_ANSWER_READ_ONLY_RECOVERY_SOURCELESS_PASS');
