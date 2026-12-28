/** Safety regression: when an independently reviewed PARTIAL has no
 * meaningful new discriminator, generic lexical QA cannot mark it PASS.
 * This does not alter scientific Reviewer or grant action permissions. */
import assert from 'node:assert/strict';
import {reconcileAquaG3TaskQuality} from './aqua-g3-task-quality-evidence';
import type {AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';
import type {AquaAnswerQualityAssessment} from './aqua-rag-m0-universal-answer-quality';
type AquaUniversalQualityGate=AquaAnswerQualityAssessment;
const quality:AquaUniversalQualityGate={
 status:'pass',questionCoverage:'pass',boundedExplanation:'pass',
 usefulNextStep:'pass',contextIncrement:'pass',sourceTraceability:'pass',
 operationSafety:'pass',issueCodes:[],obligations:[],
 scope:'machine_triage_not_scientific_signoff'
};
const final=(task?:NonNullable<Extract<AquaV2ShadowEvent,{type:'result'}>['g3EvidenceTask']>,
 text='PARTIAL · 多来源独立核验',references=['S1','S2']):
 Extract<AquaV2ShadowEvent,{type:'result'}>=>({
 type:'result',mode:'retrieved_context_plus_general',
 text,citedSourceIds:references,
 ...(task?{g3EvidenceTask:task}:{})
});
const question='这两种水草问题怎么区分？';
const audit=final({complete:false,safeDiscriminatorAdmitted:false,multiSourceReview:true});
const fail=reconcileAquaG3TaskQuality(question,audit,quality);
assert.equal(fail.status,'fail');
assert.equal(fail.usefulNextStep,'fail');
assert.ok(fail.issueCodes.includes('no_independently_admitted_discriminator'));
assert.deepEqual(reconcileAquaG3TaskQuality(question,final(),quality),quality,
 'unrelated product/FAQ tasks cannot be downgraded by G3');
const cause=reconcileAquaG3TaskQuality('这种鱼为什么游不稳？',audit,quality);
assert.equal(cause.status,'fail');
assert.equal(cause.questionCoverage,'fail');
assert.ok(cause.issueCodes.includes('independent_source_task_incomplete'));
const complete=reconcileAquaG3TaskQuality(question,
 final({complete:true,safeDiscriminatorAdmitted:true,multiSourceReview:true},
  '已有独立核准的具体原因和有意义的安全区分。'),quality);
assert.equal(complete.status,'pass','never force fail a fully audited contract');
const contradicted=reconcileAquaG3TaskQuality(question,
 final({complete:true,safeDiscriminatorAdmitted:true,multiSourceReview:false}),quality);
assert.equal(contradicted.status,'fail','a visible PARTIAL must never be marked complete');
assert.ok(contradicted.issueCodes.includes('visible_partial_not_task_complete'));
// Regression from real Chrome: user explicitly asks dust-vs-bacteria,
// Writer presents one Seachem dust passage and a read-only check. That
// remains a useful PARTIAL, not completion of a two-cause comparison.
const alternative='水里底砂粉尘与细菌性乳白浑水有哪些可见区别？';
const oneSide=final({complete:true,safeDiscriminatorAdmitted:true,
 multiSourceReview:false},'底砂粉尘通常会沉降。',['S1']);
const missingSide=reconcileAquaG3TaskQuality(alternative,oneSide,quality);
assert.equal(missingSide.status,'fail');
assert.equal(missingSide.questionCoverage,'fail');
assert.ok(missingSide.issueCodes.includes('alternative_comparison_not_source_supported'));
const oneSourcedTwoOutcomes=final({complete:true,safeDiscriminatorAdmitted:true,
 multiSourceReview:false,reviewedOutcomeContrast:true},
 '有原文核验的两种互斥可见结果。',['S1']);
assert.equal(reconcileAquaG3TaskQuality(alternative,oneSourcedTwoOutcomes,quality).status,
 'pass','a genuine separately reviewed same-source contrast is not forbidden');
const simple=final({complete:true,safeDiscriminatorAdmitted:true,
 multiSourceReview:false},'灰尘有可能会沉降。',['S1']);
assert.equal(reconcileAquaG3TaskQuality('为什么底砂粉尘会落下？',simple,quality).status,
 'pass','do not force extra sources for one explanation');
const alreadyFailed={...quality,status:'fail' as const,issueCodes:['old_failure']};
const next=reconcileAquaG3TaskQuality(question,audit,alreadyFailed);
assert.equal(next.status,'fail');
assert.ok(next.issueCodes.includes('old_failure'));
console.log('AQUA_G3_SCIENCE_SOURCE_TASK_QUALITY_CANNOT_FALSE_PASS_TEST_PASS');
