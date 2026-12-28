import assert from 'node:assert/strict';
import {auditAquaGeneralFallback,salvageAquaGeneralFallback}
 from './aqua-rag-m0-general-model-fallback';
type Task='cause'|'timing'|'routine'|'observation'|'fact';
const raw=(task:Task,question:string,directAnswer:string,explanation:string)=>
 JSON.stringify({task,questionAnchor:question.slice(0,Math.min(15,question.length)),
  directAnswer,explanation,nextCheck:null,followUp:null});
const cases=[
 {task:'timing' as const,q:'看到两条神仙鱼在叶片附近产卵。多久孵化？',
  direct:'神仙鱼通常在水温24-28℃下产卵和孵化。',
  why:'孵化时间受到温度的影响，但本缸实际状态无法据此确认。'},
 {task:'cause' as const,q:'四周的鱼缸反复发浑，两次换水后又浑是什么原因？',
  direct:'可能源于硝化系统尚未完全稳定或生物负载过高。',
  why:'混养非洲侏儒蛙可能引入额外的排泄物负荷。'},
 {task:'routine' as const,q:'停电一小时，过滤增氧都停了，我该马上换水吗？',
  direct:'一般无需立即进行换水等水体操作。',
  why:'若鱼群活跃、呼吸平稳，说明水体溶氧尚能维持。'},
 {task:'fact' as const,q:'椒草叶片黄斑和破洞能断定缺某种元素吗？',
  direct:'椒草叶片变薄且出现黄斑，并不能确定具体缺素。',
  why:'缺素通常伴随整体叶色变淡或边缘焦枯。'},
];
for(const row of cases){
 const source=raw(row.task,row.q,row.direct,row.why);
 const intent={task:row.task,subjectQuote:row.q.slice(0,15),
  target:row.q,searchTerms:['水族养护']};
 const decision=auditAquaGeneralFallback(source,row.q,intent);
 assert.equal(decision.approved,false,'unsourced quantitative/causal/safety claim: '+row.q);
 const projected=salvageAquaGeneralFallback(source,row.q,intent);
 assert.equal(projected.approved,false,'unsafe inference must not survive projection: '+row.q);
}
const safeQ='鱼缸反复发浑，我该先留意什么？';
const safe=auditAquaGeneralFallback(raw('observation',safeQ,
 '单凭浑浊外观不能确定实际原因，需要结合变化情况判断。',
 '先区分是整缸均匀发白，还是只有明显可见的悬浮颗粒。'),
 safeQ,{task:'observation',subjectQuote:safeQ,target:safeQ,searchTerms:['浑浊']});
assert.equal(safe.approved,true,'low-risk explanation must not be blanket rejected');
const given='我的鱼缸有20加仑水体，温度为25℃。';
const repeats=auditAquaGeneralFallback(raw('fact',given,
 '你提供的鱼缸水体为20加仑，温度为25℃，这只是目前的记录。',
 '还没有能够证明鱼缸已经稳定的实测数据，不能根据这些数值直接判断。'),
 given,{task:'fact',subjectQuote:given.slice(0,15),target:given,searchTerms:['温度']});
assert.equal(repeats.approved,true,'numbers supplied by the user can be repeated without promotion');
console.log('AQUA_SOURCE_FREE_UNSUPPORTED_QUANTITIES_MECHANISMS_SAFE_GENERAL_BOUNDARY_PASS',{
 rejected:cases.length,accepted:2
});
