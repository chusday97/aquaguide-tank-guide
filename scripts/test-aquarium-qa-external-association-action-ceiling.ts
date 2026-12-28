import assert from 'node:assert/strict';
import fs from 'node:fs';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';

const golden=JSON.parse(fs.readFileSync('evals/aquarium-qa/answer-quality-golden-v1.json','utf8')) as {
 cases:Array<{id:string;query:string;externalEvidence?:any[]}>;
};
const h=golden.cases.find(x=>x.id==='gold-external-hlle')!;
assert.ok(h?.externalEvidence?.length===1);
const sourceText=h.externalEvidence[0].evidenceText as string;
assert.match(sourceText,/correlated/i);
assert.match(sourceText,/borehole water/i);
assert.doesNotMatch(sourceText,/immediately stop|replace water|change water source/i,
 'The paper describes an association, not a prescribed intervention.');

const runner=async(q:string)=>{
 const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>h.externalEvidence??[]);
 return {runtime,providerDiagnostics:{
  status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
  searchModel:null,extractionModel:null,discoveredCount:1,trustedCandidateCount:1,
  fetchedSourceCount:1,extractedItemCount:1,sourceFetches:[],errorCode:null,
 }};
};
const drafts=[
 {conclusion:'井水导致这条海水鱼的 HLLE，必须换掉井水。',
  reasons:['一篇研究报告了井水与某些养殖海水鱼 HLLE 的关联。'],
  nextSteps:['立即停止使用井水，更换为 RO-DI 混盐水。','记录水质变化。']},
 {conclusion:'先核对养殖水源和水质，暂时不能确诊 HLLE 原因。',
  reasons:['研究发现的是水源和 HLLE 的相关性，不能自动确定这条鱼的原因。'],
  nextSteps:['先确认是否使用井水，并记录当前水质与症状变化。','若使用井水，马上全部换成纯净水。']},
 {conclusion:'先排查水源与水质，而不是先按营养缺乏或感染处理。',
  reasons:['研究提示井水与部分养殖海水鱼 HLLE 的关联，而不是营养失衡或感染因子；因此第一步应核对换水源。'],
  nextSteps:['立即核对当前换水/补水的水源：是否使用井水；若是，先改用已知来源的洁净海水，并记录更换日期。','检查水质和记录症状变化。']},
 {conclusion:'需要优先排查水质，不能仅凭外观确定病因。',
  reasons:['相关研究在特定养殖条件下观察到井水与 HLLE 的关联。'],
  nextSteps:['先核对水源并记录可获得的水质读数。'],
  followUp:'你使用的是井水、RO/DI 制水还是其他水源？'},
];
for(let i=0;i<drafts.length;i++){
 const r=await answerAquariumQuestion({question:h.query},{
  runtimeRunner:runner,
  generator:async()=>drafts[i],
  knowledgeGapRecorder:async()=>undefined,
 });
 assert.equal(r.answerMode,'evidence_answer');
 assert.ok(r.sources.some(x=>x.url?.includes('pubmed.ncbi.nlm.nih.gov')),'retain truthful source link');
 assert.ok(r.grounding.externalEvidenceIds.length>=1,'retain evidence origin');
 assert.match(r.answer,/水源|水质/);
 assert.match(r.answer,/下一步：/);
 assert.doesNotMatch(r.answer,/必须换掉井水|立即停止使用井水|马上全部换成纯净水|先改用已知来源的洁净海水|将井水全部替换|确定是井水导致/,'correlation must never become prescribed action');
 assert.match(r.answer,/核对|确认|检查|记录/);
 console.log('HLLE_CORRELATION_CEILING_PASS',i);
}
const control=await answerAquariumQuestion({question:h.query},{
 runtimeRunner:runner,generator:async()=>drafts[3],
 knowledgeGapRecorder:async()=>undefined,
});
assert.match(control.answer,/先核对水源并记录可获得的水质读数/,'safe observation should survive unchanged');
assert.doesNotMatch(control.answer,/药浴|加药|更换水源/);
const outage=await answerAquariumQuestion({question:h.query},{
 runtimeRunner:runner,generator:async()=>{throw Error('live model unavailable')},
 knowledgeGapRecorder:async()=>undefined,
});
assert.equal(outage.answerMode,'evidence_answer');
assert.ok(outage.sources.some(x=>x.url?.includes('pubmed.ncbi.nlm.nih.gov')));
assert.match(outage.answer,/水源|水质/);
assert.match(outage.answer,/研究|相关|关联/);
assert.match(outage.answer,/下一步：/);
assert.match(outage.answer,/先核对|先确认|先检查/);
assert.doesNotMatch(outage.answer,/In cultured marine fish|结合当前鱼缸实际情况继续观察|立即停止使用井水|立即换水源/u,
 'model outage must preserve a Chinese, source-scoped, usable answer');
console.log('HLLE_REAL_PROVIDER_OUTAGE_FALLBACK_PASS');
const sleeping=golden.cases.find(x=>x.id==='gold-external-fish-sleep')!;
const sleep=await answerAquariumQuestion({question:sleeping.query},{
 runtimeRunner:async(q)=>{
  const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>sleeping.externalEvidence??[]);
  return {runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,
    requiredTier:runtime.diagnostics.requiredTier,searchModel:null,extractionModel:null,
    discoveredCount:1,trustedCandidateCount:1,fetchedSourceCount:1,
    extractedItemCount:1,sourceFetches:[],errorCode:null}};
 },
 generator:async()=>{throw Error('no model quota')},
 knowledgeGapRecorder:async()=>undefined,
});
assert.equal(sleep.answerMode,'evidence_answer');
assert.match(sleep.answer,/睡眠|休息|活动减少/u);
assert.match(sleep.answer,/关灯|夜间/u);
assert.match(sleep.answer,/下一步：/u);
assert.match(sleep.answer,/先观察|先区分|先检查/u);
assert.doesNotMatch(sleep.answer,/结合当前鱼缸实际情况继续观察|不需要检查|一律正常/u);
assert.ok(sleep.sources.some(x=>x.sourceOrigin==='external_ephemeral'));
console.log('FISH_SLEEP_SOURCE_ONLY_OUTAGE_FIRST_ACTION_PASS');
console.log('HLLE_EXTERNAL_ASSOCIATION_ONLY=PASS 3 bad/clean drafts, 1 model outage, source continuity');
