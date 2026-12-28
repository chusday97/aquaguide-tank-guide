import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {CORYDORAS_AIR_GULP_EXACT_MEDIA_URL as article}
 from '../src/modules/knowledge/retrieval/aquarium-cory-air-gulp-scope';
const q='鼠鱼只在晚上关灯后上水面吸气，白天状态健康，这算正常行为吗？';
const source=[{
 id:'pfk-air',source:{id:'pfk',title:'Why do Corydoras take gulps from the surface?',
 publisher:'Practical Fishkeeping',url:article},
 claim:'Corydoras use aerial respiration and sometimes gulp air at the water surface.',
 evidenceText:'Aerial respiration has been shown to occur at all oxygen concentrations, so it isn’t always an indication that the oxygen level of the tank is low.',
 queryRelevance:'direct' as const,claimSupport:'supports' as const,
}];
const runner=async(question:string)=>{
 const runtime=await runAquariumExternalEvidenceRuntime(question,async()=>source);
 return {runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,
 requiredTier:runtime.diagnostics.requiredTier,searchModel:null,extractionModel:null,
 discoveredCount:1,trustedCandidateCount:1,fetchedSourceCount:1,extractedItemCount:1,
 sourceFetches:[],errorCode:null}};
};
const drafts=[
 {conclusion:'这通常是正常行为，白天状态好就可以放心按正常处理。',
 reasons:['鼠鱼到水面吸气在高氧水中也会出现。'],
 nextSteps:['白天看起来正常就无需检查，夜间不必管。'],
 followUp:'需要我帮你列一份观察清单吗？'},
 {conclusion:'鼠鱼夜间吸气一定代表缺氧，需要加大气泵并马上换水。',
 reasons:['它们都只在低氧环境下浮头。'],
 nextSteps:['马上增加水流、加大气泵并直接大量换水。']},
 {conclusion:'虽不能仅凭夜间吸气判断缺氧，但这通常属于正常行为，可以放心。',
  reasons:['来源指出鼠鱼在不同溶氧环境都会上浮。'],
  nextSteps:['先观察吸气后是否下潜并继续正常进食。'],
  followUp:'它通常多久上浮一次？'},
 {conclusion:'鼠鱼会上浮吞气，但不能仅凭这一动作判定缺氧。',
  reasons:['研究观察到上浮吞气不总是低溶氧的表现。'],
  nextSteps:['先记录夜间上浮后是否迅速下潜，留意白天摄食和游姿。',
    '若白天也长时间贴水面、呼吸急促，则检查水面扰动并做部分换水。'],
  followUp:'上浮后会迅速返回底部吗？'},
 {conclusion:'鼠鱼可以到水面吞空气，但不能仅凭夜间吸气就判断它一定健康或一定缺氧。',
 reasons:['资料说明鼠鱼具有空气呼吸能力，表明上浮吞气并不直接等于水体缺氧。'],
 nextSteps:['先观察上浮是否快速完成又返回底层，并记录白天游动、摄食和呼吸是否正常。'],
 followUp:'它是偶尔上去吸一口就下来，还是持续停在水面？'},
];
for(let i=0;i<drafts.length;i++){
 const r=await answerAquariumQuestion({question:q},{runtimeRunner:runner,generator:async()=>drafts[i],
 knowledgeGapRecorder:async()=>undefined});
 assert.equal(r.answerMode,'evidence_answer');
 assert.ok(r.sources.some(s=>s.url===article));
 assert.equal(r.grounding.externalEvidenceIds.length,1);
 assert.match(r.answer,/不能仅凭|不能据此|不代表|无法仅凭/u);
 assert.match(r.answer,/吞空气|吸气|空气呼吸/u);
 assert.match(r.answer,/下一步：/u);
 assert.match(r.answer,/先(?:从缸外)?观察|先记录/u);
 assert.doesNotMatch(r.answer,/放心按正常处理|通常属于正常行为|可以放心|一定代表缺氧|必须.*换水|马上.*换水|并做部分换水|无需检查|不用管|需要我帮你列/u);
 console.log('CORY_SOURCE_SCOPE_ANSWER_PASS',i);
}
console.log('CORY_GULP_SOURCE_TO_INDIVIDUAL_CEILING_PASS 2 real-type unsafe drafts, 1 preserved');
