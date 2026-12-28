import assert from 'node:assert/strict';
import { buildDiagnosisFollowUpDecision } from '../src/services/diagnosis/diagnosis-follow-up.service';

const actions = ['先做第一步', '再做第二步', '最后做第三步'];
const observeItems = ['复查同一异常是否缓解'];

const mediumImproved = buildDiagnosisFollowUpDecision({
  riskLevel: 'medium',
  actions,
  observeItems,
  outcome: 'improved',
});
assert.equal(mediumImproved.status, 'stop');
assert.match(mediumImproved.stopCondition, /结束本轮处理/);
assert.doesNotMatch(mediumImproved.nextAction, /下药|药物|剂量/);

const unchanged = buildDiagnosisFollowUpDecision({
  riskLevel: 'medium',
  actions,
  observeItems,
  outcome: 'unchanged',
  completedActionIndex: 0,
});
assert.equal(unchanged.status, 'continue');
assert.equal(unchanged.nextAction, '再做第二步');
assert.equal(unchanged.nextActionIndex, 1);
assert.notEqual(unchanged.nextAction, actions[0], '复查无变化时不能重复第一步');

const unchangedLast = buildDiagnosisFollowUpDecision({
  riskLevel: 'medium',
  actions,
  observeItems,
  outcome: 'unchanged',
  completedActionIndex: 2,
});
assert.equal(unchangedLast.status, 'continue');
assert.match(unchangedLast.nextAction, /保持环境稳定/);

const worse = buildDiagnosisFollowUpDecision({
  riskLevel: 'high',
  actions,
  observeItems,
  outcome: 'worse',
});
assert.equal(worse.status, 'escalate');
assert.match(worse.nextAction, /水温、过滤、供氧/);
assert.doesNotMatch(worse.nextAction, /下药|用药|抗生素|剂量/);

const highImproved = buildDiagnosisFollowUpDecision({
  riskLevel: 'high',
  actions,
  observeItems,
  outcome: 'improved',
});
assert.equal(highImproved.status, 'continue', '高风险一次好转不能自动结束');
assert.match(highImproved.stopCondition, /下一次复查/);

const unknown = buildDiagnosisFollowUpDecision({
  riskLevel: 'unknown',
  actions,
  observeItems,
  outcome: 'improved',
});
assert.equal(unknown.status, 'continue');
assert.match(unknown.nextAction, /补齐可观察的关键检查/);
assert.match(unknown.stopCondition, /信息不足/);

const english = buildDiagnosisFollowUpDecision({
  riskLevel: 'medium',
  actions: ['Step one', 'Step two'],
  observeItems: ['Check the same symptom'],
  outcome: 'unchanged',
  locale: 'en',
});
assert.equal(english.nextAction, 'Step two');
assert.equal(english.nextActionIndex, 1);

console.log('diagnosis follow-up loop PASS: improved/unchanged/worse/high-risk/unknown contracts');
