import assert from 'node:assert/strict';
import fs from 'node:fs';
import { resolveAnalyticsRuntimeConfig } from '../src/services/analytics/analytics-readiness.service';
import { buildApiConfig } from '../apps/api/src/config';

const readJson = (path: string) => JSON.parse(fs.readFileSync(path, 'utf8'));

const debt = readJson('docs/species_authority_debt_queue.json');
const identity = readJson('evaluation/product/identity-review-effective-targets.v1.json');
const identityAdjudications = readJson('evaluation/product/identity-review-adjudications.v1.json');
const variant = readJson('evaluation/product/species-knowledge-variant-projection-cohorts.v1.json');
const targeted = readJson('evaluation/product/targeted-field-projection-cohorts.v1.json');
const predationImpact = readJson('docs/compatibility_predation_decision_impact_audit.json');
const frozen = fs.readFileSync('FROZEN.yaml', 'utf8');

const identityAutomationEligible = identity.effectiveTargets.filter((target: any) =>
  target.automatedResearchAllowed === true
  || target.promotionAllowed === true
  || target.writesAuthority === true
  || target.requiresHumanReview !== true
);

const variantAutoPromotions = variant.rows.filter((row: any) => row.autoPromotionAllowed === true);
const targetedAutoPromotions = targeted.rows.flatMap((row: any) =>
  row.fields
    .filter((field: any) => field.autoPromotionAllowed === true)
    .map((field: any) => `${row.speciesId}:${field.field}`)
);

const codeOperableSignals = {
  conflictResolutionRows: debt.lane_counts.conflict_resolution,
  taxonomyReconciliationRows: debt.lane_counts.taxonomy_reconciliation,
  sourceProjectionSyncRows: debt.lane_counts.source_projection_sync,
  sourceReplacementRows: debt.lane_counts.source_replacement,
  identityAutomationEligibleTargets: identityAutomationEligible.length,
  variantFieldPolicyCandidates: variant.summary.fieldPolicyCandidates,
  variantAutoPromotionRows: variantAutoPromotions.length,
  targetedReviewCandidateSlots: targeted.summary.reviewCandidateFieldSlots,
  targetedDirectResearchSlots: targeted.summary.directFieldResearchSlots,
  targetedParentAuthorityGapSlots: targeted.summary.parentAuthorityGapSlots,
  targetedAutoPromotionSlots: targetedAutoPromotions.length,
  predationDecisionImpactResearchTargets: predationImpact.summary.riskDiscoveryReadyCatalogObjects,
};

for (const [key, value] of Object.entries(codeOperableSignals)) {
  assert.equal(value, 0, `${key} must remain zero before non-UI code closure can pass`);
}

assert.equal(identity.summary.historicalActionableRows, 28);
assert.equal(identity.summary.supersededByReviewedAuthorityRows, 1);
assert.equal(identity.summary.actionableRows, 27);
assert.equal(identity.summary.effectiveReviewTargets, 25);
assert.ok(identity.effectiveTargets.every((target: any) => target.requiresHumanReview === true));
assert.ok(identity.effectiveTargets.every((target: any) => target.automatedResearchAllowed === false));
assert.ok(identity.effectiveTargets.every((target: any) => target.promotionAllowed === false));
assert.ok(identity.effectiveTargets.every((target: any) => target.writesAuthority === false));
assert.equal(identityAdjudications.summary.catalogRows, 28);
assert.equal(identityAdjudications.summary.effectiveTargets, 26);
assert.equal(identityAdjudications.summary.confirmedIdentities, 1);
assert.equal(identityAdjudications.summary.explicitCatalogCorrections, 1);
assert.equal(identityAdjudications.summary.longTermHolds, 25);
assert.equal(identityAdjudications.summary.failClosedTargets, 25);
assert.equal(identityAdjudications.summary.activeLaunchBlockers, 0);
assert.equal(identityAdjudications.policy.longTermHoldIsLaunchBlocking, false);
assert.equal(identityAdjudications.policy.identityBoundaryRemainsFailClosed, true);
assert.equal(identityAdjudications.adjudications.filter((item: any) => item.disposition === 'confirmed_identity').length, 1);
assert.equal(identityAdjudications.adjudications.filter((item: any) => item.disposition === 'long_term_hold').length, 25);
assert.ok(identityAdjudications.adjudications.filter((item: any) => item.disposition === 'long_term_hold').every((item: any) => item.failClosed === true && item.resolvedIdentity === null));

assert.equal(variant.summary.variantProjectionRows, 87);
assert.equal(variant.summary.byCohort.identity_first, 86);
assert.equal(variant.summary.byCohort.parent_feeding_authority_gap, 1);
assert.equal(variant.summary.fieldPolicyCandidates, 0);
assert.ok(variant.rows.every((row: any) => row.autoPromotionAllowed === false));

assert.equal(targeted.summary.rows, 7);
assert.equal(targeted.summary.fieldSlots, 7);
assert.deepEqual(targeted.summary.byDisposition, { morphology_sensitive_hold: 7 });

assert.match(frozen, /Vision \/ image-recognition development and benchmark advancement \(temporarily frozen by 2026-10-25 priority\)/);
assert.match(frozen, /UI implementation, redesign, polish, layout and visual-performance work \(temporarily frozen by 2026-10-25 priority\)/);
assert.match(frozen, /Admin \/ SEO \/ Publish Center/);
assert.match(frozen, /Production environment configuration/);

const analytics = resolveAnalyticsRuntimeConfig({
  projectKey: process.env.VITE_POSTHOG_KEY,
  host: process.env.VITE_POSTHOG_HOST,
});

const apiConfig = buildApiConfig(process.env);
const feedbackDeliveryReady = Boolean(
  apiConfig.resendApiKey
  && apiConfig.feedbackEmailTo
  && apiConfig.feedbackEmailFrom
);

const report = {
  status: 'pass',
  nonUiCodeClosure: true,
  codeOperableRemaining: 0,
  launchClosed: true,
  launchBlockers: [],
  evidenceOrHumanGated: {
    identityReview: {
      historicalSourceReviewRows: identity.summary.historicalActionableRows,
      currentSourceReviewRows: identity.summary.actionableRows,
      currentEffectiveTargets: identity.summary.effectiveReviewTargets,
      supersededByReviewedAuthorityRows: identity.summary.supersededByReviewedAuthorityRows,
      confirmedIdentities: identityAdjudications.summary.confirmedIdentities,
      longTermHolds: identityAdjudications.summary.longTermHolds,
      failClosedTargets: identityAdjudications.summary.failClosedTargets,
      activeLaunchBlockers: identityAdjudications.summary.activeLaunchBlockers,
      automatedResearchEligible: 0,
    },
    variantProjection: {
      rows: variant.summary.variantProjectionRows,
      identityFirst: variant.summary.byCohort.identity_first,
      parentFeedingAuthorityGap: variant.summary.byCohort.parent_feeding_authority_gap,
      automaticPromotionCandidates: variant.summary.fieldPolicyCandidates,
    },
    targetedFields: {
      rows: targeted.summary.rows,
      fieldSlots: targeted.summary.fieldSlots,
      morphologySensitiveHolds: targeted.summary.morphologySensitiveHoldSlots,
      relationshipSpecificHolds: targeted.summary.relationshipSpecificHoldSlots,
      environmentBridgeEvidenceHolds: targeted.summary.environmentBridgeEvidenceHoldSlots,
      directResearchSlots: targeted.summary.directFieldResearchSlots,
      parentAuthorityGapSlots: targeted.summary.parentAuthorityGapSlots,
      reviewCandidateSlots: targeted.summary.reviewCandidateFieldSlots,
    },
    predationRiskDiscovery: {
      softDebtFields: predationImpact.summary.softRiskDiscoveryResearchDebtFields,
      decisionImpactingResearchTargets: predationImpact.summary.riskDiscoveryReadyCatalogObjects,
      noCurrentDecisionImpactCatalogObjects: predationImpact.summary.noCurrentDecisionImpactCatalogObjects,
      identityOrVariantHeld: predationImpact.summary.blockedByIdentityOrVariantCatalogObjects,
      otherHardHeld: predationImpact.summary.blockedByOtherHardEvidenceCatalogObjects,
    },
  },
  externalConfigGated: {
    analytics: {
      status: analytics.readiness.status,
      enabled: analytics.enabled,
      missingEnvKeys: analytics.readiness.missingEnvKeys,
    },
    feedbackEmail: {
      ready: feedbackDeliveryReady,
      requiredEnvKeys: ['RESEND_API_KEY', 'FEEDBACK_EMAIL_TO', 'FEEDBACK_EMAIL_FROM'],
    },
  },
  frozenOrExplicitScopeGated: {
    vision: true,
    ui: true,
    adminSeoPublishCenter: true,
    productionEnvironment: true,
  },
};

console.log('NON_UI_CODE_CLOSURE=PASS');
console.log(JSON.stringify(report));
