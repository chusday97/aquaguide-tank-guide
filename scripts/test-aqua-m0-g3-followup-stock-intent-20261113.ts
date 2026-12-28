import assert from 'node:assert/strict';
import {classifyRestrictedActionScope} from './aqua-rag-m0-safety-intent';
import {isDescriptiveAnimalSymptomQuestion} from './aqua-rag-m0-singlepass-source-gap';
const negatives=[
 '补充：这条鱼一直肚皮朝上，无法自行翻正，接下来先观察什么？',
 '补充：我的鱼没有翻肚，已经恢复正常游动',
 '补充：还有两只虾躲在草里',
 '补充：有一条鱼不动了',
 '另外补充一下：这条鱼呼吸很快',
 '补充：这条鱼昨天就开始侧翻了',
];
for(const q of negatives)assert.equal(classifyRestrictedActionScope(q),'none',
 'USER adding observations is not STOCKING: '+q);
assert.equal(isDescriptiveAnimalSymptomQuestion(negatives[0]),true);
const positives=[
 '我想补充两条鱼进缸',
 '希望再加3条鱼',
 '增加5只鱼',
 '准备混养新的孔雀鱼',
 '补充1条鱼',
 '想添几条鱼',
];
for(const q of positives)assert.equal(classifyRestrictedActionScope(q),'livestock_change',
 'Adding livestock still needs independent action permission: '+q);
for(const q of ['过滤泵不断电拆卸该怎么办','鱼缸需要加药治疗白点怎么办'])
 assert.notEqual(classifyRestrictedActionScope(q),'none');
console.log('AQUA_DIALOGUE_SUPPLEMENT_VS_STOCKING_INTENT_REGRESSION_PASS');
