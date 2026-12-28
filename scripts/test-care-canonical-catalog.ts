import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { careTopicsData } from '../src/data/careTopicsData';
import { latestCareGuides } from '../src/data/latestCareGuideCatalog';
import { getCareActionEvidence } from '../src/data/careEvidence';
import { classifyCareGuideTemplate } from '../src/services/care/care-guide-template.service';

const expectedIds = Array.from(
  { length: 34 },
  (_, index) => `care_${String(index + 1).padStart(2, '0')}`,
);

const recoverySnapshot = JSON.parse(fs.readFileSync('src/data/careGuidesMaster34.snapshot.json', 'utf8')) as {
  guides: Array<{
    id: string;
    title: string;
    condition: string;
    avoid: string;
    steps: Array<{ step: number; title: string; how: string; why: string }>;
  }>;
};
assert.equal(recoverySnapshot.guides.length, 34, 'Chinese Care recovery snapshot must contain exactly 34 Guides');

assert.equal(latestCareGuides.length, 34, 'Antigravity Care authority must contain exactly 34 Guides');
assert.equal(careTopicsData.length, 34, 'runtime Care adapter must expose exactly 34 canonical Guides');
assert.deepEqual(latestCareGuides.map(guide => guide.id), expectedIds, 'Guide IDs must be care_01..care_34');
assert.deepEqual(careTopicsData.map(topic => topic.id), expectedIds, 'runtime Care IDs must match canonical Guide order');
assert.equal(new Set(expectedIds).size, 34, 'canonical Guide IDs must be unique');

for (const guide of latestCareGuides) {
  assert.ok(guide.title.trim(), `${guide.id}: Chinese title missing`);
  assert.ok(guide.titleEn.trim(), `${guide.id}: English title missing`);
  assert.ok(guide.condition.trim(), `${guide.id}: Chinese condition missing`);
  assert.ok(guide.conditionEn.trim(), `${guide.id}: English condition missing`);
  assert.ok(guide.avoid.trim(), `${guide.id}: Chinese avoid guidance missing`);
  assert.ok(guide.avoidEn.trim(), `${guide.id}: English avoid guidance missing`);
  assert.match(guide.coverUrl, /^\/care-guides-handdrawn\/covers\//, `${guide.id}: cover must use Antigravity hand-drawn authority`);
  assert.equal(guide.steps.length, 3, `${guide.id}: canonical illustrated Guide must have exactly three source steps`);

  const snapshotGuide = recoverySnapshot.guides.find(item => item.id === guide.id);
  assert.ok(snapshotGuide, `${guide.id}: Chinese recovery snapshot missing`);
  assert.equal(snapshotGuide.title, guide.title, `${guide.id}: Chinese title drifted from recovery snapshot`);
  assert.equal(snapshotGuide.condition, guide.condition, `${guide.id}: Chinese condition drifted from recovery snapshot`);
  assert.equal(snapshotGuide.avoid, guide.avoid, `${guide.id}: Chinese avoid guidance drifted from recovery snapshot`);
  assert.equal(snapshotGuide.steps.length, guide.steps.length, `${guide.id}: Chinese recovery snapshot step count drifted`);

  const coverPath = path.join('public', guide.coverUrl.replace(/^\//, ''));
  assert.ok(fs.existsSync(coverPath), `${guide.id}: cover asset missing: ${coverPath}`);

  for (const [index, step] of guide.steps.entries()) {
    assert.equal(step.step, index + 1, `${guide.id}: step numbering must be contiguous`);
    assert.ok(step.title.trim() && step.titleEn.trim(), `${guide.id} step ${step.step}: title missing`);
    assert.ok(step.how.trim() && step.howEn.trim(), `${guide.id} step ${step.step}: how missing`);
    assert.ok(step.why.trim() && step.whyEn.trim(), `${guide.id} step ${step.step}: why missing`);
    assert.match(step.imageUrl, /^\/care-guides-handdrawn\//, `${guide.id} step ${step.step}: image must use Antigravity authority`);
    const imagePath = path.join('public', step.imageUrl.replace(/^\//, ''));
    assert.ok(fs.existsSync(imagePath), `${guide.id} step ${step.step}: step asset missing: ${imagePath}`);
    const snapshotStep = snapshotGuide.steps[index];
    assert.equal(snapshotStep?.step, step.step, `${guide.id} step ${step.step}: recovery snapshot numbering drifted`);
    assert.equal(snapshotStep?.title, step.title, `${guide.id} step ${step.step}: Chinese title drifted from recovery snapshot`);
    assert.equal(snapshotStep?.how, step.how, `${guide.id} step ${step.step}: Chinese how text drifted from recovery snapshot`);
    assert.equal(snapshotStep?.why, step.why, `${guide.id} step ${step.step}: Chinese why text drifted from recovery snapshot`);
  }

  const topic = careTopicsData.find(item => item.id === guide.id);
  assert.ok(topic, `${guide.id}: runtime adapter missing`);
  assert.equal(topic.title, guide.title, `${guide.id}: title drifted from canonical Guide`);
  assert.equal(topic.titleEn, guide.titleEn, `${guide.id}: English title drifted from canonical Guide`);
  assert.equal(topic.summary, guide.condition, `${guide.id}: condition drifted from canonical Guide`);
  assert.equal(topic.imageUrl, guide.coverUrl || guide.imageUrl, `${guide.id}: cover drifted from canonical Guide`);
  assert.equal(topic.firstSteps.length, 3, `${guide.id}: runtime adapter must preserve all three Guide steps`);
  guide.steps.forEach((step, index) => {
    assert.ok(topic.firstSteps[index].includes(step.title), `${guide.id}: step title drifted`);
    assert.ok(topic.firstSteps[index].includes(step.how), `${guide.id}: step how text drifted`);
  });

  const classification = classifyCareGuideTemplate(topic);
  assert.equal(classification.template, topic.interactionType, `${guide.id}: runtime interaction must follow Guide intent`);
  assert.equal(classification.confidence, 'high', `${guide.id}: canonical Guide interaction must be high confidence`);
}

// Filtering media cannot be classified from color/position alone. An ordinary
// user must see the mechanical-only precondition before any tap-water rinsing.
const filterGuide = latestCareGuides.find(guide => guide.id === 'care_19');
const filterTopic = careTopicsData.find(topic => topic.id === 'care_19');
assert.ok(filterGuide && filterTopic);
const floss = filterGuide.steps[1];
assert.match(floss.title, /确认|辨认|用途/, 'filter step title must not give unconditional tap-water washing instructions');
assert.match(floss.how, /纯机械|独立.*机械/, 'tap-water allowance requires mechanical-only scope');
assert.match(floss.how, /生物过滤|生化过滤/, 'mechanical-looking media can also be biofilter media');
assert.match(floss.how, /原缸.*水|缸内.*旧水/, 'biofilter media must retain the removed-tank-water rinse option');
assert.match(floss.how, /不要.*全部更换|避免.*全部更换/, 'avoid replacing all biofilter-bearing pads at once');
assert.doesNotMatch(floss.title + floss.how + floss.why, /猛烈|完全不会影响|彻底洗净不会影响/, 'unbounded aggressive floss cleaning must be removed');
assert.match(floss.howEn, /mechanical-only/i, 'English user instructions must preserve the mechanical-only precondition');
assert.match(floss.howEn, /biological filtration/i, 'English user instructions must explain dual-use media');
assert.doesNotMatch(floss.whyEn, /zero adverse effect/i, 'English explanation must not promise zero impact');
const flossEvidence = getCareActionEvidence(filterTopic).find(action => action.id === 'care_19:immediate:2');
assert.ok(flossEvidence);
assert.equal(flossEvidence.bindingStatus, 'explicit_candidate', 'corrected Care action must have an exact candidate binding');
assert.equal(flossEvidence.reviewStatus, 'draft', 'correcting Care prose must not promote candidate sources to reviewed');

assert.deepEqual(
  careTopicsData.filter(topic => topic.interactionType === 'careChecklist').map(topic => topic.id),
  ['care_16', 'care_17'],
  'only the two true stage-care Guides should persist checklist progress',
);

const legacyIdPattern = /^(?:qa_gen_|guide_)/;
assert.equal(careTopicsData.some(topic => legacyIdPattern.test(topic.id)), false, 'legacy 41-topic IDs must not re-enter active Care');

const runtimeCatalogSource = fs.readFileSync('src/data/runtimeContentCatalog.ts', 'utf8');
const mergeCareSource = runtimeCatalogSource.slice(
  runtimeCatalogSource.indexOf('const mergeCare ='),
  runtimeCatalogSource.indexOf('const applyGitProductCareSnapshot ='),
);
assert.match(mergeCareSource, /return seedCareTopicsData\.map/);
assert.equal(/\.push\(/.test(mergeCareSource), false, 'runtime mergeCare must not append unmatched published Care articles');

const gitCareSource = runtimeCatalogSource.slice(
  runtimeCatalogSource.indexOf('const care = seedCareTopicsData.map'),
  runtimeCatalogSource.indexOf('runtimeFishData.splice'),
);
assert.equal(/care\.push\(/.test(gitCareSource), false, 'Git snapshot merge must not append unmatched legacy Care articles');

console.log('Care canonical catalog PASS: 34 Guides, Chinese recovery snapshot aligned, 34 covers, 102 step images, no legacy topic IDs');
