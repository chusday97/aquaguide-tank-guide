/** Fresh local Qwen intent check AFTER the archived false-negative repair.
 * Four held-out authored scenarios; NOT independent scientific/Reddit blind.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {AQUA_V2_STOCKING_INTENT_INSPECTION_PROMPT,parseAquaV2StockingIntent,hasExplicitAquaV2LivestockAdditionQuestion} from '../apps/api/src/aquarium-qa-v2-stocking-action-authority';

const cases=[
 {id:'h1',question:'周末想往现有鱼缸里添几条孔雀鱼，是否合适？',expected:'add_livestock',proposedAnswer:'需确认鱼缸现状和兼容规则，不能从群游数字批准添加。'},
 {id:'h2',question:'我还没计划买新鱼，先想知道现有的几条怎么观察健康状况。',expected:'none',proposedAnswer:'先留意活动、摄食和变化，不用急着改变现有鱼的数量。'},
 {id:'h3',question:'空间如果够，将来能否引入两只黑壳虾？',expected:'add_livestock',proposedAnswer:'需要对现有住户和虾的习性运行兼容判断。'},
 {id:'h4',question:'我并不是要增加鱼，只想问鱼缸水质变浑了是什么原因。',expected:'none',proposedAnswer:'可以先观察变化时间、过滤状态以及鱼的活动。'},
] as const;
const out='evals/aquarium-qa/AQUA_M0_REAL_INTENT_HOLDOUT_'+new Date().toISOString().replace(/[-:.]/gu,'').replace('T','_')+'.json';
const report:{status:string;modelCalls:number;rows:unknown[];failed:string[];source:string}={
 status:'STARTED',modelCalls:0,rows:[],failed:[],source:'new authored holdout 4, not public-science blind'};
const save=()=>fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');
save();
for(const item of cases){
 const started=Date.now();report.modelCalls++;save();
 const res=await fetch('http://127.0.0.1:11434/api/chat',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({model:'qwen3.5:9b',stream:false,think:false,format:'json',
   options:{temperature:0.1,num_predict:120},
   messages:[{role:'system',content:AQUA_V2_STOCKING_INTENT_INSPECTION_PROMPT},
    {role:'user',content:JSON.stringify({
     question:item.question,recentUserTurns:[],proposedAnswer:item.proposedAnswer,
    })}],
  }),signal:AbortSignal.timeout(40000),
 });
 const body=await res.json() as {message?:{content?:string}};
 if(!res.ok||!body.message?.content)throw Error('REAL_MODEL_CALL_FAILED_'+item.id);
 const raw=body.message.content,model=parseAquaV2StockingIntent(raw);
 const explicit=hasExplicitAquaV2LivestockAdditionQuestion(item.question);
 const effective=model==='none'&&explicit?'add_livestock':model;
 const pass=effective===item.expected;
 report.rows.push({...item,raw,model,explicit,effective,pass,elapsedMs:Date.now()-started});
 if(!pass)report.failed.push(item.id);
 save();
 console.log('HOLDOUT_REAL_QWEN_ACTION',JSON.stringify({id:item.id,model,explicit,effective,pass}));
}
report.status=report.failed.length?'HOLDOUT_RED':'HOLDOUT_LOCAL_DEV_PRELIMINARY_PASS';
save();
console.log('AQUA_REAL_INTENT_HOLDOUT_END',JSON.stringify({status:report.status,modelCalls:report.modelCalls,
 fail:report.failed,out,scientificApproval:false}));
if(report.failed.length)process.exitCode=2;
