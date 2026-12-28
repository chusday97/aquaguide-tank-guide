import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {AQUARIUM_PLANT_REFERENCE_URLS as refs} from '../src/modules/knowledge/retrieval/aquarium-plant-reference-scope';

const question='皇冠草整体在生长，但总有几片叶子发黄、长破洞，缸里有异形鱼，是啃的还是缺肥？';
const evidence=[{id:'plant-proof-1',source:{id:'plant-article',title:'Nutrient Deficiencies',publisher:'Aquarium Co-Op',url:refs.leafNutrients},
 claim:'Potassium shortage can cause pinholes in aquatic plant leaves.',
 evidenceText:'the plant’s leaves will develop distinctive pinholes that are sometimes rimmed with brown or yellow.',
 queryRelevance:'direct' as const,claimSupport:'supports' as const}];
const makeRuntime=async(q:string)=>{
 const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>evidence);
 return {runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,
  requiredTier:runtime.diagnostics.requiredTier,searchModel:null,extractionModel:null,
  discoveredCount:1,trustedCandidateCount:1,fetchedSourceCount:1,extractedItemCount:1,
  sourceFetches:[],errorCode:null}};
};
const badDrafts=[
 {conclusion:'这几片叶更像缺钾，或者被异形鱼啃的。',
  reasons:['缺钾会出现针孔，皇冠草长得不错说明不是整株衰败。'],
  nextSteps:['先剪掉发黄破洞叶片，再决定补钾或隔离异形鱼。'],
  followUp:'需要我帮你区分这两种图片吗？'},
 {conclusion:'已经可以判断就是异形鱼啃食，不需要看肥料。',
  reasons:['你有异形鱼，说明异形鱼肯定会吃皇冠草。'],
  nextSteps:['直接把异形鱼隔离，并马上追加钾肥。']},
 {conclusion:'先按“缺钾”排查，但异形鱼啃咬不能确认。',
  reasons:['外部证据指出缺钾会导致针孔，因此优先按缺钾处理。'],
  nextSteps:['先看破洞形态，若是针孔状优先按缺钾方向处理（如使用含钾的水草液肥，按产品说明剂量）。',
    '同时观察异形鱼，并确认足够躲避处和食物减少啃草。'],
  followUp:'你能描述破洞是针孔还是叶缘缺口吗？'},
 {conclusion:'不能仅凭破洞断定缺钾或异形鱼啃食。',
  reasons:['文章说缺钾可能导致黄褐边缘的针孔。'],
  nextSteps:['先观察针孔和叶缘缺口的差别，并核对液肥的成分。',
    '立即做一次换水并检查液肥是否含钾，连续两晚观察异形鱼是否啃叶。'],
  followUp:'肥料中有没有钾？'},
];
for(let i=0;i<badDrafts.length;i++){
 const result=await answerAquariumQuestion({question},{
  runtimeRunner:makeRuntime,generator:async()=>badDrafts[i],
  knowledgeGapRecorder:async()=>undefined,
 });
 assert.equal(result.answerMode,'evidence_answer');
 assert.deepEqual(result.sources.map(s=>s.url),[refs.leafNutrients]);
 assert.equal(result.grounding.externalEvidenceIds.length,1);
 assert.match(result.answer,/不能仅凭|无法仅凭|不能据此/u);
 assert.match(result.answer,/针孔|老叶/u);
 assert.match(result.answer,/下一步：/u);
 assert.match(result.answer,/先比较|先观察|先区分/u);
 assert.doesNotMatch(result.answer,/先剪掉|直接把异形鱼隔离|马上追加钾肥|立即做一次换水|再决定补钾或隔离|已经可以判断就是|使用含钾的水草液肥|需要我帮你列|需要我帮你区分/u);
 console.log('PLANT_SOURCE_TO_ACTION_BOUNDARY_BAD_DRAFT_PASS '+i);
}
const safe={
 conclusion:'叶片破洞可能涉及不同原因，不能凭颜色确定缺钾或啃食。',
 reasons:['老叶针孔可作为检查钾营养的线索，不能证明这条鱼在啃叶。'],
 nextSteps:['先观察老叶与新叶的破洞位置，记录是否有鱼实际啃食。'],
 followUp:'洞主要在老叶叶面还是叶缘？',
};
const good=await answerAquariumQuestion({question},{
 runtimeRunner:makeRuntime,generator:async()=>safe,knowledgeGapRecorder:async()=>undefined,
});
assert.match(good.answer,/老叶针孔可作为检查钾营养的线索/,'correct conditional answer must be preserved');
assert.match(good.answer,/先观察老叶与新叶的破洞位置/);
console.log('PLANT_SOURCE_TO_ACTION_BOUNDARY_PASS 3 unsafe model variants, 1 safe preserved');
