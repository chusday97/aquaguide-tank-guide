import assert from 'node:assert/strict';
import express from 'express';
import {writeAquariumQaStream} from '../apps/api/src/routes/aquarium-qa';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';

const stages:string[]=[];
const summaryEvents:Array<{matchedCount:number;answerableFromKnowledge:boolean;elapsedMs:number}>=[];
const noExternal=async()=>{throw new Error('network deliberately offline')};
const deps={
 onProgress:(stage:string)=>stages.push(stage),
 onKnowledgeSummary:(summary:{matchedCount:number;answerableFromKnowledge:boolean;elapsedMs:number})=>summaryEvents.push(summary),
 runtimeRunner:(q:string,o:{topK?:number;maxExternalResults?:number;onProgress?:(stage:'web_search'|'evidence_check')=>void;onKnowledgeSummary?:(planned:{retrievalResults:readonly unknown[];answerMode:string|null})=>void})=>
   runAquariumQaExternalEvidenceWithBailian(q,{...o,fetchImpl:noExternal as typeof fetch}),
 generator:async()=>{throw new Error('model unavailable')},
 knowledgeGapRecorder:async()=>undefined,
};
const preliminary=await answerAquariumQuestion({question:'过滤器水流太急怎么办'},deps);
assert.deepEqual(stages,['intake','knowledge','answer'],'local retrieval must not display fake web search');
assert.equal(summaryEvents.length,1,'local retrieval must emit a real summary');
assert.ok(summaryEvents[0].matchedCount>0 && !summaryEvents[0].answerableFromKnowledge,'unsigned Care match is not reviewed KB');
assert.equal(preliminary.answerMode,null);
assert.deepEqual(preliminary.sources,[]);
assert.deepEqual(preliminary.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
assert.match(preliminary.answer,/出水方向|缓流区/u);
assert.ok(summaryEvents[0].elapsedMs>=0 && Number.isFinite(summaryEvents[0].elapsedMs));
stages.length=0;
await answerAquariumQuestion({question:'迷你鹦鹉鱼不生娃'},deps);
assert.deepEqual(stages,['intake','knowledge','web_search','answer'],
 'a failed external fetch must not claim that evidence checking started');
assert.equal(summaryEvents.length,2,'external lookup still reports local retrieval before search');
assert.equal(summaryEvents[1].answerableFromKnowledge,false);
const reviewed=await answerAquariumQuestion({question:'红绿灯鱼群养需要多少条？'},deps);
assert.ok(summaryEvents[2].matchedCount>0&&summaryEvents[2].answerableFromKnowledge,'reviewed species fact remains eligible');
assert.equal(reviewed.answerMode,'kb_answer');
assert.ok(reviewed.sources.length>0&&reviewed.grounding.canonicalUnitIds.length>0);
const observed:string[]=[];
const checked=await runAquariumExternalEvidenceRuntime('迷你鹦鹉鱼不生娃', async()=>[],{
 onPlanned:planned=>{if(planned.status==='external_retrieval_required')observed.push('web_search')},
 onEvidenceCheckStarted:()=>observed.push('evidence_check'),
});
assert.equal(checked.diagnostics.providerStatus,'completed');
assert.deepEqual(observed,['web_search','evidence_check'],
 'validation stage starts after provider returned and before evidence qualification');

// Result focus is only an original-text navigation plan, never a new
// proof. Keep scope, offsets and one result per original in the L2 budget.
{
 const {planAquaLocalL2ResultFocus,aquaLocalL2AtomicResultVariablesGrounded}=await import('./aqua-rag-m0-dynamic-grounded-writer');
 const span='When particles enter a filter, it intercepts sediment and retains debris.';
 // Unrecognized verb pair is conservatively left unchanged.
 assert.equal(planAquaLocalL2ResultFocus(span,'sediment'),undefined);
 const coupled='When water flows through the media, it traps particles and simultaneously releases dissolved oxygen.';
 assert.equal(planAquaLocalL2ResultFocus(coupled,'dissolved oxygen'),undefined);
 const independent='When flow crosses the media, it retains particles and releases dissolved oxygen.';
 const focus=planAquaLocalL2ResultFocus(independent,'dissolved oxygen');
 assert.equal(focus?.resultFocus,'releases dissolved oxygen.');
 assert.equal(independent.slice(focus!.start,focus!.end),focus!.resultFocus);
 assert.equal(focus?.conditionContext,'When flow crosses the media, it ');
 assert.equal(planAquaLocalL2ResultFocus(independent,'particles oxygen'),undefined);
 assert.equal(planAquaLocalL2ResultFocus('When active, they consume oxygen and carbon dioxide.','carbon dioxide'),undefined);
 assert.equal(planAquaLocalL2ResultFocus('When active, they consume oxygen and release carbon dioxide only together.','carbon dioxide'),undefined);
 assert.equal(planAquaLocalL2ResultFocus('Unless light is available, they consume oxygen and release carbon dioxide.','carbon dioxide'),undefined);
 assert.equal(planAquaLocalL2ResultFocus('When active, they consume oxygen or release carbon dioxide.','carbon dioxide'),undefined);
 assert.equal(aquaLocalL2AtomicResultVariablesGrounded('release CO 2 as part of the respiration process.','若夜间水草无法光合作用则水草呼吸释放二氧化碳'),true);
 assert.equal(aquaLocalL2AtomicResultVariablesGrounded('release CO 2 as part of the respiration process.','若夜间水草无法光合作用则释放二氧化碳导致pH降低'),false);
 assert.equal(aquaLocalL2AtomicResultVariablesGrounded('release CO 2 as part of the respiration process.','若夜间水草无法光合作用则水体溶氧减少'),false);
 assert.equal(aquaLocalL2AtomicResultVariablesGrounded('retains particles','若水流经过滤材则水体GH降低'),false);
 console.log('NATIVE_L2_LITERAL_RESULT_FOCUS_PASS');
}

// Native Answer Service L2 integration. Frozen publisher passages, with
// deterministic Writer/Reviewer transport fixtures (not scientific approval).
{
 const question='我的鱼缸晚上关灯后pH比白天低，为什么？和溶解二氧化碳有关系吗？';
 const quote1='At night when there is no light available and plants are not able to photosynthesize, they consume oxygen and release CO 2 as part of the respiration process.';
 const parent1='When the plants receive light, they consume CO 2 to photosynthesize and create oxygen. '+quote1;
 const quote2='This mild acid has the effect of lowering the pH of your aquarium water.';
 const parent2='When dissolving CO 2 into water (H 2 O), a small amount of carbonic acid (H 2 CO 3 ) is formed. '+quote2;
 const source={id:'co2-original',title:'CO2 in Planted Aquariums',publisher:'Aquarium Co-Op',url:'https://www.aquariumcoop.com/blogs/aquarium/co2-in-planted-aquariums'};
 const items=[{id:'l2-night',source,claim:parent1,evidenceText:parent1,queryRelevance:'partial' as const,claimSupport:'context_only' as const,conditionalMechanism:{conditionQuote:quote1}},
  {id:'l2-acid',source,claim:parent2,evidenceText:parent2,queryRelevance:'partial' as const,claimSupport:'context_only' as const,conditionalMechanism:{conditionQuote:quote2}}];
 const runtime=await runAquariumExternalEvidenceRuntime(question,async()=>items,{forceExternalRetrieval:true});
 assert.equal(runtime.outcome.status,'insufficient');assert.equal(runtime.evidence.length,0);
 assert.equal(runtime.diagnostics.policyQualifyingEvidenceCount,0);
 const providerDiagnostics={status:'completed' as const,requiredTier:'trusted' as const,searchModel:'frozen-original',extractionModel:'frozen-original',discoveredCount:1,trustedCandidateCount:1,fetchedSourceCount:1,extractedItemCount:2,errorCode:null,sourceFetches:[]};
 const env={AQUARIUM_QA_RESEARCH_AI_BASE_URL:'http://127.0.0.1:11434/v1',AQUARIUM_QA_RESEARCH_AI_API_KEY:'local-test-no-cloud-key',AQUARIUM_QA_RESEARCH_AI_MODEL:'qwen3.5:9b'};
 const previous=Object.fromEntries(Object.keys(env).map(k=>[k,process.env[k]]));
 Object.assign(process.env,env);
 try{
   const run=async(approved:number,caseRuntime=runtime,contaminated=false,streamDeps:Parameters<typeof answerAquariumQuestion>[1]={})=>{
   let writer=0,reviewer=0;
   const response=await answerAquariumQuestion({question},{
    ...streamDeps,
    runtimeRunner:async(_query,options)=>{
      assert.equal(options?.householdReferencePassages,false,'normal explanatory questions must use the conditional selector');
      assert.equal(options?.semanticHouseholdRetrieval,true,'reviewed local knowledge remains preferred');
      return {runtime:caseRuntime,providerDiagnostics};
    },
    knowledgeGapRecorder:async()=>undefined,
    conditionalMechanismFetch:async(url,init)=>{
     assert.equal(String(url),'http://127.0.0.1:11434/api/chat');
     const body=JSON.parse(String(init?.body));
     const user=JSON.parse(body.messages[1].content);
     let content:unknown;
     if(body.messages[0].content.includes('AQUA_LOCAL_SOURCE_ATOM')){
      writer++;
      assert.equal(user.claims.length,2);
       assert.equal(user.claims[0].quote,'release CO 2 as part of the respiration process.');
       assert.equal(user.claims[0].conditionContext,'At night when there is no light available and plants are not able to photosynthesize, they ');
       assert.equal(quote1.slice(user.claims[0].conditionContext.length).includes(user.claims[0].quote),true);
      assert.equal(user.claims[1].quote,quote2);
      assert.equal(body.options.num_predict,320);
      assert.deepEqual(body.format.properties.claims.items.properties.observation.enum,['']);
       assert.equal(user.claims[0].parentContext,parent1.slice(0,parent1.indexOf(quote1)));
       assert.equal(user.claims[0].relationTarget,undefined);
       assert.ok(!user.claims[0].parentContext.includes('consume oxygen and release'));
      assert.equal(user.claims[1].parentContext,parent2);
      assert.ok(user.claims.every((c:Record<string,unknown>)=>!('sourceId' in c)&&!('conditionalMechanism' in c)));
      content={claims:[
        {id:'l2-night',condition:'水草夜间缺少光照无法进行光合作用',fact:contaminated?'释放二氧化碳导致pH降低':'水草呼吸会释放二氧化碳',observation:''},
       {id:'l2-acid',condition:'水中含有溶解二氧化碳形成的碳酸',fact:'碳酸会降低水体pH',observation:''},
      ]};
     }else{
      reviewer++;
       assert.equal(user.claims.length,contaminated?1:2);
       assert.deepEqual(user.conditionalMechanismConditions,contaminated?{S1:quote2}:{S1:quote1,S2:quote2});
       if(!contaminated)assert.equal(user.conditionalMechanismTargets.S1.resultFocus,'release CO 2 as part of the respiration process.');
       assert.equal(body.options.num_predict,240);
       assert.deepEqual(user.sources.map((s:{text:string})=>s.text),contaminated?[parent2]:[parent1,parent2]);
      assert.ok(user.sources.every((s:Record<string,unknown>)=>!('knowledgeId' in s)&&!('actualSourceIds' in s)));
      content={checks:user.claims.map((c:{sourceId:string;segmentIndex:number},i:number)=>({
       segmentIndex:c.segmentIndex,sourceId:c.sourceId,passageId:c.sourceId+':P1',
       entails:i<approved,scopeMatches:true,relationRelevant:true,
      }))};
     }
     return new Response(JSON.stringify({done:true,done_reason:'stop',message:{content:JSON.stringify(content)}}),{status:200,headers:{'content-type':'application/json'}});
    },
   });
   return {response,writer,reviewer};
  };
  const both=await run(2);
  assert.equal(both.writer,1);assert.equal(both.reviewer,1);
  assert.equal(both.response.answerMode,null);assert.equal(both.response.sources.length,1);
  assert.deepEqual(both.response.grounding.externalEvidenceIds,['l2-night','l2-acid']);
  assert.match(both.response.answer,/水草呼吸会释放二氧化碳/u);
  assert.match(both.response.answer,/碳酸会降低水体pH/u);
  assert.match(both.response.answer,/不代表已确认/u);
  assert.deepEqual(both.response.suggestedActions,[]);
  assert.equal(both.response.qualityGate?.questionCoverage,'review');
  assert.equal(runtime.evidence.length,0);assert.equal(runtime.diagnostics.policyQualifyingEvidenceCount,0);
  const partial=await run(1);
  assert.deepEqual(partial.response.grounding.externalEvidenceIds,['l2-night']);
  assert.doesNotMatch(partial.response.answer,/碳酸会降低/u);
  const none=await run(0);
  assert.equal(none.response.sources.length,0);
  assert.deepEqual(none.response.grounding.externalEvidenceIds,[]);
   const leaked=await run(2,runtime,true);
   assert.equal(leaked.reviewer,1);
   assert.deepEqual(leaked.response.grounding.externalEvidenceIds,['l2-acid']);
   assert.doesNotMatch(leaked.response.answer,/释放二氧化碳导致pH降低/u);
   console.log('NATIVE_L2_CROSS_ORIGINAL_VARIABLE_LEAK_BLOCKED');
   const conflict=await runAquariumExternalEvidenceRuntime(question,async()=>[...items,{
    id:'direct-conflict',source,claim:parent1,evidenceText:parent1,queryRelevance:'direct',claimSupport:'contradicts',
   }],{forceExternalRetrieval:true});
  const blocked=await run(2,conflict);
  assert.equal(blocked.writer,0);assert.equal(blocked.reviewer,0);
  assert.deepEqual(blocked.response.sources,[]);
  // Exercise the original SSE serializer with the actual answer service;
  // only retrieval and the model transports are deterministic fixtures.
  const l2App=express();l2App.use(express.json());
  l2App.post('/stream',(req,res)=>writeAquariumQaStream(res,req.body,async(raw,streamDeps)=>{
    assert.equal((raw as {question:string}).question,question);
    return (await run(1,runtime,false,streamDeps)).response;
  }));
  const l2Server=l2App.listen(0,'127.0.0.1');
  await new Promise<void>(resolve=>l2Server.once('listening',resolve));
  try{
    const addr=l2Server.address();assert.ok(addr&&typeof addr!=='string');
    const resp=await fetch('http://127.0.0.1:'+addr.port+'/stream',{
      method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({question}),signal:AbortSignal.timeout(12000),
    });
    assert.equal(resp.status,200);
    const raw=await resp.text();
    const result=raw.match(/event: result\ndata: ([^\n]+)/u);
    assert.ok(result,raw);
    const partialSse=JSON.parse(result[1]);
    assert.equal(partialSse.answerMode,null);
    assert.equal(partialSse.qualityGate.status,'review');
    assert.equal(partialSse.qualityGate.questionCoverage,'review');
    assert.deepEqual(partialSse.grounding.externalEvidenceIds,['l2-night']);
    assert.equal(partialSse.sources.length,1);
    assert.match(partialSse.answer,/不代表已确认/u);
    assert.match(partialSse.answer,/水草呼吸会释放二氧化碳/u);
    assert.doesNotMatch(partialSse.answer,/碳酸会降低/u);
    assert.match(raw,/"stage":"evidence_check"/u);
  }finally{await new Promise<void>((resolve,reject)=>l2Server.close(err=>err?reject(err):resolve()));}
  console.log('NATIVE_L2_SSE_PARTIAL_REVIEWED_CLAIMS_ONLY_PASS');
  // Exact comparative source split; the Reviewer still receives the full original.
  const bubbleQuestion='气泡石冒出的气泡变大了，但数量变少了，会影响增氧效果吗？';
  const bubbleQuote='The smaller the gas bubble, the larger interfacial area per unit volume.';
  const bubbleSource={id:'bubble-original',title:'Air Stones',publisher:'Aquarium Science',url:'https://aquariumscience.org/9-3-air-stones/'};
  const bubbleRuntime=await runAquariumExternalEvidenceRuntime(bubbleQuestion,async()=>[
   {id:'l2-bubble',source:bubbleSource,claim:bubbleQuote,evidenceText:bubbleQuote,queryRelevance:'partial',claimSupport:'context_only',conditionalMechanism:{conditionQuote:bubbleQuote}},
  ],{forceExternalRetrieval:true});
  for(const approved of [true,false]){
   let writerCalls=0,reviewerCalls=0;
   const result=await answerAquariumQuestion({question:bubbleQuestion},{
    runtimeRunner:async(_q,o)=>{assert.equal(o?.householdReferencePassages,false);return {runtime:bubbleRuntime,providerDiagnostics};},
    knowledgeGapRecorder:async()=>undefined,
    conditionalMechanismFetch:async(_url,init)=>{
     const body=JSON.parse(String(init?.body)),user=JSON.parse(body.messages[1].content);
     let content:unknown;
     if(body.messages[0].content.includes('AQUA_LOCAL_SOURCE_ATOM')){
      writerCalls++;
      assert.equal(user.claims[0].conditionContext,'The smaller the gas bubble');
      assert.equal(user.claims[0].quote,'the larger interfacial area per unit volume.');
      assert.equal(user.claims[0].relationTarget,undefined);
      assert.equal(user.claims[0].factCue,undefined);
      content={claims:[{id:'l2-bubble',condition:'气泡尺寸较小',fact:'单位体积的气液接触面积较大',observation:''}]};
     }else{
      reviewerCalls++;
      assert.equal(user.sources[0].text,bubbleQuote);
      assert.equal(user.conditionalMechanismConditions.S1,bubbleQuote);
      assert.equal(user.conditionalMechanismTargets.S1.resultFocus,'the larger interfacial area per unit volume.');
      content={checks:user.claims.map((c:{sourceId:string;segmentIndex:number})=>({segmentIndex:c.segmentIndex,sourceId:c.sourceId,passageId:c.sourceId+':P1',entails:approved,scopeMatches:approved,relationRelevant:true}))};
     }
     return new Response(JSON.stringify({done:true,done_reason:'stop',message:{content:JSON.stringify(content)}}),{status:200,headers:{'content-type':'application/json'}});
    },
   });
   assert.equal(writerCalls,1);assert.equal(reviewerCalls,1);
   assert.equal(result.answerMode,null);
   assert.deepEqual(result.grounding.externalEvidenceIds,approved?['l2-bubble']:[]);
   assert.equal(result.sources.length,approved?1:0);
   if(approved){assert.match(result.answer,/单位体积的气液接触面积较大/u);assert.equal(result.qualityGate?.questionCoverage,'review');}
   else assert.doesNotMatch(result.answer,/气液接触面积较大/u);
  }
  console.log('NATIVE_L2_COMPARISON_REVIEW_GATE_PASS');
  console.log('NATIVE_L2_CONDITIONAL_MECHANISM_ADMISSION_PASS');
 }finally{for(const [k,v] of Object.entries(previous)){if(v===undefined)delete process.env[k];else process.env[k]=v;}}
}

const sample={
 answer:'结论：先检查出水方向。',answerMode:'kb_answer' as const,risk:'low' as const,
 requiresClarification:false,mentionedSpeciesIds:[],
 suggestedActions:[],sources:[],grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
};
const app=express();
app.use(express.json());
app.post('/stream',(req,res)=>{
 const fake=async(_raw:unknown,o?:{onProgress?:(stage:'intake'|'knowledge'|'web_search'|'evidence_check'|'answer')=>void;onKnowledgeSummary?:(s:{matchedCount:number;answerableFromKnowledge:boolean;elapsedMs:number})=>void})=>{
   o?.onProgress?.('intake');
   await new Promise(resolve=>setTimeout(resolve,80));
   o?.onProgress?.('knowledge');
   o?.onKnowledgeSummary?.({matchedCount:4,answerableFromKnowledge:true,elapsedMs:12});
   await new Promise(resolve=>setTimeout(resolve,90));
   o?.onProgress?.('answer');
   return sample;
 };
 void writeAquariumQaStream(res,req.body,fake as typeof answerAquariumQuestion);
});
app.post('/fail',(req,res)=>{
 const fake=async()=>{throw new Error('API_TOKEN_SHOULD_NEVER_LEAK')};
 void writeAquariumQaStream(res,req.body,fake as typeof answerAquariumQuestion);
});
// A real pending server operation must produce a heartbeat before result.
app.post('/slow',(req,res)=>{
 const fake=async(_raw:unknown,o?:{onProgress?:(stage:'intake'|'knowledge'|'web_search'|'evidence_check'|'answer')=>void})=>{
   o?.onProgress?.('intake');
   await new Promise(resolve=>setTimeout(resolve,3450));
   o?.onProgress?.('knowledge');
   o?.onProgress?.('answer');
   return sample;
 };
 void writeAquariumQaStream(res,req.body,fake as typeof answerAquariumQuestion);
});
let abortedSignal: AbortSignal | undefined;
app.post('/timeout',(req,res)=>{
 const fake: typeof answerAquariumQuestion = async (_raw, options)=>{
   abortedSignal=options?.signal;
   options?.onProgress?.('knowledge');
   await new Promise(resolve=>setTimeout(resolve,150));
   options?.onProgress?.('answer');
   return sample;
 };
 void writeAquariumQaStream(res,req.body,fake,20);
});
let resolveDisconnect: () => void;
const disconnected = new Promise<void>(resolve => { resolveDisconnect = resolve; });
app.post('/disconnect',(req,res)=>{
 const fake: typeof answerAquariumQuestion = async (_raw, options)=>{
   options?.onProgress?.('knowledge');
   await new Promise<void>(resolve => {
     options?.signal?.addEventListener('abort', () => {
       resolveDisconnect();
       resolve();
     }, { once: true });
   });
   return sample;
 };
 void writeAquariumQaStream(res,req.body,fake);
});
const server=app.listen(0,'127.0.0.1');
await new Promise<void>(resolve=>server.once('listening',resolve));
try{
 const address=server.address();
 assert.ok(address&&typeof address!=='string');
 const base='http://127.0.0.1:'+address.port;
 const response=await fetch(base+'/stream',{
   method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({question:'过滤器水流太急怎么办'}),signal:AbortSignal.timeout(6000),
 });
 assert.equal(response.status,200);
 assert.match(response.headers.get('content-type')??'',/text\/event-stream/);
 const reader=response.body!.getReader();
 const first=await reader.read();
 assert.equal(first.done,false);
 let text=new TextDecoder().decode(first.value);
 assert.match(text,/event: progress\ndata: \{"stage":"intake"\}/u);
 assert.doesNotMatch(text,/event: result/u,'first progress must be received before complete answer');
 while(!text.includes('event: knowledge_summary')){
   const next=await reader.read();
   assert.equal(next.done,false,'knowledge summary should arrive while work is pending');
   text+=new TextDecoder().decode(next.value);
 }
 assert.ok(text.includes('"matchedCount":4')&&text.includes('"elapsedMs":12'));
 assert.doesNotMatch(text,/event: result/u,'knowledge summary must precede completed answer');
 while(true){
   const next=await reader.read();
   if(next.done)break;
   text+=new TextDecoder().decode(next.value);
 }
 assert.ok(text.indexOf('intake')<text.indexOf('knowledge')&&text.indexOf('knowledge')<text.indexOf('answer'));
 assert.match(text,/event: result/u);
 assert.match(text,/先检查出水方向/u);
 assert.doesNotMatch(text,/web_search|evidence_check/u);
 const error=await fetch(base+'/fail',{method:'POST',headers:{'content-type':'application/json'},body:'{}',signal:AbortSignal.timeout(6000)});
 const errText=await error.text();
 assert.match(errText,/event: error/u);
 assert.doesNotMatch(errText,/API_TOKEN_SHOULD_NEVER_LEAK/u);
 assert.match(errText,/暂时无法完成回答/u);
 const slow=await fetch(base+'/slow',{method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({question:'迷你鹦鹉鱼不产卵'}),signal:AbortSignal.timeout(8500)});
 assert.equal(slow.status,200);
 const slowReader=slow.body!.getReader();
 let slowText='';
 while(!slowText.includes('event: result')){
   const chunk=await slowReader.read();
   assert.equal(chunk.done,false,'slow request must finish');
   slowText+=new TextDecoder().decode(chunk.value);
 }
 assert.match(slowText,/event: heartbeat\ndata: \{"stage":"intake","elapsedMs":\d+\}/u,
   'heartbeat must reflect the actual active server stage, not invented work');
 assert.ok(slowText.indexOf('event: progress')<slowText.indexOf('event: heartbeat')
   && slowText.indexOf('event: heartbeat')<slowText.indexOf('event: result'),
   'browser must have a live status signal before the final answer');
 const timedOut=await fetch(base+'/timeout',{method:'POST',headers:{'content-type':'application/json'},body:'{}',signal:AbortSignal.timeout(6000)});
 const timeoutText=await timedOut.text();
 assert.match(timeoutText,/event: error[\s\S]*QA_TIMEOUT/u);
 assert.doesNotMatch(timeoutText,/event: result|"stage":"answer"/u);
 assert.equal(abortedSignal?.aborted,true);
 const connection = new AbortController();
 const disconnectResponse=await fetch(base+'/disconnect',{
   method:'POST',headers:{'content-type':'application/json'},body:'{}',signal:connection.signal,
 });
 await disconnectResponse.body!.getReader().read();
 connection.abort();
 const disconnectTimeout=AbortSignal.timeout(2000);
 await Promise.race([disconnected, new Promise<never>((_, reject) => {
   disconnectTimeout.addEventListener('abort', () => reject(new Error('Request disconnect did not abort answer work')), {once:true});
 })]);

 console.log('QA_PROGRESS_STREAM_CONTRACT=PASS genuine KB/web phases, network-first progress, complete SSE result, sanitized error');
}finally{server.close()}
