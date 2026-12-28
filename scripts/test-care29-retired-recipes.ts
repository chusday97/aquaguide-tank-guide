import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { latestCareGuides } from '../src/data/latestCareGuideCatalog';
import { careTopicsData } from '../src/data/careTopicsData';
import { getCareActionEvidence, getCareFollowUpAction, careActionRequiresExplicitReviewForExecution } from '../src/data/careEvidence';
import { buildCanonicalAquariumRetrievalIndex } from '../src/modules/knowledge/retrieval/retrieval.index';

const guide = latestCareGuides.find(item => item.id === 'care_29');
const topic = careTopicsData.find(item => item.id === 'care_29');
assert.ok(guide && topic);
const snapshot = JSON.parse(fs.readFileSync('src/data/careGuidesMaster34.snapshot.json', 'utf8')).guides.find((x: {id:string}) => x.id === guide.id);
assert.ok(snapshot);
assert.equal(guide.steps.length, 3);
const retiredImageHashes = [
  'e81b7ee9537eec778683b41d202482669da00742ea5e5c48b2be925c47e31718',
  '3f3736be67ab151dee78dcb293bb59f46b2fcfe4ef569f01dc31816d966144cc',
  '28697557432f66dbcff420bc27a29543c2fec453c37fc688b4554c3de99b4a5c',
];
for (const [index, step] of guide.steps.entries()) {
  for (const key of ['title', 'how', 'why'] as const) assert.equal(step[key], snapshot.steps[index][key], 'Chinese snapshot action parity');
  const allText = [step.title, step.titleEn, step.how, step.howEn, step.why, step.whyEn].join(' ');
  assert.doesNotMatch(allText, /10\s*[-~～至]\s*15\s*(?:cm|厘米)|15\s*cm|1\s*\/\s*3|30\s*%|三分之一|维生素\s*B|(?:vitamin\s*B)|(?:myelin|髓鞘)/i, 'no unsourced fixed treatment or vitamin claim in new workflow');
  assert.equal(fs.existsSync('public' + step.imageUrl), true, 'source illustration preserved for archive; frontend display is separately gated');
  const expectedImg = `/care-guides-handdrawn/29_spinning_triage_step_${index+1}_1x1.jpg`;
  assert.equal(step.imageUrl, expectedImg, "active illustration must explicitly match safe step number");
  assert.equal(snapshot.steps[index].active_image_path,'public'+step.imageUrl,
    'the current image pointer and historical recovery metadata must agree');
  assert.equal(fs.existsSync(`public/care-guides-handdrawn/29_whirling_disease_step_${index+1}_1x1.jpg`),true,
    'historical original must remain intact for audit, never become the active URL');
  const retiredBytes=fs.readFileSync(`public/care-guides-handdrawn/29_whirling_disease_step_${index+1}_1x1.jpg`);
  assert.equal(createHash('sha256').update(retiredBytes).digest('hex'),retiredImageHashes[index],
    'old incorrect illustrated treatment must be preserved byte-for-byte in archive');
}
assert.match(guide.steps[0].how, /记录.*呼吸|呼吸.*记录/);
assert.match(guide.steps[1].how, /氨|亚硝酸盐/);
assert.match(guide.steps[1].howEn, /ammonia|nitrite/i);
assert.match(guide.steps[2].how, /兽医|鱼病实验室/);
assert.match(guide.steps[2].howEn, /veterinarian|fish-health/i);
const actions = getCareActionEvidence(topic).filter(x=>x.kind==='immediate');
assert.equal(actions.length,3);
for (const action of actions) {
  assert.equal(action.reviewStatus,'draft','editing action cannot silently approve clinical evidence');
  assert.equal(action.executionStatus,'executable','routine observation and diagnostic data gathering may be recorded, not interpreted as treatment approval');
}
const legacy = [
  '降低水位至15cm：将鱼移至10~15厘米浅水隔离盒。',
  '紧急换水1/3：立即抽取1/3原水补回除氯水。',
  '补充复合维生素B族：在隔离水中溶入维生素B1/B12。',
];
for (const text of legacy) {
  assert.equal(careActionRequiresExplicitReviewForExecution(topic,text),true,'old high-risk regimen still fail-closed even though no longer displayed');
}
for (const locale of [false,true]) {
  const followUp = getCareFollowUpAction(topic,locale);
  assert.doesNotMatch(followUp,/隔离异常个体|isolate affected animals/i,'no unconditional isolation from a generic disease next-action rule');
  assert.match(followUp,locale?/water|breathing|veterinarian/i:/游姿|水质|兽医/,'next check must match the symptom-specific triage');
}
const units = buildCanonicalAquariumRetrievalIndex().filter(unit=>unit.id.startsWith('care:care_29:'));
assert.equal(units.filter(unit=>unit.metadata.corpus==='care_action' && unit.metadata.careActionKind==='immediate').length,3);
for (const unit of units) {
  assert.doesNotMatch(unit.content,/10\s*[-~～至]\s*15\s*(?:厘米|cm)|15\s*cm|1\/3|30%|维生素\s*B|vitamin\s*B/i,'RAG must not reintroduce retired recipes');
  assert.notEqual(unit.metadata.reviewStatus,'reviewed','candidate-only RAG must not masquerade as human-signed');
}
console.log('CARE29_RETIRED_RECIPES=PASS: safe 3-step triage, original images archived, old numeric/vitamin recipes remain blocked, no human approval');
