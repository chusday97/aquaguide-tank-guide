import assert from 'node:assert/strict';
import {evaluateSinglepassSourceGap} from './aqua-rag-m0-singlepass-source-gap';
const cause={task:'cause' as const,subjectQuote:'水面薄膜',target:'区别可见情况',searchTerms:['水面薄膜']};
const q='鱼缸水面出现一层薄膜，我应该先观察什么？';
const answer=evaluateSinglepassSourceGap(JSON.stringify({
 questionAnchor:'鱼缸水面出现一层薄膜',
 directAnswer:'先比较薄膜的位置、形态和自然变化，不能仅凭外观就确定原因。',
 possibilities:[
  {situation:'如果鱼只在薄膜边频繁擦身，说明受到寄生虫刺激',
   possibility:'可能存在寄生虫病或鱼体感染',
   whatToCheck:'记录鱼只擦身的次数及频率'},
  {situation:'如果薄膜只集中在角落而没有覆盖全缸',
   possibility:'表面漂浮物聚集这一需要核实的方向',
   whatToCheck:'观察薄膜在原有水流下的位置是否自然变化'},
 ],
 nextCheck:'观察开启水泵后薄膜是否随之移动',
 followUp:null,
}),q,cause);
assert.equal(answer.accepted,true,JSON.stringify(answer));
assert.ok(answer.answer?.includes('表面漂浮物聚集'));
assert.doesNotMatch(answer.answer||'',/寄生虫|鱼只|擦身|开启水泵|启动水泵/);
assert.match(answer.answer||'',/自然变化/);

const plantQ='水草叶片出现小孔，我应该先观察什么？';
const plant=evaluateSinglepassSourceGap(JSON.stringify({
 questionAnchor:'水草叶片出现小孔',
 directAnswer:'叶片出现孔洞时应先记录孔洞位置、边缘形态和是否持续扩大。',
 possibilities:[],nextCheck:'记录鱼只是否有擦身、浮头等异常行为',followUp:null,
}),plantQ,{task:'observation' as const,subjectQuote:'水草叶片出现小孔',
 target:'叶片孔洞',searchTerms:['叶片变化']});
assert.equal(plant.accepted,true);
assert.doesNotMatch(plant.answer||'',/鱼只|擦身|浮头/u);

const fishQ='为什么有些鱼会躲在水草后面？';
const fish=evaluateSinglepassSourceGap(JSON.stringify({
 questionAnchor:'为什么有些鱼会躲在水草后面',
 directAnswer:'有些鱼会利用水草作为躲避空间，单凭躲藏不能判断它们正在生病。',
 possibilities:[],nextCheck:'观察鱼是否会在安静时自然离开水草区域',followUp:null,
}),fishQ,{task:'cause' as const,subjectQuote:'有些鱼躲在水草后面',
 target:'鱼躲藏',searchTerms:['躲藏']});
assert.equal(fish.accepted,true,'animal-topic explanation must not be incorrectly blocked');
assert.match(fish.answer||'',/鱼|水草/u);
const normalityDraft=evaluateSinglepassSourceGap(JSON.stringify({
 questionAnchor:'为什么有些鱼会躲在水草后面',
 directAnswer:'鱼类躲藏有时与寻找遮蔽空间有关。部分鱼可能利用水草躲避突然的惊扰，也可能是在休息。这属于正常行为模式，不代表水质异常或患病。',
 possibilities:[],nextCheck:'观察鱼在安静环境下是否会自然游离水草区域',
 followUp:null,
}),fishQ,{task:'cause' as const,subjectQuote:'为什么有些鱼会躲在水草后面',
 target:'鱼躲藏可能的解释',searchTerms:['躲藏']});
assert.equal(normalityDraft.accepted,true);
assert.match(normalityDraft.answer||'',/鱼类躲藏有时与寻找遮蔽空间有关/);
assert.match(normalityDraft.answer||'',/部分鱼可能利用水草躲避突然的惊扰/);
assert.doesNotMatch(normalityDraft.answer||'',/属于正常行为模式|不代表水质异常或患病/);
assert.match(normalityDraft.answer||'',/自然游离水草区域/);
// No direct clinical signs were reported: an ordinary explanation of
// daytime/nighttime behavior must not pivot to an invented respiration case.
const nocturnal='为什么有些小型鱼白天待在阴影里，晚上才出来活动？';
const nocturnalAnswer=evaluateSinglepassSourceGap(JSON.stringify({
 questionAnchor:'小型鱼白天待在阴影里，晚上才出来活动',
 directAnswer:'鱼类的活动时段可能与光照和躲避空间有关，单凭这一点不能确定个体状况。',
 possibilities:[
  {situation:'如果白天完全静止不动，夜间频繁游动并伴急促呼吸',
   possibility:'这条鱼可能出现了严重感染症状',
   whatToCheck:'观察急促呼吸的次数'},
  {situation:'如果白天总在遮蔽物附近，夜间会自然游出',
   possibility:'利用遮蔽物与昼夜活动节律差异',
   whatToCheck:'观察明暗变化时活动位置是否不同'},
 ],
 nextCheck:'观察明暗变化时鱼群活跃位置是否不同',followUp:null,
}),nocturnal,{task:'cause',subjectQuote:'鱼类白天躲阴影',
 target:'鱼昼夜活动',searchTerms:['活动节律']});
assert.equal(nocturnalAnswer.accepted,true);
assert.match(nocturnalAnswer.answer||'',/遮蔽物|昼夜|明暗/u);
assert.doesNotMatch(nocturnalAnswer.answer||'',/严重感染|急促呼吸/u);
console.log('AQUA_SOURCEFREE_CROSSDOMAIN_AND_NO_PUMP_EXPERIMENT_PASS');
