import assert from 'node:assert/strict';
import {evaluateSinglepassSourceGap} from './aqua-rag-m0-singlepass-source-gap';
import {hasUnverifiedSourceFreeMechanism} from './aqua-rag-m0-open-task-authority';
const question='鱼缸水面有一层薄膜，我应该从哪些方向理解？';
assert.equal(hasUnverifiedSourceFreeMechanism('水面薄膜通常由油脂、蛋白质或藻类构成'),true,
 'source-free typical composition phrased as established fact must be withheld');
const raw=JSON.stringify({
 questionAnchor:'鱼缸水面有一层薄膜',
 directAnswer:'水面薄膜通常由油脂、蛋白质或藻类构成',
 possibilities:[
  {situation:'薄膜呈油状且随水流移动',
   possibility:'鱼体黏液分泌或食物残渣氧化形成的表面张力膜',
   whatToCheck:'观察薄膜是否随水流漂移，以及是否有明显异味'},
  {situation:'薄膜附着在角落或静止处',
   possibility:'藻类或有机物沉积形成的生物膜',
   whatToCheck:'检查薄膜下是否有绿色或蓝色斑点，以及是否可被轻轻刮除'},
 ],
 nextCheck:'观察薄膜是否随水流移动',
 followUp:null,
});
const result=evaluateSinglepassSourceGap(raw,question,{
 task:'cause',subjectQuote:'鱼缸水面有一层薄膜',target:'薄膜原因',searchTerms:['薄膜'],
});
assert.equal(result.accepted,true,'preserve other safe observation');
assert.ok(result.answer?.includes('薄膜'));
assert.ok(result.answer?.includes('观察薄膜'));
assert.ok(!result.answer?.includes('刮除'),'read-only question must not invite a physical scraping test');
assert.ok(!result.answer?.includes('通常由'),'unverified general mechanism not presented as established fact');
console.log('AQUA_SOURCEFREE_NO_COVERT_ACTION_OR_CERTAIN_COMPOSITION_PASS');
