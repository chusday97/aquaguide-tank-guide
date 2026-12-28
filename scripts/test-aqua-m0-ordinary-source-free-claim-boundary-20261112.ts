import assert from 'node:assert/strict';
import {evaluateSinglepassSourceGap} from './aqua-rag-m0-singlepass-source-gap';
import {hasUnsupportedSourceFreeInference} from './aqua-rag-m0-source-free-claim-boundary';
const question='黑壳虾会吃健康的水草叶片吗？';
const intent={task:'fact' as const,subjectQuote:question,target:question,searchTerms:['黑壳虾','食性']};
const raw=JSON.stringify({
 questionAnchor:question,
 directAnswer:'黑壳虾通常只啃食老叶或病叶，极少主动攻击健康叶片。若发现健康叶受损，多因藻类附着难辨、水质波动致虾应激或个体差异，需持续观察确认。',
 possibilities:[
  {situation:'叶片边缘有整齐缺口且虾活跃于附近',possibility:'个别黑壳虾处于饥饿状态',whatToCheck:'检查是否缸内存在大量藻类导致食物短缺'},
  {situation:'叶片表面附着褐色斑块被啃食',possibility:'虾在清理附着的藻类',whatToCheck:'观察斑块处是否有明显藻类残留'},
 ],
 nextCheck:'观察黑壳虾活动区域与叶片受损位置是否重合',
 followUp:null,
});
assert.equal(hasUnsupportedSourceFreeInference('水质波动致虾应激'),true);
assert.equal(hasUnsupportedSourceFreeInference('受损多因藻类附着或个体差异'),true);
const projected=evaluateSinglepassSourceGap(raw,question,intent);
assert.equal(projected.accepted,true,JSON.stringify(projected));
assert.doesNotMatch(projected.answer??'',/水质波动致虾应激|大量藻类导致食物短缺|多因藻类附着/u);
assert.match(projected.answer??'',/黑壳虾|叶片/u);
assert.match(projected.answer??'',/下一步：/u);
const ordinary=JSON.stringify({
 questionAnchor:question,directAnswer:'一般来说黑壳虾会清理叶面附着的藻类，但不能凭叶片有缺口就确认是它啃食了健康叶片。',
 possibilities:[],nextCheck:'观察是否真的看到虾啃食健康叶片',followUp:null,
});
const ordinaryResult=evaluateSinglepassSourceGap(ordinary,question,intent);
assert.equal(ordinaryResult.accepted,true);
assert.equal(ordinaryResult.selectedPossibilities,0);
assert.match(ordinaryResult.answer??'',/一般来说黑壳虾/u);
assert.doesNotMatch(ordinaryResult.answer??'',/可能性（模型一般假设|需及时求助的情况/u);
assert.match(ordinaryResult.answer??'',/模型通用知识|AI通用知识/u);
console.log('AQUA_SOURCE_FREE_FACT_BOUNDED_NO_CAUSAL_HALLUCINATION_PASS');
