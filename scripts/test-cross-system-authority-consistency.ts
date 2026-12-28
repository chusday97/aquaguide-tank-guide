import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getReviewedCompatibilityProfileForFish } from '../src/data/compatibilityEvidence';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getSpeciesHousingAuthority } from '../src/modules/knowledge/speciesHousingAuthority';
import { buildSpeciesCarePresentation } from '../src/modules/knowledge/speciesCarePresentation';
import { evaluateSpeciesForAquarium } from '../src/lib/speciesFitEngine';
import { evaluateSpeciesCombination } from '../src/lib/tankCompatibilityEngine';
import { getLifeType } from '../src/modules/species/species.service';
import type { Aquarium, Fish } from '../src/types';

const failures: string[] = [];
let comparedWater = 0;
let comparedGroup = 0;
let comparedHousing = 0;
let comparedCareTemperature = 0;
let comparedSpeciesFitTemperature = 0;
let comparedSpeciesFitPh = 0;
let comparedSpeciesFitVolume = 0;
let comparedSpeciesFitLength = 0;
let comparedSpeciesFitSolitary = 0;
let comparedFinNipping = 0;
let comparedTerritoriality = 0;
let comparedPredation = 0;

const referenceCompanion = fishData.find(fish => fish.id === 'sp_0010') ?? fishData[0];
const speciesFitReferenceTank: Aquarium = {
  id: 'authority-consistency-reference',
  name: 'authority-consistency-reference',
  fishes: [],
  dimensions: { length: '300', width: '100', height: '100' },
  waterType: 'Freshwater',
  targetTemperature: '25',
  ph: '7',
  equipment: { filter: '桶滤', heater: true, oxygen: true, light: '普通灯' },
};

const reviewedTankFor = (
  environment: NonNullable<ReturnType<typeof getReviewedSpeciesKnowledgeForFish>>['environment'],
): Aquarium => {
  const reviewedWaterType = environment?.waterTypes?.[0] ?? environment?.waterType;
  const saltwater = reviewedWaterType === 'saltwater';
  return {
    ...speciesFitReferenceTank,
    waterType: saltwater ? 'Saltwater' : 'Freshwater',
    targetTemperature: environment?.temperatureRangeC
      ? String((environment.temperatureRangeC.min + environment.temperatureRangeC.max) / 2)
      : speciesFitReferenceTank.targetTemperature,
    ph: environment?.phRange
      ? String((environment.phRange.min + environment.phRange.max) / 2)
      : speciesFitReferenceTank.ph,
    equipment: {
      ...speciesFitReferenceTank.equipment,
      light: saltwater ? '海水灯' : speciesFitReferenceTank.equipment?.light,
    },
  };
};

const domainRuleCodes = (fish: typeof fishData[number], other: typeof fishData[number]) => (
  evaluateSpeciesCombination([fish, other]).metadata?.domainRuleCodes ?? []
);

const waterSet = (value: { waterType?: string; waterTypes?: string[] } | undefined) => {
  if (!value) return [];
  const values = value.waterTypes?.length ? value.waterTypes : value.waterType && value.waterType !== 'unknown' ? [value.waterType] : [];
  return [...new Set(values)].sort();
};

for (const fish of fishData) {
  const compatibility = getReviewedCompatibilityProfileForFish(fish);
  const knowledge = getReviewedSpeciesKnowledgeForFish(fish);
  const environment = knowledge?.environment?.evidence.reviewStatus === 'reviewed' ? knowledge.environment : undefined;
  const social = knowledge?.socialBehavior?.evidence.reviewStatus === 'reviewed' ? knowledge.socialBehavior : undefined;

  if (compatibility && environment) {
    const compatibilityWater = waterSet(compatibility);
    const knowledgeWater = waterSet(environment);
    if (compatibilityWater.length && knowledgeWater.length) {
      comparedWater += 1;
      if (compatibilityWater.join('|') !== knowledgeWater.join('|')) failures.push(`${fish.id} water mismatch: compatibility=${compatibilityWater.join(',')} knowledge=${knowledgeWater.join(',')}`);
    }
  }

  if (environment?.temperatureRangeC) {
    comparedCareTemperature += 1;
    const care = buildSpeciesCarePresentation(fish);
    const shownTemperature = care.environmentItems.find(item => item.label === '温度范围')?.value;
    const expectedTemperature = `${environment.temperatureRangeC.min}–${environment.temperatureRangeC.max}°C`;
    if (shownTemperature !== expectedTemperature) failures.push(`${fish.id} care temperature mismatch: care=${shownTemperature ?? 'none'} knowledge=${expectedTemperature}`);
  }

  if (environment) {
    const fitTank = reviewedTankFor(environment);
    const fit = evaluateSpeciesForAquarium(fish, fitTank, []);
    if (environment.temperatureRangeC) {
      comparedSpeciesFitTemperature += 1;
      const item = fit.matchedItems.find(entry => entry.type === 'temperature');
      const expected = `${environment.temperatureRangeC.min}-${environment.temperatureRangeC.max}℃`;
      if (!item?.detail.includes(expected)) failures.push(`${fish.id} species-fit temperature mismatch: fit=${item?.detail ?? 'none'} knowledge=${expected}`);
    }
    if (environment.phRange) {
      comparedSpeciesFitPh += 1;
      const item = fit.matchedItems.find(entry => entry.type === 'ph');
      const expected = `${environment.phRange.min}-${environment.phRange.max}`;
      if (!item?.detail.includes(expected)) failures.push(`${fish.id} species-fit pH mismatch: fit=${item?.detail ?? 'none'} knowledge=${expected}`);
    }
  }

  const space = knowledge?.spaceAndGrowth?.evidence.reviewStatus === 'reviewed' ? knowledge.spaceAndGrowth : undefined;
  if (space?.minVolumeLiters) {
    comparedSpeciesFitVolume += 1;
    const fit = evaluateSpeciesForAquarium(fish, { ...speciesFitReferenceTank, dimensions: { length: '1000', width: '1000', height: '1000' } }, []);
    const item = fit.matchedItems.find(entry => entry.type === 'volume');
    const expected = `最低 ${space.minVolumeLiters}L`;
    if (!item?.detail.includes(expected)) failures.push(`${fish.id} species-fit volume mismatch: fit=${item?.detail ?? 'none'} knowledge=${expected}`);
  }
  if (space?.minTankLengthCm && space.minTankLengthCm > 1) {
    comparedSpeciesFitLength += 1;
    const fit = evaluateSpeciesForAquarium(fish, {
      ...speciesFitReferenceTank,
      dimensions: { length: String(space.minTankLengthCm - 1), width: '1000', height: '1000' },
    }, []);
    const item = fit.warnings.find(entry => entry.type === 'length_too_short');
    const expected = `至少 ${space.minTankLengthCm}cm`;
    if (!item?.detail.includes(expected)) failures.push(`${fish.id} species-fit length mismatch: fit=${item?.detail ?? 'none'} knowledge=${expected}`);
  }

  if (compatibility && social && typeof compatibility.minimumGroupSize === 'number' && typeof social.minimumGroupSize === 'number') {
    comparedGroup += 1;
    if (compatibility.minimumGroupSize !== social.minimumGroupSize) failures.push(`${fish.id} group mismatch: compatibility=${compatibility.minimumGroupSize} knowledge=${social.minimumGroupSize}`);
  }

  if (social) {
    const housing = getSpeciesHousingAuthority(fish);
    if (['shoal', 'school', 'group', 'colony'].includes(social.mode) && typeof social.minimumGroupSize === 'number') {
      comparedHousing += 1;
      if (housing.source !== 'reviewed' || housing.minimumGroupSize !== social.minimumGroupSize) failures.push(`${fish.id} housing mismatch: housing=${housing.minimumGroupSize ?? 'none'} knowledge=${social.minimumGroupSize}`);
    }
    if (social.mode === 'solitary') {
      comparedHousing += 1;
      if (!housing.solitaryRequired || housing.source !== 'reviewed') failures.push(`${fish.id} solitary knowledge is not propagated to housing authority`);
    }
    if (social.mode === 'solitary' && referenceCompanion && referenceCompanion.id !== fish.id) {
      comparedSpeciesFitSolitary += 1;
      const fit = evaluateSpeciesForAquarium(fish, speciesFitReferenceTank, [{ species: referenceCompanion, record: { quantity: 1 } }]);
      if (!fit.warnings.some(item => item.type === 'single_housing')) failures.push(`${fish.id} solitary knowledge is not propagated to species fit`);
    }
  }
}

const reviewedSocialRows = fishData.flatMap(fish => {
  const social = getReviewedSpeciesKnowledgeForFish(fish)?.socialBehavior;
  return social?.evidence.reviewStatus === 'reviewed' ? [{ fish, social }] : [];
});

for (const { fish, social } of reviewedSocialRows) {
  if (social.finNipping === 'medium' || social.finNipping === 'high') {
    const target = reviewedSocialRows.find(row => row.fish.id !== fish.id && (
      row.social.finNipVulnerability === 'medium'
      || row.social.finNipVulnerability === 'high'
      || row.social.swimmingPace === 'slow'
    ));
    if (target) {
      comparedFinNipping += 1;
      const codes = domainRuleCodes(fish, target.fish);
      if (!codes.includes('fin_nipping_target_vulnerability')) failures.push(`${fish.id} reviewed fin-nipping risk is not propagated to domain rules`);
    }
  }
}

const territorialRows = reviewedSocialRows.filter(({ social }) => social.territoriality === 'medium' || social.territoriality === 'high');
for (const { fish } of territorialRows) {
  const target = territorialRows.find(row => row.fish.id !== fish.id);
  if (!target) continue;
  comparedTerritoriality += 1;
  const codes = domainRuleCodes(fish, target.fish);
  if (!codes.includes('territorial_conflict')) failures.push(`${fish.id} reviewed territoriality is not propagated to domain rules`);
}

const smallFishTarget = fishData.find(fish => getLifeType(fish) === 'fish' && fish.size === 'Small');
if (smallFishTarget) {
  for (const { fish, social } of reviewedSocialRows) {
    if (social.predationRisk !== 'high' || fish.id === smallFishTarget.id) continue;
    comparedPredation += 1;
    const codes = domainRuleCodes(fish, smallFishTarget);
    if (!codes.some(code => ['predation_risk', 'juvenile_predation_risk', 'fry_predation_risk', 'predation_scope_uncertain'].includes(code))) {
      failures.push(`${fish.id} reviewed predation risk is not propagated to domain rules`);
    }
  }
}

const feedingIsolationBase = fishData.find(fish => fish.id === 'sp_0010') ?? fishData[0];
assert.ok(feedingIsolationBase, 'feeding-isolation regression requires a reference species');
const cleanFeedingIsolation: Fish = {
  ...feedingIsolationBase,
  id: '__feeding_isolation__',
  name: '测试淡水鱼',
  scientificName: 'Testus aquatica',
  category: '淡水测试',
  description: '普通淡水测试物种',
  tankSize: '60L',
  diet: '',
  feedingProfile: undefined,
};
const pollutedFeedingIsolation: Fish = {
  ...cleanFeedingIsolation,
  diet: 'marine reef 海水 高氧 100cm',
  feedingProfile: {
    feedingType: '测试',
    recommendedFoods: '测试',
    feedingFrequency: '',
    portionRule: '',
    feedingLayer: '',
    avoidFoods: '',
    specialNotes: '珊瑚 海水 强氧 120cm',
  },
};
const feedingIsolationTank: Aquarium = {
  ...speciesFitReferenceTank,
  dimensions: { length: '80', width: '40', height: '40' },
  equipment: { filter: '桶滤', heater: true, oxygen: false, light: '普通灯' },
};
const fitDecisionSignature = (fish: Fish) => {
  const result = evaluateSpeciesForAquarium(fish, feedingIsolationTank, []);
  return {
    status: result.status,
    hardBlocks: result.hardBlocks.map(item => item.type),
    warnings: result.warnings.map(item => item.type),
    confirmations: result.confirmations.map(item => item.type),
    matchedItems: result.matchedItems.map(item => item.type),
  };
};
assert.deepEqual(
  fitDecisionSignature(pollutedFeedingIsolation),
  fitDecisionSignature(cleanFeedingIsolation),
  'feeding copy must not alter non-feeding Species Fit decisions',
);

assert.ok(comparedWater > 0, 'consistency gate must compare reviewed water authority');
assert.ok(comparedGroup > 0, 'consistency gate must compare reviewed group-size authority');
assert.ok(comparedHousing > 0, 'consistency gate must compare reviewed knowledge with housing authority');
assert.ok(comparedCareTemperature > 0, 'consistency gate must compare reviewed temperature with care presentation');
assert.ok(comparedSpeciesFitTemperature > 0, 'consistency gate must compare reviewed temperature with species fit');
assert.ok(comparedSpeciesFitPh > 0, 'consistency gate must compare reviewed pH with species fit');
assert.ok(comparedSpeciesFitVolume > 0, 'consistency gate must compare reviewed minimum volume with species fit');
assert.ok(comparedSpeciesFitLength > 0, 'consistency gate must compare reviewed minimum tank length with species fit');
assert.ok(comparedSpeciesFitSolitary > 0, 'consistency gate must compare reviewed solitary behavior with species fit');
assert.ok(comparedFinNipping > 0, 'consistency gate must compare reviewed fin-nipping behavior with domain rules');
assert.ok(comparedTerritoriality > 0, 'consistency gate must compare reviewed territoriality with domain rules');
assert.ok(comparedPredation > 0, 'consistency gate must compare reviewed predation risk with domain rules');
assert.deepEqual(failures, [], `cross-system authority conflicts:\n${failures.join('\n')}`);
console.log(`cross-system authority consistency passed: water=${comparedWater}, group=${comparedGroup}, housing=${comparedHousing}, careTemperature=${comparedCareTemperature}, fitTemperature=${comparedSpeciesFitTemperature}, fitPh=${comparedSpeciesFitPh}, fitVolume=${comparedSpeciesFitVolume}, fitLength=${comparedSpeciesFitLength}, speciesFitSolitary=${comparedSpeciesFitSolitary}, finNipping=${comparedFinNipping}, territoriality=${comparedTerritoriality}, predation=${comparedPredation}, feedingIsolation=PASS`);
