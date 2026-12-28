import assert from 'node:assert/strict';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
import {parseAquaV2StructuredAnswer} from '../apps/api/src/aquarium-qa-v2-structured-answer';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const q='迷你鹦鹉鱼为什么不产卵？';
const social=canonicalAquariumRetrievalIndex.find(x=>x.id==='species:sp_0021:socialBehavior');
assert.ok(social,'reviewed social-behavior fact exists');
const hit={unit:social,score:50,matchedTerms:['迷你鹦鹉鱼']};
let defaultStreamCalled=false;
const defaultEvents=[];
for await(const e of runAquaV2Shadow({question:q},{retrieve:()=>[hit],stream:async function*(){defaultStreamCalled=true;yield 'should not run';}}))defaultEvents.push(e);
assert.equal(defaultStreamCalled,false,'default source-bound safety behavior remains unchanged');
assert.ok(defaultEvents.some(e=>e.type==='result'));

let promptPayload:any=null;let streamCalled=false;
const events=[];
for await(const e of runAquaV2Shadow({question:q},{
 retrieve:()=>[hit],assessEvidence:async()=>[],
 enableLlmWithSourceBoundBreeding:true,
 stream:async function*(messages){
  streamCalled=true;
  const last=messages.at(-1);
  assert.equal(last?.role,'user');
  promptPayload=JSON.parse(last!.content);
  yield '可能需要区分没有形成稳定配对与尚未观察到鱼卵；守护行为本身不能证明已经配对。';
 },
}))events.push(e);
assert.equal(streamCalled,true,'opt-in path must call the actual LLM dependency');
assert.equal('knowledgeId' in promptPayload.sourceBoundKnowledgeBoundary,false,'model-facing boundary should not expose internal KB IDs');
assert.ok(promptPayload.sourceBoundKnowledgeBoundary.supportedScope.includes('领地/护域'),'source scope stays explicit');
assert.ok(events.some(e=>e.type==='sources'&&e.sources.some(s=>s.id==='B1'&&s.sourceOrigin==='canonical'&&s.reviewStatus==='reviewed')),'retrieved approved provenance is retained in the source event');
assert.ok(promptPayload.sourceBoundKnowledgeBoundary.notEstablished.includes('鱼卵消失原因'));
assert.ok(promptPayload.sourceBoundKnowledgeBoundary.reviewedFact.includes('领地')||promptPayload.sourceBoundKnowledgeBoundary.reviewedFact.includes('护域'));
assert.ok(events.some(e=>e.type==='stage'&&e.stage==='generating'));
assert.ok(events.some(e=>e.type==='result'&&e.mode==='general_unverified'));

let completeCalls=0;let repairPrompt='';
const validStructured=JSON.stringify({
 directAnswer:'目前还不能仅凭现有信息确定不产卵的具体原因。',
 sourceFacts:[],
 possibilities:[{explanation:'可能尚未形成稳定配对',condition:'如果鱼只会共同占据躲避处，但互动仍不稳定',discriminator:'观察它们是否持续共同活动，还是频繁互相驱赶。'},{explanation:'可能尚未达到繁殖成熟状态',condition:'如果鱼仍在生长阶段且没有其他成熟迹象',discriminator:'记录体型变化与长期行为，不要仅凭单一外观判断。'}],
 nextSteps:[{kind:'observe',text:'记录鱼只的互动、进食和外观变化。'},{kind:'maintain',text:'维持现有过滤、供氧和稳定环境。'}],
 followUp:'两条鱼大约是什么时候开始共同守罐的？'
});
const directCause=parseAquaV2StructuredAnswer(JSON.stringify({directAnswer:'减少投喂和清理后第二天仍出现油膜，说明缸内持续有有机物释放。',sourceFacts:[],possibilities:[{explanation:'如果底床仍有残饵，可能与油膜反复出现有关。',condition:'如果底床存在残饵。',discriminator:'观察水面是否再次出现油膜。'}],nextSteps:[],followUp:null}),[], '减少投喂和清理后第二天仍出现油膜。',false);
assert.equal(directCause.ok,false,'directAnswer must not state an unqualified cause');
if(!directCause.ok)assert.ok(directCause.issues.some(x=>x.field==='directAnswer'&&x.code==='unqualified_causality'));
const parseCheck=parseAquaV2StructuredAnswer(validStructured,[],q,true);
assert.ok(parseCheck.ok,'fixture structured answer must satisfy contract: '+JSON.stringify(parseCheck));
const structuredEvents=[];
for await(const e of runAquaV2Shadow({question:q},{
 retrieve:()=>[hit],assessEvidence:async()=>[],enableLlmWithSourceBoundBreeding:true,enableStructuredAnswerContract:true,
 complete:async messages=>{
  completeCalls++;
  if(completeCalls===1)return JSON.stringify({directAnswer:'最常见原因是同性配对。'});
  repairPrompt=messages.at(-1)?.content??'';
  return validStructured;
 },
}))structuredEvents.push(e);
assert.equal(completeCalls,2,'invalid draft receives exactly one repair call');
assert.ok(repairPrompt.includes('shape'),'repair receives deterministic contract findings for malformed draft');
const structuredResult=structuredEvents.find((e:any)=>e.type==='result') as any;
assert.ok(structuredResult,'repaired structured answer completes');
assert.match(structuredResult.text,/可能性/u);
assert.match(structuredResult.text,/区分线索/u);
assert.doesNotMatch(structuredResult.text,/最常见原因/u);
assert.ok(structuredEvents.some((e:any)=>e.type==='stage'&&e.stage==='generating'));
const invalidMultiIssueDraft=JSON.stringify({
 directAnswer:'迷你鹦鹉鱼不产卵通常与性成熟有关。',
 sourceFacts:[{text:'领地性与攻击行为是主要混养边界。',sourceIds:['convict-cichlid-territory-study']}],
 possibilities:[
  {explanation:'鱼只未成熟，因此不会产卵。',condition:'如果鱼只体型偏小',discriminator:'观察鱼只是否仍在生长。'},
  {explanation:'缸内两只鱼未配对，导致没有繁殖行为。',condition:'如果两只鱼各自活动',discriminator:'观察两条鱼是否共同护域。'},
 ],
 nextSteps:[{kind:'observe',text:'记录两只鱼的互动。'}],
 followUp:'缸里有几条鱼？它们是否共同护域？',
});
let comprehensiveCalls=0;let comprehensiveRepairPrompt='';
const comprehensiveEvents=[];
for await(const e of runAquaV2Shadow({question:q},{
 retrieve:()=>[hit],assessEvidence:async()=>[],enableLlmWithSourceBoundBreeding:true,enableStructuredAnswerContract:true,
 complete:async messages=>{
  comprehensiveCalls++;
  if(comprehensiveCalls===1)return invalidMultiIssueDraft;
  comprehensiveRepairPrompt=messages.at(-1)?.content??'';
  return validStructured;
 },
}))comprehensiveEvents.push(e);
assert.equal(comprehensiveCalls,2,'multi-issue draft receives one bounded repair');
for(const marker of ['"field":"directAnswer"','"field":"sourceFacts[0]"','"field":"possibilities[0]"','"field":"possibilities[1]"','"field":"nextSteps[0]"','"field":"followUp"','allowedSourceIds','sourceFacts必须为[]','若用户没有明确提供鱼只数量']){
 assert.ok(comprehensiveRepairPrompt.includes(marker),'repair prompt must include '+marker);
}
assert.ok(comprehensiveEvents.some((e:any)=>e.type==='result'),'fully repaired multi-issue answer completes');
let failedCalls=0;const failedEvents=[];
for await(const e of runAquaV2Shadow({question:q},{
 retrieve:()=>[hit],assessEvidence:async()=>[],enableLlmWithSourceBoundBreeding:true,enableStructuredAnswerContract:true,
 complete:async()=>{failedCalls++;return JSON.stringify({directAnswer:'大概率就是同性。'});},
}))failedEvents.push(e);
assert.equal(failedCalls,2,'repair is bounded to one retry');
assert.ok(failedEvents.some((e:any)=>e.type==='error'&&e.code==='answer_contract_invalid'));
assert.ok(!failedEvents.some((e:any)=>e.type==='result'),'invalid answer must never fall back to free text');
console.log('AQUA_V2_STRUCTURED_CLAIM_CONTRACT_ONE_REPAIR_PASS');
console.log('AQUA_V2_LLM_FIRST_SOURCE_BOUNDARY_OPT_IN_PASS');
