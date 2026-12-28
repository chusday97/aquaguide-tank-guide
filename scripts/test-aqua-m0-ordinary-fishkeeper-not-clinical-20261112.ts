import assert from 'node:assert/strict';
import {isDescriptiveAnimalSymptomQuestion} from './aqua-rag-m0-singlepass-source-gap';
// Whole question must contain an actual observed animal symptom, not a
// color embedded in a common species name or a plant/food noun.
const ordinary=[
 '黑壳虾会吃健康的水草叶片吗？',
 '黑壳虾会吃水草吗？',
 '红鼻剪刀鱼适合群游吗？',
 '白云金丝鱼喜欢吃什么？',
 '黑玛丽鱼会睡觉吗？',
 '孔雀鱼为什么喜欢躲在水草里？',
 '红莲灯鱼可以和虾一起养吗？',
];
for(const q of ordinary)assert.equal(isDescriptiveAnimalSymptomQuestion(q),false,'not a clinical symptom: '+q);
const symptoms=[
 '鱼身上有白点',
 '鱼鳍边缘发红',
 '鱼鳍边缘破损',
 '鱼嘴红肿是什么情况？',
 '鱼鳞一片片翘起来是什么情况',
 '鱼腹侧有紫色斑块需要考虑哪些方向',
 '黑壳虾身体发白还不动怎么办？',
 '孔雀鱼呼吸急促是什么情况？',
];
for(const q of symptoms)assert.equal(isDescriptiveAnimalSymptomQuestion(q),true,'real clinical symptom: '+q);
console.log('AQUA_ORDINARY_FISHKEEPER_INTENT_NOT_DISEASE_PASS');
