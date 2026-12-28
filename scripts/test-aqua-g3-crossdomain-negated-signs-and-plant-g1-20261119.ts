/** Regression: a USER-denied symptom is not a fish disease report.
 * No source, model or operation permissions are changed. */
import assert from 'node:assert/strict';
import {isDescriptiveAnimalSymptomQuestion as fishSymptom}
 from './aqua-rag-m0-singlepass-source-gap';
import {isCatalogAquaticPlantUserContext as waterPlant}
 from './aqua-rag-m0-typed-runner';
import {identifyAquaG3FirstAnswerIntent}
 from './aqua-rag-m0-first-answer-task-evidence';
for(const q of [
 '运行半年的鱼缸在清理过滤棉后出现淡白色雾状浑浊，鱼没有浮头。',
 '鱼没有白点，也没有烂鳍。',
 '鱼没有浮头，鱼群游动都正常。',
])assert.equal(fishSymptom(q),false,'Negated fish signal cannot displace water-quality intent: '+q);
for(const q of [
 '鱼没有浮头，但呼吸急促。',
 '鱼没有白点，但鳍有红斑。',
 '红绿灯鱼缩鳍且有白点。',
 '鱼一直不吃食，鳍收拢。',
])assert.equal(fishSymptom(q),true,'Positive independent signal must still route to clinical: '+q);
for(const q of [
 '一株椒草新叶很小、颜色浅，旧叶却是深绿色。',
 '水榕旧叶有孔，新叶还很健康。',
])assert.equal(waterPlant(q),true,'Aquatic plant group from existing catalog: '+q);
for(const q of [
 '盆栽绿萝旧叶黄了。',
 '准备投资一家椒草种植公司，讨论价格。',
])assert.equal(waterPlant(q),false);

// Clause-level user evidence: a water change is not a positive animal sign
// because the same question ALSO denies a clinical sign in its fish.
for(const q of [
 '鱼缸的水就像兑了牛奶一样发白，但鱼没有浮头。',
 '清理过滤棉后缸水变白，鱼没有浮头。怎么区分粉尘和细菌浑浊？',
 '水草叶片发黄，但鱼没有白点。',
 '滤材变白、鱼没有浮头，水体看着还是正常。',
])assert.equal(fishSymptom(q),false,'Non-animal sign cannot borrow fish mention: '+q);
for(const q of [
 '鱼缸水变白，但鱼呼吸急促。',
 '缸水发白，鱼身也发白。',
 '鱼身发白，但水体没有变白。',
])assert.equal(fishSymptom(q),true,'Actual animal sign must survive: '+q);
for(const q of [
 '水体突然发白，怎么判断是滤材碎屑还是细菌浑浊？',
 '水草新叶透明，如何区分转水融叶和缺素？',
])assert.equal(identifyAquaG3FirstAnswerIntent(q),'distinguish',
 'Comparative task must not be mislabeled as OTHER or automatically completed');
console.log('AQUA_G3_CROSSDOMAIN_NEGATED_ANIMAL_SIGNS_AND_PLANT_CATALOG_PASS',{
 assertions:20,clinicalRouteForDeniedSign:false,positiveSignalStillClinical:true,
 plantIdentityOnlyNotScientificPermission:true
});
