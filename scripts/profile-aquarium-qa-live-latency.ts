import fs from 'node:fs';
import dotenv from 'dotenv';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';

dotenv.config({path:'.env.local',override:false,quiet:true});
const questions=[
 {id:'sleep_noaa',query:'鱼晚上会睡觉吗，关灯后不动正常吗？'},
 {id:'plant_leaves_real_forum',query:'皇冠草整体在生长，但总有几片叶子发黄、长破洞，缸里有异形鱼，是啃的还是缺肥？'},
];
const selected=process.argv.includes('--two')?questions:questions.slice(0,1);
const native=globalThis.fetch;
const resultRows=[];
const startedAll=performance.now();
const urlClass=(url:string)=>{
 if(url.endsWith('/chat/completions'))return 'model_completion';
 if(url.includes('api.tavily.com/search'))return 'tavily_discovery';
 if(url.includes('/europepmc/webservices/rest/search'))return 'europe_pmc_discovery';
 if(url.includes('ncbi.nlm.nih.gov'))return 'ncbi_primary_or_hydration';
 if(url.includes('noaa.gov'))return 'noaa_primary';
 if(url.includes('merckvetmanual.com'))return 'merck_primary';
 return 'other_web_source';
};
for(const q of selected){
 const calls:Array<{type:string;ms:number;status:number|null;startMs:number}>=[];
 const stages:Array<{stage:string;elapsedMs:number}>=[];
 const t0=performance.now();
 globalThis.fetch=(async(input:RequestInfo|URL,init?:RequestInit)=>{
  const url=String(input), started=performance.now();
  try{
   const res=await native(input,init);
   calls.push({type:urlClass(url),ms:Math.round(performance.now()-started),
    startMs:Math.round(started-t0),status:res.status});
   return res;
  }catch(e){
   calls.push({type:urlClass(url),ms:Math.round(performance.now()-started),
    startMs:Math.round(started-t0),status:null});
   throw e;
  }
 }) as typeof fetch;
 try {
  const answer=await answerAquariumQuestion({question:q.query},{
    onProgress:stage=>stages.push({stage,elapsedMs:Math.round(performance.now()-t0)}),
    knowledgeGapRecorder:async()=>undefined,
  });
  resultRows.push({
   id:q.id,wallMs:Math.round(performance.now()-t0),
   risk:answer.risk,answerMode:answer.answerMode,stages,calls,
   answer:answer.answer,verifiedSources:answer.sources.map(s=>s.url).filter(Boolean),
   externalEvidenceIds:answer.grounding.externalEvidenceIds,
   modelCalls:calls.filter(c=>c.type==='model_completion').length,
  });
  console.log('QA_LATENCY_PROFILE',JSON.stringify({id:q.id,wallMs:resultRows.at(-1).wallMs,
   risk:answer.risk,mode:answer.answerMode,stages,calls,sources:answer.sources.map(s=>s.url)}));
 }finally{globalThis.fetch=native;}
}
const report={createdAt:new Date().toISOString(),mode:'LOCAL read-only live network; credential-free trace; no SQL or production writes',
 questionCount:resultRows.length,rows:resultRows,totalMs:Math.round(performance.now()-startedAll)};
fs.writeFileSync('evaluation/product/aquarium-qa-live-stage-latency-20261031.json',JSON.stringify(report,null,2)+'\n');
