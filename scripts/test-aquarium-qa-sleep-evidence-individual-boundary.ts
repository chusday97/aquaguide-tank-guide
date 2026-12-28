import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';

const question='鱼晚上会睡觉吗，关灯后不动正常吗？';
const evidence=[{
  id:'frozen-noaa-fish-sleep',source:{
    id:'noaa-sleep',title:'Do fish sleep?',publisher:'NOAA',
    url:'https://oceanservice.noaa.gov/facts/fish-sleep.html',
  },
  claim:'Most fish rest by reducing activity and metabolism but remain alert to danger.',
  evidenceText:'Most fish rest by reducing their activity and metabolism but remain alert to danger.',
  queryRelevance:'direct' as const,claimSupport:'supports' as const,
}];
const runner=async(q:string)=>{
  const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>evidence);
  return {runtime,providerDiagnostics:{
    status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
    searchModel:null,extractionModel:null,discoveredCount:1,trustedCandidateCount:1,
    fetchedSourceCount:1,extractedItemCount:1,sourceFetches:[],errorCode:null,
  }};
};
const drafts=[
  {conclusion:'正常。鱼关灯后不动就是睡着了。',
    reasons:['多数鱼会在休息时减少活动和代谢。'],
    nextSteps:['关灯后不动无需理会。','用手碰鱼确认有没有反应。'],
    followUp:'需要我帮你列一个检查清单吗？'},
  {conclusion:'关灯后不动属于正常睡眠。',
    reasons:['资料说明多数鱼在休息时活动减少，但不能诊断每一条鱼。'],
    nextSteps:['先从缸外观察呼吸和白天的游动、摄食情况。'],
    followUp:'需要我帮你列出更多观察点吗？'},
  {conclusion:'正常：鱼不像陆生哺乳动物那样睡觉，但多数鱼会通过降低活动和代谢来休息；关灯后安静不动通常符合这种休息状态。',
    reasons:['现有资料指出多数鱼在休息时活动减少。'],
    nextSteps:['若关灯后长时间完全不动且对刺激无反应，或伴随翻肚、呼吸急促，再检查水质。'],
    followUp:'白天开灯后它能正常游动和进食吗？'},
  {conclusion:'关灯后活动减少可能是在休息，不能仅凭不动就确认一定健康。',
    reasons:['多数鱼会在休息时活动减少。'],
    nextSteps:['先从缸外观察呼吸是否平稳，白天能否恢复正常游动与摄食。'],
    followUp:'白天开灯后它会恢复游动和进食吗？'},
  {conclusion:'关灯后少动可能是在休息，但不能仅凭“不动”判断这条鱼一定健康。',
    reasons:['NOAA 指出鱼在休息时可能减少活动。'],
    nextSteps:[
      '先从缸外观察呼吸，确认是否只是停在缸底。',
      '如果第二天开灯恢复游动和进食，就按正常休息处理。',
      '若受到攻击，改善躲避空间并检查水质。',
    ],
    followUp:'开灯后能否正常进食？'},
] as const;
for(let i=0;i<drafts.length;i++){
  const response=await answerAquariumQuestion({question},{
    runtimeRunner:runner,
    generator:async()=>({
      conclusion:drafts[i].conclusion,
      reasons:[...drafts[i].reasons],
      nextSteps:[...drafts[i].nextSteps],
      followUp:drafts[i].followUp,
    }),knowledgeGapRecorder:async()=>undefined,
  });
  assert.equal(response.answerMode,'evidence_answer');
  assert.ok(response.sources.some(s=>s.url==='https://oceanservice.noaa.gov/facts/fish-sleep.html'));
  assert.match(response.answer,/可能|不代表|不能仅凭|不能据此|需观察/u);
  assert.doesNotMatch(response.answer,/结论：正常[。！：:]|结论：关灯后不动属于正常睡眠|就是睡着了|无需理会|用手碰鱼|碰鱼确认|需要我帮你列|就按正常休息处理/u);
  assert.match(response.answer,/下一步：/);
  assert.match(response.answer,/呼吸|摄食|游动/);
  assert.match(response.answer,/先从缸外观察|先观察/);
  assert.ok((response.answer.match(/\n• /g)||[]).length<=4,'No more than two action bullets and at most two explanatory clauses');
  console.log('FISH_SLEEP_PERSONAL_NORMALITY_CEILING_PASS '+i);
}
console.log('FISH_SLEEP_SOURCE_TO_USER_BOUNDARY_PASS 5 real-type model drafts and NOAA evidence scope');
