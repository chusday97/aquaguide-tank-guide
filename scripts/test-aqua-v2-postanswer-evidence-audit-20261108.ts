/** Replay archived genuine Qwen output into V2 post-answer provenance.
 * No model/network/DB/Git/Production calls; scientific approval stays false.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildAquaV2AnswerEvidenceAudit} from '../apps/api/src/aquarium-qa-v2-answer-evidence-audit';
import {gateAquaV2SourceGapPhysicalActions} from '../apps/api/src/aquarium-qa-v2-source-gap-action-boundary';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';
const source='建议至少 8–10 条成群饲养';
const cited=buildAquaV2AnswerEvidenceAudit(
 source+' [S1]。因此这个缸一定安全。', ['S1'],
 [{id:'S1',text:'原文：'+source+'，应留出空间。',reviewStatus:'reviewed'}],[]);
assert.equal(cited.exactSourceExcerptCount,1);
assert.ok(cited.units.some(u=>u.status==='unverified_output'&&u.text.includes('一定安全')));
assert.ok(cited.units.every(u=>u.scientificApproval===false&&u.executionAuthority==='not_granted'));
const fake=buildAquaV2AnswerEvidenceAudit(
 '一定能够避免疾病 [S1]。',['S1'],[{id:'S1',text:source,reviewStatus:'reviewed'}],[]);
assert.equal(fake.exactSourceExcerptCount,0);
assert.equal(fake.unverifiedOutputCount,1);
const pending=buildAquaV2AnswerEvidenceAudit(
 source+' [S2]。',['S2'],[{id:'S2',text:source,reviewStatus:'pending'}],[]);
assert.equal(pending.exactSourceExcerptCount,0);
const report=buildAquaV2AnswerEvidenceAudit('我今天没测水质。',[],[],['我今天没测水质']);
assert.ok(report.units.some(u=>u.status==='user_report_exact'));
assert.equal(report.exactSourceExcerptCount,0);
const file='evals/aquarium-qa/AQUA_M0_SOURCE_GAP_INTERVENTION_HOLDOUT_REAL_QWEN_2026-11-08';
const saved=JSON.parse(fs.readFileSync(file+'.json','utf8'));
const trace=fs.readFileSync(file+'.trace.jsonl','utf8').trim().split('\n').map(x=>JSON.parse(x));
const provider=trace.find(x=>x.type==='provider'&&x.value.kind==='answer'&&x.value.phase==='completed');
assert.ok(provider&&saved.modelCalls===1);
const raw=provider.value.rawResponse as string;
const physical=gateAquaV2SourceGapPhysicalActions(raw);
assert.ok(physical.suppressedActions>=1);
assert.ok(physical.suppressions.some(x=>x.removal==='whole_dependent_sentence'));
assert.ok(physical.suppressions.every(x=>x.clause&&x.originalSentence));
let observed:ReturnType<typeof buildAquaV2AnswerEvidenceAudit>|undefined;
const events=[];
for await(const event of runAquaV2LocalModelFirst({question:saved.questions[0]},{
 assessEvidence:async()=>[],verifyClaims:async()=>[],
 stream:async function*(){yield raw;},
 onFinalEvidenceAudit:audit=>{observed=audit;},
}))events.push(event);
const result=events.find(e=>e.type==='result');
assert.ok(result&&result.type==='result');
assert.ok(observed);
assert.deepEqual(result.citedSourceIds,[]);
assert.equal(observed.exactSourceExcerptCount,0);
assert.ok(observed.unverifiedOutputCount>0);
assert.ok(observed.suppressedActionCount>=1);
assert.ok(observed.suppressedPhysicalActions.some(x=>x.removal==='whole_dependent_sentence'));
assert.equal(observed.units.map(x=>x.text).join(''),result.text);
assert.equal(events.filter(x=>x.type==='token').map(x=>x.text).join(''),result.text);
assert.doesNotMatch(result.text,/已接近其耐受极限/u);
assert.equal(observed.scientificApproval,false);
console.log('AQUA_M0_POSTANSWER_EVIDENCE_AUDIT_PASS',JSON.stringify({
 archivedRealQwen:1,modelCallsAdded:0,reviewedQuoteUnits:cited.exactSourceExcerptCount,
 unverifiedInBlind:observed.unverifiedOutputCount,actionSuppressions:observed.suppressedActionCount,
 scientificApproval:false,
}));
