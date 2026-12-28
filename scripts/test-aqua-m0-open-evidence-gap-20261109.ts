import assert from 'node:assert/strict';
import {parseOpenEvidenceGap,renderOpenEvidenceGap,chooseNonredundantFollowUp} from './aqua-rag-m0-open-evidence-gap';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {searchCanonicalAquariumKnowledge} from '../src/modules/knowledge/retrieval/retrieval.baseline';

const q='迷你鹦鹉鱼养了一个月还不产卵，怎么判断原因？';
const observation='迷你鹦鹉鱼养了一个月还不产卵';
const followUp='你观察到它们之间有和平时不同的互动吗？';
const scope=JSON.stringify({observationQuote:observation,followUp});
assert.deepEqual(parseOpenEvidenceGap(scope,[q]),{observationQuote:observation,followUp});
assert.match(renderOpenEvidenceGap({observationQuote:observation,followUp}),/先看鱼只之间的互动/);
assert.equal(parseOpenEvidenceGap(JSON.stringify({observationQuote:'一定是水温低引起的',followUp}),[q]),null);
assert.equal(parseOpenEvidenceGap(JSON.stringify({observationQuote:observation,followUp:'建议你先加药再说。'}),[q]),null);
assert.equal(parseOpenEvidenceGap(JSON.stringify({observationQuote:observation,followUp:'你有没有筑巢？你看到产卵了吗？'}),[q]),null,'one question only');
const newFocus=parseOpenEvidenceGap(JSON.stringify({
 observationQuote:observation,observationFocus:'breeding',
 followUp:'有没有看到两条鱼持续一起活动？',
}),[q]);
assert.equal(newFocus?.observationFocus,'breeding','Qwen dynamically chooses one read-only priority');
assert.match(renderOpenEvidenceGap(newFocus!),/实际繁殖迹象/);
assert.match(renderOpenEvidenceGap(newFocus!),/稳定的配对互动/);
assert.equal(chooseNonredundantFollowUp({
 observationQuote:'我的鱼最近状态不太对劲',
 observationFocus:'swimming',
 followUp:'游动时有没有侧翻、打转或躲藏？',
}),null,'do not repeat next-step swimming symptoms');
assert.equal(chooseNonredundantFollowUp({
 observationQuote:'我的鱼最近状态不太对劲',
 observationFocus:'swimming',
 followUp:'最先是哪天开始出现这种变化的？',
}),null,'do not repeat already requested onset time');
assert.equal(chooseNonredundantFollowUp({
 observationQuote:'水感觉不太对劲',
 observationFocus:'water',
 followUp:'其他鱼也同时出现类似表现了吗？',
}),null,'do not repeat fish-count check');
assert.match(chooseNonredundantFollowUp({
 observationQuote:'我的鱼最近状态不太对劲',
 observationFocus:'swimming',
 followUp:'是否只有一条鱼有变化，还是多条鱼同时出现？',
})??'',/只有一条鱼/,'a different useful dimension may remain optional');

assert.doesNotMatch(renderOpenEvidenceGap(newFocus!),/鱼可能已经患病|已确定未成熟|调高水温/);
assert.equal(parseOpenEvidenceGap(JSON.stringify({
 observationQuote:observation,observationFocus:'medication',followUp,
}),[q]),null,'model cannot invent a treatment category');
assert.equal(parseOpenEvidenceGap(JSON.stringify({
 observationQuote:observation,observationFocus:'breeding',
 followUp:'鱼有没有出现追逐、浮头或者体色异常？',
}),[q]),null,'multi-domain laundry-list question must be rejected');

const hallucinated={
 directAnswer:'迷你鹦鹉鱼一个月未产卵属正常现象，受水温和环境稳定性影响较大，并非异常。',
 explanation:'该物种领地性强，混养环境容易造成繁殖压力，进而抑制发情。',
 evidenceClaims:[],proposedActions:[],followUp:'你有看到求偶行为吗？',
};
const run=async(observationPayload=scope)=>{
 const traces:any[]=[],events:any[]=[],calls:string[]=[];
 const runner=createAquaM0TypedRunner({
  generate:async messages=>{
   const system=messages[0].content;
   calls.push(system.slice(0,70));
   if(system.includes('知识库的提问字段路由器'))
    return '{"field":"general","purpose":"cause"}';
   if(system.includes('提问语义识别模块'))
    return '{"mode":"not_an_evidence_question","observationQuote":null,"conclusionQuote":null}';
   if(system.includes('无直接证据情况下的观察信息提取器'))return observationPayload;
   if(system.includes('只审核用户可见文字'))throw Error('Auditor must not authorize unanchored causal draft');
   return JSON.stringify(hallucinated);
  },
  onTrace:row=>traces.push(row),
 });
 for await(const e of runner({question:q,history:[]}))events.push(e);
 return{result:events.find(e=>e.type==='result'),traces,events,calls};
};
const genuine=await run();
assert.ok(genuine.result);
assert.match(genuine.result.text,/迷你鹦鹉鱼养了一个月还不产卵/);
assert.doesNotMatch(genuine.result.text,/你观察到它们之间有和平时不同的互动吗/,
 'do not repeat the social observation already in the first step');
assert.doesNotMatch(genuine.result.text,/属正常现象|繁殖压力|抑制发情|受水温/);
assert.equal(genuine.result.mode,'general_unverified');
assert.deepEqual(genuine.result.citedSourceIds,[]);
assert.ok(genuine.traces.some(e=>e.stage==='source_free_direct_response'));
assert.equal(genuine.calls.length,2,'question field scope and ONE observation extraction; no discarded draft');
assert.equal(genuine.events.filter(e=>e.type==='token').map(e=>e.text).join(''),genuine.result.text);
const invalid=await run(JSON.stringify({observationQuote:'已确定鱼水质有毒',followUp:'你观察到其它变化了吗？'}));
assert.ok(invalid.result);
assert.doesNotMatch(invalid.result.text,/繁殖压力|有毒|属正常现象/);
assert.ok(invalid.traces.some(e=>e.stage==='source_free_observation_fallback'));

// The model sometimes changes the user's 1st-person observation to 2nd
// person. Reject it, permit ONE verbatim-only repair, and retain a useful
// optional question without ever using the draft causal explanation.
let extractionAttempts=0;
const repairedTrace:any[]=[];
const repairedRunner=createAquaM0TypedRunner({
 generate:async messages=>{
  const system=messages[0].content;
  if(system.includes('知识库的提问字段路由器'))
   return '{"field":"general","purpose":"cause"}';
  if(system.includes('提问语义识别模块'))
   return '{"mode":"not_an_evidence_question","observationQuote":null,"conclusionQuote":null}';
  if(system.includes('无直接证据情况下的观察信息提取器')){
   extractionAttempts++;
   return extractionAttempts===1
    ?JSON.stringify({observationQuote:'你的迷你鹦鹉鱼养了一个月还不产卵',followUp})
    :JSON.stringify({observationQuote:observation,followUp});
  }
  return JSON.stringify(hallucinated);
 },
 onTrace:r=>repairedTrace.push(r),
});
const repairedEvents:any[]=[];
for await(const e of repairedRunner({question:q,history:[]}))repairedEvents.push(e);
const repairedResult=repairedEvents.find(e=>e.type==='result');
assert.ok(repairedResult);
assert.equal(extractionAttempts,2,'one correction only');
assert.match(repairedResult.text,/迷你鹦鹉鱼养了一个月还不产卵/);
assert.doesNotMatch(repairedResult.text,/你的迷你|领地压力|抑制发情/);
assert.ok(repairedTrace.some(t=>t.stage==='source_free_observation_raw'&&t.detail.attempt===2));

const source=searchCanonicalAquariumKnowledge(q,{},9)
 .find(h=>h.unit.id==='species:sp_0021:socialBehavior')!.unit;
assert.ok(source?.content.length>12);
const citableDraft={
 directAnswer:'该已审核行为字段记录该商业品系存在领地性，但不能以此批准随意混养。',
 explanation:'',evidenceClaims:[{sourceId:source.id,quote:source.content.slice(0,30)}],
 proposedActions:[],followUp:null,
};
let openFollowCalls=0;
const citedRunner=createAquaM0TypedRunner({
 generate:async messages=>{
  const system=messages[0].content;
  if(system.includes('知识库的提问字段路由器'))
   return '{"field":"socialBehavior","purpose":"fact"}';
  if(system.includes('无直接证据情况下的观察信息提取器')){
   openFollowCalls++;throw Error('Citation-supported direct social fact must not be treated as unsupported');
  }
  if(system.includes('只审核用户可见文字'))return '{"unsupported":[],"actionLeaks":[]}';
  return JSON.stringify(citableDraft);
 },
});
const citedEvents:any[]=[];
for await(const e of citedRunner({question:'迷你鹦鹉鱼的领地性与社交行为是什么？',history:[]}))citedEvents.push(e);
assert.equal(openFollowCalls,0);
assert.ok(citedEvents.some(e=>e.type==='result'));
assert.ok((citedEvents.find(e=>e.type==='result')?.citedSourceIds.length??0)>0);
console.log('AQUA_M0_OPEN_EVIDENCE_GAP_PASS',{unanchoredBreedingCausalityBlocked:true,
 userObservationVerbatim:true,oneDynamicFollowUp:true,noQuestionTemplateTable:true,
 invalidExtractionFailClosed:true,realCanonicalCitationUntouched:true});
