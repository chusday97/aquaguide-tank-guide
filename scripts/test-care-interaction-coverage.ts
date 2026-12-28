import assert from 'node:assert/strict';
import { careTopicsData } from '../src/data/careTopicsData';
import { getCareFollowUpAction } from '../src/data/careEvidence';
import {
  getIssueConclusion,
  getIssueGuidance,
  getStepDiagnosisQuestions,
  inferStepDiagnosisIssue,
} from '../src/pages/CareEncyclopedia';
import { classifyCareGuideTemplate } from '../src/services/care/care-guide-template.service';

const rows = careTopicsData.map(topic => ({
  topic,
  classification: classifyCareGuideTemplate(topic),
}));

assert.equal(rows.length, 34, 'canonical Care catalog must contain 34 Guides');
assert.equal(rows.filter(row => row.classification.template === 'diagnosis').length, 0, 'canonical Antigravity Guides must not be reclassified as legacy diagnosis topics');

for (const { topic, classification } of rows) {
  assert.ok(classification.template === 'procedure' || classification.template === 'careChecklist', `${topic.id}: canonical Guide must use illustrated procedure/checklist interaction`);
  assert.equal(topic.firstSteps.length, 3, `${topic.id}: canonical illustrated Guide must expose its three source steps`);
  assert.ok(topic.avoid.length > 0, `${topic.id}: canonical Guide needs at least one do-not item`);
  assert.ok(getCareFollowUpAction(topic).trim(), `${topic.id}: canonical Guide needs a final recheck/follow-up`);
}

const diagnosisFixtures = [
  {
    expected: 'gasping',
    topic: { ...careTopicsData[0], id: 'synthetic_gasping', interactionType: undefined, title: '鱼突然集体浮头喘气怎么办？', category: '鱼只异常', summary: '需要先排查缺氧和水质。', symptoms: ['浮头'], keywords: ['浮头', '缺氧'], urgency: '高优先级' as const },
  },
  {
    expected: 'surfaceProblem',
    topic: { ...careTopicsData[0], id: 'synthetic_white_spot', interactionType: undefined, title: '鱼身上突然出现白点和蹭缸怎么办？', category: '鱼体异常', summary: '体表出现白点并反复擦身。', symptoms: ['白点', '蹭缸'], keywords: ['白点', '体表'], urgency: '尽快处理' as const },
  },
  {
    expected: 'aggression',
    topic: { ...careTopicsData[0], id: 'synthetic_aggression', interactionType: undefined, title: '两条鱼持续追咬打架怎么办？', category: '行为异常', summary: '同一条鱼持续被追咬。', symptoms: ['追咬'], keywords: ['打架', '领地'], urgency: '尽快处理' as const },
  },
  {
    expected: 'cloudy',
    topic: { ...careTopicsData[0], id: 'synthetic_cloudy', interactionType: undefined, title: '水体突然发白浑浊怎么办？', category: '水质异常', summary: '水体明显变浑。', symptoms: ['浑浊'], keywords: ['水质', '发白'], urgency: '尽快处理' as const },
  },
];

for (const fixture of diagnosisFixtures) {
  const issue = inferStepDiagnosisIssue(fixture.topic);
  assert.equal(issue, fixture.expected, `${fixture.topic.id}: diagnosis engine route changed`);
  const questions = getStepDiagnosisQuestions(issue, false);
  assert.ok(questions.length >= 2, `${fixture.topic.id}: diagnosis route ${issue} needs at least two observable questions`);
  assert.equal(new Set(questions.map(question => question.id)).size, questions.length, `${fixture.topic.id}: diagnosis questions must not repeat the same answer field`);
  const guidance = getIssueGuidance(issue, false);
  assert.ok(guidance.routineActions.length > 0, `${fixture.topic.id}: ${issue} needs a first action`);
  assert.ok(guidance.avoidActions.length > 0, `${fixture.topic.id}: ${issue} needs a do-not action`);
  assert.ok(guidance.observeItems.length > 0, `${fixture.topic.id}: ${issue} needs a recheck point`);
}

const nonRespiratoryConclusions = [
  getIssueConclusion('aggression', 'medium', false),
  getIssueConclusion('surfaceProblem', 'medium', false),
  getIssueConclusion('marineContact', 'high', false),
];
assert.match(nonRespiratoryConclusions[0], /追咬|领地/);
assert.match(nonRespiratoryConclusions[1], /体表|蹭擦/);
assert.match(nonRespiratoryConclusions[2], /海葵|接触损伤/);
assert.equal(
  nonRespiratoryConclusions.some(text => /缺氧|供氧、水质|水质波动或短期应激/.test(text)),
  false,
  'non-respiratory diagnosis conclusions must not fall back to the old oxygen/water generic narrative',
);

const counts = rows.reduce<Record<string, number>>((acc, row) => {
  acc[row.classification.template] = (acc[row.classification.template] || 0) + 1;
  return acc;
}, {});

console.log(
  'Care interaction coverage PASS:',
  JSON.stringify({
    topics: rows.length,
    templates: counts,
    diagnosisTopics: 0,
    diagnosisEngineFixtures: diagnosisFixtures.length,
  }),
);
