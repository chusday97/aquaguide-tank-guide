import assert from 'node:assert/strict';
import {createAquaM0TypedRunner,routeTypedConversationTopic} from './aqua-rag-m0-typed-runner';
// This legacy fixture intentionally tests the 2-call selector fallback.
// Production source-first fast path is tested independently.
process.env.AQUA_M0_SOURCE_OBSERVATION_FASTPATH='0';
const question='水体突然发绿是什么原因？';
const previous=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
try{
 assert.equal(routeTypedConversationTopic(question,[]).outOfScope,true,
  'reproduce the lexical miss before semantic domain rescue');
 let calls=0;const events:any[]=[];const trace:any[]=[];
 const runner=createAquaM0TypedRunner({generate:async messages=>{
  calls++;
  if(calls===1)return JSON.stringify({task:'cause',subjectQuote:question,
   target:'水体发绿原因',searchTerms:['绿水','悬浮藻','附着藻']});
  if(calls===2){
   const input=JSON.parse(messages[1].content);
   assert.ok(Array.isArray(input.facts)&&input.facts.length>=2);
   return JSON.stringify({questionAnchor:question,selectedFactIds:input.facts.slice(0,2).map((f:any)=>f.id),
    readOnlyCheck:'观察水体是否均匀发绿浑浊，还是只有玻璃表面附着绿色薄膜。'});
  }
  throw Error('unexpected extra model call');
 },onTrace:x=>trace.push(x)});
 for await(const x of runner({question,history:[]}))events.push(x);
 const result=events.find(x=>x.type==='result');
 assert.ok(result,'a keeper aquatic water question must not be rejected as unrelated');
 assert.doesNotMatch(result.text,/非水族养护的新话题/u);
 assert.match(result.text,/水体|绿水|附着/u);
 assert.equal(calls,2);
 assert.ok(trace.some(x=>x.stage==='intent_first_domain_plan'),'domain should be rescued by the existing model intent, not a green-water answer template');
 assert.equal(events.some(x=>x.type==='error'),false);
 console.log('AQUA_AQUATIC_WATER_SEMANTIC_DOMAIN_RESCUE_PASS',result.text);
}finally{if(previous===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=previous;}
