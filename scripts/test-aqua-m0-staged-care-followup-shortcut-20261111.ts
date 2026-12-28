import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {selectLocalStagedCareFact} from './aqua-rag-m0-staged-care-claim-proof';
import type{AquaQuestionIntent} from './aqua-rag-m0-question-intent';
const cases=[
 {question:'那我现在要核对什么，才能知道氮循环是不是建立了？',
  intent:{task:'observation',subjectQuote:'氮循环是不是建立了',
   target:'如何判断氮循环建立',searchTerms:['氮循环','硝化']} as AquaQuestionIntent,
  sourcePart:'nitrogen-cycle',answerPart:'氨和亚硝酸盐为零',
  history:[
   {role:'user' as const,content:'新缸开缸五天可以放鱼吗'},
   {role:'assistant' as const,content:'不能仅凭运行天数判断，需核对氮循环相关检测。'},
  ]},
 {question:'热带鱼晚上关灯过夜时，房间有一点环境光会有问题吗？',
  intent:{task:'routine',subjectQuote:'关灯过夜时',
   target:'热带鱼照明与夜间黑暗安排',searchTerms:['关灯','黑暗','照明']} as AquaQuestionIntent,
  sourcePart:'darkness',answerPart:'黑暗时段',history:[]},
] as const;
const old=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
try{
 for(const fixture of cases){
  let calls=0;const events:any[]=[];const trace:any[]=[];
  const runner=createAquaM0TypedRunner({
   generate:async(messages)=>{
    calls++;
    assert.match(messages[0].content,/提问理解器/u,'no full answer draft should be necessary');
    return JSON.stringify(fixture.intent);
   },onTrace:t=>trace.push(t),
  });
  for await(const e of runner({question:fixture.question,history:[...fixture.history]}))events.push(e);
  const result=events.find(e=>e.type==='result');
  assert.ok(result,'grounded Care fact path should complete');
   assert.equal(calls,fixture.question.includes('氮循环')?0:1,'direct original fact should skip model; other topics need at most one intent call');
  assert.equal(result.mode,'retrieved_context_plus_general');
  assert.deepEqual(result.citedSourceIds,['S1']);
  assert.match(result.text,new RegExp(fixture.answerPart,'u'));
  assert.match(result.text,/专业审核待完成/u);
  assert.deepEqual(events.filter(e=>e.type==='error'),[]);
  assert.equal(events.find(e=>e.type==='sources')?.sources?.[0]?.reviewStatus,'unknown');
   assert.ok(trace.some(x=>x.stage==='intent_first_staged_source_fact_direct'||x.stage==='intent_first_direct_original_fact_shortcut'));
  console.log('AQUA_DIRECT_SOURCE_FACT_TOPIC_PASS',fixture.question,
   JSON.stringify({calls,source:events.find(e=>e.type==='sources')?.sources?.[0]?.id,
    text:result.text.slice(0,260)}));
 }
 const invalidIntent:AquaQuestionIntent={task:'observation',subjectQuote:'拉长大便',target:'夜间黑暗时段与氮循环',searchTerms:['氮循环','关灯']};
 assert.equal(selectLocalStagedCareFact('孔雀鱼拉长大便，是消化不良吗？',invalidIntent,{requireQuestionAnchor:true}),null,
 'invented model search terms cannot cite a source absent from the actual question');
 console.log('AQUA_DIRECT_STAGED_FACT_FALSE_RELEVANCE_BLOCKED');
}finally{
 if(old===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=old;
}
