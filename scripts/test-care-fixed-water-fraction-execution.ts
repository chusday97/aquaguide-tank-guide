import assert from 'node:assert/strict';
import { careTopicsData } from '../src/data/careTopicsData';
import { careActionRequiresExplicitReviewForExecution, getCareActionEvidence } from '../src/data/careEvidence';
import { buildCanonicalAquariumRetrievalIndex } from '../src/modules/knowledge/retrieval/retrieval.index';

const getTopic=(id:string)=>{ const item=careTopicsData.find(topic=>topic.id===id); assert.ok(item,id); return item; };
const gasping=getTopic('care_09');
const routine=getTopic('care_21');
const finClamp=getTopic('care_22');
const cases:[string,string][]=[
 ['换出20%水体带走溶存毒素', '换出20%水体'],
 ['紧急换水1/3排查毒素', '换水1/3'],
 ['立即抽取1/3原水并补水', '抽取1/3'],
 ['换掉30%的原缸水', '换掉30%'],
 ['换出约20%水体', '约20%'],
];
for(const [text,desc] of cases) {
 assert.equal(careActionRequiresExplicitReviewForExecution(gasping,text),true, 'fixed positive water-fraction intervention requires review: '+desc);
}
// Negated or *descriptive* dose numbers are not active prescriptive treatment.
for (const text of [
 '不要换出20%水体，也不要按固定比例操作',
 '不要换水1/3，应先测量水质',
 '不能抽取1/3原水来替代检测',
 '不要套用固定30%换水',
 '记录之前换出20%水体后的水质变化',
 '先检查水质，再根据鱼种选择必要的换水方案',
]) assert.equal(careActionRequiresExplicitReviewForExecution(routine,text),false,
 'negative/historical/low-risk monitoring should stay usable: '+text);

const step=getCareActionEvidence(gasping).find(a=>a.id==='care_09:immediate:3');
assert.ok(step);
assert.doesNotMatch(step.text,/换出20%水体|固定20%/,'unsafe source copy must be retired, not merely hidden behind execution gate');
assert.match(step.text,/供氧.*检查氨.*复测/);
assert.equal(step.reviewStatus,'draft');
assert.equal(step.executionStatus,'executable','after evidence-backed copy correction, safe observation/conditional action may run');
assert.equal(step.executionReason,undefined);
const unit=buildCanonicalAquariumRetrievalIndex().find(u=>u.id==='care:care_09:immediate:3');
assert.ok(unit);
assert.equal(unit.metadata.executionStatus,'executable');
assert.equal(unit.metadata.authorityUse,'direct_answer','RAG must expose only corrected conditional guidance, never the retired fixed-percent instruction');
assert.ok(getCareActionEvidence(routine).filter(a=>a.kind==='immediate').every(a=>a.executionStatus==='executable'));
assert.ok(getCareActionEvidence(finClamp).filter(a=>a.kind==='immediate').every(a=>a.executionStatus==='executable'), 'negated fixed-dose mentions must not block supportive care');
const all=careTopicsData.flatMap(t=>getCareActionEvidence(t));
assert.equal(all.length,203);
assert.equal(all.filter(a=>a.reviewStatus==='reviewed').length,0);
// care_02:next:1 is a negated medication warning, not a prescribed drug bath;
// the two actual care_10 treatment actions still require explicit review.
assert.equal(all.filter(a=>a.executionStatus==='review_required').length,2, 'both genuine unreviewed treatment actions remain blocked after correcting the water-fraction copy');
console.log('CARE_FIXED_WATER_FRACTION=PASS 203 actions, 2 genuine treatments held, positive fixed fractions blocked, negatives and normal maintenance unchanged');
