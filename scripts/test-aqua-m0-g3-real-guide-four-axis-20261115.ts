/**
 * G3 four-axis audit + real current Care catalog integration invariants.
 * New negatives demonstrate that rejected Writer subclaims cannot erase
 * independent publisher-supported subclaims; no prewritten answer map.
 */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow,
 auditAquaDocumentDecisions,type AquaDocumentClaim,type AquaDocumentDecision}
 from './aqua-rag-m0-document-first-shadow';
import {rankAquaRealCareDocuments} from './aqua-rag-m0-real-guide-documents';

const corpus=buildAquaG3DocumentCorpus();
assert.equal(corpus.realGuideDocuments.length,34,'every current real guide indexed');
assert.equal(corpus.held,19,'existing HOLD permission unchanged');
const sourceText=readFileSync(new URL('../src/data/latestCareGuideCatalog.ts',import.meta.url),'utf8');
const expectedSha=createHash('sha256').update(sourceText).digest('hex');
for(const guide of corpus.realGuideDocuments){
 assert.equal(guide.sourceSha256,expectedSha);
 assert.equal(guide.claimAuthority,false);
 assert.equal(guide.actionPermission,false);
 assert.match(guide.contentZh,/适用条件：/u);
 assert.match(guide.contentEn,/Condition:/u);
}
assert.ok(rankAquaRealCareDocuments('新买回家的鱼运输后入缸要注意什么？',[],corpus.realGuideDocuments,4)
 .some(g=>g.id==='care_01'),'whole actual guide corpus participates in relevance selection');
const pages=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const src=pages.find(p=>p.text.includes('cloudy water can occur because beneficial bacteria'));
assert.ok(src,'publisher excerpt must be independently admitted');
const valid:AquaDocumentClaim={
 id:'fresh-true',passageId:src.id,kind:'cause',
 text:'新鱼缸水体浑浊可能是因为有益菌群还未建立。',
};
const wrong:AquaDocumentClaim={
 id:'fresh-false',passageId:src.id,kind:'cause',
 text:'这只鱼已经感染细菌，必须马上投药。',
};
const axes={subject:true,condition:true,relation:true,conclusion:true} as const;
const reviews:AquaDocumentDecision[]=[
 {id:valid.id,passageId:src.id,status:'supported',
  verifiedRelation:'cause',originalSpan:src.text,supportAxes:axes,reason:'publisher common new-tank clouding cause'},
 {id:wrong.id,passageId:src.id,status:'supported',
  verifiedRelation:'cause',originalSpan:src.text,
  supportAxes:{...axes,conclusion:false},reason:'English source does not identify fish infection or treatment'},
];
const reviewed=auditAquaDocumentDecisions([valid,wrong],reviews,[src],true);
assert.deepEqual(reviewed.accepted.map(v=>v.id),['fresh-true']);
assert.equal(reviewed.rejected.length,1);
assert.equal(auditAquaDocumentDecisions([valid],[{...reviews[0],supportAxes:undefined}],[src],true)
 .accepted.length,0,'missing axes cannot silently become reviewed');
const result=await runAquaDocumentFirstShadow({
 question:'新建的水族箱刚开始发白，为什么会出现这种浑浊？',
 historyUser:[],
 documents:corpus.documents,verifiedSnapshots:corpus.verifiedSnapshots,
 rank:async()=>[src.id],
 write:async()=>({claims:[valid,wrong]}),
 review:async()=>reviews,
 requireFourAxis:true,
});
const projected=projectAquaG3DocumentResponse(result);
assert.ok(projected,'supported claim survives after invalid claim deletion');
assert.ok(result.completeForQuestion,'the retained original causal claim answers the user WHY');
assert.ok(projected.text.includes('有益菌群还未建立'));
assert.ok(!projected.text.includes('必须马上投药'));
assert.equal(projected.sources.length,1);
assert.ok(projected.sources[0].url.startsWith('https://'));
const sourceMissing=await runAquaDocumentFirstShadow({
 question:'一种完全没有直接出版社原文的特殊水草内部过程已经被确诊吗？',
 historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,
 rank:async()=>[],write:async()=>{throw Error('writer must not be called without publisher evidence')},
 review:async()=>{throw Error('reviewer must not be called without publisher evidence')},
 requireFourAxis:true,
});
assert.equal(sourceMissing.status,'no_verified_passages');
assert.equal(sourceMissing.claims.length,0);
const corrected= auditAquaDocumentDecisions([
 {...valid,id:'mislabelled-verified-cause',kind:'condition'}],[
 {...reviews[0],id:'mislabelled-verified-cause',verifiedRelation:'condition'}],[src],true);
assert.equal(corrected.accepted[0]?.kind,'cause',
 'literal publisher because + reviewed CN 因为 overrides wrong Qwen role label');
const indication=pages.find(p=>p.text.includes('most likely a sign of melting'));
assert.ok(indication,'original English sign relation exists in verified source');
const indicator:AquaDocumentClaim={id:'publisher-indication',
 passageId:indication.id,kind:'observation',
 text:'刚入缸的植物出现半透明叶片，可能是融叶的迹象。'};
const indicationReview:AquaDocumentDecision={
 id:indicator.id,passageId:indicator.passageId,status:'supported',
 verifiedRelation:'condition',originalSpan:indication.text,
 supportAxes:axes,reason:'publisher literally calls it a sign; not an underlying cause'};
const admittedSign=auditAquaDocumentDecisions([indicator],
 [indicationReview],[indication],true);
assert.equal(admittedSign.accepted[0]?.kind,'observation',
 'indication is preserved as observation, NOT silently promoted to a cause');
const unrelated=pages.find(p=>p.documentId==='audited-excerpt:d9f5b9c93cae29e285');
assert.ok(unrelated,'real publisher algae excerpt exists');
const unrelatedClaim:AquaDocumentClaim={
 id:'offtopic-algae',passageId:unrelated.id,kind:'condition',
 text:'藻类过多可能指示水质问题，但此处未提及藻类',
};
const unrelatedDecision:AquaDocumentDecision={
 id:unrelatedClaim.id,passageId:unrelated.id,
 status:'supported',verifiedRelation:'condition',
 originalSpan:unrelated.text,supportAxes:axes,
 reason:'malformed reviewer falsely asserts full support',
};
assert.equal(auditAquaDocumentDecisions([unrelatedClaim],[unrelatedDecision],
 [unrelated],true,{question:'新缸的水变成乳白色，可以证明过滤器坏了吗？',historyUser:[]})
 .accepted.length,0,'verified source that does NOT answer this question must not be cited');
const synonym:AquaDocumentClaim={...valid,id:'cn-causal-synonym',
 text:'新鱼缸水呈浅乳白可能是有益菌尚未建立所致'};
assert.equal(auditAquaDocumentDecisions([synonym],
 [{...reviews[0],id:synonym.id}], [src],true,{
 question:'新鱼缸水呈浅乳白色，是什么原因？',historyUser:[]}).accepted.length,1,
 'CN 所致 is a general causal synonym of EN because, not a new fact map');
let rewrite=0,rankCalls=0;
const recovered=await runAquaDocumentFirstShadow({
 question:'新入缸的植物叶片半透明，这种变化有什么解释？',
 historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 rank:async()=>{rankCalls++;return[indication.id]},
 write:async()=>{rewrite++;
  return{claims:[rewrite===1
   ?{id:'unsafe-cause-role',passageId:indication.id,kind:'cause',
     text:'新入缸的植物叶片半透明导致融叶'}
   :{id:'bounded-indication',passageId:indication.id,kind:'observation',
     text:'新入缸的植物叶片半透明可能是融叶的迹象'}]};},
 review:async args=>args.claims.map(c=>({
  id:c.id,passageId:c.passageId,status:'supported' as const,
  verifiedRelation:c.kind,originalSpan:indication.text,
  supportAxes:axes,reason:'single original source, full four-axis check'
 })),
});
assert.equal(rankCalls,1,'review refusal must reuse original source, not re-rank unrelated passages');
assert.equal(rewrite,2,'one bounded rewrite after refusal');
assert.equal(recovered.claims.length,1);
assert.equal(recovered.claims[0].id,'bounded-indication');
assert.equal(recovered.completeForQuestion,true,
 'supported indicative meaning can be a complete answer to "what does it mean"');
const newTankCase='我新开了一个没放鱼的鱼缸，两天后水开始泛白，这能证明过滤器坏了吗？';
const observedRecovery=await runAquaDocumentFirstShadow({
 question:newTankCase,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 rank:async()=>[src.id],
 write:async()=>({claims:[valid],
  nextCheck:'观察电源线路是否可能短路'}),
 review:async()=>[reviews[0]],
});
assert.equal(observedRecovery.claims.length,1);
assert.equal(observedRecovery.readOnlyCheck,null,
 'reject unrelated risky model next step; do not fill its slot by re-observing the exact same symptom');
const truncated=pages.find(p=>p.documentId==='original-atom:public:pfk:shrimp-hiding-after-molt');
assert.ok(truncated,'real English excerpt with dangling condition must be present');
const truncatedClaim:AquaDocumentClaim={id:'unseen-dangling-condition',
 passageId:truncated.id,kind:'observation',
 text:'刚蜕壳的虾通常会短暂躲藏'};
const truncatedCheck=auditAquaDocumentDecisions([truncatedClaim],[{
 id:truncatedClaim.id,passageId:truncated.id,
 status:'supported',verifiedRelation:'observation',
 originalSpan:truncated.text,supportAxes:axes,
 reason:'Model says all four axes true although the English ends with after',
}],[truncated],true);
assert.equal(truncatedCheck.accepted.length,0);
assert.equal(truncatedCheck.rejected[0]?.reason,
 'publisher_excerpt_truncated_unresolved_condition',
 'an English source ending after cannot borrow a missing condition from model lore');
console.log('AQUA_G3_REAL_GUIDE_CORPUS_FOUR_AXIS_REJECT_KEEP_PASS',JSON.stringify({
 realGuideRecords:corpus.realGuideDocuments.length,
 independentlyVerifiedEnglishExcerpts:corpus.documents.length,
 pendingHOLD:corpus.held,
 accepted:reviewed.accepted.length,rejected:reviewed.rejected.length,
 finalComplete:result.completeForQuestion,
 noFalseSourceForInternalGuide:sourceMissing.claims.length===0,
 reviewedPublisherOnly:true
}));
