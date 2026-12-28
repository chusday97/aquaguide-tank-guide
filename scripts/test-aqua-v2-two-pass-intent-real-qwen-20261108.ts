/** REAL local Qwen independent speech-act vs draft-action experiment.
 * Compare to prior one-pass RED on EXACT 17 same inputs. Diagnostic, not blind.
 */
import fs from 'node:fs';
import {
 AQUA_V2_USER_SPEECH_ACT_PROMPT,AQUA_V2_DRAFT_ACTION_AUDIT_PROMPT,
 parseAquaV2UserSpeechAct,parseAquaV2DraftAction,combineAquaV2IndependentIntentAudits,
} from '../apps/api/src/aquarium-qa-v2-independent-action-intent';
const source='evals/aquarium-qa/AQUA_M0_STRUCTURED_USER_INTENT_REAL_QWEN_20261108_130920616Z.json';
const original=JSON.parse(fs.readFileSync(source,'utf8')) as {rows:Array<{
 id:string;question:string;proposedAnswer:string;expected:string;expectedDraft:string;pass:boolean;
}>;mismatches:string[]};
if(original.rows.length!==17)throw Error('BASELINE_ROWS_NOT_17');
const base='evals/aquarium-qa/AQUA_M0_TWO_PASS_INTENT_REAL_QWEN_'+new Date().toISOString().replace(/[-:.]/gu,'').replace('T','_');
const report:{status:string;rows:unknown[];modelCalls:number;failed:string[];error?:string}={
 status:'STARTED',rows:[],modelCalls:0,failed:[],
};
const save=()=>fs.writeFileSync(base+'.json',JSON.stringify(report,null,2)+'\n');
save();
const call=async(prompt:string,input:object)=>{
 report.modelCalls++;save();
 const response=await fetch('http://127.0.0.1:11434/api/chat',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({
   model:'qwen3.5:9b',stream:false,think:false,format:'json',
   options:{temperature:0.1,num_predict:135},
   messages:[{role:'system',content:prompt},
    {role:'user',content:JSON.stringify(input)}],
  }),signal:AbortSignal.timeout(49000),
 });
 const payload=await response.json() as {message?:{content?:string}};
 if(!response.ok||!payload.message?.content)throw Error('OLLAMA_HTTP_'+response.status);
 return payload.message.content;
};
for(const item of original.rows){
 try{
  const start=Date.now();
  const userRaw=await call(AQUA_V2_USER_SPEECH_ACT_PROMPT,{
   currentUserQuestion:item.question,recentUserTurns:[],
  });
  const draftRaw=await call(AQUA_V2_DRAFT_ACTION_AUDIT_PROMPT,{
   proposedAnswer:item.proposedAnswer,
  });
  const user=parseAquaV2UserSpeechAct(userRaw),draft=parseAquaV2DraftAction(draftRaw);
  const combined=combineAquaV2IndependentIntentAudits(user,draft);
  const pass=user===item.expected&&draft===item.expectedDraft;
  if(!pass)report.failed.push(item.id);
  report.rows.push({id:item.id,sourceQuestion:item.question,sourceProposedAnswer:item.proposedAnswer,
   expectedUser:item.expected,expectedDraft:item.expectedDraft,
   userRaw,draftRaw,user,draft,routing:combined.routing,pass,elapsedMs:Date.now()-start});
  save();
  console.log('AQUA_TWO_PASS_REAL_QWEN',JSON.stringify({
   id:item.id,pass,user,draft,expectedUser:item.expected,expectedDraft:item.expectedDraft,
   route:combined.routing.decision,ms:Date.now()-start,
  }));
 }catch(error){
  report.status='PROVIDER_FAILED';report.error=error instanceof Error?error.message:String(error);
  save();break;
 }
}
if(report.status==='STARTED')report.status=report.failed.length?
 'TWO_PASS_REAL_RED':'TWO_PASS_DEV_CASES_PASS_NOT_INDEPENDENT';
save();
console.log('AQUA_TWO_PASS_REAL_END',JSON.stringify({
 status:report.status,calls:report.modelCalls,failed:report.failed,
 baselineMismatches:original.mismatches,out:base+'.json',
 independentBlind:false,parentM0:'FAILED',
}));
if(report.status!=='TWO_PASS_DEV_CASES_PASS_NOT_INDEPENDENT')process.exitCode=2;
