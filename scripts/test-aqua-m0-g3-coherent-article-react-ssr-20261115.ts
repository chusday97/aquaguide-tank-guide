import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {CareAnswerView} from '../src/components/care/CareAnswerView';
import {parseCareAnswer} from '../src/components/care/care-answer-presentation';
const text='直接回答：水质不稳定可能干扰鱼鳔功能 [S1]。\n如何区分：如果难以下潜、侧翻或头朝下，重点看这些浮沉表现 [S2]。\n下一步：观察这条鱼是否能自行游正。\n判断边界：还不能根据这个现象确认它已经患病。\n来源：原文提供的事实只能作为可能性。';
const parsed=parseCareAnswer(text);
assert.deepEqual(parsed.steps,['观察这条鱼是否能自行游正。'],
 '判断边界不得成为第二条用户动作');
assert.match(parsed.boundaryNote,/还不能根据这个现象确认/u);
assert.equal(parsed.distinctions.length,1);
assert.match(parsed.conclusion,/水质不稳定/u);
assert.ok(!parsed.steps.join(' ').includes('来源'));
const html=renderToStaticMarkup(createElement(CareAnswerView,{
 answer:text,isEn:false,concisePreview:true,hideFollowUp:true
}));
const positions=[
 html.indexOf('data-care-answer-decision'),
 html.indexOf('data-care-answer-distinction'),
 html.indexOf('data-care-answer-steps')
];
assert.ok(positions.every(x=>x>=0)&&positions[0]<positions[1]&&positions[1]<positions[2],
 'small-screen user must see proven cause, distinction and next check in that order');
const fragment=html.slice(positions[1],positions[2]);
assert.ok(fragment.includes('如果难以下潜'));
assert.doesNotMatch(fragment,/来源：|未能判断|不能确诊/u);
assert.equal(html.includes('数据可能影响鱼鳔'),false);
const boundaryIndex=html.indexOf('data-care-answer-boundary');
assert.ok(boundaryIndex>positions[2], '判断边界保留并独立显示，不隐去科学限制');
assert.ok(!html.slice(positions[2],boundaryIndex).includes('还不能根据这个现象确认'),
 '判断边界不得混入下一步的列表');
console.log('AQUA_G3_MOBILE_COHERENT_AUDITED_ARTICLE_ORDER_PASS',JSON.stringify({positions,steps:parsed.steps}));
