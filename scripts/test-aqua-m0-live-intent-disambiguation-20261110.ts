import assert from 'node:assert/strict';
import {QUESTION_INTENT_FIRST_PROMPT,parseQuestionIntentFirst} from './aqua-rag-m0-question-intent';
const questions=[
 {q:'孔雀鱼成体怎样辨别公母？',kind:'fact',history:[] as string[]},
 {q:'那如果只是偶尔这样，它也照常吃食，我先留意什么？',kind:'observation',
  history:['孔雀鱼拉长大便，是不是消化不良？']},
];
for(const row of questions){
 const started=Date.now();
 const r=await fetch('http://127.0.0.1:11434/api/chat',{method:'POST',
  headers:{'content-type':'application/json'},
  body:JSON.stringify({model:'qwen3.5:9b',stream:false,think:false,format:'json',
   options:{temperature:0.1,num_predict:360},
   messages:[{role:'system',content:QUESTION_INTENT_FIRST_PROMPT},
   {role:'user',content:JSON.stringify({question:row.q,confirmedUserFacts:row.history})}]}),
  signal:AbortSignal.timeout(40000)});
 assert.equal(r.status,200);
 const json=await r.json() as {message?:{content?:string}};
 const intent=parseQuestionIntentFirst(json.message?.content||'',row.q);
 console.log('AQUA_DIRECT_QWEN_INTENT_RETEST',JSON.stringify({
  question:row.q,expect:row.kind,actual:intent?.task,ms:Date.now()-started,
  sourceFree:true,actionAuthority:false,intent,
 }));
 assert.equal(intent?.task,row.kind,'targeted intent must match current task, not previous-turn diagnosis');
}
