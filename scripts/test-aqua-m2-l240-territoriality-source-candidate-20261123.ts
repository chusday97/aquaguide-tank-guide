import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fishData } from '../src/data/fishData';
import { getCompatibilityCoreFieldCoverageRow } from '../src/services/compatibility/compatibility-field-coverage.service';
import { assessCompatibilitySpeciesResearchPacket, type CompatibilitySpeciesResearchPacket } from '../src/services/compatibility/species-onboarding-research.service';
import { evaluateSpeciesCombination } from '../src/services/compatibility/compatibility.service';

const evidence = JSON.parse(readFileSync('evals/AQUA_M2_L240_TERRITORIALITY_SOURCE_CANDIDATE_20261123.json', 'utf8'));
const fish = fishData.find(item => item.id === 'sp_0201');
assert.ok(fish, 'L240 must already exist in shared catalog');
assert.equal(fish.scientificName, evidence.identity.catalogScientificName);
assert.equal(evidence.identity.subjectLNumber, 'L240');
assert.equal(evidence.proposedCandidate.field, 'territoriality');
assert.equal(evidence.source.originalSection, 'Relevant Information / Aquarium Care');
assert.equal(evidence.source.rawPublisherOriginalSha256, null, 'missing publisher raw bytes must stay explicit');
assert.equal(evidence.source.rights.explicitReuseGrantObserved, false);
assert.equal(evidence.proposedCandidate.independentScientificReviewerStatus, 'NOT_RUN');
assert.equal(evidence.proposedCandidate.approvalBundleIssued, false);
const before = getCompatibilityCoreFieldCoverageRow(fish);
assert.equal(before.fields.territoriality.status, 'needs_research');
assert.equal(before.fields.territoriality.disposition, 'targeted_source_expansion');
// Web-located publisher text alone is not equivalent to original raw source
// bytes or a real independent science/rights approval.
const packet: CompatibilitySpeciesResearchPacket = {
  packetId: evidence.taskId,
  providerId: 'existing-curated-source-candidate',
  catalogKey: fish.id,
  commonName: fish.name,
  scientificName: fish.scientificName,
  identityStatus: 'verified',
  sources: [{
    id: evidence.source.sourceId,
    title: evidence.source.title,
    publisher: evidence.source.publisher,
    url: evidence.source.url,
    sourceType: 'curated_husbandry',
    reviewStatus: 'draft',
    contentVerified: false,
  }],
  claims: [{
    field: 'territoriality',
    proposedValue: evidence.proposedCandidate.proposedValue,
    sourceId: evidence.source.sourceId,
    evidenceKind: 'direct',
    confidence: 'medium',
    note: evidence.proposedCandidate.claimScope,
  }],
};
const candidate = assessCompatibilitySpeciesResearchPacket(packet);
assert.equal(candidate.status, 'research_pending');
assert.equal(candidate.draftFieldReviews.length, 0,
  'unverified full original source must not gain a review for signoff');
assert.equal(candidate.candidateProfile, null);
const after = getCompatibilityCoreFieldCoverageRow(fish);
assert.deepEqual(after.fields.territoriality, before.fields.territoriality);
const other = fishData.find(item => item.id === 'sp_0431');
assert.ok(other);
const decision = evaluateSpeciesCombination([fish, other]);
assert.notEqual(decision.status, 'compatible', 'draft evidence is not a green permit');
assert.ok(!decision.blockingRules.some(rule => rule.citations.some(
  citation => citation.id === evidence.source.sourceId)),
  'draft source must not appear as reviewed in product rules');
console.log('AQUA_L240_SCIENTIFIC_FIELD_CANDIDATE_FAIL_CLOSED_PASS',
  JSON.stringify({ species: fish.id, field: 'territoriality',
    rawSourceVerified: false, independentReviewer: false,
    candidateStatus: candidate.status, releasedFacts: 0,
    positivePairPermits: 0, productStatus: decision.status }));
