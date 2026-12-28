/** Non-result user metadata must never become a scientific outcome row.
 * Pure syntax fixture, no facts/reviewer authority or operation approval. */
import assert from 'node:assert/strict';
import {extractAquaG3ReportedResultClauses} from './aqua-g3-visible-outcome-coverage';
const newWater='补充：三个小时后，用杯子取的水上半层变清了，杯底有可见沉积；不过大缸从侧面看仍泛白。我这几个新观察分别更符合哪一种解释，哪些还不能判断？';
assert.deepEqual(extractAquaG3ReportedResultClauses(newWater),[
 '用杯子取的水上半层变清了','杯底有可见沉积','不过大缸从侧面看仍泛白'
]);
const oldWater='补充：两小时后杯底细屑增多，杯上层变清一些，但鱼缸整体仍有白雾，鱼的活动正常。新观察会分别支持或削弱哪些解释？';
assert.deepEqual(extractAquaG3ReportedResultClauses(oldWater),[
 '两小时后杯底细屑增多','杯上层变清一些',
 '但鱼缸整体仍有白雾','鱼的活动正常'
]);
assert.deepEqual(extractAquaG3ReportedResultClauses('补充：三个小时后，之后上层变清，细粉渐渐落下。'),[
 '之后上层变清','细粉渐渐落下'
]);
assert.deepEqual(extractAquaG3ReportedResultClauses('补充：三个小时后，今天我怎么看？'),[]);
console.log('AQUA_G3_USER_PHYSICAL_OUTCOME_ONLY_CLAUSES_PASS',JSON.stringify({newWaterPhysical:3,previousWaterPhysical:4,standaloneTimesRejected:true,metaQuestionsRejected:true,sourcePermissionGranted:false,operationPermissionGranted:false}));
