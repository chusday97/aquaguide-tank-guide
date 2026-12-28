import assert from 'node:assert/strict';
import {runAquaG3DocumentFirst,projectAquaG3DocumentResponse,aquaG3DocumentOutputSchema}
 from './aqua-rag-m0-document-first-runtime';

process.env.AQUA_G3_FUSED_RANK_WRITE_CANARY='1';
process.env.AQUA_G3_REVIEW_COMPACT_CANARY='1';
process.env.AQUA_G3_TASK_EFFECT_PROOF_CANARY='1';
process.env.AQUA_G3_DISCRIMINATING_CHECK_CANARY='1';

const first='我的鱼缸过滤器最近出水明显变弱了，里面也看见积累了不少杂质，可能是什么原因？';
const branches=[
 {id:'cause_temporally_supported',feedback:'我又核对了记录：是先看到杂质逐渐积累，几天以后出水才慢慢变弱。这个结果更支持还是削弱刚才的积污解释？为什么？',expected:'support'},
 {id:'cause_temporally_weakened',feedback:'我又核对了记录：出水已经明显变弱了好几天，我后来才第一次看到有杂质。这个结果更支持还是削弱刚才的积污解释？为什么？',expected:'uncertain_not_proven'}
];
let calls=0;
async function generate(messages:{role:'system'|'user'|'assistant';content:string}[],signal?:AbortSignal){
 const stage=messages[0]?.content??'';
 const fmt=aquaG3DocumentOutputSchema(stage,messages[1]?.content??'{}')??'json';
 const response=await fetch('http://127.0.0.1:11434/api/chat',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({model:'qwen3.5:9b',stream:false,think:false,
   messages,format:fmt,options:{temperature:.08,num_predict:stage.includes('DOC_REVIEW')?900:850}}),
  signal:signal??AbortSignal.timeout(90000)});
 assert.equal(response.status,200);
 calls++;
 const json=await response.json();
 return json.message.content as string;
}
const outcomes=[];
const run=async(id:string,question:string,historyUser:string[])=>{
 const start=Date.now(),before=calls;
 const result=await runAquaG3DocumentFirst({question,historyUser,generate});
 const projected=projectAquaG3DocumentResponse(result);
 const row={id,question,historyUser,status:result.status,
  complete:result.completeForQuestion,causes:result.claims.filter(c=>c.kind==='cause').map(c=>c.text),
  observations:result.claims.filter(c=>c.kind!=='cause').map(c=>c.text),
  readOnlyCheck:result.readOnlyCheck,rejected:result.rejected,
  answer:projected?.text??null,urls:projected?.sources.map(x=>x.url)??[],
  modelCalls:calls-before,durationMs:Date.now()-start};
 console.log('AQUA_G3_FEEDBACK_TURN',JSON.stringify(row));
 outcomes.push(row);return row;
};
await run('initial',first,[]);
for(const branch of branches) {
 const row=await run(branch.id,branch.feedback,[first]);
 const ans=row.answer??'';
 const hasSupport=/更支持|支持.*解释|增强.*可能|与.*吻合|更符合|增加.*可能/u.test(ans);
 const hasWeakness=/削弱|不能.*据此|无法.*单凭|不能排除|不能证明|不足以|仍然.*无法/u.test(ans);
 const comparative=hasSupport||hasWeakness;
 console.log('AQUA_G3_FEEDBACK_DIAGNOSTIC',JSON.stringify({
  branch:branch.id,expected:branch.expected,comparative,
  hasSupport,hasWeakness,contextIsUserHistory:row.historyUser.length===1,
  newModelCalls:row.modelCalls,hasIndependentCitations:row.urls.length>0
 }));
}
console.log('AQUA_G3_FEEDBACK_SUMMARY',JSON.stringify({total:outcomes.length,
 complete:outcomes.filter(x=>x.complete).length,
 acceptedCauses:outcomes.map(x=>x.causes.length),
 modelCalls:calls,productionChanged:false}));

// Fail closed on any incomplete source-reviewed turn or absent differential user answer.
if(outcomes.some(x=>!x.complete)||outcomes.slice(1).some(x=>!x.answer||!/(支持|削弱|不足|不确定|不能排除)/u.test(x.answer)))process.exitCode=2;
