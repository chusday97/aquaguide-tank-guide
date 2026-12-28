import assert from 'node:assert/strict';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
const care=canonicalAquariumRetrievalIndex.find(x=>x.id==='care:care_06:summary');
const wrong=canonicalAquariumRetrievalIndex.find(x=>x.id==='care:care_07:summary');
const drugs=canonicalAquariumRetrievalIndex.find(x=>x.id==='care:care_10:summary');
const reviewed=canonicalAquariumRetrievalIndex.find(x=>x.id==='species:sp_0431:socialBehavior');
assert.ok(care&&wrong&&drugs&&reviewed);
const hit=(unit:typeof care,score:number)=>({unit:unit!,score,matchedTerms:['test']});
const run=async(deps:Parameters<typeof runAquaV2Shadow>[1],question:string)=>{
 const events=[];for await(const x of runAquaV2Shadow({question},deps))events.push(x);return events;
};
let sent=''; let sentProvisional:Array<{topic:string;text:string;reviewStatus:string;authority:string;knowledgeId?:string}>=[];const valid=await run({
 enableUnreviewedCarePilot:true,
 retrieve:()=>[hit(care,90),hit(wrong,60),hit(reviewed,8)],
 assessEvidence:async()=>[],
  stream:async function*(messages){sent=JSON.stringify(messages);sentProvisional=JSON.parse(messages.at(-1)?.content??'{}').provisionalCareContext??[];yield '**初步判断：**水面浮膜可能与水面有机物积累有关。\n**怎么区分：**先观察是否只有水面有膜、鱼呼吸是否正常。';},},'鱼缸水面有油膜，鱼正常，是怎么回事？');
const provisional=valid.find(x=>x.type==='context');
assert.ok(provisional&&provisional.type==='context');
assert.deepEqual(provisional.guides.map(x=>x.knowledgeId),[care.id],'field-matched pending summary only, not unrelated');
assert.equal(sentProvisional.length,1,'only field-matched pending summary reaches the model');
assert.equal(sentProvisional[0].topic,care.title,'relevant guide content reaches model, not unrelated summary');
assert.equal(sentProvisional[0].text,care.content.slice(0,620),'the model must receive only the exact field-matched pending summary text');assert.ok(!('knowledgeId' in sentProvisional[0]),'internal knowledge ID must not leak into model prompt');
assert.equal(sentProvisional[0].reviewStatus,'pending');
assert.equal(sentProvisional[0].authority,'non_authoritative');assert.equal(valid.find(x=>x.type==='sources')?.sources.length,0,'unreviewed summary cannot become cited source');
const result=valid.find(x=>x.type==='result');
assert.ok(result&&result.type==='result'&&result.mode==='general_unverified');
assert.equal(result.citedSourceIds.length,0);
assert.deepEqual(result.provisionalGuideIds,[care.id]);
let absent=false;
const rejected=await run({
 enableUnreviewedCarePilot:true,
 retrieve:()=>[hit(care,90)],assessEvidence:async()=>[],
  stream:async function*(messages){absent=(JSON.parse(messages.at(-1)?.content??'{}').provisionalCareContext??[]).length===0;yield '只能先进一步观察。';},},'今天缸水看着发绿');
assert.ok(absent,'relevance rejection means no pending summary in model');
assert.deepEqual(rejected.find(x=>x.type==='context')?.guides,[]);
for(const query of ['我的鱼有白点，药浴几小时？','鱼呼吸急促，应该加多少药？','40升缸能不能混养金鱼和孔雀鱼？']){
 let called=false;
 const events=await run({retrieve:()=>{called=true;return[hit(drugs,90)]},stream:async function*(){called=true;yield 'unsafe';}},query);
 assert.equal(called,false,'high risk cannot retrieve or send provisional context');
 assert.equal(events[0]?.type,'result');assert.equal(events[0]?.mode,'delegated');
}
// Reviewed-citation model checker failure must still fail closed, but it
// must not determine pending document relevance (different gate/authority).
const fail=await run({enableUnreviewedCarePilot:true,retrieve:()=>[hit(care,80)],assessEvidence:async()=>{throw Error('model failed')},stream:async function*(messages){assert.equal(JSON.parse(messages.at(-1)?.content??'{}').provisionalCareContext?.[0]?.topic,care!.title);yield '先了解水面薄膜的可能来源，仍需核验。';}},'水面油膜是什么？');assert.deepEqual(fail.find(x=>x.type==='context')?.guides.map(x=>x.knowledgeId),[care.id]);
assert.deepEqual(fail.find(x=>x.type==='sources')?.sources,[]);
const disabled=await run({retrieve:()=>[hit(care,95)],assessEvidence:async(_q,candidates)=>candidates.map(c=>c.id),stream:async function*(messages){assert.deepEqual(JSON.parse(messages.at(-1)?.content??'{}').provisionalCareContext,[],'default must not leak pending Care');yield '普通低风险说明。';}},'水面油膜是什么？');assert.deepEqual(disabled.find(x=>x.type==='context')?.guides,[],'default rollout gate must be OFF');
console.log('V2_TWO_LANE_PROVISIONAL_AUTHORITY_AND_FAIL_CLOSED_PASS');
