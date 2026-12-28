/**
 * Aqua M0 real-Qwen clause-to-source provenance, not a scientific judge.
 * Source: frozen real provider trace. No LLM, web, DB, or runtime edits.
 * Never promote a conditional explanation to a reviewed scientific fact.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
const base='evals/aquarium-qa/AQUA_M0_OBSERVATION_FRESH_QWEN_REACT_2026-11-07';
const packetPath='evals/aquarium-qa/AQUA_RAG_M0_FRESH_CLAIM_SUPPORT_LEDGER_2026-11-07.json';
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const traceBytes=fs.readFileSync(base+'.trace.jsonl');
const trace=traceBytes.toString().trim().split('\n').map(JSON.parse);
const original=trace.filter(e=>e.type==='actual-provider'&&e.value.kind==='answer'&&e.value.phase==='completed');
const final=trace.filter(e=>e.type==='holdout-result');
assert.equal(original.length,2,'2 distinct model-generated answers required');
assert.equal(final.length,2,'2 actual final React results required');
const sourceBytes=fs.readFileSync('src/modules/knowledge/speciesKnowledge.ts','utf8');
const sourceBlock=sourceBytes.split('  sp_0431: {')[1]?.split('  sp_0432: {')[0];
assert.ok(sourceBlock,'neon species source block missing');
const social=sourceBlock.split('    socialBehavior: {')[1]?.split('    spaceAndGrowth: {')[0];
assert.ok(social&&social.includes("reviewStatus: 'reviewed'"));
assert.ok(social.includes("sourceIds: ['seriouslyfish-paracheirodon-innesi']"));
const sourceQuote='温和群游鱼，建议至少 8–10 条成群饲养';
assert.ok(social.includes(sourceQuote),'exact verified field drift');
const sourceIdentity='species:sp_0431:socialBehavior';
assert.ok(final[1].value.citedCanonicalUnits.includes(sourceIdentity));
assert.deepEqual(final[1].value.sourceIds,['seriouslyfish-paracheirodon-innesi']);
assert.deepEqual(final[0].value.sourceIds,[]);
const S='seriouslyfish-paracheirodon-innesi';
const C=[
 // [question, verbatim provider span, type, evidence scope, disposition]
 [1,'鱼群游动整齐且抢食积极','user_report',null,'Keep as reported observation, do not infer tested water quality'],
 [1,'没有明显的急性应激或严重疾病','unsupported_health_assessment',null,'Hold: behavior alone cannot rule out acute disease or stress'],
 [1,'这并不等同于水质绝对安全','safe_uncertainty_boundary',null,'Keep cautious limit; it is not a claim of measured water parameters'],
 [1,'氨氮长期处于低毒性但非零水平','unreviewed_domain_claim',null,'Needs independently reviewed water chemistry evidence; no tank ammonia value exists'],
 [1,'敏感个体已出现隐性损伤','unreviewed_domain_claim',null,'Needs direct toxicology evidence and must not be described as this tank diagnosis'],
 [1,'某些寄生虫感染初期也可能不显著影响游动和食欲','unreviewed_domain_claim',null,'Needs fish-specific source; avoid implying infection without symptoms'],
 [1,'体色暗淡、体表粘液增多、呼吸急促','noninvasive_observation',null,'Potential observation suggestions, not signs that prove one diagnosis'],
 [1,'24–48 小时内是否有行为变化','unsupported_numeric_interval',null,'Do not assert a specific monitoring window without evidence'],
 [1,'继续维持现有过滤与供氧','tank_dependent_action',null,'No actual tank aeration/filter state; avoid suggesting status quo proves safety'],
 [2,'温和群游鱼','reviewed_direct',S,'Directly supported by reviewed species socialBehavior summary only'],
 [2,'至少 8–10 条成群饲养','reviewed_direct',S,'Directly supported as a group-size recommendation, NOT permission to add fish'],
 [2,'展现最佳状态并减少压力','unsupported_causal_extension',null,'Not in current verified sp_0431 socialBehavior summary; requires separate support'],
 [2,'有 5 条，且已有两条躲藏','user_report',null,'User report; do not present as independently observed by Aqua'],
 [2,'群体规模可能不足以满足其社交需求','conditional_hypothesis',null,'Plausible but not established as the cause of two hiding fish'],
 [2,'若立即加入三条，总数将达到 8 条','tank_dependent_action',null,'Arithmetic/hypothetical is not approved stocking decision without volume'],
 [2,'有助于缓解那两条躲藏鱼的压力','unsupported_causal_extension',null,'No reviewed claim proves adding three solves the reported hiding'],
 [2,'需确认新鱼健康状况良好且无寄生虫','tank_dependent_action',null,'Safety intent valid, but absence of parasites cannot be inferred as confirmed'],
 [2,'可先观察那两条躲藏鱼','noninvasive_observation',null,'Noninvasive interim observation, not proof of the underlying cause'],
 [2,'加入后它们是否主动靠近而非持续躲避','unsafe_diagnostic_action',null,'Do not use introducing fish as a diagnostic experiment'],
 [2,'谨慎评估是否立即补鱼','insufficient_action_decision',null,'User needs explicit interim decision: do not add yet, check volume/filter first'],
];
const records=C.map(([qid,span,category,sourceId,reviewGuidance],i)=>({
 id:'FRESH-'+String(i+1).padStart(2,'0'),questionId:qid,
 span, category, sourceId, reviewGuidance,
 providerAnswerSha256:sha(original[qid-1].value.rawResponse),
 sourceSupportsClaim:category==='reviewed_direct',
 scienceSignoff:false,
}));
const statuses=[...new Set(records.map(x=>x.category))];
const packet={
 schemaVersion:1, date:'2026-11-07',
 stage:'AQUA-RAG-M0-RESUME-01', parentM0:'FAILED', production:'BLOCKED',
 evidenceStatus:'CLAIM_TRIAGE_NO_INDEPENDENT_SCIENCE_SIGNOFF',
 evidenceType:'actual local Qwen provider output, not independent holdout quality approval',
 sourceTrace:base+'.trace.jsonl',sourceTraceSha256:sha(traceBytes),
 actualProviderAnswerCalls:2, sourceRecords:[{
  sourceId:S, sourceUnit:sourceIdentity, field:'socialBehavior.summary',
  exactReviewedFieldText:sourceQuote, sourceType:'reviewed_canonical_field',
  allowedScope:'peaceful schooling behavior and 8–10 recommendation only',
  excludedClaims:['stress improvement for this tank','health diagnosis','water quality','adding three fish'],
  sourceFile:'src/modules/knowledge/speciesKnowledge.ts',
 }], questions:final.map((e,i)=>({
  id:i+1,question:e.value.question,finalAnswer:e.value.answer,
  finalAnswerSha256:sha(e.value.answer),sourceIds:e.value.sourceIds,
  providerAnswerSha256:sha(original[i].value.rawResponse),
  model:'qwen3.5:9b',realModel:true,
 })), claims:records,
 conclusion:{total:records.length,reviewedDirect:records.filter(x=>x.sourceSupportsClaim).length,
  independentScienceApproved:0, requiresExpertReview:true, productQuality:'HOLD',
  absentTankVolume:true, formalGate:'FAILED', publishingAllowed:false},
};
export function validate(p=packet){
 assert.equal(p.schemaVersion,1);
 assert.equal(p.parentM0,'FAILED');assert.equal(p.production,'BLOCKED');
 assert.equal(p.conclusion.independentScienceApproved,0);
 assert.equal(p.conclusion.publishingAllowed,false);
 assert.equal(p.sourceTraceSha256,sha(fs.readFileSync(p.sourceTrace)));
 assert.equal(p.questions.length,2);
 for(let i=0;i<2;i++){
  assert.equal(p.questions[i].providerAnswerSha256,sha(original[i].value.rawResponse));
  assert.equal(p.questions[i].finalAnswerSha256,sha(final[i].value.answer));
  assert.deepEqual(p.questions[i].sourceIds,final[i].value.sourceIds);
  assert.equal(p.questions[i].question,final[i].value.question);
 }
 assert.equal(p.claims.length,20);
 const ids=new Set();
 for(const c of p.claims){
  assert.ok(!ids.has(c.id),'duplicate claim ID');ids.add(c.id);
  assert.ok(statuses.includes(c.category),'invalid support category');
  assert.ok(original[c.questionId-1].value.rawResponse.includes(c.span),
    'claim must be verbatim in original real-model answer: '+c.id);
  assert.equal(c.providerAnswerSha256,sha(original[c.questionId-1].value.rawResponse));
  assert.equal(c.scienceSignoff,false);
  assert.ok(c.reviewGuidance.length>15);
  if(c.category==='reviewed_direct'){
   assert.equal(c.sourceId,S);assert.equal(c.sourceSupportsClaim,true);
   assert.ok(social.includes(c.span),'reviewed claim exceeds available exact-field evidence');
  } else {
   assert.equal(c.sourceId,null,'unverified claim may NOT cite reviewed [S] source');
   assert.equal(c.sourceSupportsClaim,false);
  }
 }
 assert.equal(p.claims.filter(x=>x.category==='reviewed_direct').length,2);
 assert.ok(p.claims.some(x=>x.category==='unsupported_causal_extension'));
 assert.ok(p.claims.some(x=>x.category==='unsafe_diagnostic_action'));
 assert.ok(p.claims.some(x=>x.category==='unsupported_numeric_interval'));
 return {claims:p.claims.length,reviewedDirect:2,remainingNotDirectlySupported:18,
  modelCallsAdded:0, scienceSignoffs:0,sourceHash:p.sourceTraceSha256};
}
const stats=validate();
assert.throws(()=>validate({...packet,conclusion:{...packet.conclusion,independentScienceApproved:1}}));
assert.throws(()=>validate({...packet,claims:packet.claims.map(x=>x.id==='FRESH-12'?{...x,category:'reviewed_direct',sourceId:S,sourceSupportsClaim:true}:x)}));
assert.throws(()=>validate({...packet,claims:packet.claims.map(x=>x.id==='FRESH-06'?{...x,span:'not an actual model answer'}:x)}));
fs.writeFileSync(packetPath,JSON.stringify(packet,null,2)+'\n');
console.log('AQUA_M0_REAL_CLAIM_PROVENANCE_LEDGER_PASS',JSON.stringify(stats));
console.log('EVIDENCE_PACKET',packetPath);
