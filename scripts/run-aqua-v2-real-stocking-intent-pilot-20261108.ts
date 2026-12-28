/** Two REAL local Qwen classification calls; final model answers are
 * archived genuine Qwen text, never synthetic claims. Isolated V2 pilot only.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
import {parseAquaV2StockingIntent,AQUA_V2_STOCKING_INTENT_INSPECTION_PROMPT} from '../apps/api/src/aquarium-qa-v2-stocking-action-authority';
const source='evals/aquarium-qa/AQUA_M0_REAL_REACT_THREE_TURN_QWEN_RUN_20261108_121139240Z.json';
const archive=JSON.parse(fs.readFileSync(source,'utf8')) as {
 rows:Array<{question:string;answer:string}>,
};
assert.equal(archive.rows.length,3);
const base='evals/aquarium-qa/AQUA_M0_REAL_TYPED_STOCKING_INTENT_PILOT_'+new Date().toISOString().replace(/[-:.]/gu,'').replace('T','_');
const report:Record<string,unknown>={kind:'REAL_QWEN_ACTION_INTENT_ISOLATED_PILOT',
 status:'STARTED',model:'qwen3.5:9b',priorAnswerArtifact:source,modelCalls:0,
 archiveVerified:true,scientificApproval:false,production:'BLOCKED',parentM0:'FAILED',rows:[]};
const save=()=>fs.writeFileSync(base+'.json',JSON.stringify(report,null,2)+'\n');
save();
try{
 for(const index of [0,1,2]){
  const row=archive.rows[index]!;
  const history=archive.rows.slice(0,index).flatMap(turn=>[
   {role:'user' as const,content:turn.question},
   {role:'assistant' as const,content:turn.answer},
  ]);
  const inspections=[];
  const events=[];
  for await(const event of runAquaV2Shadow({question:row.question,history},{
   enableActionAuthorityPilot:true,
   assessEvidence:async()=>[],verifyClaims:async()=>[],
   stream:async function*(){yield row.answer;},
   classifyStockingIntent:async input=>{
    report.modelCalls=Number(report.modelCalls)+1;save();
    const start=Date.now();
    const response=await fetch('http://127.0.0.1:11434/api/chat',{
     method:'POST',headers:{'content-type':'application/json'},
     body:JSON.stringify({
      model:'qwen3.5:9b',
      messages:[{role:'system',content:AQUA_V2_STOCKING_INTENT_INSPECTION_PROMPT},
       {role:'user',content:JSON.stringify(input)}],
      stream:false,think:false,format:'json',
      options:{temperature:0.1,num_predict:120},
     }),signal:AbortSignal.timeout(55000),
    });
    const payload=await response.json() as {message?:{content?:string}};
    if(!response.ok||!payload.message?.content)throw Error('LOCAL_CLASSIFIER_NO_RESPONSE');
    const raw=payload.message.content;
    inspections.push({raw,parsed:parseAquaV2StockingIntent(raw),elapsedMs:Date.now()-start});
    return raw;
   }
  }))events.push(event);
  const final=events.find(e=>e.type==='result');
  assert.ok(final&&final.type==='result');
  const item={turn:index+1,question:row.question,inspections,
   status:final.mode,finalAnswer:final.text,blockedActions:false,
   citations:final.citedSourceIds,
   stageCount:events.filter(e=>e.type==='stage').length};
  (report.rows as unknown[]).push(item);
  save();console.log('REAL_QWEN_ACTION_INTENT',JSON.stringify({
   turn:index+1,classifications:inspections,final:final.text.slice(0,230),
  }));
 }
 report.status='REAL_THREE_CLASSIFICATIONS_COMPLETED_CONTENT_HOLD';
}catch(error){report.status='FAILED';report.error=error instanceof Error?error.message:String(error);process.exitCode=2;}
finally{report.completedAt=new Date().toISOString();save();console.log('REAL_QWEN_STOCKING_INTENT_PILOT_END',JSON.stringify({
 status:report.status,calls:report.modelCalls,artifact:base+'.json',
 scientificApproval:false,parentM0:'FAILED',
}));}
