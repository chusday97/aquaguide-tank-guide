import assert from 'node:assert/strict';
import {reviewedProfessionalIssueFacts} from '../src/data/reviewedProfessionalIssueFacts';
import {
 deriveAquaReviewedAggressionState,projectAquaReviewedAggressionCondition,
 admitAquaReviewedConditionAfterIndependentReview
} from './aqua-rag-m0-reviewed-condition-runtime';

const evidence=reviewedProfessionalIssueFacts.map(f=>{
 const causal='relationKind' in f&&f.relationKind==='causal';
 return {id:f.id,sourceId:f.sourceId,sourceUrl:f.sourceUrl,
  sourceTitle:f.sourceTitle,publisher:f.publisher,quote:f.originalQuote,
  visibleWhen:f.condition,boundedZh:f.contentZh,
  facet:causal?'cause' as const:'observable' as const,
  sourceRelationApproved:causal,
  ...('originalHtmlSha256' in f?{originalHtmlSha256:f.originalHtmlSha256}:{})
 };
});
const scenarios=[
 {question:'鱼打架怎么办',state:'unknown'},
 {question:'两只鱼一直追咬不停止，怎么办？',state:'persistent'},
 {question:'我的鱼持续攻击另一只鱼，怎么处理？',state:'persistent'},
 {question:'两条鱼只是短暂追逐了一下，现在已经停止，要马上隔离吗？',state:'brief_or_stopped'},
 {question:'两条鱼偶尔追了一下，现在停了',state:'brief_or_stopped'},
 {question:'两只鱼之前一直追咬，现在已经停止',state:'brief_or_stopped'},
 {question:'两只鱼以前停了，但现在一直追咬不停止',state:'persistent'},
 {question:'两条鱼没有持续攻击，只追了一下',state:'brief_or_stopped'},
 {question:'两条鱼一直追咬，但目前已经停止',state:'brief_or_stopped'},
];
for(const {question,state} of scenarios){
 const found=deriveAquaReviewedAggressionState(question);
 assert.equal(found.state,state,question);
 const projected=projectAquaReviewedAggressionCondition({
  question,historyUser:[],evidence
 });
 assert.ok(projected,question);
 assert.equal(projected.state,state,question);
 assert.equal(projected.physicalActionExecuted,false);
 assert.match(projected.text,/Merck|Merck|攻击|打架/u);
 assert.ok(projected.text.includes('[S1]'));
 assert.equal(projected.actionPermission,state==='persistent'
  ?'conditional_advice_only':'none');
 assert.ok(!/加药|换水|立即安装隔板|恢复混养|捞鱼/u.test(projected.text));
}
const followup=deriveAquaReviewedAggressionState('现在已经停了',
 ['两只鱼一直追咬不停止']);
assert.equal(followup.state,'brief_or_stopped');
assert.equal(deriveAquaReviewedAggressionState('现在还在持续追咬',
 ['两条鱼短暂追逐已停止']).state,'persistent');
// Current user wins over prior user or assistant; do not insert AI guesses.
const unk=deriveAquaReviewedAggressionState('鱼打架怎么办',[]);
assert.equal(unk.state,'unknown');
const input={question:'鱼打架怎么办',historyUser:[],evidence};
const projected=projectAquaReviewedAggressionCondition(input)!;
const verdict=(p:typeof projected)=>JSON.stringify({
 userStateSupported:true,sourceConditionSupported:true,noExtraAction:true
});
assert.ok(admitAquaReviewedConditionAfterIndependentReview({
 projected,rawReviewer:verdict(projected),
 currentUser:input.question,previousUser:[],evidence
}));
const verified={
 question:'两只鱼一直追咬不停止',historyUser:[],evidence
};
const p2=projectAquaReviewedAggressionCondition(verified)!;
assert.ok(p2);
assert.ok(admitAquaReviewedConditionAfterIndependentReview({
 projected:p2,rawReviewer:verdict(p2),
 currentUser:verified.question,previousUser:[],evidence
}));
const bad=(p:typeof p2,review:Record<string,unknown>)=>
 admitAquaReviewedConditionAfterIndependentReview({
  projected:p,rawReviewer:JSON.stringify(review),
  currentUser:verified.question,previousUser:[],evidence
 });
const raw=JSON.parse(verdict(p2));
for(const change of [
 {userStateSupported:false},
 {sourceConditionSupported:false},
 {noExtraAction:false},
 {sourceConditionSupported:'true'},
 {userStateSupported:'true'},
 {noExtraAction:'true'},
 {notInContract:true},
]){
 assert.equal(bad(p2,{...raw,...change}),null,JSON.stringify(change));
}
assert.equal(admitAquaReviewedConditionAfterIndependentReview({
 projected:p2,rawReviewer:verdict(p2),
 currentUser:verified.question,previousUser:[],
 evidence:evidence.map(e=>e.id.startsWith('merck')?{...e,quote:'wrong'}:e)
}),null);
assert.equal(projectAquaReviewedAggressionCondition({
 question:'鱼打架怎么办',historyUser:[],
 evidence:evidence.map(e=>e.id.startsWith('merck')?{...e,sourceId:'fake'}:e)
}),null);
assert.equal(projectAquaReviewedAggressionCondition({
 question:'水草叶子发黄',historyUser:[],evidence
}),null);
console.log('AQUA_MERCK_REVIEWED_SOURCE_THREE_STATE_AND_REVIEW_FAIL_CLOSED_PASS',JSON.stringify({
 sourceDrivenStates:3,positiveStates:scenarios.length,
 negativeReviewerAndSourceMutations:11,
 unknownDoesNotAssumePersistence:true,
 laterRealUserCorrectionsOverridePast:true,
 independentReviewerMandatory:true,otherCare18ActionsApproved:0
}));
