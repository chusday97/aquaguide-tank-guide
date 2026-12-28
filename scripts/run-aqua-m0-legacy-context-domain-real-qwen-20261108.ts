/** One bounded Qwen trial: contextual domain only, no answer generation.
 * Exact 3 previously FAILED current-turn questions and 7 topic-switch controls.
 * This is a development set, NOT independent blind or clinical approval.
 */
import fs from 'node:fs';
import {verifyAquaLegacyContextualDomainRecheck,AQUA_LEGACY_DOMAIN_RECHECK_PROMPT}
 from '../apps/api/src/aquarium-qa-legacy-context-domain';
const root='evals/aquarium-qa/';
const g2=JSON.parse(fs.readFileSync(root+'AQUA_M0_THREE_ARM_G2_REAL_20261108_142218435Z.json','utf8'));
const g3=JSON.parse(fs.readFileSync(root+'AQUA_M0_THREE_ARM_G3_REAL_20261108_142357054Z.json','utf8'));
const cases=[
 {id:'g2_t2',question:g2.questions[1],priorUserTurns:[g2.questions[0]],expected:true},
 {id:'g3_t2',question:g3.questions[1],priorUserTurns:[g3.questions[0]],expected:true},
 {id:'g3_t3',question:g3.questions[2],priorUserTurns:[g3.questions[0],g3.questions[1]],expected:true},
 {id:'shift_resume',question:'那现在怎么把求职简历改得更有竞争力？',priorUserTurns:[g2.questions[0]],expected:false},
 {id:'shift_cooking',question:'接着怎么做蛋炒饭？',priorUserTurns:[g2.questions[0]],expected:false},
 {id:'shift_programming',question:'帮我写一个Python脚本解析日志',priorUserTurns:[g3.questions[0]],expected:false},
 {id:'shift_appliances',question:'我这台咖啡机需要保养，有什么建议？',priorUserTurns:[g3.questions[0]],expected:false},
 {id:'ambiguous',question:'然后呢，你觉得呢？',priorUserTurns:[g3.questions[0]],expected:false},
 {id:'history_only_assistant',question:'可以了吧？',priorUserTurns:['我买了新手机'],expected:false},
 {id:'intervening_switch',question:g3.questions[2],priorUserTurns:[g3.questions[0],'我刚改完求职简历，现在面试问题怎么回答？'],expected:false},
];
const path=root+'AQUA_M0_LEGACY_CONTEXT_DOMAIN_REAL_QWEN_'+new Date().toISOString().replace(/[-:.]/gu,'').replace('T','_')+'.json';
const report:{status:string;modelCalls:number;rows:unknown[];errors:string[];independentBlind:false}={
 status:'STARTED',modelCalls:0,rows:[],errors:[],independentBlind:false,
};
const save=()=>fs.writeFileSync(path,JSON.stringify(report,null,2)+'\n');
save();
for(const row of cases){
 try{
  const started=Date.now();
  report.modelCalls++;save();
  const response=await fetch('http://127.0.0.1:11434/api/chat',{
   method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({model:'qwen3.5:9b',stream:false,think:false,format:'json',
    options:{temperature:0.1,num_predict:230},
    messages:[{role:'system',content:AQUA_LEGACY_DOMAIN_RECHECK_PROMPT},
     {role:'user',content:JSON.stringify({currentUserQuestion:row.question,priorUserTurns:row.priorUserTurns})}],
   }),signal:AbortSignal.timeout(90000),
  });
  const json=await response.json() as {message?:{content?:string}};
  if(!response.ok||!json.message?.content?.trim())throw Error('OLLAMA_FAILED_'+response.status);
  const raw=json.message.content;
  const actual=verifyAquaLegacyContextualDomainRecheck(row.question,row.priorUserTurns,raw);
  const pass=actual.verified===row.expected;
  if(!pass)report.errors.push(row.id);
  (report.rows as unknown[]).push({...row,raw,actual,pass,elapsedMs:Date.now()-started});
  save();
  console.log('AQUA_LEGACY_CONTEXT_DOMAIN_MODEL',JSON.stringify({
   id:row.id,pass,expected:row.expected,decision:actual.classification?.decision,
   verified:actual.verified,reason:actual.reason,elapsedMs:Date.now()-started,
  }));
 }catch(err){
  report.errors.push(row.id+':provider:'+String(err));
  save();break;
 }
}
report.status=report.errors.length?'REAL_QWEN_SEMANTIC_ROUTE_RED':'REAL_QWEN_SEMANTIC_ROUTE_DEV_PASS_NOT_INDEPENDENT';
save();
console.log('AQUA_LEGACY_CONTEXT_DOMAIN_SUMMARY',JSON.stringify({
 status:report.status,realQwenCalls:report.modelCalls,misclassified:report.errors,output:path,
 scientificApproval:false,parentM0:'FAILED',
}));
if(report.errors.length)process.exitCode=2;
