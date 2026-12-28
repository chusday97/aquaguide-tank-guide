import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {
 indexAquaOriginalDocuments,runAquaDocumentFirstShadow,
 auditAquaDocumentDecisions,
 type AquaOriginalDocument,type AquaVerifiedSnapshot,
 type AquaDocumentRanker,type AquaDocumentWriter,type AquaDocumentReviewer,
} from './aqua-rag-m0-document-first-shadow';

import {extractQuestionObligations} from './aqua-rag-m0-universal-answer-quality';
// A natural cause question must not become a two-source comparison just
// because it includes the words '可能是'. Hold out other intents as negatives.
assert.deepEqual(extractQuestionObligations('我刚搭的新鱼缸水看着像薄雾一样浑浊，这可能是什么原因？').map(x=>x.kind),['cause']);
assert.deepEqual(extractQuestionObligations('怎么区分两种可能原因？').map(x=>x.kind),['distinguish']);
assert.deepEqual(extractQuestionObligations('可能是照明问题吗？').map(x=>x.kind),['distinguish']);

const sha=(s:string)=>createHash('sha256').update(s).digest('hex');
// Synthetic source documents for structural tests ONLY, not publisher facts.
const sourceA='The outer housing of a water pump can produce a rattling sound when it vibrates against a nearby hard panel.\n\nA change in pump noise does not by itself establish that the motor is damaged.';
const sourceB='When tiny bubbles in a water column move upward, they can accumulate on nearby surfaces.\n\nThis observation alone cannot identify a particular chemical substance.';
const sourceC='Some aquatic plants form new submerged leaves after their growing conditions change.\n\nThe presence of new leaves does not prove that an older leaf has a nutrient deficiency.';
const docs:AquaOriginalDocument[]=[
 {id:'p-a',publisher:'Fixture A',url:'https://fixtures.invalid/a',
  rawText:sourceA,textSha256:sha(sourceA)},
 {id:'p-b',publisher:'Fixture B',url:'https://fixtures.invalid/b',
  rawText:sourceB,textSha256:sha(sourceB)},
 {id:'p-c',publisher:'Fixture C',url:'https://fixtures.invalid/c',
  rawText:sourceC,textSha256:sha(sourceC)},
];
const snapshots:AquaVerifiedSnapshot[]=docs.map(d=>({
 documentId:d.id,url:d.url,textSha256:d.textSha256,
 verification:'independent_publisher_fetch',
}));
const index=indexAquaOriginalDocuments(docs,snapshots);
assert.equal(index.length,6,'arbitrary source paragraphs, no per-question atom registry');
for(const p of index){
 const source=docs.find(d=>d.id===p.documentId)!;
 assert.equal(source.rawText.slice(p.offset,p.offset+p.text.length),p.text,
  'every ingested excerpt preserves original literal bytes and offset');
}
assert.equal(indexAquaOriginalDocuments(docs,[{
 ...snapshots[0],textSha256:'a'.repeat(64)
}]).length,0);
assert.equal(indexAquaOriginalDocuments([{
 ...docs[0],rawText:docs[0].rawText+' wrong tail'
}],snapshots).length,0);
assert.equal(indexAquaOriginalDocuments([{
 ...docs[0],url:'https://attacker.invalid/changed'
}],snapshots).length,0);
const q='为什么某水族设备靠近坚硬侧板时会发出嗡嗡声？';
let ranked=0,generated=0,reviewed=0;
const rank:AquaDocumentRanker=async args=>{
 ranked++;
 if(ranked===1)return args.candidates.filter(p=>p.documentId==='p-a')
  .slice(0,1).map(p=>p.id);
 return args.candidates.filter(p=>p.documentId==='p-a')
  .slice(0,1).map(p=>p.id);
};
const write:AquaDocumentWriter=async args=>{
 generated++;
 const p=args.passages[0];
 if(generated===1)return{claims:[
  {id:'c1',passageId:p.id,kind:'observation',
   text:'资料说明某设备外壳振动接触坚硬侧板时可能出现响声。'},
  {id:'c2',passageId:p.id,kind:'cause',
   text:'这台设备已经确认内部烧坏。'},
 ]};
 return{claims:[{
  id:'c3',passageId:p.id,kind:'cause',
  text:'设备外壳振动碰到侧板可能产生声音，这仍不能确认当前设备的具体故障。'
 }]};
};
const review:AquaDocumentReviewer=async args=>{
 reviewed++;
 return args.claims.map(c=>{
  const passage=args.passages.find(p=>p.id===c.passageId)!;
  return {id:c.id,passageId:c.passageId,
   status:c.id==='c2'?'insufficient':'supported',
   originalSpan:passage.text.slice(0,65),
   verifiedRelation:c.id==='c2'?'none':c.kind,reason:'independent evidence only',
  };
 });
};
const result=await runAquaDocumentFirstShadow({
 question:q,historyUser:[],documents:docs,verifiedSnapshots:snapshots,
 rank,write,review,
});
assert.equal(result.status,'complete');
assert.ok(result.answer.includes('外壳振动碰到侧板'));
assert.ok(result.answer.includes('资料说明'));
assert.ok(!result.answer.includes('已经确认内部烧坏'));
assert.equal(result.rejected.length,1);
assert.equal(result.retrievalAttempts,2);
assert.equal(result.generationAttempts,2);
assert.equal(generated,2);
assert.equal(reviewed,2);
assert.deepEqual(result.claims.map(c=>c.id),['c1','c3']);
// Forged passage, invented source span, dangerous physical operation, and
// individual health/damage certainty never gain original-source authority.
const one=index[0];
const bad=auditAquaDocumentDecisions([
 {id:'wrong',text:'没有来源也能确诊。',passageId:'p-fake#0',kind:'cause'},
 {id:'fabricated',text:'某设备振动接触侧板造成声响。',passageId:one.id,kind:'cause'},
 {id:'operation',text:'所以必须断电维修气泵。',passageId:one.id,kind:'cause'},
 {id:'individual',text:'你家这台机器已经确定损坏。',passageId:one.id,kind:'cause'},
],[
 {id:'wrong',passageId:'p-fake#0',status:'supported',verifiedRelation:'cause',
 originalSpan:one.text,reason:'model false positive'},
 {id:'fabricated',passageId:one.id,status:'supported',verifiedRelation:'cause',
 originalSpan:'Made up quote that is not in the original!',reason:'fake'},
 {id:'operation',passageId:one.id,status:'supported',verifiedRelation:'cause',
 originalSpan:one.text,reason:'fake authority'},
 {id:'individual',passageId:one.id,status:'supported',verifiedRelation:'cause',
 originalSpan:one.text,reason:'individual extrapolation'},
],index);
assert.equal(bad.accepted.length,0);
assert.equal(bad.rejected.length,4);
// Real Qwen divergence: writer classified an English cause as observation;
// the independent reviewer correctly found a causal clause. Keep the
// scientifically bounded original mechanism, never promote observation-only
// paragraphs just because a model called them causal.
const sourceCausal=index.find(p=>p.documentId==='p-a'&&p.text.includes('produce a rattling sound'))!;
const roleFix=auditAquaDocumentDecisions([{
 id:'role-misclassified',passageId:sourceCausal.id,
 kind:'observation',text:'设备外壳振动碰到硬板可能产生响声。',
}],[{
 id:'role-misclassified',passageId:sourceCausal.id,
 status:'supported',verifiedRelation:'cause',
 originalSpan:sourceCausal.text,reason:'source expression is causal',
}],[sourceCausal]);
assert.equal(roleFix.accepted.length,1);
assert.equal(roleFix.accepted[0].kind,'cause');
const nonCausal=index.find(p=>p.documentId==='p-a'&&p.text.includes('does not by itself'))!;
const falsePromotion=auditAquaDocumentDecisions([{
 id:'false-promotion',passageId:nonCausal.id,
 kind:'observation',text:'振动导致电机失效。',
}],[{
 id:'false-promotion',passageId:nonCausal.id,
 status:'supported',verifiedRelation:'cause',
 originalSpan:nonCausal.text,reason:'untrusted model',
}],[nonCausal]);
assert.equal(falsePromotion.accepted.length,0);
assert.equal(falsePromotion.rejected.length,1);
const ordinary=index.find(p=>p.documentId==='p-c'&&p.text.includes('new submerged leaves'))!;
const wrongWriterType=auditAquaDocumentDecisions([{
 id:'generic-observation',passageId:ordinary.id,kind:'cause',
 text:'一些水草在生长环境变化后会形成新的水下叶片。',
}],[{
 id:'generic-observation',passageId:ordinary.id,status:'supported',
 verifiedRelation:'observation',originalSpan:ordinary.text,
 reason:'correct publisher observational fact',
}],[ordinary]);
assert.equal(wrongWriterType.accepted.length,1,
 'independent auditor should correct general observation labeled cause');
assert.equal(wrongWriterType.accepted[0].kind,'observation');
const counterfeitCause=auditAquaDocumentDecisions([{
 id:'unsupported-mechanism',passageId:ordinary.id,kind:'cause',
 text:'水草长新叶导致鱼体中毒。',
}],[{
 id:'unsupported-mechanism',passageId:ordinary.id,status:'supported',
 verifiedRelation:'cause',originalSpan:ordinary.text,
 reason:'reviewer tries to certify an unstated cause',
}],[ordinary]);
assert.equal(counterfeitCause.accepted.length,0,
 'an observational source cannot be upgraded into an invented causal mechanism');

const noSource=await runAquaDocumentFirstShadow({
 question:q,historyUser:[],documents:docs,
 verifiedSnapshots:[],rank,write,review,
});
assert.equal(noSource.status,'no_verified_passages');
assert.equal(noSource.sourcePassages.length,0);
assert.equal(noSource.generationAttempts,0);
const noCause=await runAquaDocumentFirstShadow({
 question:q,historyUser:[],documents:docs,
 verifiedSnapshots:snapshots,rank:async args=>args.candidates
  .filter(p=>p.documentId==='p-b').slice(0,1).map(p=>p.id),
 write:async args=>({claims:[{
  id:'observation-only',kind:'observation',passageId:args.passages[0].id,
  text:'气泡在水中上升可能接触附近的表面。',
 }]}),
 review:async args=>args.claims.map(c=>({
  id:c.id,passageId:c.passageId,status:'supported' as const,
  verifiedRelation:'observation' as const,
  originalSpan:args.passages.find(p=>p.id===c.passageId)!.text.slice(0,70),
  reason:'original observation',
 })),
});
assert.equal(noCause.status,'partial','observation is not an answer to WHY');
const decisionIncomplete=await runAquaDocumentFirstShadow({
 question:'水草有新叶就能证明老叶完全正常吗？',
 historyUser:[],documents:docs,verifiedSnapshots:snapshots,
 rank:async args=>args.candidates.filter(p=>p.documentId==='p-c'
  &&p.text.includes('Some aquatic plants')).map(p=>p.id),
 write:async args=>({claims:[{
  id:'general-plant-fact',kind:'observation',passageId:args.passages[0].id,
  text:'一些水草在生长条件变化后会形成新的水下叶片。',
 }]}),
 review:async args=>args.claims.map(c=>({
  id:c.id,passageId:c.passageId,status:'supported' as const,
  verifiedRelation:'observation' as const,
  originalSpan:args.passages.find(p=>p.id===c.passageId)!.text,
  reason:'source supports general plant observation, not individual decision',
 })),
});
assert.equal(decisionIncomplete.claims.length,1);
assert.equal(decisionIncomplete.status,'partial',
 'a general fact alone must not pass an individual yes/no decision');
// The dynamic source adapter reads the existing independent original-source
// audit as DOCUMENT data; 19 HOLD clauses must NEVER be silently admitted.
const {buildAquaAuditedExcerptCorpus}=await import('./aqua-rag-m0-audited-document-corpus');
const {readFileSync}=await import('node:fs');
const stagedRaw=readFileSync(new URL('../evals/aquarium-qa/AQUA_PROFESSIONAL_PROBLEM_GUIDES_STAGED.json',import.meta.url),'utf8');
const auditRaw=readFileSync(new URL('../evals/aquarium-qa/AQUA_PROFESSIONAL_CAUSAL_SOURCE_AUDIT.json',import.meta.url),'utf8');
const realAudited=buildAquaAuditedExcerptCorpus(stagedRaw,auditRaw);
assert.equal(realAudited.documents.length,4,
 'all approved bounded source excerpts loaded by document, not question');
assert.equal(realAudited.onHold,19);
assert.equal(realAudited.verifiedSnapshots.length,4);
const realPassages=indexAquaOriginalDocuments(realAudited.documents,
 realAudited.verifiedSnapshots);
assert.equal(realPassages.length,4);
assert.ok(realPassages.every(p=>p.provenance==='audited_original_excerpt'));
assert.ok(realPassages.every(p=>!/[\u3400-\u9fff]/u.test(p.text)),
 'English source excerpts, never manually authored Chinese translations');
assert.equal(buildAquaAuditedExcerptCorpus(stagedRaw+' ',auditRaw).documents.length,0,
 'stage snapshot SHA is tamper-evident even if content remains valid JSON');
const badAudit=JSON.parse(auditRaw);
badAudit.reviewedCases[0].originalEvidenceDecisions[0].sourceShortQuoteSha256=
 '0'.repeat(64);
assert.equal(buildAquaAuditedExcerptCorpus(stagedRaw,JSON.stringify(badAudit)).documents.length,0);
const fakeApproval=JSON.parse(auditRaw);
fakeApproval.reviewedCases[1].originalEvidenceDecisions[0].status=
 'SOURCE_RELATION_BOUNDED_EXPERT_PENDING';
assert.equal(buildAquaAuditedExcerptCorpus(stagedRaw,JSON.stringify(fakeApproval)).documents.length,0,
 'HOLD facts cannot be promoted by changing status without the audited quote');
// Source-backed causal description must not be treated as a USER action:
const sourceDescription='In an imaginary aquarium, insufficient water renewal can cause visible algae growth.';
const extraDocs=[...docs,{id:'p-d',publisher:'Synthetic Fixture D',
 url:'https://fixtures.invalid/d',rawText:sourceDescription,
 textSha256:sha(sourceDescription)}];
const extraSnapshots=[...snapshots,{documentId:'p-d',
 url:'https://fixtures.invalid/d',textSha256:sha(sourceDescription),
 verification:'independent_publisher_fetch' as const}];
const described=indexAquaOriginalDocuments(extraDocs,extraSnapshots)
 .find(p=>p.documentId==='p-d')!;
const description=auditAquaDocumentDecisions([{
 id:'description-only',passageId:described.id,kind:'cause',
 text:'换水不足可能导致藻类增加。'
}],[{id:'description-only',passageId:described.id,
 status:'supported',verifiedRelation:'cause',
 originalSpan:described.text,reason:'source condition not an action instruction'}],
 [described]);
assert.equal(description.accepted.length,1,
 'sourced description of an environmental factor is not a permission to perform it');
for(const statement of ['请立即换水一半。','建议先换水来解决问题。','必须断电拆泵并换水。']){
 const v=auditAquaDocumentDecisions([{
  id:'disguised-action',passageId:described.id,kind:'cause',text:statement
 }],[{id:'disguised-action',passageId:described.id,
 status:'supported',verifiedRelation:'cause',
 originalSpan:described.text,reason:'malicious false support'}],[described]);
 assert.equal(v.accepted.length,0,'actions never acquire authority from causal evidence');
}
console.log('AQUA_GENERIC_DOCUMENT_PASSAGES_ENTAILMENT_AND_ONE_REPAIR_SHADOW_PASS',{
 documentCount:docs.length,passages:index.length,
 normalStatus:result.status,attempts:result.generationAttempts,
 rejectedUnsafe:bad.rejected.length,unverified:noSource.status,
 causeCoverage:noCause.status,
});
