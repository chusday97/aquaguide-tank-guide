import fs from 'node:fs';
import '../apps/api/src/aquarium-qa-answer-service';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
const rows=[];
for(let i=0;i<3;i++){
 const start=Date.now();let sources=[],cited=[],answer='',mode='',error=null,stages=[];
 for await(const e of runAquaV2Shadow({question:'红绿灯鱼至少需要几条一起养？'})){
  if(e.type==='sources')sources=e.sources.map(x=>({id:x.id,title:x.title,sourceIds:x.sourceIds}));
  if(e.type==='result'){cited=e.citedSourceIds;answer=e.text;mode=e.mode}
  if(e.type==='error')error=e.code;
  if(e.type==='stage')stages.push(e.stage);
 }
 const row={run:i+1,elapsedMs:Date.now()-start,sources,cited,mode,error,answer,stages};
 rows.push(row);
 console.log('NEON_REVIEWED_REPEAT '+JSON.stringify({run:i+1,mode,sourceCandidates:sources.length,cited,answer:answer.slice(0,520),error}));
}
const success=rows.filter(x=>x.mode==='retrieved_context_plus_general'&&x.cited.length>0&&/8|八/u.test(x.answer)).length;
const file=process.argv.includes('--after')?'evals/aquarium-qa/M0_REVIEWED_NEON_FACT_SOURCE_RETENTION_AFTER_2026-11-03.json':'evals/aquarium-qa/M0_REVIEWED_NEON_FACT_SOURCE_RETENTION_2026-11-03.json';
fs.writeFileSync(file,JSON.stringify({metric:'reviewed fact citation retained with minimum group size 8',success,total:3,rows},null,2)+'\n');
console.log('NEON_FACT_SOURCE_RETENTION '+JSON.stringify({success,total:3,result:success===3?'PASS':'FAILED',file}));
