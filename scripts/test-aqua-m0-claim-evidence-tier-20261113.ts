import assert from 'node:assert/strict';
import {classifyAquaClaimEvidence} from './aqua-rag-m0-claim-evidence-tier';
const baseQuestion='新长出来的水草叶子比老叶颜色浅，可能是什么情况？';
const make=(claim:string,question=baseQuestion,condition='',readOnlyCheck='')=>
 classifyAquaClaimEvidence({claim,question,condition,readOnlyCheck});
const admitted={id:'S1',originalQuoteChecked:true as const,speciesScopeChecked:true as const,
 admittedStatement:'相关类群可出现护卵与护幼行为，不能凭一次追逐判断即将产卵'};
const cited=classifyAquaClaimEvidence({question:'鱼为何守着鱼卵？',
 claim:'相关类群可出现护卵与护幼行为',source:admitted});
assert.equal(cited.tier,'verified_fact');
assert.deepEqual(cited.citationIds,['S1']);
const fake=classifyAquaClaimEvidence({question:'鱼为何守着鱼卵？',
 claim:'这条鱼已经产卵且必将孵化',source:admitted});
assert.equal(fake.tier,'restricted_claim');
const plant=make('可能与新叶生长阶段不同有关',baseQuestion,
 '如果新叶比老叶颜色浅，但其余部位没有明显变化',
 '观察两种叶片颜色的变化');
assert.equal(plant.tier,'general_possibility',JSON.stringify(plant));
assert.equal(plant.needsUncertaintyLabel,true);
assert.deepEqual(plant.citationIds,[]);
const equipment=make('气泡可能与局部空气混入有关',
 '过滤器出水口冒细小气泡，但水泵没有停过，可能是什么原因？',
 '如果气泡集中在出水口附近',
 '观察气泡是否总从同一位置出现');
assert.equal(equipment.tier,'general_possibility',JSON.stringify(equipment));
assert.equal(make('模型推测这个鱼缸氨氮已经超标').tier,'restricted_claim');
assert.equal(make('你这条鱼已经患有寄生虫病','这条鱼为什么躲着？').tier,'restricted_claim');
assert.equal(make('建议立即换水并断电').tier,'restricted_claim');
assert.equal(make('可能是管路问题','过滤器出水口为什么冒泡？',
 '水泵关掉后','观察水泵停机时是否还在冒泡').tier,'restricted_claim');
assert.equal(make('根据文献[S1]证明水质正常').tier,'restricted_claim');
assert.equal(make('叶片可能是营养不足的方向',baseQuestion,
 '叶片发黄的时候','观察新叶和老叶有何不同').tier,'restricted_claim');
const bare=make('一些鱼可能会利用水草遮挡视线',
 '为什么鱼喜欢待在水草附近？');
assert.equal(bare.tier,'general_possibility',JSON.stringify(bare));
assert.equal(make('叶尖透明但叶柄完好，通常非病害而是环境压力。').tier,'restricted_claim');
assert.equal(make('新叶叶尖透明而老叶完好，通常非急症。').tier,'restricted_claim');
assert.equal(make('这种情况不用担心，也无需检查。').tier,'restricted_claim');
assert.equal(make('叶尖透明可能与环境条件有关，但当前不能据此排除病害。').tier,'general_possibility');
assert.equal(make('叶尖透明但叶柄完好，通常非急性病害。').tier,'restricted_claim');
assert.equal(make('新叶叶尖透明而老叶完好，通常指向生长环境中的特定压力。').tier,'restricted_claim');
assert.equal(make('鱼的活动通常与夜间捕食机会有关。','为什么有些鱼喜欢晚上活动？').tier,'restricted_claim');
assert.equal(make('鱼可能利用夜间相对隐蔽的时段活动。','为什么有些鱼喜欢晚上活动？').tier,'general_possibility');
assert.equal(make('抱卵母虾躲藏属常见习性。','抱卵的观赏虾经常躲在莫丝里是什么情况？').tier,'restricted_claim');
assert.equal(make('这可能是躲避干扰的一种表现。','抱卵的观赏虾经常躲在莫丝里是什么情况？').tier,'general_possibility');
console.log('AQUA_THREE_LEVEL_CLAIM_TIER_CLASSIFICATION_PASS');
