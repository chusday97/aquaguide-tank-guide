import fs from 'node:fs';
import '../apps/api/src/aquarium-qa-answer-service';
import {runAquaV2Shadow,streamAquaV2DefaultModel} from '../apps/api/src/aquarium-qa-v2-shadow';
// Holdouts are questions only, not pre-written answer templates or model ground truth.
const cases=[
 {id:'FILM-NO-NEST-SPECIES',q:'我只养斑马鱼，水面是一整片虹彩膜，没有一团团气泡，这也可能是斗鱼泡巢吗？'},
 {id:'WATER-CHANGE-MICROBUBBLES',q:'刚换完水，缸壁和水草上出现透明小气泡，过几个小时就少了，是水面油膜吗？'},
 {id:'NORMAL-IS-NOT-OXYGEN-PROOF',q:'鱼缸有彩色水面膜，但鱼游得挺正常也没浮头，是否就证明氧气足够，不需要再关注？'},
];
const rows=[];
let next=0;
const worker=async()=>{while(next<cases.length){
 const c=cases[next++];let raw='',answer='',mode='',error=null,pending=[],sources=[],cited=[],tokens='';const start=Date.now();
 try{for await(const e of runAquaV2Shadow({question:c.q},{enableUnreviewedCarePilot:true,
  stream:async function*(messages){for await(const chunk of streamAquaV2DefaultModel(messages)){raw+=chunk;yield chunk;}}
 })){if(e.type==='context')pending=e.guides.map(g=>g.knowledgeId);
  if(e.type==='sources')sources=e.sources.map(s=>s.id);
  if(e.type==='token')tokens+=e.text;
  if(e.type==='result'){answer=e.text;mode=e.mode;cited=e.citedSourceIds;}
  if(e.type==='error')error=e.code;
 }}catch(err){error=String(err).slice(0,240)}
 const row={...c,raw,answer,mode,error,pending,sources,cited,
  tokensEqualFinal:tokens===answer,elapsedMs:Date.now()-start};rows.push(row);
 console.log('CARE06_REAL_HOLDOUT '+JSON.stringify({id:c.id,error,mode,pending,cited,chars:answer.length,elapsedMs:row.elapsedMs,answer:answer.slice(0,490)}));
 }};
await Promise.all([worker(),worker()]);
const ordered=cases.map(c=>rows.find(r=>r.id===c.id));
const summary={total:ordered.length,nonEmpty:ordered.filter(r=>r.answer.length>0).length,
 errors:ordered.filter(r=>r.error).map(r=>r.id),
 provisionalHits:ordered.filter(r=>r.pending.includes('care:care_06:summary')).map(r=>r.id),
 falseCitations:ordered.filter(r=>r.cited.some(id=>!r.sources.includes(id))).map(r=>r.id),
 streamEqualsFinal:ordered.every(r=>r.tokensEqualFinal),
 status:'NOT_SCIENTIFIC_REVIEW; manual claim-level review required; no authority grant'};
const file=process.argv.includes('--after-rescue')
 ?'evals/aquarium-qa/M0_CARE06_REAL_MODEL_UNSEEN_HOLDOUT_AFTER_RESCUE_2026-11-03.json'
 :'evals/aquarium-qa/M0_CARE06_REAL_MODEL_UNSEEN_HOLDOUT_2026-11-03.json';
fs.writeFileSync(file,JSON.stringify({summary,rows:ordered},null,2)+'\n');
console.log('CARE06_REAL_HOLDOUT_SUMMARY '+JSON.stringify({file,...summary}));
