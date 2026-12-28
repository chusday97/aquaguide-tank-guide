/** G3 independent-review fault containment.
 * Synthetic reviewer output tests only STRUCTURAL containment, never
 * verifies any scientific claim without a live independent model.
 */
import assert from 'node:assert/strict';
import {reviewAquaG3RealWriterAtoms} from './aqua-g3-real-writer-single-atomic-review-20261117';
import {buildAquaG3DocumentCorpus}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,auditAquaDocumentDecisions}
 from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const original=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(p=>p.text.length>=60);
assert.ok(original);
const claims=[
 {id:'c1',passageId:original.id,kind:'observation' as const,
  text:'这是一条需要逐项审核的来源解释。'},
 {id:'c2',passageId:original.id,kind:'observation' as const,
  text:'第二条来源解释也必须独立审核。'}
];
const row=(id:string):Record<string,unknown>=>({
 claimId:id,passageId:original.id,sourceSupported:true,
 sourceKind:'observation',
 axes:{subject:true,condition:true,relation:true,conclusion:true},
 questionRelevant:true,originalQuote:original.text.slice(0,60),
 reason:'验证结构门禁，不授予科学事实认证',
 sourceEffect:{sourceSupportsQuestionEffectType:false,
  effectRelation:'generic_background',originalEffectQuote:'',
  reason:'用户个体效果未获独立证据'}
});
const run=async (rows:unknown)=>reviewAquaG3RealWriterAtoms({
 question:'新缸出现陌生问题，可能是什么原因？',
 historyUser:[],claims,passages:[original],
 generate:async()=>JSON.stringify({sourceClaims:rows})
});
const partial=await run([row('c1'),{...row('c2'),originalQuote:'fake-publisher-quotation'}]);
assert.deepEqual(partial.map(d=>d.id),['c1'],
 'a malformed second decision must be dropped without erasing reviewed first decision');
const missing=await run([row('c1')]);
assert.deepEqual(missing.map(d=>d.id),['c1'],
 'one omitted decision is NOT approval; keep only reviewed c1');
const duplicated=await run([row('c1'),row('c1'),row('c2')]);
assert.deepEqual(duplicated.map(d=>d.id),['c2'],
 'any duplicated reviewer decision ID is ambiguous and cannot be approved');
const forgedEffect=await run([
 {...row('c1'),sourceEffect:{
  sourceSupportsQuestionEffectType:true,effectRelation:'direct',
  originalEffectQuote:'invented effect not actually in publisher',reason:'forged'}},
 row('c2')]);
assert.deepEqual(forgedEffect.map(d=>d.id),['c2']);
const malformedFields=await run([row('c1'),{...row('c2'),axes:{subject:true}}]);
assert.deepEqual(malformedFields.map(d=>d.id),['c1']);
const rejected=await run([{...row('c1'),sourceSupported:'yes'},{
 ...row('c2'),originalQuote:'not in the publisher'}]);
assert.equal(rejected.length,0);
const audit=auditAquaDocumentDecisions(claims,missing,[original],true);
assert.equal(audit.rejected.some(x=>x.claimId==='c2'
 &&x.reason==='missing_exact_source_or_decision'),true,
 'downstream SHA/NLI audit MUST explicitly reject missing independent decisions');
await assert.rejects(async()=>reviewAquaG3RealWriterAtoms({
 question:'新问题',historyUser:[],claims,passages:[original],
 generate:async()=>JSON.stringify({notSourceClaims:[]})
}),/AQUA_G3_ATOMIC_DECISIONS_MISSING/u);
console.log('AQUA_G3_ATOMIC_REVIEW_PARTIAL_MALFORMED_ROW_CONTAINMENT_PASS',
 JSON.stringify({publisherPassageId:original.id,partial:partial.length,
 missingDecisionsRejected:audit.rejected.length,
 forgedEffectRejected:true,allMalformedRejected:true}));
