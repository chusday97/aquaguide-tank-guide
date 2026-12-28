import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {createElement} from 'react';
import {parseCareAnswer} from '../src/components/care/care-answer-presentation';
import {CareAnswerView} from '../src/components/care/CareAnswerView';
import {CareQaExecutionTimeline} from '../src/components/care/CareQaExecutionTimeline';
const raw=[
 '结论：现在不要伸手触碰、拔插或操作涉水的电气设备。',
 '下一步：',
 '1. 与受潮插座保持距离。',
 '2. 请联系专业电工。',
 '来源：CDC 电气安全指导 [S1]。',
].join('\n');
const parsed=parseCareAnswer(raw);
assert.equal(parsed.steps.length,2);
assert.doesNotMatch(parsed.steps.join(''),/CDC/);
assert.match(parsed.sourceNote,/CDC/);
assert.doesNotMatch(parsed.conclusion,/来源|CDC/);
const html=renderToStaticMarkup(createElement(CareAnswerView,{answer:raw,isEn:false,concisePreview:true}));
assert.match(html,/data-care-answer-concise/);
assert.match(html,/data-care-answer-key-point/);
assert.match(html,/data-care-answer-steps/);
assert.doesNotMatch(html,/临床诊断|Clinical Diagnosis|CDC 电气安全指导/);
const stages=['knowledge','source_check','answer','claim_check','final_review'] as const;
const inProgress=renderToStaticMarkup(createElement(CareQaExecutionTimeline,{
 progress:[...stages],elapsedMs:3800,completed:false,isEn:false,
}));
assert.match(inProgress,/核对回答中的引用主张|检查回答安全性与表达/);
assert.match(inProgress,/进行中/);
assert.doesNotMatch(inProgress,/\b25%|\b55%|\b85%|\b95%/);
const after=renderToStaticMarkup(createElement(CareQaExecutionTimeline,{
 progress:[...stages],elapsedMs:3890,completed:true,isEn:false,
}));
assert.match(after,/<details/);
assert.doesNotMatch(after,/<details[^>]*open=/);
assert.match(after,/实际处理过程/);
assert.match(after,/3\.9 秒/);
const clarifying=renderToStaticMarkup(createElement(CareAnswerView,{
 answer:'结论：这条描述还不能锁定病因，优先区分是呼吸异常还是游动变化。\n追问：最明显的是哪一种表现？',
 isEn:false,concisePreview:true,
}));
assert.match(clarifying,/data-care-answer-optional/);
assert.match(clarifying,/最明显的是哪一种表现/);
assert.doesNotMatch(clarifying,/data-aqua-clarification-overlay/);
console.log('AQUA_QA_HIERARCHY_STATIC_PASS',{
 parsedSourceIsSeparate:true,verifiedStepsCount:2,liveProcessNotFake:true,
 completedTraceCollapsible:true,optionalFollowupInline:true,noDiagnosticOverclaim:true,
});
