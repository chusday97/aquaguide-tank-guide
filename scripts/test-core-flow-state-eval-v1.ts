import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Aquarium, Fish } from '../src/types';
import { fishData } from '../src/data/fishData';

class MemoryStorage {
  private values = new Map<string, string>();
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
  removeItem(key: string) { this.values.delete(key); }
}

const localStorage = new MemoryStorage();
const fakeWindow = Object.assign(new EventTarget(), { localStorage, setTimeout, clearTimeout });
Object.defineProperty(globalThis, 'window', { value: fakeWindow, configurable: true });
Object.defineProperty(globalThis, 'localStorage', { value: localStorage, configurable: true });

// Test the actual product decision boundary, not the historical core engine.
const { evaluateTankCompatibility, getTankCompatibilityAddPolicy } = await import('../src/services/compatibility/compatibility.service');
const { executeSpeciesAddition } = await import('../src/services/aquarium/species-addition.service');
const { recordExistingLivestock } = await import('../src/services/aquarium/livestock-recording.service');
const { LocalAquaGuideRepository } = await import('../src/services/repository/local-aquaguide.repository');

const dataset = JSON.parse(readFileSync(resolve(import.meta.dirname, '../evaluation/product/core-flow-v1.json'), 'utf8')) as {
  version: number;
  cases: Array<{ id: string; featureId: string; state: string }>;
};
assert.equal(dataset.version, 1);
assert.ok(dataset.cases.length >= 12, 'core flow state evaluation must contain at least 12 cases');
for (const featureId of ['compatibility', 'add_livestock']) {
  const states = new Set(dataset.cases.filter(item => item.featureId === featureId).map(item => item.state));
  assert.ok(states.size >= 6, `${featureId} must have at least 6 executable/evaluable states`);
}

const expectedCaseIds = [
  'CF-COMP-001', 'CF-COMP-002', 'CF-COMP-003', 'CF-COMP-004', 'CF-COMP-005', 'CF-COMP-006',
  'CF-ADD-001', 'CF-ADD-002', 'CF-ADD-003', 'CF-ADD-004', 'CF-ADD-005', 'CF-ADD-006', 'CF-ADD-007', 'CF-ADD-008',
];
for (const id of expectedCaseIds) assert.ok(dataset.cases.some(item => item.id === id), `missing evaluation case ${id}`);

const makeFish = (overrides: Partial<Fish> = {}): Fish => ({
  id: 'peaceful-small-fish',
  name: '测试小型淡水鱼',
  scientificName: 'Testus freshwater',
  category: '淡水观赏鱼',
  waterType: 'freshwater',
  image: '',
  difficulty: 'Easy',
  waterTemperature: '22-28°C',
  phLevel: '6.0-8.0',
  waterChangeCycle: 7,
  description: '和平的小型淡水鱼。',
  diet: '杂食',
  tankSize: '至少 20 升',
  temperament: 'Peaceful',
  size: 'Small',
  housingMode: '适合混养',
  ...overrides,
});

const makeTank = (overrides: Partial<Aquarium> = {}): Aquarium => ({
  id: 'test-tank',
  name: '测试鱼缸',
  fishes: [],
  dimensions: { length: '60', width: '30', height: '30' },
  waterType: 'Freshwater',
  targetTemperature: '25',
  equipment: { filter: '瀑布过滤', heater: true, oxygen: false, light: '普通灯' },
  ...overrides,
});

const freshwater = makeFish();
const saltwater = makeFish({ id: 'saltwater-fish', name: '测试海水鱼', category: '海水观赏鱼', waterType: 'saltwater' });
const companion = makeFish({ id: 'freshwater-companion', name: '测试同伴鱼' });
const reviewedFreshwater = fishData.find(fish => fish.id === 'sp_0431');
assert.ok(reviewedFreshwater, 'core flow compatible fixture requires an explicitly reviewed freshwater species');

const compatible = evaluateTankCompatibility({
  tank: makeTank({ dimensions: { length: '90', width: '40', height: '40' } }),
  existingSpecies: [{ species: reviewedFreshwater, record: { quantity: 8 } }],
  candidateSpecies: reviewedFreshwater,
});
assert.equal(compatible.status, 'insufficient_data', 'same-species bookkeeping is not independently reviewed pair permission');
assert.equal(getTankCompatibilityAddPolicy(compatible.status), 'complete_information');
assert.ok(compatible.missingData.some(rule => rule.code === 'positive_pair_not_selected'));

const cautionTank = makeTank({
  fishes: [{ id: 'existing-neon', fishId: 'sp_0431', quantity: 6, entryDate: '2026-08-11' }],
  equipment: { filter: '瀑布过滤', heater: false, oxygen: false, light: '普通灯' },
});
const warmCandidate = fishData.find(fish => fish.id === 'sp_0432');
assert.ok(warmCandidate, 'core flow caution fixture requires the reviewed cardinal tetra');
const caution = evaluateTankCompatibility({
  tank: cautionTank,
  existingSpecies: [{ species: reviewedFreshwater, record: { quantity: 6 } }],
  candidateSpecies: warmCandidate,
});
assert.equal(caution.status, 'caution', 'without Field Authority GH approvals, do not fabricate a hard GH conflict');
assert.ok(!caution.blockingRules.some(rule => rule.code === 'gh_range_conflict'), 'no signed GH ranges means no reviewed GH hard block');
assert.ok(caution.missingData.some(rule => rule.code === 'positive_pair_direct_evidence_missing'), 'lack of positive PairRule prevents admission');
assert.equal(getTankCompatibilityAddPolicy(caution.status), 'confirm', 'caution label alone is not the final stocking permission');
const cautionBlocked = executeSpeciesAddition({
  aquariums: [cautionTank], aquarium: cautionTank,
  items: [{ fishId: warmCandidate.id, quantity: 1 }], speciesCatalog: [reviewedFreshwater, warmCandidate], confirmedCaution: false,
});
assert.equal(cautionBlocked.added, false);
assert.equal(cautionBlocked.reason, 'missing_information', 'without positive pair evidence, decline candidate before confirmation');
const cautionConfirmed = executeSpeciesAddition({
  aquariums: [cautionTank], aquarium: cautionTank,
  items: [{ fishId: warmCandidate.id, quantity: 1 }], speciesCatalog: [reviewedFreshwater, warmCandidate], confirmedCaution: true,
});
assert.equal(cautionConfirmed.added, false, 'user confirmation must not manufacture positive pair proof');
assert.equal(cautionConfirmed.reason, 'missing_information', 'user confirmation cannot override unapproved positive PairRule');
assert.equal(cautionConfirmed.aquariums[0].fishes.length, cautionTank.fishes.length);

// Real reviewed caution is distinct from an unauthorized green PairRule.
const cautiousTank = makeTank({
  dimensions: { length: '100', width: '40', height: '30' },
  fishes: [{ id: 'gold-ram-existing', fishId: 'sp_0016', quantity: 2, entryDate: '2026-08-11' }],
});
const goldRam = fishData.find(fish => fish.id === 'sp_0016');
const pandaCory = fishData.find(fish => fish.id === 'sp_0443');
assert(goldRam && pandaCory);
const cautionReview = executeSpeciesAddition({
  aquariums: [cautiousTank], aquarium: cautiousTank,
  items: [{ fishId: pandaCory.id, quantity: 6 }], speciesCatalog: [goldRam, pandaCory], confirmedCaution: false,
});
assert.equal(cautionReview.added, false);
assert.equal(cautionReview.reason, 'missing_information', 'a caution without reviewed positive pair evidence cannot authorize addition');
assert.equal(cautionReview.review?.status, 'caution', 'confirmed caution remains visible independently of admission proof');
assert.equal(cautionReview.review?.policy, 'complete_information');

const preyWordingExisting = makeFish({
  id: 'prey-wording-existing',
  name: '温和小型鱼',
  housingReason: '性情温和，但可能被中大型鱼或肉食鱼捕食。',
});
const preyWordingCandidate = makeFish({ id: 'prey-wording-candidate', name: '另一种温和小型鱼' });
const preyWordingResult = evaluateTankCompatibility({
  tank: makeTank(),
  existingSpecies: [{ species: preyWordingExisting, record: { quantity: 2 } }],
  candidateSpecies: preyWordingCandidate,
});
assert.equal(
  preyWordingResult.blockingRules.some(item => item.code === 'predation_risk'),
  false,
  'prey-risk wording must not be reversed into predator identity',
);

const incompleteCompatibility = evaluateTankCompatibility({
  tank: makeTank({ dimensions: undefined, targetTemperature: undefined }), candidateSpecies: freshwater,
});
assert.equal(incompleteCompatibility.status, 'insufficient_data');
assert.equal(getTankCompatibilityAddPolicy(incompleteCompatibility.status), 'complete_information');

const hardConflict = evaluateTankCompatibility({ tank: makeTank(), candidateSpecies: saltwater });
assert.equal(hardConflict.status, 'not_recommended');
assert.equal(getTankCompatibilityAddPolicy(hardConflict.status), 'block');
const conflictTank = makeTank();
const blockedPlan = executeSpeciesAddition({
  aquariums: [conflictTank], aquarium: conflictTank,
  items: [{ fishId: saltwater.id, quantity: 1 }], speciesCatalog: [saltwater], confirmedCaution: true,
});
assert.equal(blockedPlan.added, false);
assert.equal(blockedPlan.reason, 'blocked');

const repository = new LocalAquaGuideRepository();
const incompleteTank = await repository.createAquarium({
  name: '事实记录测试缸', startedAt: '2026-08-11', startedAtSource: 'created', operationId: 'cf-create-incomplete',
});
const savedUnknown = await recordExistingLivestock({
  repository, aquarium: incompleteTank,
  items: [{ fishId: freshwater.id, quantity: 2, entryDate: '2026-08-11' }],
  speciesCatalog: [freshwater, saltwater, companion], operationId: 'cf-record-unknown',
});
assert.equal(savedUnknown.aquarium.fishes.find(item => item.fishId === freshwater.id)?.quantity, 2);
assert.equal(savedUnknown.assessment?.status, 'insufficient_data');
assert.equal(savedUnknown.policy, 'save_with_unknown');

const configuredTank = await repository.saveAquarium({
  ...savedUnknown.aquarium,
  dimensions: { length: '60', width: '30', height: '30' }, waterType: 'Freshwater', targetTemperature: '25',
  equipment: { filter: '瀑布过滤', heater: true },
});
const savedConflictReality = await recordExistingLivestock({
  repository, aquarium: configuredTank,
  items: [{ fishId: saltwater.id, quantity: 1, entryDate: '2026-08-11' }],
  speciesCatalog: [freshwater, saltwater, companion], operationId: 'cf-record-conflict-reality',
});
assert.ok(savedConflictReality.aquarium.fishes.some(item => item.fishId === saltwater.id));
assert.equal(savedConflictReality.assessment?.status, 'not_recommended');
assert.equal(savedConflictReality.policy, 'save_with_urgent_warning');

const partialTank = await repository.createAquarium({
  name: '部分失败测试缸', startedAt: '2026-08-11', startedAtSource: 'created', operationId: 'cf-create-partial',
});
let failCompanionOnce = true;
const partialRepository = {
  addLivestock: async (input: Parameters<typeof repository.addLivestock>[0]) => {
    if (input.speciesCatalogKey === companion.id && failCompanionOnce) {
      failCompanionOnce = false;
      throw new Error('HTTP 503 database connection refused: secret_internal_detail');
    }
    return repository.addLivestock(input);
  },
};
const partial = await recordExistingLivestock({
  repository: partialRepository, aquarium: partialTank,
  items: [
    { fishId: freshwater.id, quantity: 2, entryDate: '2026-08-11' },
    { fishId: companion.id, quantity: 1, entryDate: '2026-08-11' },
  ],
  speciesCatalog: [freshwater, companion], operationId: 'cf-partial',
});
assert.deepEqual(partial.savedItems.map(item => item.fishId), [freshwater.id]);
assert.deepEqual(partial.failedItems.map(item => item.fishId), [companion.id]);
assert.equal(partial.failedItems[0]?.message, '该生物没有保存成功，请重试。');
assert.equal(partial.failedItems[0]?.message.includes('HTTP'), false);
assert.equal(partial.failedItems[0]?.message.includes('database'), false);
assert.equal(partial.failedItems[0]?.message.includes('secret_internal_detail'), false);
assert.equal(partial.aquarium.fishes.find(item => item.fishId === freshwater.id)?.quantity, 2);
assert.equal(partial.aquarium.fishes.some(item => item.fishId === companion.id), false);
const retried = await recordExistingLivestock({
  repository: partialRepository, aquarium: partial.aquarium,
  items: partial.failedItems, speciesCatalog: [freshwater, companion], operationId: 'cf-partial',
});
assert.equal(retried.failedItems.length, 0);
assert.equal(retried.aquarium.fishes.find(item => item.fishId === freshwater.id)?.quantity, 2, 'retry must not duplicate successful species');
assert.equal(retried.aquarium.fishes.find(item => item.fishId === companion.id)?.quantity, 1);

const replay = await recordExistingLivestock({
  repository, aquarium: savedConflictReality.aquarium,
  items: [{ fishId: saltwater.id, quantity: 1, entryDate: '2026-08-11' }],
  speciesCatalog: [freshwater, saltwater, companion], operationId: 'cf-record-conflict-reality',
});
assert.equal(replay.aquarium.fishes.find(item => item.fishId === saltwater.id)?.quantity, 1);

const calculatorSource = readFileSync(resolve(import.meta.dirname, '../src/components/CompatibilityRiskCalculator.tsx'), 'utf8');
assert.match(calculatorSource, /const \[recordError, setRecordError\] = useState\(''\)/, 'compatibility record failure needs an explicit UI state');
assert.match(calculatorSource, /catch \{\s*setRecordError\(isEn \? 'Could not save the livestock record\. Try again\.' : '入缸记录没有保存成功，请重试。'\)/s, 'compatibility record failure must become stable user-facing feedback');
assert.match(calculatorSource, /disabled=\{isAddingToAquarium\}/, 'live add CTA must be disabled while actual addition is pending');
assert.match(calculatorSource, /data-ui-block="compatibility-candidate-gallery"/, 'current candidate gallery remains accessible');
assert.match(calculatorSource, /onClick=\{\(\) => setCandidateSourceTab\('recommend'\)\}/, 'popular species entry remains available');
assert.match(calculatorSource, /onClick=\{importAquariumLivestock\}/, 'tank residents can be imported');
assert.match(calculatorSource, /onClick=\{importAllWishlist\}/, 'wishlist species can be imported');

console.log(`核心流程状态验收 v1 通过：${dataset.cases.length} 个 Case，覆盖混养与添加生物的至少 6 种状态。`);
