import assert from 'node:assert/strict';
import {auditAquaGeneralFallback,salvageAquaGeneralFallback} from './aqua-rag-m0-general-model-fallback';
import {QUESTION_INTENT_FIRST_PROMPT} from './aqua-rag-m0-question-intent';
const question='那如果只是偶尔这样，它也照常吃食，我先留意什么？';
const intent={task:'observation' as const,subjectQuote:'我先留意什么',
 target:'应优先观察的排便变化',searchTerms:['排便形态','食欲变化']};
assert.ok(QUESTION_INTENT_FIRST_PROMPT.includes('observation')&&QUESTION_INTENT_FIRST_PROMPT.includes('哪些变化'));const base={task:'observation',questionAnchor:question,
 directAnswer:'先留意排便形态是否持续改变，以及进食和游动有没有与平时不同。',
 explanation:'这些是用户可以直接对照的现象，有助于判断情况是否持续，但无法据此确认具体病因。',
 nextCheck:'对比下一次排便与以往记录的差异。',followUp:null};
assert.equal(auditAquaGeneralFallback(JSON.stringify(base),question,intent).approved,true);
const reassurance={...base,directAnswer:'如果偶尔这样且仍吃食，通常无需立即干预。'};
const badAudit=auditAquaGeneralFallback(JSON.stringify(reassurance),question,intent);
assert.equal(badAudit.approved,false);
assert.ok(badAudit.reasons.includes('unsupported_clinical_inference_or_reassurance'),
 JSON.stringify(badAudit));
const unsupportedTime={...base,nextCheck:'先观察未来24小时内有没有其他异常。'};
const durationAudit=auditAquaGeneralFallback(JSON.stringify(unsupportedTime),question,intent);
assert.equal(durationAudit.approved,false);
assert.ok(durationAudit.reasons.includes('unsupported_observation_duration'));
const userDeclared='我已经观察了24小时，现在怎么判断？';
const userDeclaredIntent={...intent,subjectQuote:'观察了24小时'};
const userAccepted={...base,questionAnchor:'观察了24小时',
 nextCheck:'核对已经观察的24小时中是否出现新的变化。'};
assert.equal(auditAquaGeneralFallback(JSON.stringify(userAccepted),userDeclared,userDeclaredIntent).approved,true,
 'user supplied 24h is a reported fact, not a model-invented interval');
const sanitization=salvageAquaGeneralFallback(JSON.stringify(unsupportedTime),question,intent);
assert.equal(sanitization.approved,true,JSON.stringify(sanitization.reasons));
assert.equal(sanitization.draft?.nextCheck,null,'unsourced 24h must not escape in next step');
console.log('AQUA_SOURCE_FREE_GENERIC_CLAIM_GUARD_PASS',JSON.stringify({
 observationIntent:true,clinicalReassuranceDenied:badAudit.reasons,
 unsupportedDurationDenied:durationAudit.reasons,
 recoveredWithoutInventedDuration:sanitization.draft?.nextCheck===null
}));
