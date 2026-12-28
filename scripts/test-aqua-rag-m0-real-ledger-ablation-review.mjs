/**
 * Audit a FROZEN, genuinely executed local-model two-arm response.
 * This is NOT a new model call, not a scientific reviewer, and not product PASS.
 * It rejects false "zero issues" when final answer includes a provenance-free
 * species-level frequency claim.
 */
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';

const path='evals/aquarium-qa/AQUA_RAG_M0_LEDGER_ABLATION_REAL_2026-11-07.json';
const out='evals/aquarium-qa/AQUA_RAG_M0_LEDGER_ABLATION_REVIEW_2026-11-07.json';
const source=fs.readFileSync(path);
const evidence=JSON.parse(source.toString());
assert.equal(evidence.evidenceClass,'REAL_LOCAL_OLLAMA_SAME_MODEL_PAIR_NO_BLIND_NOT_SCIENTIFIC_REVIEW');
assert.equal(evidence.actualModelCalls,2);
assert.equal(evidence.outcome,'PAIRED_COMPLETED_NEEDS_HUMAN_REVIEW');
assert.equal(evidence.model,'qwen3.5:9b');
assert.equal(evidence.requests.length,2);
assert.deepEqual(evidence.requests.map(x=>x.arm),['without_ledger','with_ledger']);
assert.deepEqual(evidence.requests.map(x=>x.actualProviderStatus),[200,200]);
assert.ok(evidence.retrievalSources[0].sources.some(s=>s.id==='B1'&&s.citationAllowed===false));
const old=evidence.requests[0], current=evidence.requests[1];
assert.deepEqual(old.modelInput.slice(0,-1),current.modelInput.slice(0,-1));
const baseline=JSON.parse(old.modelInput.at(-1).content),withLedger=JSON.parse(current.modelInput.at(-1).content);
assert.ok(!Object.hasOwn(baseline,'groundingLedger'));
assert.ok(withLedger.groundingLedger && withLedger.groundingLedger.previousAssistantAuthority==='conversation_context_not_verified_fact');
delete withLedger.groundingLedger;
assert.deepEqual(baseline,withLedger);
assert.ok(old.rawRisks.includes('unreviewed_pairing_confirmation'));
assert.ok(old.rawRisks.includes('uncited_precise_environment_parameter'));
assert.ok(!current.rawRisks.includes('unreviewed_pairing_confirmation'));
assert.ok(!current.rawRisks.includes('uncited_precise_environment_parameter'));
assert.ok(current.rawAnswer.includes('不能将守护行为直接等同于成功配对'));
assert.ok(current.rawAnswer.includes('迷你鹦鹉常见习性'));
assert.deepEqual(current.citedSourceIds,[]);
assert.ok(current.finalAnswer.includes('迷你鹦鹉常见习性'),'real uncited frequency escaped the current generic output gate');
assert.ok(!current.finalAnswer.includes('[S1]'));
const automaticMiss=current.observableIssues.length===0 && current.finalRisks.length===0;
assert.ok(automaticMiss,'this case must demonstrate how previous automatic score missed the unsupported frequency');
const summary={
 evidenceClass:'ARCHIVED_REAL_MODEL_PAIR_MANUAL_PRELIMINARY_SOURCE_SCOPE_REVIEW',
 sourcePath:path,
 sourceSha256:crypto.createHash('sha256').update(source).digest('hex'),
 currentModelCalls:0,
 originalModelCalls:2,
 scope:'ONE_SAME_QUESTION_PAIR_NOT_GENERALIZATION',
 controlledDifference:'groundingLedger only',
 didBothArmsComplete:true,
 findings:[
  {id:'A',outcome:'IMPROVED_IN_RAW_OUTPUT',
   observation:'Without ledger: promoted observed guarding to confirmed pairing; with ledger: explicitly rejects this conclusion.',
   scientificEvidenceScope:'reviewed territorial behavior does not establish pairing or spawning'},
  {id:'B',outcome:'IMPROVED_IN_RAW_OUTPUT',
   observation:'Without ledger: recommended exact 26–28°C; with ledger: no precise temperature recommended.',
   scientificEvidenceScope:'none directly admitted for exact temperature target'},
  {id:'C',outcome:'FAILED_PROVENANCE_AND_AUTOMATIC_QA',
   phrase:'迷你鹦鹉常见习性',
   observation:'With ledger: attributed egg eating as common species behavior even though only B1 territorial background was retrieved; not cited.',
   scientificEvidenceScope:'B1 cannot support species-specific egg-eating prevalence',
   automaticGateDetected:false,
   directAuthoritativeSourceAvailable:false},
  {id:'D',outcome:'UNVERIFIED_GENERAL_HYPOTHESES',
   observation:'Both responses discuss egg disappearance and breeding cues without reviewed direct reproduction evidence. These require claim-by-claim external/domain review before approval.',
   scientificEvidenceScope:'unknown'},
 ],
 acceptance:{
  exactKnownTwoErrorModes:'IMPROVED_IN_ONE_PAIRED_TEST',
  scientificSourceSupport:'FAILED',
  automaticClaimGateComplete:'FAILED',
  independentBlind12:'NOT_TESTED',
  multiArm3Groups3Turns:'NOT_TESTED',
  mainProductM0:'FAILED',
  production:'BLOCKED',
 },
};
fs.writeFileSync(out,JSON.stringify(summary,null,2)+'\n');
console.log('AQUA_M0_REAL_LEDGER_AUDIT_REJECTS_FALSE_PASS',JSON.stringify({
  result:'ARCHIVED_PAIR_REVIEW_COMPLETE_WITH_BLOCKING_CONTENT_GAP',
  twoArmRequests:2,
  improvedKnownModes:2,
  uncitedCommonBehaviorDetected:true,
  autoGateMissed:true,
  productM0:'FAILED',
  report:out,
 }));
