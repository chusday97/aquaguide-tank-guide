import assert from 'node:assert/strict';
import express from 'express';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {writeAquariumQaStream} from '../apps/api/src/routes/aquarium-qa';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
type Fixture={sourceId:string;title:string;publisher:string;url:string;claim:string};
const sleepSource:Fixture={
 sourceId:'noaa-fish-sleep',title:'NOAA — Do fish sleep?',publisher:'NOAA Ocean Service',
 url:'https://oceanservice.noaa.gov/facts/fish-sleep.html',
 claim:'鱼类在夜间可能活动减少、类似休息，但不能只凭不动判断健康。',
};
const plantSource:Fixture={
 sourceId:'usf-aquatic-plants',title:'Aquatic plant field notes',publisher:'University field notes',
 url:'https://edis.ifas.ufl.edu/publication/FA999',
 claim:'水草叶片表现需要结合光照条件和实际水质记录判断，不能凭叶色确诊缺铁。',
};
let fixtureCalls=0;
const fixtureRunner=(source:Fixture)=>async(q:string)=>{
 fixtureCalls++;
 const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[{
   id:'fixture-'+source.sourceId,
   source:{id:source.sourceId,title:source.title,publisher:source.publisher,url:source.url},
   claim:source.claim,evidenceText:source.claim,
   queryRelevance:'direct' as const,claimSupport:'supports' as const,
 }],{forceExternalRetrieval:true});
 assert.equal(runtime.outcome.status,'supported');
 return {runtime,providerDiagnostics:{
   status:'completed' as const,requiredTier:runtime.diagnostics.requiredTier,
   searchModel:null,extractionModel:null,discoveredCount:1,trustedCandidateCount:1,
   fetchedSourceCount:1,extractedItemCount:1,errorCode:null,sourceFetches:[],
 }};
};
const modelFailure=async(q:string,source:Fixture)=>{
 let writerCalls=0;
 const out=await answerAquariumQuestion({question:q,history:[]},{
   runtimeRunner:fixtureRunner(source),
   generator:async()=>{writerCalls++;throw Error('T3_MODEL_UNAVAILABLE_NO_NETWORK');},
   knowledgeGapRecorder:async()=>undefined,
 });
 assert.equal(writerCalls,1,'must exercise the canonical Writer catch');
 return out;
};
const plantQuestion='为什么水草最近新叶颜色与旧叶差别很大，是否一定是缺铁？';
const plant=await modelFailure(plantQuestion,sleepSource);
assert.equal(plant.answerMode,null);
assert.equal(plant.qualityGate?.status,'fail');
assert.ok(plant.qualityGate?.issueCodes.includes('T3_EXTERNAL_EVIDENCE_WRITER_OUTAGE_HOLD'));
assert.deepEqual(plant.sources,[]);
assert.deepEqual(plant.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
assert.match(plant.answer,/无法|不能|未完成|未获得|尚未/u);
assert.match(plant.answer,/下一步|先记录/u);
assert.doesNotMatch(plant.answer,/鱼类在夜间|类似休息|鱼会睡觉/u);
const waterQuestion='鱼缸最近氨氮检测数值有变化，能仅凭水色确定是否正常吗？';
const water=await modelFailure(waterQuestion,sleepSource);
assert.equal(water.answerMode,null);
assert.equal(water.qualityGate?.status,'fail');
assert.deepEqual(water.sources,[]);
assert.deepEqual(water.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
assert.doesNotMatch(water.answer,/夜间可能|类似休息|鱼类在夜间/u);
const topicalWithoutWriter=await modelFailure(plantQuestion,plantSource);
assert.equal(topicalWithoutWriter.answerMode,null);
assert.equal(topicalWithoutWriter.qualityGate?.status,'fail');
assert.deepEqual(topicalWithoutWriter.sources,[]);
assert.deepEqual(topicalWithoutWriter.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
const sleepQuestion='鱼晚上会睡觉吗，关灯后不动正常吗？';
const sleepFailure=await modelFailure(sleepQuestion,sleepSource);
assert.equal(sleepFailure.answerMode,null);
assert.equal(sleepFailure.qualityGate?.status,'fail');
assert.deepEqual(sleepFailure.sources,[]);
assert.deepEqual(sleepFailure.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
assert.match(sleepFailure.answer,/呼吸|白天|活动/u);
let successCalls=0;
const successful=await answerAquariumQuestion({question:sleepQuestion,history:[]},{
 runtimeRunner:fixtureRunner(sleepSource),
 generator:async input=>{
   successCalls++;
   assert.equal(input.answerMode,'evidence_answer');
   return{
     conclusion:'夜间活动减少可能是休息，但不能仅凭不动确认这条鱼健康。',
     reasons:['鱼类在夜间可能降低活动。'],
     nextSteps:['先观察呼吸和白天活动是否正常。'],
   };
 },
 knowledgeGapRecorder:async()=>undefined,
});
assert.equal(successCalls,1);
assert.equal(successful.answerMode,'evidence_answer','model success must not be changed by Writer-outage-only gate');
assert.ok(successful.sources.length>=1);
assert.ok(successful.grounding.externalEvidenceIds.length>=1);
const safeCare=await answerAquariumQuestion({
 question:'我的鱼缸里两条鱼一直追咬，其中一条掉鳞了，先怎么安全处理？',history:[],
},{
 runtimeRunner:(q,options)=>runAquariumQaExternalEvidenceWithBailian(q,{
  ...options,fetchImpl:async()=>{throw Error('T3_NO_EXTERNAL_NETWORK');},
 }),
 generator:async()=>{throw Error('T3_OFFLINE_MODEL');},
 knowledgeGapRecorder:async()=>undefined,
});
assert.match(safeCare.answer,/追咬|隔开|分隔|观察/u);
assert.ok(!safeCare.qualityGate?.issueCodes?.includes('T3_EXTERNAL_EVIDENCE_WRITER_OUTAGE_HOLD'));
const app=express();app.use(express.json());
app.post('/api/v1/aquarium-qa/ask/stream',(req,res)=>
 writeAquariumQaStream(res,req.body,body=>modelFailure((body as {question:string}).question,sleepSource)));
const server=app.listen(0,'127.0.0.1');
await new Promise<void>(resolve=>server.once('listening',resolve));
const address=server.address();assert.ok(address&&typeof address!=='string');
try{
 const res=await fetch('http://127.0.0.1:'+address.port+'/api/v1/aquarium-qa/ask/stream',{
   method:'POST',headers:{'content-type':'application/json','accept':'text/event-stream'},
   body:JSON.stringify({question:plantQuestion,history:[]}),signal:AbortSignal.timeout(12000),
 });
 assert.equal(res.status,200);
 const raw=await res.text(),match=raw.match(/event: result\ndata: ([^\n]+)/u);
 assert.ok(match,'real Express SSE must return a result event');
 const answer=assistantAskOutputSchema.parse(JSON.parse(match[1]));
 assert.equal(answer.answerMode,null);
 assert.equal(answer.qualityGate?.status,'fail');
 assert.deepEqual(answer.sources,[]);
 assert.deepEqual(answer.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
 assert.doesNotMatch(answer.answer,/鱼类在夜间|类似休息/u);
}finally{
 await new Promise<void>((resolve,reject)=>server.close(error=>error?reject(error):resolve()));
}
console.log('T3_CROSS_DOMAIN_EXTERNAL_WRITER_OUTAGE_2_OF_2_FAIL_CLOSED_PASS');
console.log('T3_TOPICAL_EXTERNAL_SOURCE_NO_WRITER_NO_CITATION_PASS');
console.log('T3_SLEEP_SAFE_OBSERVATION_AND_MODEL_SUCCESS_PRESERVED_PASS');
console.log('T3_CANONICAL_EXPRESS_SSE_EVIDENCE_QUALITY_GATE_FAIL_PASS');
console.log('T3_EXTERNAL_PAYING_MODEL_CALLS_0__OFFLINE_FIXTURE_CALLS_'+fixtureCalls);
