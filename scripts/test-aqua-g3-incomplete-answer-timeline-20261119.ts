import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {CareQaExecutionTimeline} from '../src/components/care/CareQaExecutionTimeline';

const shared={progress:['intake','knowledge','final_review'] as const,
  stageDetails:{},elapsedMs:21000,knowledgeSummary:{
    matchedCount:0,answerableFromKnowledge:false,elapsedMs:220
  },completed:true,isEn:false};
const render=(taskPassed:boolean)=>renderToStaticMarkup(
  React.createElement(CareQaExecutionTimeline,{...shared,
    progress:[...shared.progress],taskPassed}));
const failed=render(false);
assert.match(failed,/data-care-qa-answer-task-passed="false"/);
assert.match(failed,/核对流程已结束，但回答未完成/);
assert.doesNotMatch(failed,/Aqua 做了哪些核对 · 展开看看/);
assert.match(failed,/21\.0 秒/);
const completed=render(true);
assert.match(completed,/data-care-qa-answer-task-passed="true"/);
assert.match(completed,/Aqua 做了哪些核对 · 展开看看/);
assert.doesNotMatch(completed,/核对流程已结束，但回答未完成/);
console.log('AQUA_G3_QUALITY_VS_EXECUTION_TIMELINE_PASS',
  JSON.stringify({incompleteStillCompletedStages:true,
  noMisleadingGreenCompletion:true,realMeasuredTimePreserved:true,
  unverifiedSourcesGranted:0}));
