import assert from 'node:assert/strict';
import fs from 'node:fs';
const file='evals/aquarium-qa/M0_CARE08_CARE19_REAL_ANSWER_CLAUSE_SUPPORT_2026-11-03.json';
const packet=JSON.parse(fs.readFileSync(file,'utf8'));
const original=JSON.parse(fs.readFileSync(packet.originalAnswerFile,'utf8'));
const c08=JSON.parse(fs.readFileSync(packet.referenceSourcePackets[0],'utf8'));
const c19=JSON.parse(fs.readFileSync(packet.referenceSourcePackets[1],'utf8'));
const atoms=new Set([...c08.atomicClaims.map(x=>x.id),...c19.atomicClaims.map(x=>x.atomId)]);
const byAnswer=new Map(original.rows.map(x=>[x.id,x]));
const sourceMap=new Map(packet.sources.map(x=>[x.id,x]));
const statuses=new Set(['user_observation','conditional_candidate','compound_mixed','not_established','safety_precaution','safety_prerequisite_missing']);
const permitted=new Set(['restate_user_observation','possible_not_diagnosis','split_then_qualify','do_not_assert','possible_not_guaranteed','noninvasive_observation','precaution_only','reassess_not_certainty','condition_on_media_role','possible_only','manual_model_and_disconnection_first','do_not_instruct','prerequisite_disconnected_and_media_type','preserve_bio_media_if_functional','not_actionable_until_prerequisites']);
export function validatePacket(p=packet){
 assert.equal(p.schemaVersion,1);
 assert.equal(p.expertSignoff,false);
 assert.equal(p.sourceVerifiedForRuntime,false);
 assert.equal(p.runtimeAdmitted,false);
 assert.equal(p.approvedClaims,0);
 assert.equal(p.citationAllowed,false);
 const sourceIds=new Set(p.sources.map(x=>x.id));
 assert.equal(sourceIds.size,p.sources.length,'duplicate source id');
 for(const s of p.sources){
  assert.match(s.url,/^https:\/\//u);
  assert.ok(s.locator.length>=12);
  assert.ok(s.scope.length>=16);
 }
 const ids=new Set();
 for(const e of p.entries){
  assert.ok(!ids.has(e.id),'duplicate claim id');
  ids.add(e.id);
  assert.ok(statuses.has(e.support));
  assert.ok(permitted.has(e.permitted));
  const answer=byAnswer.get(e.caseId);
  assert.ok(answer,'original real model answer missing');
  assert.ok(answer.answer.includes(e.span),'claim span not verbatim in saved real-model output: '+e.id);
  assert.ok(e.note.length>=8&&e.claim.length>=10);
  assert.ok(['low','moderate','high'].includes(e.risk));
  for(const sourceId of e.sourceIds)assert.ok(sourceIds.has(sourceId),'invented source id: '+sourceId);
  for(const atom of e.originAtoms)assert.ok(atoms.has(atom),'unknown packet atom: '+atom);
  if(e.support==='not_established'||e.support==='user_observation')
   assert.equal(e.sourceIds.length,0,'unsupported/observation must not launder citations');
  if(e.support==='conditional_candidate'||e.support==='compound_mixed'||e.support==='safety_prerequisite_missing')
   assert.ok(e.sourceIds.length>0,'candidate claim must have publisher/manual reference');
  if(e.support==='safety_prerequisite_missing')
   assert.ok(e.risk==='high','unsafe independent action requires high risk');
 }
 assert.equal(p.entries.length,20,'claim packet changed: re-run independent review gate');
 assert.equal(p.entries.filter(x=>x.caseId==='BROWN-DUST').length,9);
 assert.equal(p.entries.filter(x=>x.caseId==='WEAK-FILTER').length,11);
 assert.ok(p.entries.some(x=>x.id==='C08-A04'&&x.support==='not_established'));
 assert.ok(p.entries.some(x=>x.id==='C19-A08'&&x.support==='not_established'));
 assert.ok(p.entries.some(x=>x.id==='C19-A09'&&x.permitted==='prerequisite_disconnected_and_media_type'));
 return {
  statuses:Object.fromEntries([...statuses].map(k=>[k,p.entries.filter(x=>x.support===k).length])),
  total:p.entries.length,scientificSignoffs:p.approvedClaims,
  realModelAnswerCases:2,sources:p.sources.length,
 };
}
if(process.argv[1]?.endsWith('validate-aqua-m0-claim-evidence-packet.mjs')){
 const report=validatePacket();
 assert.throws(()=>validatePacket({...packet,approvedClaims:1}));
 assert.throws(()=>validatePacket({...packet,entries:packet.entries.map(x=>x.id==='C19-A08'?{...x,sourceIds:['phantom-evidence']}:x)}));
 assert.throws(()=>validatePacket({...packet,entries:packet.entries.map(x=>x.id==='C08-A04'?{...x,span:'从未出现在原回答的捏造句子'}:x)}));
 console.log('M0_REAL_ANSWER_SOURCE_CLAIM_LEDGER_INTEGRITY_PASS '+JSON.stringify(report));
}
