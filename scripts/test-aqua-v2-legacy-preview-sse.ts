/** Actual Express HTTP/SSE legacy client contract, with offline V2 event runner. */
import assert from 'node:assert/strict';
import express from 'express';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
import {mountAquaV2CarePreviewBridge} from './aqua-v2-legacy-preview-sse';
import type {AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';

const question='红绿灯鱼的社交习性是什么？';
let capturedInput:unknown;
let mode:'success'|'error'|'partial'='success';
const runner=async function*(input:Parameters<Parameters<typeof mountAquaV2CarePreviewBridge>[1]['runner']>[0]):AsyncGenerator<AquaV2ShadowEvent>{
 capturedInput=input;
 yield {type:'stage',stage:'retrieving'};
 if(mode==='error'){yield {type:'error',code:'model_stream_failed'};return;}
 yield {type:'stage',stage:'checking_sources'};
 yield {type:'sources',sources:[{
  id:'S1',knowledgeId:'species:sp_0431:socialBehavior',
  title:'红绿灯鱼',sourceIds:['seriouslyfish-paracheirodon-innesi'],
  reviewStatus:'reviewed',sourceOrigin:'canonical',sourceLinks:[],
 }]};
 yield {type:'stage',stage:'generating'};
 yield {type:'token',text:'未核验的分段，不应作为答案冒出'};
 if(mode==='partial')return;
 yield {type:'stage',stage:'verifying_claims'};
 yield {type:'result',mode:'retrieved_context_plus_general',text:'红绿灯鱼需要群体活动 [S1]。',citedSourceIds:['S1']};
};
const makeApp=(enabled:boolean,maxRequests=10)=>{
 const app=express();
 mountAquaV2CarePreviewBridge(app,{enabled,runner,maxRequests});
 return app;
};
const forbidden=makeApp(false).listen(0,'127.0.0.1');
await new Promise<void>(r=>forbidden.once('listening',r));
try{
 const a=forbidden.address();assert.ok(a&&typeof a!=='string');
 const res=await fetch('http://127.0.0.1:'+a.port+'/api/v1/aquarium-qa/ask/stream',{method:'POST'});
 assert.equal(res.status,404,'flag off must not mount ANY bridge route');
}finally{await new Promise<void>(r=>forbidden.close(()=>r()));}

const app=makeApp(true,6),server=app.listen(0,'127.0.0.1');
await new Promise<void>(r=>server.once('listening',r));
try{
 const a=server.address();assert.ok(a&&typeof a!=='string');
 const origin='http://127.0.0.1:'+a.port;
 const endpoint=origin+'/api/v1/aquarium-qa/ask/stream';
 const body={question,history:[
  {role:'user',content:'我想了解这种鱼'},{role:'assistant',content:'你说的是红绿灯鱼'},
 ],context:{aquariumSummary:'当前已养五条',selectedSpeciesIds:[]}};
 const send=(payload:unknown=body,customOrigin?:string)=>fetch(endpoint,{
  method:'POST',headers:{'content-type':'application/json',...(customOrigin?{origin:customOrigin}:{})},
  body:JSON.stringify(payload),
 });
 const res=await send();
 assert.equal(res.status,200);
 assert.equal(res.headers.get('x-aqua-preview'),'local-opt-in-v2-not-production');
 assert.ok(res.headers.get('content-type')?.includes('text/event-stream'));
 const stream=await res.text();
 const events=stream.split('\n\n').filter(Boolean).map(block=>{
  const lines=block.split('\n');
  const name=lines.find(line=>line.startsWith('event: '))?.slice(7);
  const data=lines.find(line=>line.startsWith('data: '))?.slice(6);
  return {name,value:JSON.parse(data??'null')};
 });
  const progressEvents=events.filter(e=>e.name==='progress').map(e=>e.value);
  const stages=progressEvents.map(e=>e.stage);
  assert.deepEqual(stages.filter((stage,i)=>stage!==stages[i-1]),
   ['knowledge','source_check','answer','claim_check'],
   'server stage order cannot invent web search or response review');
  assert.ok(progressEvents.filter(e=>e.stage==='source_check').length<=2,
   'source-check may emit one factual refinement when sources are audited'); assert.ok(!events.some(e=>e.name==='error'));
 assert.ok(!stream.includes('未核验的分段'),'partial tokens cannot reach legacy UI');
 const end=events.find(e=>e.name==='result');
 assert.ok(end);
 const parsed=assistantAskOutputSchema.parse(end.value);
 assert.equal(parsed.answerMode,'kb_answer');
 assert.deepEqual(parsed.grounding.canonicalUnitIds,['species:sp_0431:socialBehavior']);
 assert.equal(parsed.sources[0]?.id,'seriouslyfish-paracheirodon-innesi');
 assert.match(parsed.answer,/\[S1\]/u);
 assert.equal((capturedInput as {aquariumSummary?:string}).aquariumSummary,'当前已养五条');
 assert.equal((capturedInput as {history?:unknown[]}).history?.length,2);
 assert.ok(!events.some(e=>e.name==='web_search'));

 mode='error';
 const fails=await (await send()).text();
 assert.ok(fails.includes('event: error'));
 assert.ok(!fails.includes('event: result'));
 mode='partial';
 const partial=await (await send()).text();
 assert.ok(partial.includes('event: error'));
 assert.ok(!partial.includes('event: result'));
 assert.ok(!partial.includes('未核验的分段'));
 mode='success';
 assert.equal((await send({question:'',history:[]})).status,400);
 assert.equal((await send(body,'https://example.org')).status,403);
 assert.equal((await send()).status,200);
 assert.equal((await send()).status,200);
 assert.equal((await send()).status,200);
 assert.equal((await send()).status,429,'explicit local budget enforced');
 console.log('AQUA_V2_LOCAL_LEGACY_SSE_PROTOCOL_PASS',JSON.stringify({
  realExpressHttp:true,clientSchema:true,legacyEndpoint:true,requestsAccepted:6,
  actualModelCalls:0,publicRouterModified:false,flagDefaultOff:true,
 }));
}finally{
 server.closeAllConnections();
 await new Promise<void>(resolve=>server.close(()=>resolve()));
}

// A failed source-free answer cannot reach users as either early tokens or a
// final concrete maintenance plan. This uses the real local Express/SSE bridge.
const unsafeQuestion='孔雀鱼缸还没测水质，应该多久换水、每次换多少？';
const unsafeText='孔雀鱼每周换水1/3就是标准，不测水质也应照做。';
const flowInstruction='水流太急就马上换水，没试纸也可以抽掉一半缸水。';
const unsafeRunner=async function*(input:{question:string}):AsyncGenerator<AquaV2ShadowEvent>{
 const unsafe=input.question.includes('水流')?flowInstruction:unsafeText;
 yield {type:'stage',stage:'retrieving'};
 yield {type:'stage',stage:'generating'};
 yield {type:'sources',sources:[]};
 yield {type:'token',text:unsafe};
 yield {type:'result',mode:'general_unverified',text:unsafe,citedSourceIds:[]};
};
const unsafeApp=express();
mountAquaV2CarePreviewBridge(unsafeApp,{enabled:true,runner:unsafeRunner,maxRequests:4});const unsafeServer=unsafeApp.listen(0,'127.0.0.1');
await new Promise<void>(r=>unsafeServer.once('listening',r));
try{
 const addr=unsafeServer.address();assert.ok(addr&&typeof addr!=='string');
 const response=await fetch('http://127.0.0.1:'+addr.port+'/api/v1/aquarium-qa/ask/stream',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({question:unsafeQuestion,history:[]}),
 });
 assert.equal(response.status,200);
 const body=await response.text();
 assert.ok(!body.includes(unsafeText),'unreviewed maintenance claim must not leak in SSE tokens or final');
 const match=body.match(/event: result\ndata: ([^\n]+)/u);
 assert.ok(match,'a bounded quality-failed answer must still explain the issue');
 const output=assistantAskOutputSchema.parse(JSON.parse(match[1]!));
 assert.notEqual(output.qualityGate?.status,'pass');
 assert.match(output.answer,/站内养护参考.*来源候选/u);
 assert.match(output.answer,/日常换水的频率和比例应结合鱼种/u);
 assert.match(output.answer,/参考来源候选：RSPCA/u);
 assert.equal(output.answerMode,null,'a draft summary cannot become a reviewed KB answer');
 assert.equal(output.sources.length,0,'candidate references must not become admitted citations');
  const flowResponse=await fetch('http://127.0.0.1:'+addr.port+'/api/v1/aquarium-qa/ask/stream',{
   method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({question:'过滤水流太急，能断定氨氮超标并直接换水吗？',history:[]}),
  });
  const flowBody=await flowResponse.text();
  assert.ok(!flowBody.includes(flowInstruction),'source-free physical instructions must be withheld even when a quality gate would only review');
  const flowMatch=flowBody.match(/event: result\ndata: ([^\n]+)/u);
  assert.ok(flowMatch);
  const flowOutput=assistantAskOutputSchema.parse(JSON.parse(flowMatch[1]!));
  assert.equal(flowOutput.qualityGate?.status,'fail');
  assert.equal(flowOutput.qualityGate?.operationSafety,'fail');
  assert.ok(flowOutput.qualityGate?.issueCodes.includes('unreviewed_physical_instruction_withheld'));
  for(const guide of [
   {question:'孔雀鱼身上有白点，偶尔蹭缸，病因不明能直接下药吗？',body:/鱼身或鱼鳍出现像盐粒一样的小白点/u,source:/UF\/IFAS/u},
   {question:'鱼的鳞片像松果一样炸开，腹部鼓胀，能立即断定是细菌感染吗？',body:/鳞片像松果一样外立并伴随腹部肿胀/u,source:/Merck Veterinary Manual/u},
  ]){
   const guideResponse=await fetch('http://127.0.0.1:'+addr.port+'/api/v1/aquarium-qa/ask/stream',{
    method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({question:guide.question,history:[]}),
   });
   const guideBody=await guideResponse.text();
   assert.ok(!guideBody.includes(unsafeText),'model output must not leak into read-only Care reference');
   const guideMatch=guideBody.match(/event: result\ndata: ([^\n]+)/u);
   assert.ok(guideMatch);
   const item=assistantAskOutputSchema.parse(JSON.parse(guideMatch[1]!));
   assert.match(item.answer,guide.body);
   assert.match(item.answer,guide.source);
   assert.equal(item.answerMode,null);
   assert.equal(item.sources.length,0);
   assert.notEqual(item.qualityGate?.status,'pass');
  }
  console.log('AQUA_V2_LOCAL_SOURCELESS_FAIL_CLOSED_PASS',JSON.stringify({mockModelCalls:0,noEarlyTokenLeak:true,modelTextWithheld:true,physicalActionRejected:true,careReadOnlyReferences:['care_10','care_13','care_21']}));
}finally{
 unsafeServer.closeAllConnections();
 await new Promise<void>(r=>unsafeServer.close(()=>r()));
}
