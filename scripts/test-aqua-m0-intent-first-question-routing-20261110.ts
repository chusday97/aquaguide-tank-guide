import assert from 'node:assert/strict';
import {QUESTION_INTENT_FIRST_PROMPT,parseQuestionIntentFirst} from './aqua-rag-m0-question-intent';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';

const question='孔雀鱼拉长大便';
assert.match(QUESTION_INTENT_FIRST_PROMPT,/不回答问题/);
const plan={task:'cause',subjectQuote:'拉长大便',target:'排便形态是否异常',
 searchTerms:['排便','粪便','长条便']};
assert.deepEqual(parseQuestionIntentFirst(JSON.stringify(plan),question),plan);
assert.equal(parseQuestionIntentFirst(JSON.stringify({...plan,subjectQuote:'腹泻确诊'}),question),null);
assert.equal(parseQuestionIntentFirst(JSON.stringify({...plan,searchTerms:['寄生虫\n加药']}),question),null);
const previous=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
const previousOnepass=process.env.AQUA_M0_ONEPASS_TASK_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
const stages:any[]=[],trace:any[]=[];
let calls=0;
try{
 const runner=createAquaM0TypedRunner({
  generate:async messages=>{
   calls++;
   if(calls===1){
    assert.match(messages[0].content,/提问理解器/);
    assert.doesNotMatch(messages[1].content,/reviewedKnowledgeCandidates/);
    return JSON.stringify(plan);
   }
     assert.equal(calls,2,'one intent call then one source-bounded onepass answer');
     assert.match(messages[0].content,/你是Aqua鱼缸养护问答模型/);
     const input=JSON.parse(messages[1].content);
     assert.equal(input.question,question);
     assert.equal(input.actionAuthority,'none');
     assert.deepEqual(input.reviewedKnowledgeCandidates,[]);
     assert.ok(input.excerptCheckedKnowledgeCandidates.every((x:{review?:string})=>x.review!=='reviewed'));    return JSON.stringify({task:'cause',questionAnchor:'拉长大便',
     directAnswer:'单凭便条拉长不能确认具体问题，需要看排便形态与其他表现。',
     explanation:'这种现象可能与食物和个体状态有关，但没有证据不能确定单一病因。',
     nextCheck:'观察颜色和持续情况，留意与之前是否不同。',followUp:null});  },
  onTrace:row=>trace.push(row),
 });
 for await(const event of runner({question,history:[]}))stages.push(event);
 const result=stages.find(x=>x.type==='result');
 assert.ok(result);
   assert.match(result.text,/不能确认具体问题/);
   assert.match(result.text,/下一步：/);
   assert.equal(result.mode,'general_unverified');
   assert.doesNotMatch(result.text,/\[S\d+\]/);  assert.deepEqual(result.citedSourceIds,[]); assert.ok(trace.some(x=>x.stage==='intent_first_retrieval'
  &&x.detail.task==='cause'&&x.detail.searchTerms.includes('粪便')));
 assert.equal(calls,2);
 console.log('AQUA_INTENT_FIRST_TWO_STEP_MOCK_PASS',JSON.stringify({
  calls,answer:result.text,steps:stages.filter(x=>x.type==='stage').map(x=>x.stage),
 }));
}finally{
 if(previous===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=previous;
 if(previousOnepass===undefined)delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
 else process.env.AQUA_M0_ONEPASS_TASK_PILOT=previousOnepass;
}
