import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow}
 from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const src=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(p=>p.documentId==='original-atom:public:aquariumcoop:filter-efficiency-debris');
assert.ok(src);
const question='鱼缸过滤器似乎积了不少碎屑，最近出水效果明显变弱，可能是什么原因？';
const raw='如果鱼缸过滤器像吸尘器一样收集碎屑，且最终没有清空或清理，那么它可能无法以最高效率工作（导致出水效果变弱）。';
let writerCalls=0,reviewCalls=0;
const reviewedTexts:string[]=[];
const result=await runAquaDocumentFirstShadow({
 question,historyUser:[],
 documents:corpus.documents,verifiedSnapshots:corpus.verifiedSnapshots,
 requireFourAxis:true,requireTaskEffectProof:true,
 requireCausalDifferentiation:true,requireEvidenceTaskRelation:true,
 requireDiscriminatingNextCheck:true,
 rank:async()=>[src.id],
 write:async()=>{writerCalls++;return{
  claims:[{id:'c1',passageId:src.id,kind:'cause',text:raw}],
  articlePlan:{leadClaimIds:['c1'],distinctionClaimIds:[]},
  nextCheck:'观察出水是否变弱'}},
 review:async({claims})=>{
  reviewCalls++;
  reviewedTexts.push(...claims.map(c=>c.text));
  return claims.map(c=>({
   id:c.id,passageId:c.passageId,
   status:(c.text.includes('出水效果变弱')?'insufficient':'supported') as 'supported'|'insufficient',
   verifiedRelation:(c.text.includes('出水效果变弱')?'none':'cause') as 'none'|'cause',
   originalSpan:src.text,
   questionRelevance:true,
   supportAxes:{subject:!c.text.includes('出水效果变弱'),
    condition:!c.text.includes('出水效果变弱'),
    relation:!c.text.includes('出水效果变弱'),
    conclusion:!c.text.includes('出水效果变弱')},
   taskEffectProof:{relation:'direct' as const,
    questionFocusQuote:question,
    originalEffectQuote:'they no longer work as efficiently'},
   reason:c.text.includes('出水效果变弱')
    ?'flow change is absent from Publisher original'
    :'general debris/efficiency is source-supported'
  }));
 }
});
assert.equal(writerCalls,1);
assert.equal(reviewCalls,1);
assert.equal(reviewedTexts.length,2,'mixed source claim and unsupported consequence must receive separate four-axis decisions');
assert.match(reviewedTexts[0],/工作/u);
assert.equal(reviewedTexts[1],'导致出水效果变弱');
assert.equal(result.claims.length,1,'retain fact but delete unsupported add-on');
assert.doesNotMatch(result.claims[0].text,/出水效果变弱/u);
assert.equal(result.specificCauseIds?.length,0,'source does not directly prove outlet-flow change');
assert.equal(result.completeForQuestion,false);
assert.equal(result.status,'partial');
console.log('AQUA_G3_MIXED_WRITER_UNSUPPORTED_OUTCOME_SPLIT_AND_REVIEW_PASS',
 JSON.stringify({reviewedTexts,approved:result.claims.length,rejected:result.rejected.length,
  complete:result.completeForQuestion}));
const optimisticReviewer=await runAquaDocumentFirstShadow({
 question,historyUser:[],
 documents:corpus.documents,verifiedSnapshots:corpus.verifiedSnapshots,
 requireFourAxis:true,requireTaskEffectProof:true,
 requireCausalDifferentiation:true,requireEvidenceTaskRelation:true,
 requireDiscriminatingNextCheck:true,
 rank:async()=>[src.id],
 write:async()=>({claims:[{id:'optimistic',passageId:src.id,kind:'cause',text:raw}],
  articlePlan:{leadClaimIds:['optimistic'],distinctionClaimIds:[]},nextCheck:''}),
 review:async({claims})=>claims.map(c=>({
  id:c.id,passageId:c.passageId,status:'supported' as const,
  verifiedRelation:'cause' as const,originalSpan:src.text,
  questionRelevance:true,
  supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
  taskEffectProof:{relation:'direct' as const,questionFocusQuote:question,
   originalEffectQuote:'they no longer work as efficiently'},
  reason:'optimistic reviewer mistakenly accepts unsupported extra outlet-flow result'
 }))
});
assert.equal(optimisticReviewer.claims.length,1,
 'optimistic Reviewer must not re-admit a dependent causal add-on with no standalone subject');
assert.doesNotMatch(optimisticReviewer.claims[0].text,/出水效果变弱/u);
assert.equal(optimisticReviewer.completeForQuestion,false);
assert.equal(optimisticReviewer.status,'partial');
assert.ok(optimisticReviewer.rejected.some(x=>
 x.reason==='elliptical_derived_effect_not_standalone_source_fact'));
console.log('AQUA_G3_OPTIMISTIC_REVIEWER_CANNOT_ADMIT_ELLIPTICAL_OUTCOME_PASS');

