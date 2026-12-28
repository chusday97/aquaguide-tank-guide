import assert from 'node:assert/strict';
import {AQUA_UNVERIFIED_SYMPTOM_PROMPT,renderAquaSymptomFailureFallback,
 evaluateSinglepassSourceGap} from './aqua-rag-m0-singlepass-source-gap';
import {parseCareAnswer} from '../src/components/care/care-answer-presentation';

// A safety caveat is not a useful first answer, even when the statement is true.
assert.doesNotMatch(AQUA_UNVERIFIED_SYMPTOM_PROMPT,/第二句说暂时不能据此断定哪个原因/u);
for(const q of ['鱼翻转','鱼身上突然出现了一片发红','鱼最近游不稳']){
 const answer=renderAquaSymptomFailureFallback(q);
 const first=parseCareAnswer(answer).conclusion;
 assert.doesNotMatch(first,/仅凭.{0,30}(?:判断|确定|知道)|单凭.{0,30}(?:判断|确定|知道)|还不能.{0,18}(?:原因|病因)|不能仅凭一句描述确定病原/u,
  'an uncertainty slogan cannot occupy the direct answer');
 assert.match(answer,/下一步：/);
 assert.match(answer,/需及时求助的情况：/);
 assert.match(answer,/来源：/);
}
const q='我看到鱼身上突然有一片发红，这是什么原因？';
const raw=JSON.stringify({
 questionAnchor:'鱼身上突然有一片发红',
 directAnswer:'还不能仅凭这个现象判断是什么原因。',
 possibilities:[
  {situation:'如果红色范围在扩大',possibility:'具体原因待核实',
   whatToCheck:'观察红色区域有没有继续扩大'},
  {situation:'如果红色范围没有变化',possibility:'具体原因待核实',
   whatToCheck:'记录红色区域和昨天相比有没有变化'}
 ],
 nextCheck:'观察红色区域是否有扩大的变化',followUp:null
});
const checked=evaluateSinglepassSourceGap(raw,q,{task:'diagnosis',
 subjectQuote:q,target:'可能原因',searchTerms:[]},{symptomTriage:true});
assert.ok(checked.accepted&&checked.answer,'keep a bounded read-only answer');
assert.doesNotMatch(parseCareAnswer(checked.answer).conclusion,/还不能仅凭这个现象判断是什么原因/u);
assert.equal(checked.partial,true,'observation-only source gap is NOT a complete causal answer');
console.log('AQUA_EMPTY_UNCERTAINTY_SLOGAN_NOT_DIRECT_ANSWER_PASS');
