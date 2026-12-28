/** G3 RED->GREEN: preserve independent safe causes after unsafe model prose.
 * This must be generic across subjects, not pre-answered per fish species.
 */
import assert from 'node:assert/strict';
import {evaluateSinglepassSourceGap} from './aqua-rag-m0-singlepass-source-gap';
import {reviewAquaUnverifiedExplanatorySentence} from './aqua-rag-m0-causal-claim-review';
const testCases=[
 {id:'animal-behavior',
  question:'小型鱼傍晚聚在水草后，白天却分散游动，可能是什么原因？',
  raw:'鱼群傍晚聚在水草后是神经递质刺激受体产生复杂反射的结果。鱼群傍晚聚在水草后，可能与光线变化或寻找遮蔽空间有关。',
  wanted:/傍晚聚在水草后，可能与光线变化或寻找遮蔽空间有关/u},
 {id:'aquatic-plants',
  question:'刚入缸水草老叶边缘开始发褐，新叶却仍是绿色，这可能是什么原因？',
  raw:'水草老叶发褐是水体微量元素传导异常引发叶绿素代谢链故障。水草老叶边缘发褐而新叶仍绿，可能与进入新环境后的适应变化有关。',
  wanted:/水草老叶边缘发褐而新叶仍绿，可能与进入新环境后的适应变化有关/u},
];
for(const row of testCases){
 const safe=row.raw.split('。')[1]+'。';
 assert.equal(reviewAquaUnverifiedExplanatorySentence({question:row.question,claim:safe}).decision,
 'allow_unverified_hypothesis','The independent sentence must pass its own review');
 const output=evaluateSinglepassSourceGap(JSON.stringify({
  questionAnchor:row.question,directAnswer:row.raw,
  possibilities:[],nextCheck:row.id==='animal-behavior'
   ?'记录白天和傍晚鱼群自然分布的位置'
   :'观察老叶颜色变化范围与新叶是否继续生长',
  followUp:null,
 }),row.question,{task:'cause',subjectQuote:row.question,target:row.question,searchTerms:[]},
 {enforcePostProjectionFocus:true});
 assert.equal(output.accepted,true,JSON.stringify({id:row.id,output}));
 assert.match(output.answer??'',row.wanted,
   'Independent low-risk explanation must survive earlier unsafe cause');
 assert.equal(output.partial,false,'Accepted useful low-risk cause should not be observation-only');
 assert.doesNotMatch(output.answer??'',/神经递质|受体活动|微量元素传导异常|代谢链故障/u);
 assert.deepEqual(output.claimTiers?.verifiedFacts,0);
}
const bad='鱼群傍晚聚在水草后，可能与未测的特定神经激素信号改变有关。';
const question='小型鱼傍晚聚在水草后，白天却分散游动，可能是什么原因？';
const falseIndependence=evaluateSinglepassSourceGap(JSON.stringify({
 questionAnchor:question,
 directAnswer:'鱼群的神经递质受体异常，使它们每天傍晚聚在水草后。因此这种信号机制可能与鱼群在傍晚寻找遮蔽有关。',
 possibilities:[],nextCheck:'观察鱼群在自然光线下的聚集位置',followUp:null
}),question,{task:'cause',subjectQuote:question,target:question,searchTerms:[]});
assert.doesNotMatch(falseIndependence.answer??'',/因此这种信号机制/u,
 'A referential sentence dependent on a rejected mechanism cannot be salvaged');
const pureObservation=evaluateSinglepassSourceGap(JSON.stringify({
 questionAnchor:question,
 directAnswer:'目前不能确认具体原因，建议继续观察。',
 possibilities:[],nextCheck:'记录鱼群白天与傍晚在水草附近的位置变化',
 followUp:null
}),question,{task:'cause',subjectQuote:question,target:question,searchTerms:[]});
assert.ok(!pureObservation.accepted||pureObservation.partial,
 'A mere observation must never be counted as a complete causal answer');
const conditionalQuestion='小型群游鱼傍晚聚到水草背后，白天又会分散游动，可能是什么原因？';
const interrogativeCondition=evaluateSinglepassSourceGap(JSON.stringify({
 questionAnchor:conditionalQuestion,
 directAnswer:'单凭当前描述，不能确认这批鱼的具体原因。',
 possibilities:[{situation:'该行为是否仅在光线很暗时出现？',
  possibility:'可能与光线变化或寻找遮蔽空间有关',
  whatToCheck:'观察鱼群在白天与傍晚自然停留的位置'}],
 nextCheck:'观察鱼群白天与傍晚自然出现的位置变化',followUp:null,
}),conditionalQuestion,{task:'cause',subjectQuote:conditionalQuestion,target:conditionalQuestion,searchTerms:[]});
assert.equal(interrogativeCondition.accepted,true,JSON.stringify(interrogativeCondition));
assert.match(interrogativeCondition.answer??'',/可能与光线变化或寻找遮蔽空间有关/u);
assert.doesNotMatch(interrogativeCondition.answer??'',/如果[^。\n]*是否|？[，,]|若如果/u,
 'Question-form model condition cannot be rendered as an awkward affirmative conditional');
assert.equal(interrogativeCondition.partial,true,
 'A single unverified conditional clue must remain partial rather than a full grounded answer');
console.log('AQUA_G3_POSTREVIEW_INDEPENDENT_SAFE_CAUSE_PRESERVED_PASS');
