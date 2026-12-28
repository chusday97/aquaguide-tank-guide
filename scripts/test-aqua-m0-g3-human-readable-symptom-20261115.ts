import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {createElement} from 'react';
import {CareAnswerView} from '../src/components/care/CareAnswerView';
import {parseCareAnswer} from '../src/components/care/care-answer-presentation';
import {AQUA_UNVERIFIED_SYMPTOM_PROMPT,isDescriptiveAnimalSymptomQuestion,renderAquaSymptomFailureFallback,evaluateSinglepassSourceGap}
 from './aqua-rag-m0-singlepass-source-gap';
const question='我养的一条小鱼时不时侧着翻一下，过一会儿又能游正，要怎么办？';
const raw=JSON.stringify({
 questionAnchor:'我养的一条小鱼时不时侧着翻一下，过一会儿又能游正',
 directAnswer:'鱼偶尔侧翻后能自行恢复，说明目前姿态尚未固定。暂时不能断定具体原因，此刻最需区分的是它是否一直这样或反复发生。',
 possibilities:[
 {situation:'如果偶尔发生且很快恢复',
  possibility:'可能是短暂失衡或受惊后的正常调整',
  whatToCheck:'看它游动时身体是否平稳，记录每次侧翻间隔多久能自己摆正'},
 {situation:'如果频繁出现或越来越难恢复',
  possibility:'需要留意是否有其他鱼也这样，观察是否伴随呼吸急促',
  whatToCheck:'数一数一天内发生几次，看它能否像以前那样轻松转向'}
 ],
 nextCheck:'观察下一次侧翻后，它能否在几分钟内自己游正',followUp:null
});
assert.equal(isDescriptiveAnimalSymptomQuestion(question),true,
 'ordinary language must still reach the actual symptom RAG route');
const out=evaluateSinglepassSourceGap(raw,question,{
 task:'diagnosis',subjectQuote:question,target:'先看什么',searchTerms:[]
},{symptomTriage:true});
assert.equal(out.accepted,true);
assert.ok(out.answer,'reviewed answer must be shown');
assert.doesNotMatch(out.answer,/需要进一步区分的可见异常|病原或具体机制/u,
 'do not replace understandable observations with a clinical form letter');
assert.doesNotMatch(out.answer,/几分钟内|受惊后的正常调整|神经系统|内耳|氨氮/u,
 'unsafe timings or unverified specialist mechanisms still must not survive');
const parsed=parseCareAnswer(out.answer);
assert.ok(parsed.conclusion.includes('侧')&&parsed.conclusion.length<=130);
assert.ok(parsed.steps.length>=1);
assert.ok(/翻|游|持续|出现/u.test(parsed.steps[0]));
const html=renderToStaticMarkup(createElement(CareAnswerView,{
 answer:out.answer!,isEn:false,concisePreview:true
}));
const decision=html.indexOf('data-care-answer-decision');
const step=html.indexOf('data-care-answer-steps');
const hypotheses=html.indexOf('data-care-answer-hypotheses');
assert.ok(decision>=0&&step>decision&&hypotheses>step,
 'on mobile the practical first check MUST precede extended possibilities');
assert.ok(html.includes('接下来先看什么'));
assert.ok(html.includes('还有哪些可能'));
assert.ok(AQUA_UNVERIFIED_SYMPTOM_PROMPT.includes('第一次养鱼的普通人'));
const noContext=renderAquaSymptomFailureFallback('鱼翻转');
assert.doesNotMatch(noContext,/需要进一步区分的可见异常/);
assert.ok(noContext.includes('翻')&&noContext.includes('自己翻正'));
const follow='补充：这条鱼现在能自己游正，但隔一会儿又侧着翻。我最需要观察什么？';
const badNext=JSON.stringify({
 questionAnchor:'这条鱼现在能自己游正，但隔一会儿又侧着翻',
 directAnswer:'你补充了这条鱼仍反复侧着翻，但现在能自己游正。暂时不能确认成因，需要留意是否反复出现。',
 possibilities:[
  {situation:'如果还能自己翻回来',possibility:'具体原因待核实',
   whatToCheck:'观察能否自己翻回正面并正常游动'},
  {situation:'如果越来越难恢复',possibility:'原因仍需核对',
   whatToCheck:'观察恢复是否变慢以及呼吸是否明显费力'}
 ],nextCheck:'观察这一表现的形态、位置以及是否持续扩大',followUp:null
});
const followed=evaluateSinglepassSourceGap(badNext,follow,{task:'diagnosis',subjectQuote:follow,
 target:'下一步',searchTerms:[]},{symptomTriage:true});
assert.equal(followed.accepted,true);
const next=parseCareAnswer(followed.answer!).steps.join(' ');
assert.match(next,/翻|恢复|呼吸|姿态/u,
 'a movement question requires an observable movement or breathing check');
assert.doesNotMatch(next,/形态、位置以及是否持续扩大/u,
 'irrelevant skin/area language must not silently pass in posture follow-up');
const followExactly='补充：这条鱼现在会自己游正，但是隔一会儿又侧着翻。接下来最重要的观察是什么？';
const alternate=JSON.stringify({...JSON.parse(badNext),
 questionAnchor:'这条鱼现在会自己游正，但是隔一会儿又侧着翻'});
const exact=evaluateSinglepassSourceGap(alternate,followExactly,{task:'diagnosis',
 subjectQuote:followExactly,target:'观察重点',searchTerms:[]},{symptomTriage:true});
assert.equal(exact.accepted,true);
const exactNext=parseCareAnswer(exact.answer!).steps.join(' ');
assert.match(exactNext,/翻|姿态|恢复|鳃盖|呼吸/u);
assert.doesNotMatch(exactNext,/形态、位置以及是否持续扩大/u,
 'wording of already confirmed recovery must not bypass the observation-focus gate');
console.log('AQUA_G3_READABLE_SYMPTOM_REAL_MODEL_REPLAY_AND_MOBILE_ORDER_PASS',JSON.stringify({
 conclusion:parsed.conclusion,next:parsed.steps[0],positions:{decision,step,hypotheses}
}));
