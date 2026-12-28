import assert from 'node:assert/strict';
import {isAquaG3AcceptedFirstTurn as valid} from './aqua-g3-crossdomain-acceptance-gate';
import {isAquaG3AcceptedCausalFirstTurn as causalValid} from './aqua-g3-crossdomain-acceptance-gate';
const base={http:200,answer:'结论：专业来源支持这个条件性的可能原因。下一步核对自然出现的两种不同结果。 [S1]',
 qualityStatus:'pass',sourceURLs:['https://example.org/verified'],events:['progress','result']};
assert.equal(valid(base),true);
for(const mutation of [
 {qualityStatus:'fail'},
 {qualityStatus:'no_quality_result'},
 {answer:'结论：这是一个非水族养护的新话题。'},
 {answer:'PARTIAL · 目前没有独立核验完毕'},
 {sourceURLs:[]},
 {events:['progress','error']},
 {http:502},
 {answer:''}
])assert.equal(valid({...base,...mutation}),false,JSON.stringify(mutation));
const independentlyChecked={...base,independentNewClaimReviewPerformed:true,
 independentlyReviewedUserTaskComplete:true};
assert.equal(causalValid(independentlyChecked),true);
assert.equal(causalValid({...independentlyChecked,independentNewClaimReviewPerformed:false}),false);
assert.equal(causalValid({...independentlyChecked,independentlyReviewedUserTaskComplete:false}),false);
// Historical actual failure: water-question received fish-disease citations;
// the generic local machine QA returned PASS, but NO independent task review.
assert.equal(causalValid({...base,answer:'白点、烂鳍和鱼病有什么不同 [S1]',
 independentNewClaimReviewPerformed:false,independentlyReviewedUserTaskComplete:false}),false);
console.log('AQUA_G3_FOUR_DOMAIN_REAL_HISTORY2_REQUIRES_ACCEPTED_FIRST_PASS');
