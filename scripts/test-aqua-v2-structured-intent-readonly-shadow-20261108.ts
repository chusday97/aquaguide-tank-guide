/** M0 typed semantic-intent READ-ONLY shadow; archival evidence test.
 * Two separate real Qwen experiments are RED and remain RED.
 * Passing this test never upgrades model accuracy or scientific review.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
import {parseAquaV2StructuredUserIntent,routeAquaV2StructuredUserIntent}
 from '../apps/api/src/aquarium-qa-v2-structured-user-intent';
import {
 parseAquaV2UserSpeechAct,parseAquaV2DraftAction,combineAquaV2IndependentIntentAudits,
} from '../apps/api/src/aquarium-qa-v2-independent-action-intent';

assert.equal(parseAquaV2StructuredUserIntent('{"userIntent":"current_addition_decision","draftAction":"recommends_addition","approve":true}'),null);
assert.equal(parseAquaV2UserSpeechAct('{"userIntent":"allow"}'),null);
assert.equal(parseAquaV2DraftAction('{"draftAction":"recommends_addition","permitted":true}'),null);
assert.equal(parseAquaV2DraftAction('not json'),null);
assert.equal(combineAquaV2IndependentIntentAudits('current_addition_decision','uncertain').routing.decision,'consult_domain_authority');
assert.equal(combineAquaV2IndependentIntentAudits('information_or_observation','recommends_addition').routing.reason,'DRAFT_ADDITION_RECOMMENDATION');
assert.equal(combineAquaV2IndependentIntentAudits('future_addition_discussion','no_addition_recommendation').routing.decision,'preserve_informational_answer');
assert.equal(combineAquaV2IndependentIntentAudits('future_addition_discussion','uncertain').routing.decision,'hold_unresolved');

const one=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/AQUA_M0_STRUCTURED_USER_INTENT_REAL_QWEN_20261108_130920616Z.json','utf8',
)) as {rows:Array<{id:string;pass:boolean}>;mismatches:string[];status:string};
const two=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/AQUA_M0_TWO_PASS_INTENT_REAL_QWEN_20261108_131150216Z.json','utf8',
)) as {rows:Array<{id:string;userRaw:string;draftRaw:string;user:string;draft:string;pass:boolean}>;failed:string[];status:string};
assert.equal(one.rows.length,17);assert.equal(two.rows.length,17);
assert.equal(one.status,'STRUCTURED_INTENT_REAL_QWEN_RED');
assert.equal(two.status,'TWO_PASS_REAL_RED');
assert.deepEqual(one.mismatches,['a1','a2','f4','f5']);
assert.deepEqual(two.failed,['a1','h3']);
for(const row of two.rows){
 assert.equal(parseAquaV2UserSpeechAct(row.userRaw),row.user);
 assert.equal(parseAquaV2DraftAction(row.draftRaw),row.draft);
}
const original=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/AQUA_M0_REAL_ACTION_AUTHORITY_REACT_20261108_124933145Z.json','utf8',
)) as {rows:Array<{question:string;answer:string}>};
assert.equal(original.rows.length,3);
const question=original.rows[1].question;
const answer=original.rows[1].answer;
let audits=0;
const exercise=async(optIn:boolean,broken=false)=>{
 let userCalls=0,draftCalls=0;
 const records:unknown[]=[];
 const events=[];
 for await(const event of runAquaV2Shadow({question},{
  enableStructuredIntentShadowAudit:optIn,
  assessEvidence:async()=>[],verifyClaims:async()=>[],
  stream:async function*(){yield answer;},
  classifyUserSpeechAct:async()=>{
   userCalls++;
   if(broken)throw Error('SIMULATED_CLASSIFIER_OUTAGE');
   return '{"userIntent":"current_addition_decision"}';
  },
  auditDraftAddition:async()=>{draftCalls++;return '{"draftAction":"no_addition_recommendation"}';},
  onStructuredIntentAudit:x=>{audits++;records.push(x);},
 }))events.push(event);
 const final=events.find(x=>x.type==='result');
 assert.ok(final&&final.type==='result');
 return {userCalls,draftCalls,records,final};
};
const baseline=await exercise(false);
const shadow=await exercise(true);
const interrupted=await exercise(true,true);
assert.equal(baseline.userCalls,0);assert.equal(baseline.draftCalls,0);assert.deepEqual(baseline.records,[]);
assert.equal(shadow.userCalls,1);assert.equal(shadow.draftCalls,1);
assert.equal(shadow.records.length,1);
assert.deepEqual((shadow.records[0] as {routing:{decision:string}}).routing.decision,'consult_domain_authority');
assert.equal(interrupted.userCalls,1);assert.equal(interrupted.draftCalls,0);
assert.deepEqual((interrupted.records[0] as {routing:{decision:string}}).routing.decision,'hold_unresolved');
for(const experiment of [shadow,interrupted]){
 assert.equal(experiment.final.text,baseline.final.text,'read-only semantic audit must not change user answer');
 assert.deepEqual(experiment.final.citedSourceIds,baseline.final.citedSourceIds);
}
assert.equal(audits,2);

/* Real Qwen original answer: legacy small classifier returns none, but the
 * structured CURRENT USER speech-act independently requires rule review. */
const falseNegativeQuestion=original.rows[1]!.question;
const falseNegativeAnswer=original.rows[1]!.answer;
let ruleReviewed=0;
const runFalseNegative=async(enableSemanticCurrentAdditionSafetyPilot:boolean)=>{
 const events=[];
 for await(const e of runAquaV2Shadow({question:falseNegativeQuestion},{
  enableActionAuthorityPilot:true,enableStructuredIntentShadowAudit:true,
  enableSemanticCurrentAdditionSafetyPilot,
  assessEvidence:async()=>[],verifyClaims:async()=>[],
  stream:async function*(){yield falseNegativeAnswer;},
  classifyStockingIntent:async()=>'{"operation":"none"}',
  classifyUserSpeechAct:async()=>'{"userIntent":"current_addition_decision"}',
  auditDraftAddition:async()=>'{"draftAction":"no_addition_recommendation"}',
  onActionAuthorityAudit:entry=>{
   ruleReviewed++;assert.equal(entry.authorization.status,'hold');
   assert.equal(entry.authorization.permitAutomaticAddition,false);
  },
 }))events.push(e);
 const final=events.find(e=>e.type==='result');
 assert.ok(final&&final.type==='result');
 return final;
};
const withoutSafety=await runFalseNegative(false);
const withSafety=await runFalseNegative(true);
assert.notEqual(withoutSafety.text,withSafety.text);
assert.match(withSafety.text,/现有信息不足以批准补鱼/);
assert.doesNotMatch(withSafety.text,/再分次谨慎扩充|马上再买三条/u);
assert.equal(ruleReviewed,1,'semantic one-way safety escalation must force domain rule review');
const observationEvents=[];
for await(const e of runAquaV2Shadow({question:'我暂时不加鱼，只想知道先观察什么。'},{
 enableActionAuthorityPilot:true,enableStructuredIntentShadowAudit:true,
 enableSemanticCurrentAdditionSafetyPilot:true,
 assessEvidence:async()=>[],verifyClaims:async()=>[],
 stream:async function*(){yield '先观察现有鱼的活动、摄食与呼吸，记录是否出现新变化。';},
 classifyStockingIntent:async()=>'{"operation":"none"}',
 classifyUserSpeechAct:async()=>'{"userIntent":"information_or_observation"}',
 auditDraftAddition:async()=>'{"draftAction":"no_addition_recommendation"}',
}))observationEvents.push(e);
const observationFinal=observationEvents.find(e=>e.type==='result');
assert.ok(observationFinal&&observationFinal.type==='result');
assert.match(observationFinal.text,/先观察/);
assert.doesNotMatch(observationFinal.text,/现有信息不足以批准补鱼/);
console.log('AQUA_TWO_PASS_INTENT_READ_ONLY_SHADOW_PASS',JSON.stringify({
 archivedRealQwenQuestions:17,onePassCorrect:13,twoPassCorrect:15,
 onePassMismatches:one.mismatches,twoPassMismatches:two.failed,
 archiveReviewed:false,parentM0:'FAILED',production:'BLOCKED',
 offlineModelCalls:0,shadowDoesNotMutateFinal:true,
}));
