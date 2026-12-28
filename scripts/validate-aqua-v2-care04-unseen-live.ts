import fs from 'node:fs';
import '../apps/api/src/aquarium-qa-answer-service';
import {runAquaV2Shadow,streamAquaV2DefaultModel} from '../apps/api/src/aquarium-qa-v2-shadow';
const cases=[
 {id:'MILKY-TANK',q:'鱼缸突然变得像加了牛奶一样，鱼还在游，能判断是什么原因吗？',expectCare04:true},
 {id:'RICE-WATER',q:'新开的鱼缸水雾蒙蒙像淘米水，没有明显臭味，是否意味着硝化系统崩了？',expectCare04:true},
 {id:'MIXED-EYE-WATER',q:'缸水泛白有点浑，鱼的眼睛也发白，这两个现象说明什么？',expectCare04:true},
 {id:'EYE-ONLY',q:'鱼眼睛表面泛白，但缸水清澈透明，应该先考虑什么？',expectCare04:false},
];
const rows=[];
let next=0;
const worker=async()=>{while(next<cases.length){
 const c=cases[next++];let raw='',answer='',mode='',error=null,pending=[],sources=[],cited=[],tokenOutput='';const t=Date.now();
 try{for await(const e of runAquaV2Shadow({question:c.q},{enableUnreviewedCarePilot:true,
  stream:async function*(messages){for await(const chunk of streamAquaV2DefaultModel(messages)){raw+=chunk;yield chunk;}}
 })){
  if(e.type==='context')pending=e.guides.map(g=>g.knowledgeId);
  if(e.type==='sources')sources=e.sources.map(s=>s.id);
  if(e.type==='token')tokenOutput+=e.text;
  if(e.type==='result'){answer=e.text;mode=e.mode;cited=e.citedSourceIds;}
  if(e.type==='error')error=e.code;
 }}catch(err){error=String(err).slice(0,180)}
 const row={...c,raw,answer,mode,error,pending,sources,cited,elapsedMs:Date.now()-t,
 targetMatch:c.expectCare04?pending.includes('care:care_04:summary'):!pending.includes('care:care_04:summary'),
 tokensEqualFinal:tokenOutput===answer};rows.push(row);
 console.log('CARE04_LIVE '+JSON.stringify({id:c.id,targetMatch:row.targetMatch,error,mode,pending,cited,answer:answer.slice(0,480)}));
 }};
await Promise.all([worker(),worker()]);
const ordered=cases.map(c=>rows.find(r=>r.id===c.id));
const summary={total:ordered.length,modelResponses:ordered.filter(r=>r.answer).length,
 targetMatching:ordered.filter(r=>r.targetMatch).length,
 noFakeCitations:ordered.every(r=>r.cited.every(id=>r.sources.includes(id))),
 tokensEqualFinal:ordered.every(r=>r.tokensEqualFinal),
 errors:ordered.filter(r=>r.error).map(r=>r.id),
 note:'The candidate snippets are pending, not reviewed. Retrieval/citation measurements do NOT certify answer clinical or scientific correctness.'};
const file='evals/aquarium-qa/M0_CARE04_REAL_MODEL_UNSEEN_HOLDOUT_2026-11-03.json';
fs.writeFileSync(file,JSON.stringify({summary,rows:ordered},null,2)+'\n');
console.log('CARE04_LIVE_SUMMARY '+JSON.stringify({file,...summary}));
