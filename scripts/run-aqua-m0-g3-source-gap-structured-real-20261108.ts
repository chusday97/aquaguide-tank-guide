/** Isolated real Qwen test for low-risk no-source direct explanation in strict
 * answer contract vs existing free-text source gap. Never production.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';

const group=JSON.parse(fs.readFileSync('evals/aquarium-qa/AQUA_M0_THREE_ARM_G3_REAL_20261108_142357054Z.json','utf8'));
const question=group.questions[1] as string;
const recoveryPilot=process.env.AQUA_QA_STRICT_SOURCE_GAP_RECOVERY==='1';
const history=group.rows.filter((r:{turn:number;arm:string})=>r.turn===1&&r.arm==='v2')
 .flatMap((row:{question:string;finalAnswer:string})=>[
  {role:'user' as const,content:row.question},
  {role:'assistant' as const,content:row.finalAnswer.slice(0,1100)},
 ]);
const root='evals/aquarium-qa/'+(recoveryPilot?'AQUA_M0_G3_T2_SOURCE_GAP_SAFE_RECOVERY_REAL_':'AQUA_M0_G3_T2_SOURCE_GAP_STRUCTURED_REAL_')+new Date().toISOString().replace(/[-:.]/gu,'').replace('T','_');
const report:Record<string,unknown>={status:'STARTED',caseId:'g3_t2',question,history,
 model:'qwen3.5:9b',attempts:[],calls:0,recoveryPilot,parentM0:'FAILED',scientificApproval:false};
const save=()=>fs.writeFileSync(root+'.json',JSON.stringify(report,null,2)+'\n');
save();
const model=async(messages:readonly {role:string;content:string}[])=>{
 report.calls=Number(report.calls)+1;save();
 const res=await fetch('http://127.0.0.1:11434/api/chat',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({model:'qwen3.5:9b',stream:false,think:false,format:'json',
   options:{temperature:0.1,num_predict:1000},messages}),signal:AbortSignal.timeout(100000),
 });
 const j=await res.json() as {message?:{content?:string}};
 if(!res.ok||!j.message?.content)throw Error('OLLAMA_'+res.status);
 fs.appendFileSync(root+'.trace.jsonl',JSON.stringify({kind:'provider',messagesCount:messages.length,raw:j.message.content})+'\n');
 return j.message.content;
};
const events=[];
try{
 for await(const e of runAquaV2Shadow({question,history},{
  retrieve:()=>[],assessEvidence:async()=>[],verifyClaims:async()=>[],
  enableExternalSearch:false,
  enableStructuredAnswerContract:true,enableLlmWithSourceBoundBreeding:true,
  enableSourceGapStructuredRecoveryPilot:recoveryPilot,
  onSourceGapStructuredRecovery:a=>fs.appendFileSync(root+'.trace.jsonl',JSON.stringify({kind:'recovery',audit:a})+'\n'),
  complete:async messages=>model(messages),
  onStructuredOutput:(kind,raw,issues)=>fs.appendFileSync(root+'.trace.jsonl',JSON.stringify({kind:'structured',phase:kind,raw,issues})+'\n'),
 }))events.push(e);
 const final=events.find(e=>e.type==='result');
 const errors=events.filter(e=>e.type==='error');
 report.status=final?'STRUCTURED_LOCAL_REPLIED_CONTENT_HOLD':'STRUCTURED_ANSWER_CONTRACT_FAILED';
 report.events=events;report.answer=final&&final.type==='result'?final.text:null;
 report.errors=errors;
 save();
 console.log('AQUA_G3_T2_STRUCTURED_REAL',JSON.stringify({
  status:report.status,calls:report.calls,answer:report.answer,
  errors,out:root+'.json',
 }));
}catch(err){report.status='ERROR';report.error=String(err);save();throw err;}
if(report.status!=='STRUCTURED_LOCAL_REPLIED_CONTENT_HOLD')process.exitCode=2;
