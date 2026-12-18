import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fishData } from '../src/data/fishData';
import { careTopicsData } from '../src/data/careTopicsData';
import type { SpeciesDetailDto, CareArticleDetailDto } from '../packages/contracts/src/index';
import { withAtlasReviewedCareDisplay, withLiveReviewedCompatibilityProfile, projectRuntimeSpeciesContent, projectRuntimeCareContent } from '../apps/api/src/content-mappers';
import { runtimeCanonicalFishData, runtimeCanonicalCareTopicsData } from '../src/data/runtimeRuleContent';
import {
  hydratePublishedContentCatalog,
  runtimeCareTopicsData,
  runtimeFishData,
} from '../src/data/runtimeContentCatalog';

const speciesId = 'sp_0001';
const careId = 'care_01';
const seedFish = fishData.find(item => item.id === speciesId);
const seedCare = careTopicsData.find(item => item.id === careId);
assert.ok(seedFish && seedCare);
const fishBefore = structuredClone(seedFish);
const careBefore = structuredClone(seedCare);
const shortCichlid = fishData.find(item => item.id === 'sp_0017')!;
const legacyDetail = {
  catalogKey: shortCichlid.id,
  scientificName: shortCichlid.scientificName,
  waterTemperatureText: shortCichlid.waterTemperature,
  waterTemperatureMinC: 24, waterTemperatureMaxC: 28,
  phLevelText: shortCichlid.phLevel, phMin: 5, phMax: 7,
  tankSizeText: shortCichlid.tankSize, minTankLiters: 64,
  housingMode: '建议单养',
  housingReason: '斗鱼有明显领地意识，同类或长鳍鱼混养容易追咬；新手更适合单独饲养或非常谨慎搭配底栖温和生物。',
  localization: { requestedLocale: 'zh-CN', resolvedLocale: 'zh-CN', usedFallback: false },
} as SpeciesDetailDto;
const legacyBefore = structuredClone(legacyDetail);
const projected = withLiveReviewedCompatibilityProfile(legacyDetail, undefined);
assert.equal(projected.waterTemperatureMinC, 22);
assert.equal(projected.waterTemperatureMaxC, 29);
assert.equal(projected.phMin, 5);
assert.equal(projected.phMax, 7);
assert.equal(projected.minTankLiters, 54);
assert.equal(projected.minTankLengthCm, 60);
assert.equal(projected.adultLengthMaxCm, 7.5);
assert.equal(projected.housingReason, shortCichlid.housingReason);
assert.equal(projected.housingMode, shortCichlid.housingMode);
assert.equal(projected.compatibilityProfile, undefined, 'display must not create a reviewed profile');
assert.deepEqual(legacyDetail, legacyBefore, 'read projection must not mutate cloud snapshot');
const mismatched = { ...legacyDetail, scientificName: 'Betta splendens' };
assert.deepEqual(withAtlasReviewedCareDisplay(mismatched), mismatched);
const updated = { ...legacyDetail, waterTemperatureText: '23-27°C', waterTemperatureMinC: 23,
  waterTemperatureMaxC: 27, minTankLiters: 80, tankSizeText: '至少 80 升', housingReason: '独立编辑的养护说明' };
const retained = withAtlasReviewedCareDisplay(updated);
assert.equal(retained.waterTemperatureText, updated.waterTemperatureText);
assert.equal(retained.waterTemperatureMinC, 23);
assert.equal(retained.waterTemperatureMaxC, 27);
assert.equal(retained.minTankLiters, 80);
assert.equal(retained.housingReason, updated.housingReason);
console.log('atlas reviewed-care projection: exact identity, legacy display, newer values, and authority isolation verified');

const originalFetch = globalThis.fetch;
globalThis.fetch = async () => new Response(JSON.stringify({
  data: {
    species: [{
      id: '11111111-1111-4111-8111-111111111111',
      catalogKey: speciesId,
      name: '发布态隔离测试极火虾',
      scientificName: seedFish.scientificName,
      category: seedFish.category,
      difficulty: 'Hard',
      waterTemperatureText: '30-31°C',
      phLevelText: '8.5-9.0',
      waterChangeCycleDays: 2,
      description: '只允许进入 runtime Product 视图。',
      diet: seedFish.diet,
      tankSizeText: seedFish.tankSize,
      temperament: 'Aggressive',
      sizeClass: seedFish.size,
      assets: [],
    }],
    careArticles: [{
      id: '22222222-2222-4222-8222-222222222222',
      catalogKey: careId,
      title: '发布态隔离测试养护',
      category: seedCare.category,
      urgency: seedCare.urgency,
      summary: '只允许进入 runtime Care 视图。',
      symptoms: [...seedCare.symptoms],
      steps: [{ id: '33333333-3333-4333-8333-333333333333', position: 1, instruction: '测试步骤。', actionKind: 'immediate' }],
      avoidActions: [...seedCare.avoid],
      observeItems: [...seedCare.observe],
      diagnoseWhen: [...seedCare.diagnoseWhen],
      nextStep: seedCare.nextStep,
      keywords: [...seedCare.keywords],
      assets: [],
    }],
    authority: 'publication-snapshot',
    publicationCounts: { species: 1, care: 1 },
  },
  requestId: 'published-isolation-test',
}), { status: 200, headers: { 'Content-Type': 'application/json' } });
try {
  await hydratePublishedContentCatalog('zh-CN');
  const runtimeFish = runtimeFishData.find(item => item.id === speciesId);
  const runtimeCare = runtimeCareTopicsData.find(item => item.id === careId);
  assert.ok(runtimeFish && runtimeCare);
  assert.equal(runtimeFish.name, '发布态隔离测试极火虾');
  assert.equal(runtimeFish.temperament, 'Aggressive');
  assert.equal(runtimeCare.title, '发布态隔离测试养护');
  assert.deepEqual(fishData.find(item => item.id === speciesId), fishBefore,
    'Published Product hydration must not mutate static compatibility seed data');
  assert.deepEqual(careTopicsData.find(item => item.id === careId), careBefore,
    'Published Care hydration must not mutate the static seed catalog');

  const compatibilitySource = readFileSync(resolve('src/components/CompatibilityRiskCalculator.tsx'), 'utf8');
  assert.match(compatibilitySource, /import \{ fishData \} from '\.\.\/data\/fishData';/);
  assert.doesNotMatch(compatibilitySource, /runtimeContentCatalog/,
    'Compatibility authority must not be bypassed by Product runtime hydration');

  const snapshotRuntime = () => structuredClone({
    fish: runtimeFishData, care: runtimeCareTopicsData,
    canonicalFish: runtimeCanonicalFishData, canonicalCare: runtimeCanonicalCareTopicsData,
  });
  const fullRuntime = snapshotRuntime();
  const fullEnvelope = await (await globalThis.fetch('/api/v1/content-bootstrap?locale=zh-CN')).json();
  const compactEnvelope = { ...fullEnvelope, data: {
    ...fullEnvelope.data,
    species: (fullEnvelope.data.species as SpeciesDetailDto[]).map(projectRuntimeSpeciesContent),
    careArticles: (fullEnvelope.data.careArticles as CareArticleDetailDto[]).map(projectRuntimeCareContent),
  } };
  assert.equal('compatibilityProfile' in compactEnvelope.data.species[0], false);
  assert.deepEqual(compactEnvelope.data.careArticles[0].steps, [{ instruction: '测试步骤。' }]);
  globalThis.fetch = async () => new Response(JSON.stringify(compactEnvelope), {
    status: 200, headers: { 'Content-Type': 'application/json' },
  });
  await hydratePublishedContentCatalog('zh-CN');
  assert.deepEqual(snapshotRuntime(), fullRuntime, 'Compact bootstrap must preserve the entire runtime and canonical catalogs');
  const startup = readFileSync(resolve('src/main.tsx'), 'utf8');
  assert.match(startup, /await hydrateLocalAdminFileStores\(\);[\s\S]*await Promise\.all\(\[hydratePublishedContentCatalog\(\), hydrateReviewedCompatibilityEvidence\(\)\]\);[\s\S]*await import\('\.\/App\.tsx'\)/,
    'Do not render business routes before the original authority hydration barrier');
  console.log('compact runtime projection: data equivalence and startup authority barrier PASS');

  console.log('published content isolation verified: runtime changes do not mutate compatibility/static authorities');
} finally {
  globalThis.fetch = originalFetch;
}
