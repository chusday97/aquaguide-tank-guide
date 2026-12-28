import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {createAquaM0TypedRunner}from './aqua-rag-m0-typed-runner';
import {classifyAquariumQaDomain}from '../src/modules/knowledge/retrieval/retrieval.baseline';
const cases=[
 {question:'我凌晨一点半把灯全关掉，房间只剩一点环境光，这样让鱼过夜会对它们不好吗？',
  expectedDomain:'aquarium',shouldResume:true},
 {question:'我正在写电影里的鱼，应该给它怎样的台词？',
  expectedDomain:'out_of_scope',shouldResume:false},
 {question:'我打算买自行车，明天去店里挑车要注意什么？',
  expectedDomain:'out_of_scope',shouldResume:false},
] as const;
const prior=process.env.AQUA_M0_TASK_ROUTING_PILOT;
delete process.env.AQUA_M0_TASK_ROUTING_PILOT;
const out:any[]=[];
try{
 for(const item of cases){
  const started=Date.now(),traces:any[]=[],events:any[]=[];
  const runner=createAquaM0TypedRunner({onTrace:e=>traces.push(e)});
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),65000);
  try{
   for await(const event of runner({question:item.question,history:[]},controller.signal))events.push(event);
  }finally{clearTimeout(timer);}
  const result=events.find(e=>e.type==='result');
  assert.ok(result,'must return an actual answer');
  const scope=traces.find(t=>t.stage==='semantic_scope_second_chance');
  if(item.shouldResume){
   assert.equal(classifyAquariumQaDomain(item.question),'out_of_scope',
    'we must have reproduced the exact lexical miss, not silently switched to regex');
   assert.equal(scope?.detail.result,true,
    'real model must identify a real fish-care question');
   assert.doesNotMatch(result.text,/这是一个非水族养护的新话题/);
   assert.ok(events.filter(e=>e.type==='stage').length>=3);
   assert.ok(!traces.some(e=>e.stage==='source_free_task_draft'),
    'the disabled unsafe free-answer experiment must never run');
  }else {
   assert.match(result.text,/非水族养护的新话题/);
   assert.ok(!traces.some(e=>e.stage==='source_free_task_draft'));
  }
  const record={question:item.question,expectedDomain:item.expectedDomain,
   elapsedMs:Date.now()-started,currentDomain:classifyAquariumQaDomain(item.question),
   semanticScope:scope?.detail??null,
   answer:result.text,stages:events.filter(e=>e.type==='stage').map(e=>e.stage),
   taskPilotRan:traces.some(e=>e.stage==='source_free_task_draft'),
   scope:'local real qwen semantic classification, not scientific quality review'};
  out.push(record);
  console.log('REAL_SCOPE_RESULT',JSON.stringify(record).slice(0,1800));
 }
}finally{
 if(prior===undefined)delete process.env.AQUA_M0_TASK_ROUTING_PILOT;
 else process.env.AQUA_M0_TASK_ROUTING_PILOT=prior;
}
const output='evals/aquarium-qa/AQUA_M0_STANDALONE_SEMANTIC_DOMAIN_REAL_20261110.json';
writeFileSync(output,JSON.stringify({at:new Date().toISOString(),out},null,2));
console.log('AQUA_STANDALONE_DOMAIN_TOTAL_PASS',out.length,output);
