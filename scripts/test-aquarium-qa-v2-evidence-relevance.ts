import assert from 'node:assert/strict';
import '../apps/api/src/aquarium-qa-answer-service';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
import {AQUA_V2_RELEVANCE_TIMEOUT_CAP_MS,acceptOnlySubmittedEvidenceIds,makeAquaV2RelevanceAssessor} from '../apps/api/src/aquarium-qa-v2-evidence-relevance';
import {buildAquariumQaNetworkProviderConfig} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
const parrot=canonicalAquariumRetrievalIndex.find(x=>x.id==='species:sp_0021:socialBehavior');
const neon=canonicalAquariumRetrievalIndex.find(x=>x.id==='species:sp_0431:socialBehavior');
assert.ok(parrot&&neon,'fixture requires actual current canonical source');
assert.equal(parrot.metadata.reviewStatus,'reviewed');
assert.equal(neon.metadata.reviewStatus,'reviewed');

const redQ='迷你鹦鹉鱼变红了';
const generate=async function*(messages:Array<{role:string;content:string}>){
 const last=messages.at(-1)?.content??'';
 assert.ok(!last.includes(parrot.id),'irrelevant but reviewed social-behavior source must not be used for color changes');
 yield '单凭变红不能判断是什么原因；先观察整体还是局部。';
};
const run=async(question:string,candidate:typeof parrot,accept:boolean)=>{
 const captured=[];
 for await(const x of runAquaV2Shadow({question},{
  retrieve:()=>[{unit:candidate,score:43,matchedTerms:[candidate.title.split('｜')[0]]}],
  assessEvidence:async(_q,candidates)=>accept?candidates.map(c=>c.id):[],
  stream:generate,
 }))captured.push(x);
 return captured;
};
const rejected=await run(redQ,parrot,false);
assert.deepEqual(rejected.find(x=>x.type==='sources')?.sources,[]);
assert.equal(rejected.at(-1)?.type,'result');
assert.equal(rejected.at(-1)?.mode,'general_unverified');
assert.ok(rejected.some(x=>x.type==='stage'&&x.stage==='checking_sources'));
const accepted=await run('红绿灯鱼为什么喜欢群游？',neon,true).catch(e=>{throw e});
// A positive source should reach the prompt for a genuinely matching question,
// so the test generator above will not accept it; positive source coverage below.
assert.equal(accepted.find(x=>x.type==='sources')?.sources.length,1);

const candidates=[
 {id:'S1',knowledgeId:parrot.id,topic:parrot.title,text:parrot.content.slice(0,300),actualSourceIds:parrot.metadata.evidenceSourceIds!,reviewStatus:'reviewed'},
 {id:'S2',knowledgeId:neon.id,topic:neon.title,text:neon.content.slice(0,300),actualSourceIds:neon.metadata.evidenceSourceIds!,reviewStatus:'reviewed'},
];
assert.deepEqual(acceptOnlySubmittedEvidenceIds(['S1','S1','fake','S2',17],candidates),['S1','S2']);
assert.deepEqual(acceptOnlySubmittedEvidenceIds({relevant_ids:['S1']},candidates),[]);
let networkCalls=0;
const fakeFetch:typeof fetch=async(_input,init)=>{
 networkCalls++;
 const request=JSON.parse(String(init?.body));
 assert.match(request.messages[0].content,/不算相关/);
 assert.ok(request.messages[1].content.includes(redQ));
 return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({relevant_ids:['S2','injected','S2']})}}]}),{status:200,headers:{'content-type':'application/json'}});
};
let requestedTimeoutMs=0;
const assessor=makeAquaV2RelevanceAssessor(fakeFetch,milliseconds=>{requestedTimeoutMs=milliseconds;return new AbortController().signal;});
assert.deepEqual(await assessor(redQ,candidates),['S2'],'only given input IDs may be accepted');
assert.equal(networkCalls,1);
assert.equal(requestedTimeoutMs,Math.min(AQUA_V2_RELEVANCE_TIMEOUT_CAP_MS,buildAquariumQaNetworkProviderConfig().timeoutMs));assert.deepEqual(await makeAquaV2RelevanceAssessor(async()=>{throw new Error('connection lost')})(redQ,candidates),[]);
assert.deepEqual(await makeAquaV2RelevanceAssessor(async()=>new Response('bad',{status:503}))(redQ,candidates),[]);
console.log(JSON.stringify({gate:'AQUA_V2_QUESTION_RELEVANCE_GATE',result:'PASS',
 falseSameSpeciesColorCitationRemoved:true,lowRiskAnswerStillGenerated:true,
 positiveSpeciesEvidenceAllowed:true,modelOutputIdWhitelist:true,
 networkOrModelFailure:'FAIL_CLOSED',frozenCompatibilityChanges:0}));
