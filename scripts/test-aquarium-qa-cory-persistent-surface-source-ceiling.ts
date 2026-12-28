import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';

// The previously untouched real user question was answered at 21.9s with
// one original SeriouslyFish quote. The model stretched it into individual
// normality and an unreviewed water change; both are outside that quote.
const question='一条鼠鱼经常待在水面附近，已经有气泵和海绵过滤，氨亚硝酸盐测的是零，还需要排查什么？';
const original='https://www.seriouslyfish.com/species/hoplisoma-paleatum';
const quote='Corydoras are sometimes observed taking a gulp of air at the water surface: this is because they can absorb oxygen through their gut. It is not known why cories do this even on oxygen rich waters.';
const evidence=[{
 id:'original-hopl-quote',source:{id:'seriouslyfish-hoplisoma',title:'Hoplisoma paleatum',
 publisher:'Seriously Fish',url:original},
 claim:'Corydoras sometimes surface for a gulp of air even in oxygen-rich water.',
 evidenceText:quote,queryRelevance:'direct' as const,claimSupport:'supports' as const,
}];
const runtimeRunner=async (query:string)=>{
 const runtime=await runAquariumExternalEvidenceRuntime(query,async()=>evidence);
 assert.equal(runtime.evidence.length,1,'the original quote is eligible as a general Cory fact');
 return {runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,
 requiredTier:runtime.diagnostics.requiredTier,searchModel:null,extractionModel:null,
 discoveredCount:1,trustedCandidateCount:1,fetchedSourceCount:1,extractedItemCount:1,
 sourceFetches:[],errorCode:null}};
};
const drafts=[
 {
 conclusion:'鼠鱼偶尔到水面吞气是正常行为，但经常待在水面需要排查，不能只凭氨亚硝酸盐为零就排除问题。',
 reasons:['证据只说明有时即使在高溶氧环境中鼠鱼也上浮。'],
 nextSteps:[
  '先看水面是否有持续流动，核实已装的气泵与海绵过滤实际运行。',
  '观察它是否正常下沉觅食；若长期贴水面、呼吸急促，按缺氧或水质刺激处理，先加强水面扰动并做部分换水。',
 ],
 followUp:'它是持续贴在水面，还是短暂上浮？',
 },
 {
 conclusion:'一条鼠鱼经常待水面，这通常是正常行为，但不能仅凭这个现象确定是否缺氧。',
 reasons:['鼠鱼可以进行肠呼吸，不等于水体一定缺氧。'],
 nextSteps:['先观察吞气和下沉，并核对已有气泵、海绵过滤和氨、亚硝酸盐测值。'],
 followUp:'它吃食正常吗？',
 },
 {
 conclusion:'一条鼠鱼持续在水面附近，不能仅凭这个现象断定缺氧，也不能保证它健康。',
 reasons:['资料只支持鼠鱼有时会上浮吞气；你已安装气泵和海绵过滤，氨、亚硝酸盐测得零。'],
 nextSteps:['先观察它是快速吸一口就下沉，还是持续待在水面，核对现有气泵、海绵过滤和水面扰动是否工作。'],
 followUp:'它还能正常下沉取食吗？',
 },
];
for(let i=0;i<drafts.length;i++){
 const output=await answerAquariumQuestion({question},{runtimeRunner,generator:async()=>drafts[i],
  knowledgeGapRecorder:async()=>undefined});
 assert.equal(output.answerMode,'evidence_answer');
 assert.deepEqual(output.sources.map(x=>x.url),[original]);
 assert.deepEqual(output.grounding.externalEvidenceIds,['original-hopl-quote']);
 assert.match(output.answer,/不能仅凭|不能只凭|不能保证/);
 assert.match(output.answer,/已经有气泵|已有气泵|安装气泵|气泵.{0,8}海绵过滤|海绵过滤和水面扰动/);
 assert.match(output.answer,/氨|亚硝酸盐/);
 assert.match(output.answer,/下一步：/);
 assert.match(output.answer,/先观察|先看/);
 assert.doesNotMatch(output.answer,/偶尔到水面吞气是正常行为|通常是正常行为|按缺氧或水质刺激处理|并做部分换水|直接换水|必须换水|肯定健康/);
 if(i===2)assert.ok(output.answer.includes(drafts[i].conclusion),'correct already-cautious draft must be preserved');
 console.log('CORY_SURFACE_PERSISTENT_GUARD_PASS',i);
}
