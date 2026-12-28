import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getCatalogFieldReviews, getApprovedCatalogFieldReviews } from '../src/data/catalogFieldReviews';

/**
 * Source-first M2 triage. This is a read-only view of the EXISTING 95-slot
 * compatibility gap baseline and the EXISTING CatalogFieldReviews authority.
 * It cannot approve a field, import rows, assign PairRules or infer animal care.
 */
type DirectGap = { speciesId: string; scientificName: string; field: string };
export type GapTriage = {
  speciesId: string;
  scientificName: string;
  field: string;
  lane: 'NEW_SOURCE_DISCOVERY' | 'REVIEWED_UNKNOWN_SCOPE_REPAIR' | 'EXISTING_DRAFT_REVIEWER';
  priority: 'P0_RISK_RELATION' | 'P1_HUSBANDRY_RANGE';
  reasonCode: string;
  missingEvidence: string;
  citationIds: string[];
  originalReviewNotes: string[];
  mayAutoApprove: false;
};

const fieldNeeds: Record<string, { priority: GapTriage['priority']; reason: string }> = {
  territoriality: {
    priority: 'P0_RISK_RELATION',
    reason: 'Exact species, aquarium context, life stage, conspecific/heterospecific distinction, and when aggression is territorial',
  },
  predation: {
    priority: 'P0_RISK_RELATION',
    reason: 'Named prey, prey/predator direction, size and life stage, and applicability to household mixed-species stocking',
  },
  social_behavior: {
    priority: 'P0_RISK_RELATION',
    reason: 'Conspecific grouping or aggression with source conditions; study group count is NOT minimum stocking count',
  },
  tank_size: {
    priority: 'P1_HUSBANDRY_RANGE',
    reason: 'Explicit aquarium minimum length/volume for the exact species and growth stage, independently scoped and sourced',
  },
  ph: {
    priority: 'P1_HUSBANDRY_RANGE',
    reason: 'A credible aquarium pH range with min and max; a wild-water measurement or single optimum is NOT a range',
  },
  temperature: {
    priority: 'P1_HUSBANDRY_RANGE',
    reason: 'A credible aquarium husbandry temperature range (°C) for this exact taxon, not merely wild habitat',
  },
};

export const classifyReviewedUnknown = (
  item: Pick<DirectGap, 'speciesId' | 'field'>,
  notes: string[],
  citations: string[],
): { reasonCode: string; missingEvidence: string } => {
  if (!notes.length || !citations.length) throw Error('UNKNOWN_REVIEW_WITHOUT_PROVENANCE');
  const joined = notes.join(' ').toLowerCase();
  if (item.speciesId === 'sp_0198' && item.field === 'tank_size' && joined.includes('500') && joined.includes('3000')) {
    return { reasonCode: 'CONFLICTING_MINIMUM_VOLUME_SOURCES', missingEvidence: 'Resolve the existing 500 L versus 3000 L discrepancy through higher-authority exact-taxon husbandry evidence; do not choose either value automatically' };
  }
  if (item.speciesId === 'sp_0185' && item.field === 'ph' && joined.includes('point optimum')) {
    return { reasonCode: 'SINGLE_OPTIMUM_NOT_VALID_PH_RANGE', missingEvidence: 'The existing source offers one optimum, not a safe min-max aquarium pH range' };
  }
  if (item.speciesId === 'sp_0047' && item.field === 'territoriality' && joined.includes('nest guarding')) {
    return { reasonCode: 'BREEDING_NEST_DEFENSE_NOT_PERMANENT_TERRITORY', missingEvidence: 'Do not generalize male nest defense during breeding to permanent aggression in a mixed aquarium' };
  }
  const reasonCode: Record<string, string> = {
    predation: 'DIET_WITHOUT_EXACT_AQUARIUM_PREY_DIRECTION_STAGE',
    territoriality: 'CONTEXTUAL_AGGRESSION_NOT_STABLE_TERRITORY',
    social_behavior: 'HOUSEHOLD_SOCIAL_MODE_NOT_EVIDENCED',
    tank_size: 'EXACT_AQUARIUM_MINIMUM_NOT_EVIDENCED',
    ph: 'EXACT_AQUARIUM_PH_RANGE_NOT_EVIDENCED',
    temperature: 'EXACT_AQUARIUM_TEMPERATURE_RANGE_NOT_EVIDENCED',
  };
  if (!reasonCode[item.field]) throw Error('UNCLASSIFIED_UNKNOWN_FIELD:' + item.field);
  return { reasonCode: reasonCode[item.field], missingEvidence: fieldNeeds[item.field].reason };
};

export const buildM2FieldGapTriage = (): GapTriage[] => {
  const baseline = JSON.parse(readFileSync('evaluation/product/aqua-m2-commercial-bulk-net-gain-20261123.json', 'utf8'));
  const gaps = baseline.perFieldDecisions as DirectGap[];
  assert.equal(gaps.length, 95, 'Original 95 direct compatibility slots are the only target');
  const unique = new Set<string>();
  const rows = gaps.map(gap => {
    const key = gap.speciesId + '/' + gap.field;
    assert.ok(!unique.has(key), 'Do not collapse separate species IDs or duplicate a field');
    unique.add(key);
    assert.ok(fieldNeeds[gap.field], 'Unexpected core field: ' + gap.field);
    assert.equal(getApprovedCatalogFieldReviews(gap.speciesId).some(r => r.field === gap.field), false,
      'Already-approved field would make the gap baseline stale: ' + key);
    const reviews = getCatalogFieldReviews(gap.speciesId).filter(r => r.field === gap.field);
    const draft = reviews.filter(r => r.status === 'draft');
    const unknown = reviews.filter(r => r.status === 'reviewed' && r.resolution === 'unknown');
    assert.ok(!(draft.length && unknown.length), 'Mixed review state needs manual reconciliation: ' + key);
    assert.ok(draft.length || unknown.length || !reviews.length, 'Other review state needs explicit handling: ' + key);
    const lane: GapTriage['lane'] = draft.length ? 'EXISTING_DRAFT_REVIEWER'
      : unknown.length ? 'REVIEWED_UNKNOWN_SCOPE_REPAIR' : 'NEW_SOURCE_DISCOVERY';
    const relevant = draft.length ? draft : unknown;
    const citations = [...new Set(relevant.flatMap(r => r.citationIds))];
    const notes = relevant.flatMap(r => r.conflictNotes || []).map(note => String(note).replace(/\s+/g, ' ').trim());
    const reason = lane === 'REVIEWED_UNKNOWN_SCOPE_REPAIR'
      ? classifyReviewedUnknown(gap, notes, citations)
      : lane === 'EXISTING_DRAFT_REVIEWER'
        ? { reasonCode: 'DRAFT_SCIENCE_AND_RECORD_RIGHTS_SIGNOFF_PENDING', missingEvidence: 'Use the existing Reviewer task and original sources; do not create another task or import source duplicates' }
        : { reasonCode: 'NO_LOCAL_FIELD_REVIEW', missingEvidence: fieldNeeds[gap.field].reason };
    return {
      ...gap, lane, priority: fieldNeeds[gap.field].priority,
      ...reason, citationIds: citations, originalReviewNotes: notes, mayAutoApprove: false as const,
    };
  });
  assert.equal(rows.filter(r => r.lane === 'NEW_SOURCE_DISCOVERY').length, 61);
  assert.equal(rows.filter(r => r.lane === 'REVIEWED_UNKNOWN_SCOPE_REPAIR').length, 25);
  assert.equal(rows.filter(r => r.lane === 'EXISTING_DRAFT_REVIEWER').length, 9);
  const queue = JSON.parse(readFileSync('evaluation/product/compatibility-research-review-queue.v1.json', 'utf8'));
  assert.equal(queue.items.length, 1);
  assert.equal(queue.items[0].id, 'research-review-6a61099631b78e794b23');
  assert.equal(queue.items[0].queue, 'field_review');
  assert.equal(queue.items[0].verifiedSources.length, 2);
  assert.equal(queue.promotionAllowed, false);
  assert.equal(queue.writesAuthority, false);
  assert.equal(queue.rawSourceTextCommitted, false);
  return rows;
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {  const rows = buildM2FieldGapTriage();
  const byField = Object.fromEntries([...new Set(rows.map(r => r.field))].map(field => [field, {
    noReview: rows.filter(r => r.field === field && r.lane === 'NEW_SOURCE_DISCOVERY').length,
    reviewedUnknown: rows.filter(r => r.field === field && r.lane === 'REVIEWED_UNKNOWN_SCOPE_REPAIR').length,
    draft: rows.filter(r => r.field === field && r.lane === 'EXISTING_DRAFT_REVIEWER').length,
  }]));
  console.log(JSON.stringify({ kind:'AQUA_M2_DIRECT_GAP_TRIAGE', total:rows.length, byField, noReview:61, reviewedUnknown:25, draft:9, newApproved:0, writesCloud:false }));
}
