import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fishData } from '../src/data/fishData';
import type { Aquarium, Fish } from '../src/types';
import {
  buildAquariumCompatibilityRiskItems,
  deriveAquariumCanonicalCompatibilityRisks,
} from '../src/services/aquarium/aquarium-compatibility-risk.service';

const fish = (id: string): Fish => {
  const item = fishData.find(candidate => candidate.id === id);
  assert.ok(item, id);
  return item!;
};

const aquarium = (ids: Array<[string, number]>, patch: Partial<Aquarium> = {}): Aquarium => ({
  id: 'canonical-home-risk',
  name: 'Canonical Home Risk',
  waterType: 'Freshwater',
  targetTemperature: '25',
  dimensions: { length: '120', width: '50', height: '50' },
  fishes: ids.map(([fishId, quantity], index) => ({
    id: `stock-${index}`,
    fishId,
    quantity,
    entryDate: '2026-10-01T00:00:00.000Z',
  })),
  ...patch,
});

{
  const tank = aquarium([
    ['sp_0431', 10],
    ['sp_0435', 8],
    ['sp_0453', 1],
    ['sp_0258', 1],
    ['sp_0448', 1],
  ]);
  const state = deriveAquariumCanonicalCompatibilityRisks({
    aquarium: tank,
    speciesCatalog: fishData,
    now: new Date('2026-10-26T00:00:00.000Z'),
  });

  assert.equal(state.decision?.status, 'not_recommended');
  assert.ok(state.risks.length > 0);
  assert.ok(state.risks.every(item => item.authority === 'canonical_compatibility'));
  assert.ok(state.risks.some(item => item.severity === 'danger'));
  assert.ok(state.risks.every(item => item.decisionStatus === state.decision?.status));
  assert.ok(state.risks.flatMap(item => item.sourceRuleCodes).some(Boolean));
}

{
  const tank = aquarium([
    ['sp_0431', 10],
    ['sp_0432', 10],
  ]);
  const state = deriveAquariumCanonicalCompatibilityRisks({
    aquarium: tank,
    speciesCatalog: fishData,
    now: new Date('2026-10-26T00:00:00.000Z'),
  });
  assert.equal(state.decision?.status, 'caution');
  assert.ok(state.risks.length > 0);
  assert.ok(state.risks.every(item => item.severity === 'warning'));
}

{
  const tank = aquarium([
    ['sp_0002', 1],
    ['sp_0435', 6],
  ], { targetTemperature: undefined });
  const state = deriveAquariumCanonicalCompatibilityRisks({
    aquarium: tank,
    speciesCatalog: fishData,
    now: new Date('2026-10-26T00:00:00.000Z'),
  });
  assert.equal(state.decision?.status, 'insufficient_data');
  assert.ok(state.risks.length > 0);
  assert.ok(state.risks.every(item => item.severity === 'info'));
  assert.ok(state.risks.every(item => item.group === '信息不足'));
}

{
  const tank = aquarium([
    ['sp_0431', 10],
    ['sp_0432', 10],
  ]);
  const state = deriveAquariumCanonicalCompatibilityRisks({
    aquarium: tank,
    speciesCatalog: fishData,
    now: new Date('2026-10-26T00:00:00.000Z'),
  });
  assert.ok(state.decision);
  const canonical = buildAquariumCompatibilityRiskItems(state.decision);
  const misleadingCatalog = fishData.map(item => {
    if (!['sp_0431', 'sp_0432'].includes(item.id)) return item;
    return {
      ...item,
      temperament: item.id === 'sp_0431' ? 'Aggressive' as const : 'Peaceful' as const,
      size: item.id === 'sp_0431' ? 'Large' as const : 'Small' as const,
      category: item.id === 'sp_0431' ? '海水鱼' : '淡水观赏鱼',
      tankSize: item.id === 'sp_0431' ? '5000L' : '5L',
    };
  });
  const misleading = deriveAquariumCanonicalCompatibilityRisks({
    aquarium: tank,
    speciesCatalog: misleadingCatalog,
    now: new Date('2026-10-26T00:00:00.000Z'),
  });
  assert.equal(misleading.decision?.status, state.decision.status);
  assert.deepEqual(
    misleading.risks.map(item => [item.severity, item.title, item.detail, item.sourceRuleCodes]),
    canonical.map(item => [item.severity, item.title, item.detail, item.sourceRuleCodes]),
    'legacy temperament/size/category/tankSize presentation fields must not become My Aquarium compatibility decision authority',
  );
}

{
  const source = readFileSync(new URL('../src/pages/Aquarium.tsx', import.meta.url), 'utf8');
  assert.match(source, /deriveAquariumCanonicalCompatibilityRisks/);
  assert.match(source, /const tankRiskItems = canonicalTankCompatibility\.risks/);
  assert.doesNotMatch(source, /const tankRiskItems = getTankRiskItems\(activeAquarium\)/);
}

console.log('My Aquarium canonical Compatibility authority PASS: homepage risk items and compatibility-review priority consume canonical current-tank decisions; legacy temperament/size/category/tankSize heuristics no longer own the verdict');
