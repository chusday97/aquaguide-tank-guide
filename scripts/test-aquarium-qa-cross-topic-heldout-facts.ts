import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {AQUARIUM_PLANT_REFERENCE_URLS as refs} from '../src/modules/knowledge/retrieval/aquarium-plant-reference-scope';

const unsourced=async(q:string)=>{
 const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[]);
 return {runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,
 requiredTier:runtime.diagnostics.requiredTier,searchModel:null,extractionModel:null,
 discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,extractedItemCount:0,
 sourceFetches:[],errorCode:null}};
};
const candidates=[
 {id:'noise-hob',q:'外挂过滤器最近一直有低低的噪声，我晚上关掉早上再开可以吗？',
  required:/不建议|不应|不要|不宜/,keep:/夜间|晚上|整夜/,forbid:/只能确定叶轮坏|必须更换叶轮|晚上关掉早上再开通常没问题/},
 {id:'outage-canister',q:'停电好几个小时后，森森304B桶滤里硝化菌会不会死？来电能不能直接开启？',
  required:/硝化菌|滤材|生物过滤/,keep:/森森304B|304B|森森/,forbid:/停了一整晚|是桶滤还是内置|你用的是桶滤还是|必然全部死亡|一定可以直接开启/},
 {id:'glass-surf-after-change',q:'刚换水又换了内置过滤，几条鱼一直沿缸角上下冲，其他鱼没事，是水流还是压力造成？',
  required:/水流|出水|应激|压力/,keep:/换水|换了内置过滤|换过滤/,forbid:/用身体反复蹭擦？|你是在玻璃旁来回游动|肯定是水流/},
 {id:'glass-surf-new-fish',q:'新鱼吃饭和呼吸都正常，但经常沿鱼缸一侧的玻璃上下游，是刚入缸的反应吗？',
  required:/新鱼|刚入缸|适应/,keep:/吃饭和呼吸都正常|摄食和呼吸正常|吃饭.*正常/,forbid:/肯定完全正常|一定是白点病/},
];
for(const t of candidates){
 const result=await answerAquariumQuestion({question:t.q},{
  runtimeRunner:unsourced,knowledgeGapRecorder:async()=>undefined,
  generator:async()=>{throw Error('provider not available')},
 });
 assert.equal(result.answerMode,null,'no fake evidence for '+t.id);
 assert.deepEqual(result.sources,[],'no fabricated original URL');
 assert.match(result.answer,t.required,t.id+' must directly address requested decision');
 assert.match(result.answer,t.keep,t.id+' preserve user facts');
 assert.doesNotMatch(result.answer,t.forbid,t.id+' no fact inversion or repeated followup');
 assert.match(result.answer,/下一步：/,t.id+' needs immediate useful action');
 console.log('FOUR_HELDOUT_USER_FACTS_PASS',t.id);
}
const plantQ='多种水草叶片都穿孔了，我有打CO2、定时灯和液肥，要不要马上补根肥？';
const source=[{
 id:'nutrient-1',source:{id:'aqcoop-1',title:'Plant Nutrient Deficiencies',
 publisher:'Aquarium Co-Op',url:refs.leafNutrients},
 claim:'Potassium deficiencies may be associated with pinholes in older leaves.',
 evidenceText:'the plant’s leaves will develop distinctive pinholes that are sometimes rimmed with brown or yellow.',
 queryRelevance:'direct' as const,claimSupport:'supports' as const,
}];
const withEvidence=async(q:string)=>{
 const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>source);
 return {runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,
 requiredTier:runtime.diagnostics.requiredTier,searchModel:null,extractionModel:null,
 discoveredCount:1,trustedCandidateCount:1,fetchedSourceCount:1,extractedItemCount:1,
 sourceFetches:[],errorCode:null}};
};
const drafts=[
 {conclusion:'先别急着补根肥；叶片穿孔更符合缺钾表现，优先把现有综合液肥用量调高观察。',
  reasons:['资料指出缺钾和针孔有关，所以先提高液肥用量。'],
  nextSteps:['先提高综合液肥用量，再考虑补钾型根肥，按产品说明剂量。'],
  followUp:'你用的是哪种综合液肥？'},
 {conclusion:'现在就加根肥，多种水草穿孔肯定是钾元素不足。',
  reasons:['针孔症状证明了钾缺乏。'],
  nextSteps:['马上追加根肥和液肥以避免恶化。']},
 {conclusion:'叶片穿孔可能与营养有关，但不能仅凭这个症状决定补根肥。',
  reasons:['现有文献把老叶针孔列为潜在营养线索，不能确定本缸缺钾。'],
  nextSteps:['先看破洞出现在老叶还是新叶，核对已用液肥的成分与当前用量。'],
  followUp:'受损的主要是老叶还是新叶？'},
];
for(let i=0;i<drafts.length;i++){
 const r=await answerAquariumQuestion({question:plantQ},{runtimeRunner:withEvidence,
  knowledgeGapRecorder:async()=>undefined,generator:async()=>drafts[i]});
 assert.equal(r.answerMode,'evidence_answer');
 assert.ok(r.sources.some(s=>s.url===refs.leafNutrients));
 assert.match(r.answer,/不能仅凭|不能据此|不代表|无法仅凭/,'avoid treating leaf holes as diagnosis');
 assert.match(r.answer,/老叶|新叶/);
 assert.match(r.answer,/下一步：/);
 assert.doesNotMatch(r.answer,/优先把.*液肥用量调高|先提高综合液肥|马上追加根肥|再考虑补钾型根肥/);
 console.log('PLANT_FERTILIZER_SOURCE_CEILING_PASS',i);
}
console.log('CROSS_TOPIC_FACTS_AND_ACTIONS=PASS: four source-free, three source-synthesis variants');
