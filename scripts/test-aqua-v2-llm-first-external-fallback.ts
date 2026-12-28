import assert from 'node:assert/strict';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';

const query='迷你鹦鹉鱼的领地行为是什么？';
const externalQuote='鱼类会出现夜间休息行为，但具体表现因物种而异。';
const source={
 id:'fishbase-night-rest',title:'FishBase — Fish resting behaviour',
 publisher:'FishBase',url:'https://www.fishbase.se/summary/',
};
let providerCalls=0;
const externalRuntime=await runAquariumExternalEvidenceRuntime(query,async request=>{
 providerCalls++;
 assert.equal(request.requiredTier,'trusted');
 return [{
  id:'external-rest-1',source,claim:externalQuote,evidenceText:externalQuote+' 不同物种的活动节律可能不同。',
  queryRelevance:'direct',claimSupport:'supports',
 }];
},{forceExternalRetrieval:true});
assert.equal(providerCalls,1,'a rejected local hit must force a trusted external search');
assert.equal(externalRuntime.planned.canonicalHit,false,'forced external plan must not treat lexical hit as sufficient');
assert.equal(externalRuntime.outcome.status,'supported');
assert.equal(externalRuntime.evidence.length,1);
assert.equal(externalRuntime.evidence[0].sourceTier,'trusted');

let outOfScopeCalls=0;
const outOfScope=await runAquariumExternalEvidenceRuntime('今天天气如何？',async()=>{outOfScopeCalls++;return [];},{forceExternalRetrieval:true});
assert.equal(outOfScopeCalls,0,'out-of-domain queries cannot force aquarium web search');
assert.equal(outOfScope.diagnostics.providerStatus,'not_called');

let compatibilityCalls=0;
const compatibility=await runAquariumExternalEvidenceRuntime('迷你鹦鹉鱼和孔雀鱼能混养吗？',async()=>{compatibilityCalls++;return [];},{forceExternalRetrieval:true});
assert.equal(compatibilityCalls,0,'deterministic compatibility authority cannot be bypassed by forced web search');

const wrongLocal=canonicalAquariumRetrievalIndex.find(x=>x.id==='species:sp_0021:socialBehavior');
assert.ok(wrongLocal,'fixture must use a real reviewed local passage');
const localHit={unit:wrongLocal,score:10,matchedTerms:['迷你鹦鹉鱼']};
let searchCalls=0;
let capturedMessages:Array<{role:string;content:string}>=[];
const events=[];
const answer='鱼类会出现夜间休息行为，但具体表现因物种而异。[S1]';
for await(const event of runAquaV2Shadow({question:query},{
 retrieve:()=>[localHit],
 assessEvidence:async()=>[], // Same-species but irrelevant local passage is rejected.
 externalSearch:async(q,onProgress)=>{
  searchCalls++;
  assert.match(q,/迷你鹦鹉鱼/);
  return {runtime:externalRuntime,providerDiagnostics:{
   status:'completed',requiredTier:'trusted',searchModel:'qwen3.8-max-0902',
   extractionModel:'qwen3.8-max-0902',discoveredCount:1,trustedCandidateCount:1,
   fetchedSourceCount:1,extractedItemCount:1,errorCode:null,sourceFetches:[],
  }};
 },
 stream:async function*(messages){capturedMessages=messages;yield answer;},
 verifyClaims:async claims=>claims.map(c=>({segmentIndex:c.segmentIndex,sourceId:c.sourceId,quote:externalQuote,supported:true})),
 enableExternalSearch:true,
}))events.push(event);
assert.equal(searchCalls,1,'V2 must search externally when local candidates are rejected');
assert.ok(capturedMessages.some(m=>m.content.includes('FishBase — Fish resting behaviour')),'the external passage must reach the main answer model');
assert.ok(events.some(e=>e.type==='stage'&&e.stage==='web_search'));
assert.ok(events.some(e=>e.type==='stage'&&e.stage==='evidence_check'));
const sourceEvent=events.find(e=>e.type==='sources');
assert.ok(sourceEvent&&sourceEvent.type==='sources');
assert.equal(sourceEvent.sources[0].sourceOrigin,'external_ephemeral');
assert.equal(sourceEvent.sources[0].reviewStatus,'unknown','external sources must never be mislabelled as reviewed canonical knowledge');
assert.equal(sourceEvent.sources[0].sourceTier,'trusted');
const result=events.find(e=>e.type==='result');
assert.ok(result&&result.type==='result');
assert.equal(result.mode,'retrieved_context_plus_general');
assert.deepEqual(result.citedSourceIds,['S1']);
assert.ok(result.text.includes('[S1]'),'the direct source citation must survive final validation');

// Partial-but-supportive external material must reach the main model as context,
// while remaining visibly non-citable and outside the approved evidence set.
const partialSource={id:'noaa-fish-sleep',title:'NOAA Ocean Service — Do fish sleep?',publisher:'NOAA',url:'https://oceanservice.noaa.gov/facts/fish-sleep.html'};
const partialCandidate: (typeof externalRuntime.candidates)[number] = {
 id:'external-rest-partial',source:partialSource,resolvedSourceType:'government',sourceTier:'authoritative',
 claim:'鱼类会进入休息状态',evidenceText:externalQuote+' 不同物种的休息表现可能不同。',
 queryRelevance:'partial',claimSupport:'supports',sourceOrigin:'external_ephemeral',
 reviewStatus:'unknown',authorityUse:'citation_only',
};
const partialRuntime={...externalRuntime,outcome:{status:'insufficient' as const},
 candidates:[partialCandidate],evidence:[]};
const partialProviderDiagnostics={status:'completed' as const,requiredTier:'trusted' as const,
 searchModel:'tavily-keyless',extractionModel:'qwen3.8-max-0902',discoveredCount:1,
 trustedCandidateCount:1,fetchedSourceCount:1,extractedItemCount:1,errorCode:null,sourceFetches:[]};
let partialMessages:Array<{role:string;content:string}>=[];
const partialEvents=[];
for await(const event of runAquaV2Shadow({question:'鱼晚上睡觉吗？它们会闭眼吗？'},{
 retrieve:()=>[],assessEvidence:async()=>[],
 externalSearch:async()=>({runtime:partialRuntime,providerDiagnostics:partialProviderDiagnostics}),
 stream:async function*(messages){partialMessages=messages;yield '鱼会进入休息状态[C1]，但不同鱼种的表现有差异。多数常见观赏鱼没有眼睑，因此休息时通常不会闭眼。';},
 enableExternalSearch:true,
}))partialEvents.push(event);
const partialPrompt=partialMessages.find(message=>message.role==='user')?.content??'';
assert.ok(partialPrompt.includes('externalContextOnly'),'partial external source must be passed to the answer model');
assert.ok(partialPrompt.includes('NOAA Ocean Service — Do fish sleep?'),'the original partial source must be preserved in model context');
assert.ok(partialPrompt.includes('"citationAllowed":false'),'partial context must carry an explicit no-citation boundary');
assert.ok(!partialPrompt.includes('"id":"C1"'),'the model must not receive a synthetic citation ID for context-only material');
const partialSourceEvent=partialEvents.find(event=>event.type==='sources');
assert.ok(partialSourceEvent&&partialSourceEvent.type==='sources');
const partialSourceResult=partialSourceEvent.sources.find(item=>item.id==='C1');
assert.ok(partialSourceResult,'partial source should remain visible to the user');
assert.equal(partialSourceResult.citationAllowed,false);
assert.equal(partialSourceResult.relevance,'partial');
assert.match(partialSourceResult.title,/部分相关，仅作背景参考/u);
const partialResult=partialEvents.find(event=>event.type==='result');
assert.ok(partialResult&&partialResult.type==='result');
assert.equal(partialResult.mode,'general_unverified');
assert.deepEqual(partialResult.citedSourceIds,[],'partial context must never be promoted to a citation');
assert.ok(!partialResult.text.includes('[C1]'),'an unsupported citation marker must be stripped without discarding the answer');
assert.ok(partialResult.text.includes('鱼会进入休息状态'),'the substantive model answer must survive citation cleanup');

// If the web provider fails, a low-risk question still gets a general answer.
let fallbackModelCalled=false;
const fallbackEvents=[];
for await(const event of runAquaV2Shadow({question:'鱼晚上睡觉吗？'},{
 retrieve:()=>[],
 assessEvidence:async()=>[],
 externalSearch:async()=>({runtime:{
  planned:externalRuntime.planned,resolved:externalRuntime.resolved,
  outcome:{status:'failed'},candidates:[],evidence:[],
  diagnostics:{providerStatus:'failed',requiredTier:'trusted',returnedCount:0,
   acceptedDirectSupportCount:0,authoritativeDirectSupportCount:0,trustedDirectSupportCount:0,
   policyQualifyingEvidenceCount:0,rejectedMalformedCount:0,rejectedUntrustedCount:0,
   contextOnlyCount:0,contradictoryCount:0},
 },providerDiagnostics:{status:'failed',requiredTier:'trusted',searchModel:null,extractionModel:null,
  discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,extractedItemCount:0,errorCode:'network_error',sourceFetches:[]}}),
 stream:async function*(){fallbackModelCalled=true;yield '鱼类会有休息状态，但表现因物种而异。这是一般知识参考，未核验到本次可引用资料。';},
 enableExternalSearch:true,
}))fallbackEvents.push(event);
assert.equal(fallbackModelCalled,true,'low-risk LLM answer must continue after web search failure');
const fallbackResult=fallbackEvents.find(e=>e.type==='result');
assert.ok(fallbackResult&&fallbackResult.type==='result');
assert.equal(fallbackResult.mode,'general_unverified');
assert.deepEqual(fallbackResult.citedSourceIds,[]);
console.log('AQUA_LLM_FIRST_EXTERNAL_RAG_PASS '+JSON.stringify({
 forcedSearchAfterLexicalHit:true,externalCitationRetained:true,externalSourceNeverCalledReviewed:true,
 outOfScopeProtected:true,compatibilityProtected:true,lowRiskGeneralFallback:true,
}));
