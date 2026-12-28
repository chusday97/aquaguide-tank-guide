import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {CareAnswerView} from '../src/components/care/CareAnswerView';
import {explainCareTermsForBeginner,parseCareAnswer}
 from '../src/components/care/care-answer-presentation';

const sourceBoundText='可以先考虑：如果水质条件不稳定，鱼可能出现应激，影响鱼鳔的工作 [S1]。'
 +'\n还可以留意：鱼有时会头朝下，也可能游得很费劲 [S2]。'
 +'\n还不能确定：这只是其中一种可能，还不能确定是你这条鱼的原因。';
const displayed=explainCareTermsForBeginner(sourceBoundText);
assert.match(displayed,/水质变化比较大/u);
assert.match(displayed,/应激（身体受到刺激或压力时的反应）/u);
assert.match(displayed,/鱼鳔（鱼身体里和上浮、下沉有关的器官）/u);
assert.match(displayed,/\[S1\]/u);assert.match(displayed,/\[S2\]/u);
assert.doesNotMatch(displayed,/确诊|用药|机制推断|四轴|原子主张/u);
assert.equal(sourceBoundText.includes('身体受到刺激'),false,
 'approved source statement must stay unchanged, glossary is display-only');
const parsed=parseCareAnswer(displayed);
assert.ok(parsed.conclusion.includes('鱼鳔'), 'source answer remains primary');
assert.equal(parsed.distinctions.length,1);
assert.ok(parsed.boundaryNote.includes('还不能确定是你这条鱼的原因'));
assert.equal(parsed.steps.length,0,'never manufacture a procedural step');
const html=renderToStaticMarkup(createElement(CareAnswerView,{
 answer:sourceBoundText,isEn:false,concisePreview:true
}));
assert.match(html,/先说结论/u);
assert.match(html,/怎么分辨/u);
assert.match(html,/还不能确定：/u);
assert.match(html,/鱼鳔（鱼身体里和上浮、下沉有关的器官）/u);
assert.doesNotMatch(html,/等待核验的原因已确定|核心诊断结论|即时处置抢救方案/u);
const unreviewed='直接回答：原文不足，暂时无法解释原因。\n还不能确定：需要更直接的资料。';
assert.equal(parseCareAnswer(explainCareTermsForBeginner(unreviewed)).boundaryNote,
 '需要更直接的资料。');
const turn='直接回答：根据新情况，**更值得考虑**过滤器积污这一可能 [S1]。'
 +'\n为什么这样说：你说的水质参数有变化。'
 +'\n还不能确定：这不能证明唯一原因。';
const follow=parseCareAnswer(explainCareTermsForBeginner(turn));
assert.match(follow.conclusion,/更值得考虑/u);
assert.equal(follow.reasons.length,1);
assert.equal(follow.boundaryNote,'这不能证明唯一原因。');
console.log('AQUA_G3_BEGINNER_PRESENTATION_SOURCE_CITATIONS_BOUNDARY_AND_PARSER_PASS');
