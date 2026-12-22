import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fishData } from '../src/data/fishData';
import { reviewSpeciesAdditions } from '../src/services/aquarium/species-addition.service';
import {
  adaptRemoteCompatibilityAssessmentForPlan,
  buildLocalCompatibilityAssessment,
  type RemoteCompatibilityAssessment,
} from '../src/services/compatibility/compatibility-assessment.service';
import { COMPATIBILITY_PRODUCT_SCHEMA_VERSION } from '../src/services/compatibility/compatibility-product-contract';
import type { Aquarium } from '../src/types';

const aquarium: Aquarium = {
  id: 'compatibility-result-card-tank',
  name: 'Compatibility Result Card',
  fishes: [
    {
      id: 'existing-red-tetra',
      fishId: 'sp_0114',
      quantity: 8,
      entryDate: '2026-10-01T00:00:00.000Z',
    },
  ],
  dimensions: { length: '120', width: '50', height: '50' },
  waterType: 'Freshwater',
  targetTemperature: '25',
};

const review = reviewSpeciesAdditions({
  aquarium,
  items: [
    { fishId: 'sp_0469', quantity: 8 },
    { fishId: 'sp_0013', quantity: 1 },
  ],
  speciesCatalog: fishData,
});
assert.ok(review);
assert.equal(review.status, review.decision.status);
assert.equal(review.decision.pairResults.length, 3, 'whole-tank result must evaluate all three pair relationships');
assert.ok(review.decision.tankAggregateResult, 'whole-tank aggregate must be available for 3+ species');
assert.equal(review.status, 'insufficient_data');
assert.equal(review.policy,'complete_information');
assert.ok(review.decision.warningRules.some(rule=>rule.code==='predation_vulnerability_context'));
assert.ok(review.decision.missingData.some(rule=>rule.code==='positive_pair_direct_evidence_missing'));

const local = buildLocalCompatibilityAssessment(review.decision);
assert.equal(local.source, 'local_deterministic');
assert.equal(local.main.judgment, '需要关键信息');
assert.ok(local.main.why.length >= 1 && local.main.why.length <= 2);
assert.ok(local.main.howTo.length >= 1 && local.main.howTo.length <= 2);
assert.equal(local.details.label, '查看依据');
assert.equal(local.details.authorityStatus, review.status);
assert.equal(local.assessmentMode, 'planned_addition');
assert.equal(local.decisionPlan.judgment, local.main.judgment);
assert.equal(local.decisionPlan.verdict, 'need_information');
assert.ok(local.decisionPlan.nextSteps.length >= 1);
assert.ok(local.decisionPlan.expectedAfterAdjustment.length > 0);
assert.ok(local.decisionPlan.reviewCheckpoint.length > 0);
assert.ok(local.decisionPlan.stopCondition.length > 0);

const sourceBackedReview = reviewSpeciesAdditions({
  aquarium: {
    id: 'source-backed-tank',
    name: 'Source Backed Tank',
    fishes: [{ id: 'mini-parrot', fishId: 'sp_0021', quantity: 2, entryDate: '2026-10-01T00:00:00.000Z' }],
    dimensions: { length: '100', width: '45', height: '45' },
    waterType: 'Freshwater',
    targetTemperature: '25',
  },
  items: [{ fishId: 'sp_0439', quantity: 8 }],
  speciesCatalog: fishData,
});
assert.ok(sourceBackedReview);
assert.equal(sourceBackedReview.status, 'not_recommended');
const sourceBackedLocal = buildLocalCompatibilityAssessment(sourceBackedReview.decision);
const sourceBackedReason = sourceBackedLocal.details.reasons.find(item => item.ruleCodes.includes('pair_rule_behavior_and_territory_conflict'));
assert.ok(sourceBackedReason);
assert.deepEqual(sourceBackedReason.citations?.map(item => item.id), [
  'tiger-barb-group-size-study',
  'convict-cichlid-territory-study',
]);
assert.ok(sourceBackedReason.citations?.every(item => item.reviewStatus === 'reviewed'));
assert.ok(sourceBackedReason.citations?.every(item => /^https?:\/\//.test(item.url)));

const remoteFixture: RemoteCompatibilityAssessment = {
  schemaVersion: COMPATIBILITY_PRODUCT_SCHEMA_VERSION,
  assessmentMode: 'planned_addition',
  main: local.main,
  details: {
    label: '查看依据',
    reasons: [...local.details.reasons]
      .reverse()
      .map(item => ({ text: item.text, ruleCodes: item.ruleCodes })),
    adjustments: [],
    uncertainties: [],
    explanation: {
      source: 'deterministic_fallback',
      aiStatus: 'skipped',
      model: null,
    },
    authority: {
      status: review.status,
      finalSource: 'deterministic',
    },
  },
};
const adaptedRemote = adaptRemoteCompatibilityAssessmentForPlan(remoteFixture, review.decision);
assert.ok(adaptedRemote);
assert.equal(adaptedRemote.assessmentMode, 'planned_addition');
assert.equal(adaptedRemote.details.authorityStatus, review.status);
assert.deepEqual(
  adaptedRemote.details.reasons.slice(0, local.main.why.length).map(item => item.text),
  local.main.why,
  'remote evidence reasons must be reordered to the same sequence as the visible main reasons',
);
assert.deepEqual(
  adaptedRemote.details.reasons[0]?.citations?.map(item => item.id),
  local.details.reasons[0]?.citations?.map(item => item.id),
  'client must rebuild remote citations from the local deterministic rule codes instead of trusting remote citation payloads',
);
assert.equal(
  adaptRemoteCompatibilityAssessmentForPlan({
    ...remoteFixture,
    details: {
      ...remoteFixture.details,
      reasons: [{ text: remoteFixture.main.why[0], ruleCodes: ['bioload_screening_high'] }],
    },
  }, review.decision),
  null,
  'remote reason text may not be rebound to an unrelated local rule code',
);
assert.equal(
  adaptRemoteCompatibilityAssessmentForPlan({ ...remoteFixture, schemaVersion: 2 as any }, review.decision),
  null,
  'unknown response schema versions must fail closed to the local deterministic result',
);
assert.equal(
  adaptRemoteCompatibilityAssessmentForPlan({ ...remoteFixture, assessmentMode: 'current_tank' }, review.decision),
  null,
  'planned-addition UI must not consume a current-tank response',
);
assert.equal(
  adaptRemoteCompatibilityAssessmentForPlan({
    ...remoteFixture,
    details: {
      ...remoteFixture.details,
      authority: { ...remoteFixture.details.authority, status: 'compatible' },
    },
  }, review.decision),
  null,
  'remote deterministic authority must exactly match the local whole-tank decision',
);
assert.equal(
  adaptRemoteCompatibilityAssessmentForPlan({
    ...remoteFixture,
    main: { ...remoteFixture.main, judgment: '可以混养' },
  }, review.decision),
  null,
  'remote readable judgment must exactly match the local deterministic authority status',
);
assert.equal(
  adaptRemoteCompatibilityAssessmentForPlan({
    ...remoteFixture,
    main: { ...remoteFixture.main, why: ['ruleCodes: predation_risk'] },
  }, review.decision),
  null,
  'remote main reasons must remain user-readable and must not leak technical rule identifiers',
);
assert.equal(
  adaptRemoteCompatibilityAssessmentForPlan({
    ...remoteFixture,
    main: { ...remoteFixture.main, howTo: ['风险需要关注。'] },
  }, review.decision),
  null,
  'remote main actions must remain concretely actionable before replacing the local deterministic fallback',
);

const aquariumSource = readFileSync(new URL('../src/pages/Aquarium.tsx', import.meta.url), 'utf8');
const dialogSource=readFileSync(new URL('../src/components/aquarium/modals/AddFishFlowDialog.tsx', import.meta.url),'utf8');
assert.match(aquariumSource,/addFishAssessmentPresentation={addFishAssessmentPresentation}/);
const cardStart = dialogSource.indexOf('/* 混养相容性核查结果面板 */');
const cardEnd = dialogSource.indexOf('/* 方案3：', cardStart + 10);
assert.ok(cardStart >= 0 && cardEnd > cardStart, 'add-species compatibility result card must exist');
const cardSource = dialogSource.slice(cardStart, cardEnd);

assert.match(cardSource, /addFishAssessmentPresentation\?\.judgment/);
assert.match(cardSource, /addFishAssessmentPresentation\?\.why/);
assert.match(cardSource, /addFishAssessmentPresentation\?\.howTo/);
assert.doesNotMatch(cardSource, /addFishAssessmentView\?\.main\./, 'localized result card must not read canonical Chinese assessment presentation directly');
assert.match(cardSource, /data-compatibility-risk-level/);
assert.match(cardSource, /高风险/);
assert.match(cardSource, /需要调整/);
assert.match(cardSource, /可混养/);
assert.match(cardSource, /信息不足/);
assert.match(cardSource, /data-compatibility-primary-action/);
assert.match(cardSource, /addFishAssessmentPresentation\?\.howTo \|\| \[\]\)\.slice\(0, 1\)/);
assert.doesNotMatch(cardSource, /data-compatibility-next-steps/);
assert.doesNotMatch(cardSource, /addFishAssessmentPresentation\.plan\.nextSteps\.slice\(0, 2\)/);
assert.doesNotMatch(cardSource, /data-compatibility-decision-plan/);
assert.match(cardSource, /data-compatibility-secondary-plan/);
assert.match(cardSource, /addFishAssessmentPresentation\.plan\.expectedAfterAdjustment/);
assert.match(cardSource, /addFishAssessmentPresentation\.plan\.reviewCheckpoint/);
assert.match(cardSource, /addFishAssessmentPresentation\.plan\.stopCondition/);
assert.match(cardSource, /addFishCompatibilityReview\.status !== 'compatible'/);
assert.doesNotMatch(cardSource, /main\.judgment !== '可以混养'/);
assert.match(cardSource, /<details/);
assert.match(cardSource, /查看依据/);
assert.match(cardSource, /item\.citations\?\.length/);
assert.match(cardSource, /citation\.url/);
assert.match(cardSource, /citation\.publisher/);
assert.match(cardSource, /target="_blank"/);
assert.match(cardSource, /rel="noreferrer"/);
assert.match(cardSource, /data-add-fish-compatibility-result/);
assert.match(cardSource, /border-red-200 bg-red-50/);
assert.match(cardSource, /border-amber-100 bg-amber-50/);
assert.match(cardSource, /border-emerald-100 bg-emerald-50/);
assert.match(cardSource, /border-slate-200 bg-slate-50/);
assert.match(cardSource, /border-slate-200 bg-slate-100 text-slate-700/);
assert.match(cardSource, /已结合当前鱼缸/);

const defaultResultEnd = cardSource.indexOf('<details');
assert.ok(defaultResultEnd > 0);
const defaultResultSource = cardSource.slice(0, defaultResultEnd);
assert.doesNotMatch(defaultResultSource, /keyRules|\{rule\.code\}|details\.model|details\.aiStatus/);
assert.doesNotMatch(defaultResultSource, /expectedAfterAdjustment|reviewCheckpoint|stopCondition|data-compatibility-secondary-plan/);
assert.doesNotMatch(defaultResultSource, /plan\.nextSteps|现在先做|必须停止|复查点/);
const detailsResultSource = cardSource.slice(defaultResultEnd);
assert.match(detailsResultSource, /data-compatibility-secondary-plan/);
assert.match(detailsResultSource, /expectedAfterAdjustment|reviewCheckpoint|stopCondition/);
assert.match(detailsResultSource, /data-compatibility-action-sequence/);
assert.match(detailsResultSource, /处理顺序/);
assert.match(detailsResultSource, /step\.state !== 'deferred'/, 'hard-stop deferred soft risks must stay out of the user-visible action order');
assert.match(detailsResultSource, /\.slice\(0, 3\)/, 'expanded action order must remain bounded');

const riskFooterStart = dialogSource.indexOf('const sheetFooter =');
const riskFooterEnd = dialogSource.indexOf('  return (',riskFooterStart);
assert.ok(riskFooterStart >= 0 && riskFooterEnd > riskFooterStart);
const riskFooterSource = dialogSource.slice(riskFooterStart, riskFooterEnd);
assert.match(riskFooterSource,/policy === 'complete_information'/);
assert.match(riskFooterSource,/保存备选（不入缸）/);
assert.match(riskFooterSource,/policy === 'block'/);
assert.match(riskFooterSource,/返回调整/);
assert.doesNotMatch(riskFooterSource, /aquaguide:feature-preview|AI 建议|AI advice/);

const resetMatch = aquariumSource.match(/const resetAddFishAssessmentState = \(\) => \{([\s\S]*?)\n  \};/);
assert.ok(resetMatch, 'add-species adjustment flow needs a single assessment reset helper');
assert.match(resetMatch[1], /addFishAssessmentRequestRef\.current \+= 1/);
assert.match(resetMatch[1], /setIsAddFishAssessmentLoading\(false\)/);
assert.match(resetMatch[1], /setAddFishProductAssessment\(null\)/);
assert.match(resetMatch[1], /setAddFishCompatibilityReview\(null\)/);
assert.equal((aquariumSource.match(/setAddFishCompatibilityReview\(null\)/g) || []).length, 1, 'all exits/edits must clear review through the reset helper so stale async explanations cannot revive');
assert.match(aquariumSource, /handleAddFishSubmit=\{addFishCompatibilityReview\s*\? addFishCompatibilityReview\.policy === 'block'\s*\? resetAddFishAssessmentState\s*:/, 'blocked footer action must use the shared reset helper');
assert.match(cardSource,/onClick=\{resetAddFishAssessmentState\}/);

const serviceSource = readFileSync(new URL('../src/services/compatibility/compatibility-assessment.service.ts', import.meta.url), 'utf8');
assert.match(serviceSource, /if \(mode !== 'cloud'\) return fallback/);
assert.match(serviceSource, /compatibility-assessment/);
assert.match(serviceSource, /schemaVersion !== COMPATIBILITY_PRODUCT_SCHEMA_VERSION/);
assert.match(serviceSource, /assessmentMode !== 'planned_addition'/);
assert.match(serviceSource, /remote\.details\.authority\.status !== decision\.status/);
assert.match(serviceSource, /main\?\.judgment === getCompatibilityStatusLabel\(status, 'zh-CN'\)/);
assert.match(serviceSource, /isCompatibilityUserReadableText\(text, 'reason'\)/);
assert.match(serviceSource, /isCompatibilityUserReadableText\(text, 'action'\)/);
assert.doesNotMatch(serviceSource, /method:\s*['"](POST|PATCH|PUT|DELETE)['"]/);
assert.doesNotMatch(serviceSource, /\.insert\(|\.update\(|\.delete\(|\.upsert\(/);

console.log('Compatibility result-card wiring PASS: whole-tank deterministic authority drives status, local/Preview gets immediate readable fallback, cloud explanation is read-only and authority-clamped, and technical evidence stays behind 查看依据.');
