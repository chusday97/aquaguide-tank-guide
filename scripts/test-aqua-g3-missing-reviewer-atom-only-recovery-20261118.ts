/** G3 P0: when one independent Reviewer omits a Writer atom that was
 * already attached to a true SHA-verified publisher paragraph, ONLY that
 * missing atom may be re-reviewed. No new rank or Writer. Omission is not
 * evidence; forged or explicitly denied decisions must NEVER be rescued. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow,
 type AquaDocumentClaim,type AquaDocumentDecision}
 from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const originals=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const initial=originals.find(p=>p.documentId==='publisher-capture:coop-cloudy-particles');
const missingSource=originals.find(p=>p.documentId==='publisher-capture:seachem-dust-settle');
assert.ok(initial&&missingSource);
const q='鱼缸里悬浮着细小颗粒，怎么根据可见变化区别可能来源？';
const atoms:AquaDocumentClaim[]=[
 {id:'claim-cause',passageId:initial.id,kind:'cause',
  text:'如果水里有小颗粒，水体浑浊可能与鱼便、残余饲料或带粉尘的底砂有关。'},
 {id:'claim-effect',passageId:missingSource.id,kind:'condition',
  text:'底砂或滤材粉尘可能使水浑浊，并且通常在几小时后沉降。'}
];
const judgment=(c:AquaDocumentClaim,status:'supported'|'insufficient'='supported',
 originalOverride?:string):AquaDocumentDecision=>({
 id:c.id,passageId:c.passageId,status,
 originalSpan:originalOverride??(c.id==='claim-cause'?initial.text:missingSource.text),
 verifiedRelation:c.kind,supportAxes:{subject:true,condition:true,
  relation:true,conclusion:true},questionRelevance:true,
 reason:'INJECTED reviewer response, not scientific signoff'
});
async function assay(mode:'missing'|'explicit_denial'|'forged_recovery'|'complete_review'){
 const reviews:Array<string[]>=[],retrievals:number[]=[];
 let writers=0,budgetChecks=0;
 const audits:Array<{requested:number;returned:number}>=[];
 const res=await runAquaDocumentFirstShadow({
  question:q,historyUser:[],documents:corpus.documents,
  verifiedSnapshots:corpus.verifiedSnapshots,
  requireFourAxis:true,requireEvidenceTaskRelation:true,
  requireCausalDifferentiation:true,requireDiscriminatingNextCheck:true,
  recoverOmittedReviewerAtoms:true,
  rank:async ({candidates})=>{
   retrievals.push(candidates.length);
   return[initial.id,missingSource.id];
  },
  write:async()=>{writers++;return{claims:atoms,nextCheck:''};},
  review:async({claims})=>{
   reviews.push(claims.map(c=>c.id));
   if(reviews.length===1)return mode==='explicit_denial'
    ?[judgment(atoms[0]),judgment(atoms[1],'insufficient')]
    :mode==='complete_review'
     ?[judgment(atoms[0]),judgment(atoms[1])]
     :[judgment(atoms[0])];
   return mode==='forged_recovery'
    ?[judgment(atoms[1],'supported','a forged publisher effect')]
    :[judgment(atoms[1])];
  },
  onAuditedAttempt:info=>{
   if(info.omittedReviewRecovery)audits.push(info.omittedReviewRecovery);
  },
  // Prevent unrelated full retry; proving exactly one targeted NLI recovery.
  shouldContinueAfterAuditedAttempt:()=>mode==='missing'
   ||mode==='complete_review'?true:mode==='explicit_denial'?false:++budgetChecks===1
 });
 assert.equal(retrievals.length,1,'must reuse initial source selection');
 assert.equal(writers,1,'must not re-run full Writer');
 if(mode==='explicit_denial'||mode==='complete_review'){
  assert.deepEqual(reviews,[['claim-cause','claim-effect']]);
  assert.equal(audits.length,0,'explicit or complete reviews are never re-reviewed');
 }else{
  assert.deepEqual(reviews,[['claim-cause','claim-effect'],['claim-effect']],
   'only the missing atomic claim may be re-reviewed');
  assert.deepEqual(audits,[{requested:1,returned:1}]);
 }
 assert.ok(res.claims.some(c=>c.id==='claim-cause'));
 const found=res.claims.some(c=>c.id==='claim-effect');
 assert.equal(found,mode==='missing'||mode==='complete_review',
  'omitted but properly independently reviewed source may return; denied/forged cannot');
 assert.equal(res.completeForQuestion,false,
  'two independent true facts never confer user-task completion by themselves');
 if(mode==='missing'||mode==='complete_review'){
  const shown=projectAquaG3DocumentResponse(res);
  assert.ok(shown);
  assert.ok(shown.sources.some(s=>s.url===missingSource.url));
 }
 return{mode,modelCalls:reviews.length+writers,
  sourceFacts:res.claims.length,finished:res.completeForQuestion};
}
console.log('AQUA_G3_ONE_MISSING_REVIEW_ATOM_RECOVERY_NO_RETRIEVAL_OR_WRITER',
 JSON.stringify([await assay('missing'),await assay('complete_review'),
  await assay('explicit_denial'),await assay('forged_recovery')]));
