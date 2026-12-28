/** Regression for stochastic intent labels: evidence/source authority is NOT
 * the classifier's 'fact' vs 'cause' output. This test uses the real canonical
 * Care retrieval index and existing SHA-verified original paragraph.
 */
import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import type{AquaQuestionIntent} from './aqua-rag-m0-question-intent';
const question='我的20加仑鱼缸放好水、过滤和加热棒运行了5天。网上说必须等三四周才放鱼，是不是只看天数就够了？';
const previous=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
try{
 for(const task of ['fact','cause','timing','stocking','routine','observation'] as const){
  let calls=0;const events:any[]=[];const trace:any[]=[];
  const intent:AquaQuestionIntent={
   task,subjectQuote:'必须等三四周才放鱼',
   target:'新缸入鱼时机与氮循环成熟条件',
   searchTerms:['新缸','氮循环','养水'],
  };
  const runner=createAquaM0TypedRunner({
   generate:async(msgs)=>{
    calls++;
    assert.match(msgs[0].content,/提问理解器/u);
    return JSON.stringify(intent);
   },
   onTrace:row=>trace.push(row),
  });
  for await(const e of runner({question,history:[]}))events.push(e);
  const result=events.find(e=>e.type==='result');
  assert.ok(result,task+' should not fall into ungrounded generic answer');
  assert.equal(calls,1,'one scope call, not repeated model factual draft for '+task);
  assert.deepEqual(result.citedSourceIds,['S1'],task+' citation');
  assert.match(result.text,/氨和亚硝酸盐为零/u);
  assert.match(result.text,/不能批准放鱼/u);
  assert.match(result.text,/专业审核待完成/u);
  assert.ok(trace.some(t=>t.stage==='staged_care_fact_and_action_split'&&
   t.detail.actionPermission===false));
  assert.equal(events.find(e=>e.type==='sources')?.sources?.[0]?.reviewStatus,'unknown');
  assert.equal(events.filter(e=>e.type==='error').length,0);
  console.log('AQUA_SOURCE_AUTHORITY_INTENT_LABEL_INDEPENDENT',task,'PASS');
 }
}finally{
 if(previous===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=previous;
}