import assert from 'node:assert/strict';
import {hasUnverifiedSourceFreeMechanism} from './aqua-rag-m0-open-task-authority';
import {hasUnsupportedSourceFreeInference} from './aqua-rag-m0-source-free-claim-boundary';
import {evaluateSinglepassSourceGap} from './aqua-rag-m0-singlepass-source-gap';
const question='水族箱水面突然有薄膜是什么原因？';
const intent={task:'cause' as const,subjectQuote:'水面突然有薄膜',target:'水面薄膜产生原因',searchTerms:['水面','薄膜']};
const unverifiedMechanism='有机物分解过快或藻类大量死亡产生的表面张力物质';
assert.equal(hasUnverifiedSourceFreeMechanism(unverifiedMechanism),true,
 'source-free cause→generated substance mechanism must not appear as fact');
assert.equal(hasUnverifiedSourceFreeMechanism('观察水面是否出现连续薄层或局部气泡'),false,
 'read-only distinctions should remain available');
const raw=JSON.stringify({
 questionAnchor:'水面突然有薄膜',
 directAnswer:'可能是'+unverifiedMechanism+'，但还不能确认本缸成因。',
 possibilities:[
  {situation:'如果表面薄膜持续增厚并伴随其他不适迹象',
   possibility:unverifiedMechanism,whatToCheck:'观察薄膜是否持续扩大且水面气泡有无变化'},
  {situation:'如果只在水流附近出现细小气泡而非连续薄膜',
   possibility:'局部气泡聚集而非整片油膜的可见区别',
   whatToCheck:'观察气泡是否仅随水流出现并很快散开'},
 ],
 nextCheck:'观察水面是连续薄层还是局部气泡',
 followUp:null,
});
const projected=evaluateSinglepassSourceGap(raw,question,intent);
assert.equal(projected.accepted,true,'safe read-only content must survive');
assert.equal(projected.selectedPossibilities,1,'unsupported cause filtered, safe contrast retained');
assert.ok(projected.answer?.includes('局部气泡'));
assert.ok(!projected.answer?.includes('藻类大量死亡'));
assert.ok(!projected.answer?.includes('表面张力物质'));
assert.ok(!projected.answer?.includes('诊断为'));
assert.equal(hasUnsupportedSourceFreeInference('蛋白膜则伴氨氮高'),true,'an unmeasured chemistry conclusion cannot be inferred from visible film');
assert.equal(hasUnsupportedSourceFreeInference('出现白色薄膜意味着亚硝酸盐超标'),true,'no inferred water-test result from appearance');
assert.equal(hasUnsupportedSourceFreeInference('观察薄膜是否随水流移动'),false,'read-only observation is permitted');
assert.equal(hasUnsupportedSourceFreeInference('仅在一个角落出现的现象多为局部沉积'),true,'a single unsourced observation cannot establish what is most common');
assert.equal(hasUnsupportedSourceFreeInference('一般是某种细菌感染'),true,'no unsupported frequency inference');
assert.equal(hasUnsupportedSourceFreeInference('可能有局部沉积，但需要核实'),false,'bounded hypothesis remains allowed');
console.log('AQUA_SOURCEFREE_GENERAL_MECHANISM_FILTER_PASS');
