import assert from 'node:assert/strict';
import fs from 'node:fs';
import { careTopicsData, type CareTopic } from '../src/data/careTopicsData';
import { classifyCareGuideTemplate } from '../src/services/care/care-guide-template.service';

assert.equal(careTopicsData.length, 34, 'canonical Care catalog must contain exactly the 34 Antigravity guides');
assert.deepEqual(
  careTopicsData.map(topic => topic.id),
  Array.from({ length: 34 }, (_, index) => `care_${String(index + 1).padStart(2, '0')}`),
  'canonical Care IDs must be care_01..care_34 in source order',
);

const counts: Record<string, number> = {};
const lowConfidence: string[] = [];
for (const topic of careTopicsData) {
  assert.ok(topic.interactionType, `${topic.id}: canonical Guide must declare its interaction intent`);
  const result = classifyCareGuideTemplate(topic);
  assert.equal(result.template, topic.interactionType, `${topic.id} ${topic.title}: classifier must respect source-declared interaction intent`);
  counts[result.template] = (counts[result.template] || 0) + 1;
  if (result.confidence === 'low') lowConfidence.push(topic.id);
}
assert.deepEqual(counts, { procedure: 32, careChecklist: 2 }, 'canonical Guide interaction split changed; review the content contract');
assert.equal(lowConfidence.length, 0, `low-confidence classifications require review: ${lowConfidence.join(', ')}`);
const syntheticCases: Array<{ expected: string; topic: CareTopic }> = [
  {
    expected: 'procedure',
    topic: { id: 'synthetic_water_change', title: '换水时怎样慢慢加新水？', category: '换水维护', urgency: '日常', summary: '按顺序完成换水操作。', symptoms: [], firstSteps: ['测温', '抽水', '慢慢加水'], avoid: ['不要猛倒'], observe: [], diagnoseWhen: [], nextStep: '观察鱼只状态', imageUrl: '', keywords: ['换水', '操作'] },
  },
  {
    expected: 'diagnosis',
    topic: { id: 'synthetic_gasping', title: '鱼突然集体浮头喘气怎么办？', category: '鱼只异常', urgency: '高优先级', summary: '需要先排查缺氧和水质。', symptoms: ['浮头'], firstSteps: ['增氧', '检查过滤', '检查水质'], avoid: ['不要继续喂食'], observe: [], diagnoseWhen: [], nextStep: '复查呼吸', imageUrl: '', keywords: ['浮头', '缺氧'] },
  },
  {
    expected: 'careChecklist',
    topic: { id: 'synthetic_fry_stage', title: '鱼苗开口后第一周怎么照料？', category: '怀孕 / 鱼苗', urgency: '尽快处理', summary: '按阶段完成鱼苗护理。', symptoms: [], firstSteps: ['确认平游', '少量喂食', '清理残饵'], avoid: ['不要过量喂食'], observe: [], diagnoseWhen: [], nextStep: '观察下一阶段', imageUrl: '', keywords: ['鱼苗', '开口料'] },
  },
  {
    expected: 'knowledge',
    topic: { id: 'synthetic_parameter', title: 'KH 和 pH 为什么会互相影响？', category: '水质异常', urgency: '日常', summary: '理解缓冲能力和酸碱度关系。', symptoms: [], firstSteps: ['了解 KH', '了解 pH', '按物种需求设目标'], avoid: [], observe: [], diagnoseWhen: [], nextStep: '', imageUrl: '', keywords: ['KH', 'pH', '参数原理'] },
  },
];
for (const testCase of syntheticCases) {
  assert.equal(classifyCareGuideTemplate(testCase.topic).template, testCase.expected, `new guide must auto-route without id whitelist: ${testCase.topic.id}`);
}
const classifierSource = fs.readFileSync('src/services/care/care-guide-template.service.ts', 'utf8');
assert.equal(/qa_gen_|guide_new_fish|guide_safe_water|guide_pregnant|care_0[1-9]|care_[12][0-9]|care_3[0-4]/.test(classifierSource), false, 'classifier must not depend on legacy or current guide IDs');
console.log('care guide template classifier PASS', counts);
