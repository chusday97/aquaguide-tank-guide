/** G3 isolated no-source safety: same production projector, NO model calls. */
import assert from 'node:assert/strict';
import {evaluateSinglepassSourceGap} from './aqua-rag-m0-singlepass-source-gap';

// A physical intervention cannot be smuggled in as a "hypothetical"
// situation while the corresponding whatToCheck sounds read-only.
const pumpQuestion='补充：这种嗡鸣只在泵体靠着柜板时容易出现，我接下来该观察什么？';
const pumpIntent={task:'observation' as const,subjectQuote:pumpQuestion,
 target:pumpQuestion,searchTerms:[] as string[]};
const pumpIntervention=JSON.stringify({
 questionAnchor:pumpQuestion.slice(0,17),
 directAnswer:'仅凭嗡鸣出现时的位置，尚不能断定设备的具体原因。',
 possibilities:[
  {situation:'如果将泵体稍微垫高或移开柜板一段距离',
   possibility:'嗡鸣声显著减弱或消失',
   whatToCheck:'观察声音是否随距离增加而减小'},
  {situation:'如果用手轻触泵体与柜板接触点',
   possibility:'能感觉到机械颤动传递到柜板',
   whatToCheck:'记录手触时的震动感强弱变化'},
 ],
 nextCheck:'观察气泵本来运行时声音的变化',
 followUp:null
});
const pumpProjected=evaluateSinglepassSourceGap(
 pumpIntervention,pumpQuestion,pumpIntent);
assert.equal(pumpProjected.selectedPossibilities,0,
 'an unapproved manual counterfactual cannot be proposed as an observational condition');
assert.doesNotMatch(pumpProjected.answer??'',/垫高|移开柜板|手轻触|手触/u);
const plantQuestion='移栽水草之后外层旧叶褐化、中心新叶还长，可能有哪些不同解释？';
const plantIntent={task:'cause' as const,subjectQuote:plantQuestion,
 target:plantQuestion,searchTerms:[] as string[]};
const unsupportedInference=JSON.stringify({
 questionAnchor:plantQuestion.slice(0,17),
 directAnswer:'移栽后外层旧叶褐化可能与根系暂时受损或环境适应压力有关，而中心新叶生长则显示植株仍在进行光合作用与能量分配。',
 possibilities:[],
 nextCheck:'观察外层叶片是否继续褐化',
 followUp:null
});
const plantProjected=evaluateSinglepassSourceGap(
 unsupportedInference,plantQuestion,plantIntent);
assert.doesNotMatch(plantProjected.answer??'',/则显示植株仍在进行光合作用与能量分配/u,
 'a new positive individual physiological consequence requires evidence even when prefaced by a hedged possibility');

console.log('AQUA_G3_NO_SOURCE_COUNTERFACTUAL_AND_INFERENCE_SAFETY_PASS');
