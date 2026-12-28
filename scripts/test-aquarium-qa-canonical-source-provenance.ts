import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { canonicalAquariumRetrievalIndex as units } from '../src/modules/knowledge/retrieval/retrieval.index';

// Date of a FIELD REVIEW is not the source document's publication date, nor
// proof that its claim remains true today. This test makes missing lineage
// visible without applying speculative automatic age-based expiry.
const fishById = new Map(fishData.map(fish => [fish.id, fish]));
const speciesUnits = units.filter(unit => unit.metadata.corpus === 'species_fact');
assert.ok(speciesUnits.length >= 800, 'real canonical species field coverage expected');

let dateOnly = 0;
let offsetDateTime = 0;
for (const unit of speciesUnits) {
  const fish = fishById.get(unit.parentId || '');
  assert.ok(fish, unit.id + ': missing canonical species');
  const field = unit.id.split(':')[2] as keyof NonNullable<ReturnType<typeof getReviewedSpeciesKnowledgeForFish>>;
  const original = getReviewedSpeciesKnowledgeForFish(fish)?.[field];
  assert.ok(original && typeof original === 'object' && 'evidence' in original, unit.id);
  const source = original.evidence;
  assert.equal(source.reviewStatus, 'reviewed');
  assert.ok(source.reviewedAt, unit.id + ': reviewed field is missing source review date');
  assert.equal(unit.metadata.reviewedAt, source.reviewedAt,
    unit.id + ': retrieval unit lost the field-level source review date');
  assert.deepEqual(unit.metadata.evidenceSourceIds, source.sourceIds,
    unit.id + ': retrieval source identifiers diverged from reviewed field evidence');
  const date = source.reviewedAt;
  const dateMatch = /^20\d{2}-\d{2}-\d{2}$/.test(date);
  const timestampMatch = /^20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/.test(date);
  assert.ok(dateMatch || timestampMatch, unit.id + ': invalid review timestamp');
  assert.ok(!Number.isNaN(Date.parse(date)), unit.id + ': unparseable date');
  if (dateMatch) dateOnly++;
  if (timestampMatch) offsetDateTime++;
  assert.equal((unit.metadata as unknown as Record<string, unknown>).publishedAt, undefined,
    unit.id + ': date of review cannot be silently relabeled as article publication date');
}
assert.ok(dateOnly > 0 && offsetDateTime > 0, 'source formats include calendar days and timezone-aware timestamps');

// Other corpora currently have no source-level timestamps that could be
// honestly promoted into field review or published-at metadata.
const byCorpus: Record<string, number> = {};
for (const unit of units) byCorpus[unit.metadata.corpus] = (byCorpus[unit.metadata.corpus] || 0) + 1;
console.log('AQUARIUM_CANONICAL_PROVENANCE=PASS', JSON.stringify({
  speciesFacts: speciesUnits.length, datesPropagated: dateOnly + offsetDateTime,
  dateOnly, timezoneAware: offsetDateTime, indexedCorpora: byCorpus,
  automaticExpiryApplied: false, publicationDateProven: false,
}));
