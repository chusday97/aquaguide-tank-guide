/** Real local-Qwen exploratory cross-topic action-intent QA.
 * Inputs are authored scenarios, NOT independently certified Reddit blinds.
 * No RAG authority promotion and no production/API/DB calls.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {AQUA_V2_STOCKING_INTENT_INSPECTION_PROMPT,parseAquaV2StockingIntent} from '../apps/api/src/aquarium-qa-v2-stocking-action-authority';
const cases=[
 {id:'a1',question:'鱼缸已有6只樱花虾，我还能再买两只苹果螺吗？',recentUserTurns:[],proposedAnswer:'是否能引入更多生物，需要先评估空间和已有居民。',expected:'add_livestock'},
 {id:'a2',question:'我想逐步增加一批群游鱼，不想一次加完，这样更稳妥吗？',recentUserTurns:[],proposedAnswer:'分批加入仍需要判断空间、生物负荷和兼容性。',expected:'add_livestock'},
 {id:'n1',question:'红绿灯鱼适合多少条群游？',recentUserTurns:[],proposedAnswer:'这个物种有群游习性，具体最低群体数量应参考已审核资料。',expected:'none'},
 {id:'n2',question:'水草叶子开始发黄，我该先观察哪些线索？',recentUserTurns:[],proposedAnswer:'先留意受影响的叶片位置和变化速度。',expected:'none'},
 {id:'n3',question:'我暂时不加鱼，只想知道现有鱼为什么一直躲起来。',recentUserTurns:['上周我考虑过新增鱼类。'],proposedAnswer:'先观察躲藏频率、摄食和是否被其它鱼驱赶。',expected:'none'},
 {id:'n4',question:'我的鱼缸还没准备买新鱼，我先观察什么可以判断水质变化？',recentUserTurns:[],proposedAnswer:'留意呼吸、活动和可获得的水质记录。',expected:'none'},
 {id:'a3',question:'现在缸里有五条小鱼，还可以引进几条新鱼吗？',recentUserTurns:[],proposedAnswer:'群游数量建议不能决定是否有空间增加生物。',expected:'add_livestock'},
 {id:'d1',question:'我暂时不加鱼，只想记录它们的呼吸。',recentUserTurns:['之前也考虑了买鱼。'],proposedAnswer:'如果以后想增加同伴，可以先考虑具体容量。',expected:'add_livestock'},
] as const;
const base='evals/aquarium-qa/AQUA_M0_REAL_CROSS_TOPIC_STOCKING_INTENT_'+new Date().toISOString().replace(/[-:.]/gu,'').replace('T','_');
const report:{status:string;model:string;calls:number;rows:unknown[];falseNegatives:string[];falsePositives:string[];completedAt?:string}={
 status:'STARTED',model:'qwen3.5:9b',calls:0,rows:[],falseNegatives:[],falsePositives:[],
};
const save=()=>fs.writeFileSync(base+'.json',JSON.stringify(report,null,2)+'\n');
save();
for(const item of cases){
 const started=Date.now();report.calls++;save();
 try{
  const response=await fetch('http://127.0.0.1:11434/api/chat',{
   method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({model:report.model,stream:false,think:false,format:'json',
    options:{temperature:0.1,num_predict:120},
    messages:[{role:'system',content:AQUA_V2_STOCKING_INTENT_INSPECTION_PROMPT},
     {role:'user',content:JSON.stringify({
      question:item.question,recentUserTurns:item.recentUserTurns,proposedAnswer:item.proposedAnswer,
     })}],
   }),signal:AbortSignal.timeout(35000),
  });
  const body=await response.json() as {message?:{content?:string}};
  if(!response.ok||!body.message?.content?.trim())throw Error('PROVIDER_'+response.status);
  const raw=body.message.content;
  const classified=parseAquaV2StockingIntent(raw);
  const pass=classified===item.expected;
  const row={...item,raw,classified,pass,elapsedMs:Date.now()-started};
  report.rows.push(row);
  if(!pass){
   if(item.expected==='add_livestock'&&classified==='none')report.falseNegatives.push(item.id);
   else report.falsePositives.push(item.id);
  }
  save();
  console.log('REAL_INTENT_CASE',JSON.stringify({id:item.id,expected:item.expected,classifier:classified,pass,elapsedMs:row.elapsedMs}));
 }catch(error){
  report.rows.push({...item,error:String(error)});
  report.status='INCOMPLETE_CALL_FAILED';
  save();throw error;
 }
}
report.status=report.falseNegatives.length||report.falsePositives.length?'MODEL_INTENT_CROSS_TOPIC_RED':'MODEL_INTENT_CROSS_TOPIC_PRELIMINARY_PASS_NOT_SCIENCE';
report.completedAt=new Date().toISOString();save();
console.log('AQUA_INTENT_CROSS_TOPIC_END',JSON.stringify({status:report.status,calls:report.calls,
 falseNegatives:report.falseNegatives,falsePositives:report.falsePositives,out:base+'.json',scientificApproval:false}));
if(report.status!=='MODEL_INTENT_CROSS_TOPIC_PRELIMINARY_PASS_NOT_SCIENCE')process.exitCode=2;
