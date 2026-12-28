import assert from 'node:assert/strict';
import fs from 'node:fs';

type Surface = {
  species: number;
  pairs: number;
  statuses: {
    compatible: number;
    caution: number;
    not_recommended: number;
    insufficient_data: number;
  };
  insufficientReasons: Record<string, number>;
  directVerdictRate: number;
};

type Audit = {
  version: number;
  kind: string;
  summary: {
    catalogFish: number;
    decisionReadyFish: number;
    genericReadyFish: number;
    hardDecisionHeldFish: number;
    identityReadyFish: number;
    identityReadyDecisionHeldFish: number;
    machineActionableIdentityReadyDecisionHeldFish: number;
    decisionReadyPairInsufficient: number;
    genericReadyPairInsufficient: number;
    decisionReadyMinimalInputPairInsufficient: number;
    genericReadyMinimalInputPairInsufficient: number;
  };
  surfaces: Record<'catalog' | 'identityReady' | 'decisionReady' | 'genericReady', {
    freshwater: Surface;
    saltwater: Surface;
  }>;
  minimalInputSurfaces: Record<'decisionReady' | 'genericReady', {
    freshwater: Surface;
    saltwater: Surface;
  }>;
};

const path = 'evaluation/product/compatibility-decision-coverage.v1.json';
const audit = JSON.parse(fs.readFileSync(path, 'utf8')) as Audit;

assert.equal(audit.version, 1);
assert.equal(audit.kind, 'compatibility_decision_coverage');
assert.ok(audit.summary.catalogFish > 0);
assert.ok(audit.summary.decisionReadyFish > 0);
assert.ok(audit.summary.genericReadyFish > 0);
assert.ok(audit.summary.identityReadyFish >= audit.summary.decisionReadyFish);
assert.equal(
  audit.summary.identityReadyFish - audit.summary.decisionReadyFish,
  audit.summary.identityReadyDecisionHeldFish,
  'identity-ready minus decision-ready must equal the explicit decision-held cohort',
);
assert.equal(
  audit.summary.machineActionableIdentityReadyDecisionHeldFish,
  0,
  'current identity-ready hard-decision holds must stay evidence-ceiling gated until materially new evidence appears',
);
assert.ok(audit.summary.hardDecisionHeldFish > 0);

const surfaces = ['catalog', 'identityReady', 'decisionReady', 'genericReady'] as const;
const groups = ['freshwater', 'saltwater'] as const;

for (const surfaceName of surfaces) {
  for (const group of groups) {
    const surface = audit.surfaces[surfaceName][group];
    const statusTotal = Object.values(surface.statuses).reduce((sum, count) => sum + count, 0);
    const reasonTotal = Object.values(surface.insufficientReasons).reduce((sum, count) => sum + count, 0);
    assert.equal(statusTotal, surface.pairs, `${surfaceName}/${group} status count must equal pair count`);
    assert.equal(reasonTotal, surface.statuses.insufficient_data, `${surfaceName}/${group} limitation reasons must account for every insufficient pair`);
    assert.ok(surface.directVerdictRate >= 0 && surface.directVerdictRate <= 100);
  }
}

assert.equal(
  audit.summary.decisionReadyPairInsufficient,
  0,
  'decisionReady × decisionReady pairs must never degrade to insufficient_data under complete representative tank input',
);
assert.equal(
  audit.summary.genericReadyPairInsufficient,
  0,
  'strict generic-ready pairs must never degrade to insufficient_data under complete representative tank input',
);

assert.equal(
  audit.summary.decisionReadyMinimalInputPairInsufficient,
  0,
  'decisionReady pairs must not require optional water type/temperature/pH/hardness/equipment when tank dimensions are present',
);
assert.equal(
  audit.summary.genericReadyMinimalInputPairInsufficient,
  0,
  'strict generic-ready pairs must remain directly decidable under the minimal ordinary-user tank context',
);

for (const group of groups) {
  assert.equal(audit.surfaces.decisionReady[group].directVerdictRate, 100);
  assert.equal(audit.surfaces.genericReady[group].directVerdictRate, 100);
  assert.equal(audit.minimalInputSurfaces.decisionReady[group].pairs, audit.surfaces.decisionReady[group].pairs);
  assert.equal(audit.minimalInputSurfaces.genericReady[group].pairs, audit.surfaces.genericReady[group].pairs);
  assert.equal(audit.minimalInputSurfaces.decisionReady[group].directVerdictRate, 100);
  assert.equal(audit.minimalInputSurfaces.genericReady[group].directVerdictRate, 100);
  assert.ok(
    audit.surfaces.catalog[group].species >= audit.surfaces.identityReady[group].species,
    `${group}: identity-ready surface cannot exceed catalog surface`,
  );
  assert.ok(
    audit.surfaces.identityReady[group].species >= audit.surfaces.decisionReady[group].species,
    `${group}: decision-ready surface cannot exceed identity-ready surface`,
  );
  assert.ok(
    audit.surfaces.decisionReady[group].species >= audit.surfaces.genericReady[group].species,
    `${group}: generic-ready surface cannot exceed decision-ready surface`,
  );
}

console.log(
  'Compatibility decision coverage PASS: canonical decision-ready same-water fish pairs return direct verdicts under both complete representative input and minimal ordinary-user tank context.',
);
