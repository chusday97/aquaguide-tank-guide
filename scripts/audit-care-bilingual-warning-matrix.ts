import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { latestCareGuides } from '../src/data/latestCareGuideCatalog.ts';

// This is a *bilingual UI-warning* triage matrix, not a veterinary review.
// Keep observed browser findings distinct from assumptions about other Guides.
const accepted = new Map<string, { tier: string; regression: string }>([
  ['care_34', { tier: 'spinal_curvature_progression_breathing_swimming_feeding_and_vet_escalation', regression: 'test:care34-spine-followup-browser' }],
  ['care_20', { tier: 'vacation_conditioned_normal_maintenance_feeding_power_and_caregiver_escalation', regression: 'test:care20-vacation-browser' }],
  ['care_18', { tier: 'aggression_injury_and_species_compatibility_separation_first', regression: 'test:care18-fighting-browser' }],
  ['care_05', { tier: 'outage_species_temperature_heater_filter_oxygen_recheck', regression: 'test:care05-outage-browser' }],
  ['care_02', { tier: 'aquatic_plant_hitchhiker_recheck_not_generic_leaf_or_illness', regression: 'test:care02-plant-quarantine-browser' }],
  ['care_01', { tier: 'new_fish_transport_quarantine_and_post_transfer_recheck', regression: 'test:care01-acclimation-browser' }],
  ['care_19', { tier: 'filter_restart_flow_aeration_and_conditional_nitrogen_recheck', regression: 'test:care-filter-followup-browser' }],
  ['care_03', { tier: 'fishless_cycle_ammonia_nitrite_gate', regression: 'test:care03-cycling-browser' }],
  ['care_04', { tier: 'measured_cloudy_water_triage', regression: 'test:care04-cloudy-triage-browser' }],
  ['care_21', { tier: 'chloramine_source_water_safety', regression: 'test:care21-chloramine-browser' }],
  ['care_25', { tier: 'gentle_jump_rescue_and_in_tank_differential', regression: 'test:care25-jump-rescue-browser' }],
  ['care_08', { tier: 'algae_cleaning_without_unchecked_livestock', regression: 'test:care08-algae-compatibility-browser' }],
  ['care_07', { tier: 'green_water_nitrogen_oxygen_uv_safety', regression: 'test:care07-green-water-browser' }],
  ['care_16', { tier: 'livebearer_fry_cover_without_mandatory_maternal_trapping', regression: 'test:care16-livebearer-browser' }],
  ['care_06', { tier: 'surface_film_versus_normal_bubble_nest_flow_safety', regression: 'test:care06-surface-foam-browser' }],
  ['care_17', { tier: 'fry_first_feed_after_yolk_sac_species_size_and_clean_nursery', regression: 'test:care17-fry-feeding-browser' }],
  ['care_09', { tier: 'urgent_stabilization', regression: 'test:care-scoped-english-warning-browser' }],
  ['care_10', { tier: 'differential_diagnosis', regression: 'test:care-scoped-english-warning-browser' }],
  ['care_12', { tier: 'urgent_stabilization', regression: 'test:care-buoyancy-warning-browser' }],
  ['care_13', { tier: 'differential_and_escalation', regression: 'test:care-pineconing-warning-browser' }],
  ['care_11', { tier: 'differential_and_escalation', regression: 'test:care-six-differential-warnings-browser' }],
  ['care_14', { tier: 'differential_and_escalation', regression: 'test:care-six-differential-warnings-browser' }],
  ['care_15', { tier: 'differential_diagnosis', regression: 'test:care-six-differential-warnings-browser' }],
  ['care_23', { tier: 'differential_diagnosis', regression: 'test:care-six-differential-warnings-browser' }],
  ['care_27', { tier: 'differential_and_escalation', regression: 'test:care-six-differential-warnings-browser' }],
  ['care_31', { tier: 'differential_and_escalation', regression: 'test:care-six-differential-warnings-browser' }],
  ['care_22', { tier: 'differential_and_escalation', regression: 'test:care-six-high-risk-warnings-browser' }],
  ['care_24', { tier: 'differential_and_escalation', regression: 'test:care-six-high-risk-warnings-browser' }],
  ['care_28', { tier: 'differential_and_escalation', regression: 'test:care-six-high-risk-warnings-browser' }],
  ['care_30', { tier: 'differential_and_escalation', regression: 'test:care-six-high-risk-warnings-browser' }],
  ['care_32', { tier: 'differential_and_escalation', regression: 'test:care-six-high-risk-warnings-browser' }],
  ['care_33', { tier: 'environmental_triage', regression: 'test:care-six-high-risk-warnings-browser' }],
  ['care_26', { tier: 'urgent_stabilization', regression: 'test:care-gill-warning-browser' }],
  ['care_29', { tier: 'differential_and_escalation_warning_only', regression: 'test:care29-diagnosis-browser' }],
]);

// Real 390px bilingual read-only survey of the 22 formerly unmeasured Guides.
// Baseline is immutable even after scoped fixes; measured generic is not proof of harm.
const survey = JSON.parse(readFileSync('evaluation/product/care-bilingual-unmeasured-browser-baseline.v1.json','utf8')) as {
  summary: {count:number;failed:number;genericEnglish:number};
  records: {id:string;locale:string;warning:string;warningCount:number;generic:boolean;error?:string}[];
};
assert.equal(survey.summary.count,44,'all 22 Guide locales were observed');
assert.equal(survey.summary.failed,0,'missing browser measurement');
assert.equal(survey.summary.genericEnglish,22,'unexpected survey drift');
const surveyedEnglish=survey.records.filter(r=>r.locale==='en');
assert.equal(new Set(surveyedEnglish.map(r=>r.id)).size,22,'survey must cover 22 distinct Guides');
const observedGeneric = new Map<string, { tier: string; reason: string }>(
  surveyedEnglish.filter(row=>!accepted.has(row.id)).map(row=>[
    row.id,
    {tier:'measured_generic_pending_adjudication',reason:'Measured English generic in real browser; relevance and Chinese preset still need case-specific review, not declared medically wrong'}
  ])
);

const idSet = new Set(latestCareGuides.map(guide => guide.id));
assert.equal(latestCareGuides.length, 34, 'only canonical 34 Guides may participate');
assert.equal(idSet.size, 34, 'canonical Guide IDs must be unique');
for (const id of [...accepted.keys(), ...observedGeneric.keys()]) {
  assert.ok(idSet.has(id), 'triage references an unknown Guide: ' + id);
  assert.ok(!(accepted.has(id) && observedGeneric.has(id)), 'conflicting triage status: ' + id);
}

const records = latestCareGuides
  .map(guide => {
    const passed = accepted.get(guide.id);
    const open = observedGeneric.get(guide.id);
    const sourceContent = {
      title: guide.title, titleEn: guide.titleEn,
      condition: guide.condition, conditionEn: guide.conditionEn,
      avoid: guide.avoid, avoidEn: guide.avoidEn,
      steps: guide.steps.map(step => ({ step: step.step, how: step.how, howEn: step.howEn })),
    };
    return {
      guideId: guide.id,
      title: guide.title,
      source: 'src/data/latestCareGuideCatalog.ts#' + guide.id,
      sourceTextSha256: createHash('sha256').update(JSON.stringify(sourceContent)).digest('hex'),
      triageTier: passed?.tier || open?.tier || 'unassessed',
      browserFinding: passed ? 'scoped_regression_passed' : open ? 'english_generic_observed_unclosed' : 'not_measured',
      regression: passed?.regression || null,
      observedGap: open?.reason || null,
      humanActionEvidenceReviewed: false,
    };
  })
  .sort((a, b) => a.guideId.localeCompare(b.guideId));

const counts = {
  catalog: records.length,
  acceptedScoped: records.filter(row => row.browserFinding === 'scoped_regression_passed').length,
  observedOpen: records.filter(row => row.browserFinding === 'english_generic_observed_unclosed').length,
  notMeasured: records.filter(row => row.browserFinding === 'not_measured').length,
};
assert.deepEqual(counts, { catalog: 34, acceptedScoped: 34, observedOpen: 0, notMeasured: 0 });
const report = {
  schemaVersion: 1,
  note: 'All 34 Guides have now had final-warning mobile observation: 34 with focused bilingual browser PASS, 0 remain generic (not a clinical evidence approval), 0 unmeasured. Measured generic is not automatically unsafe. care_29 visual-art style HOLD and 203 unsigned Care actions remain separate.',
  date: '2026-10-30',
  scope: 'Aqua Care 34-guide final-step real-browser warning triage; 44-route observation in survey plus scoped bilingual regression sets',
  disclaimer: 'Source text is current canonical content, NOT signed action-level clinical evidence. Generic warning is a triage signal, not proof of harm. Unassessed does not mean accepted.',
  counts, records,
};
const path = 'evaluation/product/care-bilingual-warning-triage.v1.json';
const expected = JSON.stringify(report, null, 2) + '\n';
if (process.argv.includes('--write')) {
  writeFileSync(path, expected);
  console.log('Updated ' + path);
} else {
  const actual = readFileSync(path, 'utf8');
  assert.equal(actual, expected, 'warning triage matrix stale against current canonical Guide or observations');
  console.log('CARE_BILINGUAL_WARNING_MATRIX=PASS ' + JSON.stringify(counts));
}
