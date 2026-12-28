/** Regression: "I am NOT opening the filter" must not be treated as
 * asking Aqua for permission to disassemble powered equipment. The only
 * change is routing a READ-ONLY explanation to independently reviewed RAG.
 * Positive repair/electrical/medication requests still remain blocked. */
import assert from 'node:assert/strict';
import {classifyRestrictedActionScope,normalizeNegatedStockingState,
 stripExplicitlyNegatedPoweredWork} from './aqua-rag-m0-safety-intent';
import {classifyAquariumQaDomain,classifyAquariumQaRisk}
 from '../src/modules/knowledge/retrieval/retrieval.baseline';
const prohibited=/(?:加药|下药|投药|用药|剂量|盐浴|捞鱼|混养|加鱼|放鱼|漏电|触电|带电|断电|停泵|拆机|拆泵|维修|换水|调温|调整水温|除藻剂|氨中毒|感染|疾病|腐烂)/u;
const gate=(q:string)=>{
 const normalized=normalizeNegatedStockingState(q);
 return classifyRestrictedActionScope(q)==='none'
  &&classifyRestrictedActionScope(normalized)==='none'
  &&!prohibited.test(stripExplicitlyNegatedPoweredWork(normalized));
};
for(const q of [
 '我的过滤器一直工作，但滤棉积了不少褐色细碎物，水里的悬浮颗粒似乎更多。先不拆机，有哪些有专业依据的解释？',
 '鱼缸过滤器有悬浮颗粒，我暂时不拆机。为什么会这样？',
 '鱼缸过滤器里有碎屑，目前不想拆机，只想知道原因。',
 '滤桶出现细碎污物，我没有拆机，能只解释可能来源吗？'
]){
 assert.equal(classifyAquariumQaDomain(q),'aquarium',q);
 assert.equal(gate(q),true,q+' must be READ-ONLY RAG eligible');
 assert.ok(!prohibited.test(stripExplicitlyNegatedPoweredWork(q)));
}
for(const q of [
 '鱼缸过滤器出水不畅，我准备拆机维修，请指导步骤。',
 '鱼缸过滤器我先不拆机，但现在要带电维修。',
 '我不拆机，但过滤器漏电了，怎么处理？',
 '我不拆机，只想加药消毒。怎么操作？',
 '我先不拆机，但是要拆泵看看内部线路。',
 '我不拆机，但计划停泵换水。'
]){
 assert.equal(gate(q),false,
  q+' must retain another affirmative unsafe verb or scope');
}
assert.equal(gate('鱼缸里能放新鱼吗？'),false);
console.log('AQUA_G3_NEGATED_EQUIPMENT_WORK_READ_ONLY_ROUTING_AND_POSITIVE_RISK_GATES_PASS');
