import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { latestCareGuides } from '../src/data/latestCareGuideCatalog';
import { careTopicsData } from '../src/data/careTopicsData';
import { getCareActionEvidence } from '../src/data/careEvidence';

const guide = latestCareGuides.find(item => item.id === 'care_29');
const topic = careTopicsData.find(item => item.id === 'care_29');
assert.ok(guide && topic, 'current 34-Guide catalog must contain the same care_29 identity');

assert.match(guide.title, /异常游姿|先排查/, 'Chinese title should describe a symptom rather than diagnose whirling disease');
assert.match(guide.titleEn, /Symptom Triage/, 'English title must not presume whirling disease or inner-ear injury');
assert.match(guide.condition, /不能仅凭|不能单凭/, 'Chinese condition must acknowledge appearance-alone diagnostic uncertainty');
assert.match(guide.conditionEn, /cannot be diagnosed from swimming behavior alone/i, 'English condition must acknowledge appearance-alone diagnostic uncertainty');
assert.match(guide.condition, /氨|水质/, 'Chinese condition should preserve environmental differential');
assert.match(guide.conditionEn, /ammonia|water quality/i, 'English condition should preserve environmental differential');
assert.match(guide.condition, /鱼病|兽医/, 'Chinese condition should include targeted specialist escalation');
assert.match(guide.conditionEn, /veterinarian|fish-health/i, 'English condition should include specialist escalation');
assert.doesNotMatch(guide.title + ' ' + guide.condition + ' ' + guide.conditionEn,
  /多因.*前庭麻痹|脑粘孢子虫.*内耳|typically triggered by.*central nervous shutdown|parasites invading the vestibular/i,
  'remove unsupported, too-certain neurological causal story');

const recovery = JSON.parse(readFileSync('src/data/careGuidesMaster34.snapshot.json', 'utf8'));
const snapshot = recovery.guides.find((x: {id: string}) => x.id === 'care_29');
assert.ok(snapshot);
assert.equal(snapshot.title, guide.title, 'Chinese authoritative recovery snapshot must stay aligned');
assert.equal(snapshot.condition, guide.condition, 'Chinese recovery condition must stay aligned');
assert.equal(guide.steps.length, 3, 'safe triage retains 3 sequential actions; original illustrations archived, not shown');
const actions = getCareActionEvidence(topic).filter(action => action.kind === 'immediate');
assert.equal(actions.length, 3);
for (const item of actions) {
  assert.equal(item.reviewStatus, 'draft', item.id + ' must not become a signed medical action');
  assert.equal(item.executionStatus, 'executable', item.id + ' is now a low-risk check, not a retired unreviewed treatment');
}
console.log('CARE29_DIAGNOSTIC_BOUNDARY=PASS: symptom-first bilingual copy, snapshot parity, safe 3-step triage; old prescriptions stay fail-closed');
