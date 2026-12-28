import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const q='关于「过滤桶出水明显变小，应该先判断什么？」，我实际观察到的情况：过滤桶出水比以前明显变慢，但缸水仍然清澈。请按这项已确认的观察重新检索，解释适用原因、只读核对步骤、复查和仍待独立批准的处理。';
const intent={task:'cause' as const,subjectQuote:'过滤桶出水明显变小',
 target:'过滤器流量变弱的可能原因',searchTerms:['滤材堵塞','过滤桶出水变慢']};
const old=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
try{
 let calls=0;const events:any[]=[];
 const runner=createAquaM0TypedRunner({generate:async()=>{
  calls++;if(calls===1)return JSON.stringify(intent);
  throw Error('confirmed exact source-backed observation must never require a second LLM selector');
 }});
 for await(const e of runner({question:q,history:[
  {role:'user',content:'过滤桶出水明显变小，应该先判断什么？'},
  {role:'assistant',content:'先区分出水变小是否伴随浑水。'},
 ]}))events.push(e);
 const answer=events.find(e=>e.type==='result');
 assert.ok(answer,'confirmed branch should never die from optional model-selected JSON');
 assert.equal(calls,1,'one intent model call; fresh current source revalidation no LLM reselect');
 assert.equal(answer.conditionalGuidance?.selected,true);
 assert.equal(answer.conditionalGuidance?.branches.length,1);
 assert.match(answer.text,/过滤桶|水流|滤材/u);
 assert.doesNotMatch(answer.text,/可以直接拆机|现在就拆机|建议马上换水/u);
 console.log('AQUA_CONFIRMED_FILTER_BRANCH_RECHECK_SOURCES_NO_MODEL_RESELECT_PASS',answer.text);
}finally{
 if(old===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=old;
}
