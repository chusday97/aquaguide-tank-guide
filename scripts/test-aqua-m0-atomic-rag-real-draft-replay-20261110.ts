/** Replays archived REAL Qwen drafts through current route. No new model calls. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const saved=JSON.parse(readFileSync('evals/aquarium-qa/AQUA_INTENT_FIRST_RSPCA_TWO_TOPIC_LIVE_20261110.json','utf8'));
assert.equal(saved.records.length,2);
const previous=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
const previousOther=process.env.AQUA_M0_ONEPASS_TASK_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
const results:any[]=[];
try{
 for(const row of saved.records){
  const events:any[]=[],traces:any[]=[];
  let calls=0;
  const intent={
   task:row.intent.task,subjectQuote:row.intent.questionSubject,
   target:row.intent.target,searchTerms:row.intent.searchTerms,
  };
  const runner=createAquaM0TypedRunner({
    generate:async messages=>{
     calls++;
     const prompt=messages[0].content;
     if(prompt.includes('只判断当前问题是否在讨论真实水族养护'))
      return JSON.stringify({isAquariumCare:true});
     if(prompt.includes('提问理解器'))return JSON.stringify(intent);
     if(prompt.includes('你是Aqua鱼缸养护问答模型'))return row.modelDraft.raw;
     throw Error('unknown prompt or extra generation in archived replay');
    },
    onTrace:t=>traces.push(t),
  });
  for await(const event of runner({question:row.question,history:[]}))events.push(event);
  const final=events.find(e=>e.type==='result');
  assert.ok(final,'archived real draft must retain evidence-backed fact');
  assert.deepEqual(final.citedSourceIds,['S1']);
  assert.ok(final.text.includes('RSPCA'));
  assert.doesNotMatch(final.text,/长期如此可能影响|微弱的环境光通常不足以|必须马上加药|直接放鱼/);
   assert.ok(calls>=2&&calls<=3,'one scope rescue is allowed for the live archived case');
  const source=events.find(e=>e.type==='sources')?.sources?.[0];
  assert.equal(source?.reviewStatus,'unknown');
  const audit=traces.find(e=>e.stage==='intent_first_sourced_answer')?.detail;
  assert.equal(audit?.discardedModelClaims,true);
  results.push({question:row.question,rawModelDraft:row.modelDraft.raw,
   revisedFinal:final.text,sourceId:source?.sourceIds?.[0],
   sourceReview:source?.reviewStatus,originalLiveMs:row.elapsedMs,
   realNewCalls:0,productionApproved:false});
  console.log('AQUA_REPLAY_ATOMIC_FROM_REAL_QWEN',JSON.stringify({
   question:row.question,answer:final.text,sourceReview:source?.reviewStatus,
   originalLiveMs:row.elapsedMs}));
 }
}finally{
 if(previous===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=previous;
 if(previousOther===undefined)delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
 else process.env.AQUA_M0_ONEPASS_TASK_PILOT=previousOther;
}
writeFileSync('evals/aquarium-qa/AQUA_ATOMIC_RAG_TRUE_QWEN_REPLAY_20261110.json',
 JSON.stringify({at:new Date().toISOString(),results,
  originalModelTextRetained:true,expertScienceSignoff:false,sourceLicensingApproval:false},null,2));
console.log('AQUA_ATOMIC_REPLAY_PASS',results.length);
