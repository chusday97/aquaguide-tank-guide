import assert from 'node:assert/strict';
import path from 'node:path';
import { Module } from 'node:module';
import { build } from 'esbuild';
import { careTopicsData } from '../src/data/careTopicsData';
import { careActionEvidenceBindings } from '../src/data/careActionEvidenceBindings.generated';
import { careActionReviewRegistry, getCareActionEvidence, getCareFollowUpAction, getCareReferences, getCareReferenceReviewStatus } from '../src/data/careEvidence';

assert.equal(careTopicsData.length, 34, 'canonical Care Guide 数量变化时必须重新执行全量审核');

const topicRows = careTopicsData.map(topic => {
  const references = getCareReferences(topic);
  const actions = getCareActionEvidence(topic);
  assert.ok(topic.firstSteps.length > 0, `${topic.id} 缺少立即动作`);
  assert.ok(getCareFollowUpAction(topic).trim(), `${topic.id} 缺少用户实际可见的唯一下一步`);
  assert.ok(references.length > 0, `${topic.id} 缺少引用来源`);
  assert.ok(references.every(reference => /^https:\/\//.test(reference.url)), `${topic.id} 存在无效来源地址`);
  assert.ok(actions.length >= topic.firstSteps.length + topic.avoid.length + 1, `${topic.id} 没有覆盖全部主要动作`);
  assert.equal(new Set(actions.map(action => action.id)).size, actions.length, `${topic.id} 存在重复动作证据 ID`);
  for (const action of actions) {
    assert.ok(action.text.trim(), `${action.id} 缺少动作文字`);
    assert.ok(action.supportSummary.trim(), `${action.id} 缺少支持范围说明`);
    assert.ok(action.citations.length > 0, `${action.id} 缺少逐动作引用`);
    assert.ok(action.citations.every(reference => /^https:\/\//.test(reference.url)), `${action.id} 存在无效逐动作来源`);
    assert.equal(action.bindingStatus, 'explicit_candidate', `${action.id} 必须与当前 canonical action 文本存在显式候选来源绑定，不得运行时静默猜测`);
    if (action.reviewStatus === 'reviewed') {
      const review = careActionReviewRegistry[action.id];
      assert.ok(review, `${action.id} 不得由关键词自动授予 reviewed`);
      assert.ok(review.reviewedAt && review.reviewedBy, `${action.id} 缺少人工审核人或审核时间`);
      assert.ok(review.citationIds.every(sourceId => action.citations.some(reference => reference.id === sourceId)), `${action.id} 人工审核来源与页面来源不一致`);
    }
  }
  return {
    id: topic.id,
    status: getCareReferenceReviewStatus(topic),
    references: references.length,
    actions,
  };
});

// The real Care page uses Vite's import.meta.env and browser-side assets;
// native Node importing the TSX directly is not a valid audit environment.
// Bundle the actual page in memory for Node with DEV=false (no test fixture),
// leaving T5's page and all product code untouched.
const auditPage = await build({
  entryPoints: ['src/pages/CareEncyclopedia.tsx'], bundle: true, write: false,
  platform: 'node', format: 'cjs', packages: 'external', target: 'node22',
  loader: { '.css': 'empty', '.svg': 'dataurl', '.png': 'dataurl', '.webp': 'dataurl', '.jpg': 'dataurl' },
  define: { 'import.meta.env.DEV': 'false' }, logLevel: 'silent',
});
const filename = path.resolve('src/pages/CareEncyclopedia.care-audit-only.cjs');
const auditModule = new Module(filename) as Module & { _compile: (source: string, filename: string) => void };
auditModule.filename = filename;auditModule.paths = [path.resolve('node_modules')];
auditModule._compile(auditPage.outputFiles[0].text, filename);
const { getIssueGuidance } = auditModule.exports as typeof import('../src/pages/CareEncyclopedia');
type StepDiagnosisIssue = Parameters<typeof getIssueGuidance>[0];
const issueTypes: StepDiagnosisIssue[] = [
  'cloudy',
  'gasping',
  'refusal',
  'hiding',
  'aggression',
  'death',
  'shrimpDeath',
  'plantProblem',
  'surfaceProblem',
  'marineContact',
  'general',
];

for (const issue of issueTypes) {
  const guidance = getIssueGuidance(issue, false);
  const combined = [...guidance.routineActions, ...guidance.avoidActions, ...guidance.observeItems].join(' ');
  if (issue !== 'aggression' && issue !== 'hiding') {
    assert.doesNotMatch(combined, /增加.*躲避|增加.*遮挡|躲避区/, `${issue} 错误混入领地/追咬动作`);
  }
  assert.doesNotMatch(combined, /直接.*下药|立即.*药浴|全缸.*杀菌/, `${issue} 包含未经诊断的用药动作`);
}

const dangerousCopy = careTopicsData
  .flatMap(topic => [topic.summary, ...topic.firstSteps, ...topic.avoid, topic.nextStep].map(text => ({ id: topic.id, text })))
  .filter(item => /立即.*药浴|主缸.*杀菌|静置暴晒\s*24\s*小时进行除氯/.test(item.text));
assert.deepEqual(dangerousCopy, [], `仍有高风险或已被纠正的旧操作：${JSON.stringify(dangerousCopy)}`);

const reviewedCount = topicRows.filter(row => row.status === 'reviewed').length;
const draftCount = topicRows.length - reviewedCount;
const actionRows = topicRows.flatMap(row => row.actions);
const boundIds = Object.keys(careActionEvidenceBindings).sort();
const actionIds = actionRows.map(action => action.id).sort();
assert.equal(boundIds.length, actionRows.length, '显式 Care action binding 数量必须与 canonical action 数量完全一致');
assert.deepEqual(boundIds, actionIds, '显式 Care action binding 不得缺失，也不得保留孤儿 action ID');
const reviewedActionCount = actionRows.filter(action => action.reviewStatus === 'reviewed').length;
console.log(`care evidence audit: ${topicRows.length} guides, ${actionRows.length} action citations (${reviewedActionCount} reviewed, ${actionRows.length - reviewedActionCount} pending), ${reviewedCount} fully reviewed guides, ${draftCount} partly pending review, ${issueTypes.length} diagnosis-engine paths checked`);
