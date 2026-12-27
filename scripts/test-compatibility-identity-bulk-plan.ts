import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { fishData } from '../src/data/fishData';
import {
  buildIdentityBulkPreparation,
  isExactBinomialTaxon,
} from '../src/services/compatibility/identity-bulk-research.service';
import {
  buildCompatibilityIdentityBulkQueue,
} from '../src/services/compatibility/compatibility-identity-bulk-plan.service';

const report = buildCompatibilityIdentityBulkQueue();
assert.equal(report.summary.identityDebtSpecies, report.items.length);
assert.equal(report.summary.evidenceCeilingSpecies, report.items.filter(item => item.queue === 'evidence_ceiling_hold').length);
assert.equal(report.summary.automatedResearchEligible, report.items.filter(item => item.automatedResearchAllowed).length);
assert.equal(report.summary.manualOrStructuralReview, report.items.filter(item => !item.automatedResearchAllowed).length);
assert.equal(report.summary.automatedParentGroups, 18);
assert.equal(report.promotionAllowed, false);
assert.equal(report.writesAuthority, false);

const automated = report.items.filter(item => item.automatedResearchAllowed);
assert.equal(automated.length, 43);
assert.ok(automated.every(item => item.queue === 'exact_object_identity_research'));
assert.ok(automated.every(item => item.readyBaseSpeciesIds.length > 0));
assert.ok(automated.every(item => item.baseCandidateSpeciesIds.length > 0));
assert.ok(report.items
  .filter(item => item.queue === 'evidence_ceiling_hold')
  .every(item => item.automatedResearchAllowed === false));
const pineapple = report.items.find(item => item.speciesId === 'sp_0056');
assert.ok(pineapple, 'current planner may include later-added P0.2 boundaries even when the saved historical artifact predates them');
assert.equal(pineapple.queue, 'manual_identity_review');
assert.equal(pineapple.automatedResearchAllowed, false);

const preparation = buildIdentityBulkPreparation(report, fishData);
assert.equal(preparation.items.length, 43);
assert.equal(preparation.uniqueBaseCandidateNames.length, 18);
assert.ok(preparation.uniqueBaseCandidateNames.every(isExactBinomialTaxon));
assert.equal(new Set(preparation.items.map(item => item.speciesId)).size, 43);
assert.ok(preparation.items.every(item => item.hasDeterministicBaseCandidate));

const artifact = JSON.parse(readFileSync('docs/compatibility_identity_bulk_queue.json', 'utf8'));
assert.equal(artifact.generatedAt, undefined);
assert.equal(artifact.generatedFrom, 'compatibility_identity_debt_routing.json');
assert.equal(artifact.authorityStatus, 'historical_superseded');
assert.equal(artifact.supersededBy, 'evaluation/product/identity-review-effective-targets.v1.json');
assert.equal(artifact.summary.automatedResearchEligible, 43, 'saved superseded snapshot preserves the historical 43-item automated cohort');
assert.equal(artifact.promotionAllowed, false);
assert.equal(artifact.writesAuthority, false);
assert.equal(artifact.items.filter((item: any) => item.automatedResearchAllowed).length, 43);

console.log(`PASS superseded planner still exposes ${automated.length} historical-rule grouped research candidates for audit evidence`);
console.log(`PASS ${report.summary.manualOrStructuralReview} current planner items remain manual/structural and outside grouped research`);
console.log('PASS generated bulk queue is explicitly historical_superseded and cannot be mistaken for current P0.2 authority');
