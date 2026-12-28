import assert from 'node:assert/strict';
import { careTopicsData } from '../src/data/careTopicsData';
import { careActionRequiresExplicitReviewForExecution, getCareActionEvidence } from '../src/data/careEvidence';

const spinning = careTopicsData.find(topic => topic.id === 'care_29');
const routineFilter = careTopicsData.find(topic => topic.id === 'care_19');
const whiteSpot = careTopicsData.find(topic => topic.id === 'care_10');
assert.ok(spinning && routineFilter && whiteSpot, 'canonical fixtures must exist');

// Current workflow is a three-stage observational triage, not a prescription.
// Its low-risk actions may be recorded, but remain unsigned source candidates.
const steps = getCareActionEvidence(spinning).filter(item => item.kind === 'immediate');
assert.equal(steps.length, 3);
for (const [index, action] of steps.entries()) {
  assert.equal(action.id, `care_29:immediate:${index + 1}`);
  assert.equal(action.reviewStatus, 'draft', 'source review is never granted by wording changes');
  assert.equal(action.executionStatus, 'executable', 'observation/water testing/referral are not blocked medical recipes');
  assert.equal(careActionRequiresExplicitReviewForExecution(spinning, action.text), false);
}

// Retired high-risk medical recipes stay blocked, including under another
// catalog key with the same clinical context. A future regression cannot
// reintroduce them as automatic treatment instructions.
const retired = [
  '降低水位至15cm防撞伤：将打转病鱼捞入浅水隔离盒，水深降低至10~15厘米。',
  '紧急换水1/3排查毒素：立即抽取1/3原水补入新水。',
  '补充复合维生素B族调养：在隔离水体中溶入维生素B1/B12。',
];
for (const topic of [spinning, {...spinning, id:'synthetic-neurologic-topic'}]) {
  for (const recipe of retired) assert.equal(careActionRequiresExplicitReviewForExecution(topic, recipe),true,
    'numerical depth, fixed water fraction and vitamin therapy must remain review-gated');
}
assert.equal(careActionRequiresExplicitReviewForExecution(spinning,
  '先观察鱼的呼吸、游姿，检查水质、过滤和供氧，记录变化。'), false);
assert.equal(careActionRequiresExplicitReviewForExecution(routineFilter,
  '先关闭过滤电源，再按设备说明检查出水是否恢复。'), false);
assert.equal(getCareActionEvidence(whiteSpot).find(x=>x.id==='care_10:immediate:1')?.executionStatus,
  'review_required', 'unreviewed Ich treatment remains blocked');
console.log('CARE_NEUROLOGIC_ACTION_GATE=PASS: new 3 observation steps executable/draft; retired 3 recipes fail-closed; Ich unchanged');

