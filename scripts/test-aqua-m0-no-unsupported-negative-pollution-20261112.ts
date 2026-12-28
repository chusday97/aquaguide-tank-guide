import assert from 'node:assert/strict';
import {evaluateSinglepassSourceGap} from './aqua-rag-m0-singlepass-source-gap';
const question='鱼缸水面出现一层薄膜，我应该从哪些方向理解？';
const intent={task:'cause' as const,subjectQuote:'鱼缸水面出现一层薄膜',
 target:'区分水面薄膜现象',searchTerms:['水面薄膜']};
const draft=JSON.stringify({
 questionAnchor:'鱼缸水面出现一层薄膜',
 directAnswer:'根据这一现象可以判断为非急性污染，建议观察是否持续变化。',
 possibilities:[
  {situation:'如果薄膜只在水面角落聚集而且变化缓慢',
   possibility:'非急性污染或无害的表面现象',
   whatToCheck:'观察薄膜在角落聚集的范围'},
  {situation:'如果水面薄层连续覆盖一片水域且随水流移动',
   possibility:'还需区分连续膜和局部漂浮物的可见区别',
   whatToCheck:'观察是否在出水区域之外同样能看到薄层'},
 ],
 nextCheck:'观察薄膜是连续分布还是只在角落出现',
 followUp:null,
});
const result=evaluateSinglepassSourceGap(draft,question,intent);
assert.ok(result.accepted,'usable observational difference should survive bad assurance');
assert.ok(result.answer?.includes('观察'));
assert.ok(!result.answer?.includes('非急性污染'),
 'uncited negative pollution finding cannot appear as confident source-free advice');
assert.ok(!result.answer?.includes('无害的表面现象'));
assert.equal(result.selectedPossibilities,1);
console.log('AQUA_SOURCEFREE_UNSUPPORTED_NEGATIVE_POLLUTION_BOUNDARY_PASS');
