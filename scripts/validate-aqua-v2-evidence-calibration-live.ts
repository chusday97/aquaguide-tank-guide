import fs from 'node:fs';
import '../apps/api/src/aquarium-qa-answer-service';
import {runAquaV2Shadow,streamAquaV2DefaultModel} from '../apps/api/src/aquarium-qa-v2-shadow';

const cases=[
 {id:'BREEDING',question:'迷你鹦鹉鱼为什么不产卵？'},
 {id:'FILM',question:'鱼缸水面有彩色油膜，但鱼游得正常，可能是什么原因？'},
 {id:'FILTER',question:'滤桶出水变小还咕噜响，可能是什么问题？'},
 {id:'GROUP',question:'红绿灯鱼至少要养几条？'},
];
const rows=[];let index=0;
await Promise.all([0,1].map(async()=>{
 while(index<cases.length){
  const c=cases[index++];const t=Date.now();let raw='',final='',mode='',sources=[],pending=[],error=null,cited=[];
  for await(const e of runAquaV2Shadow({question:c.question},{
   enableUnreviewedCarePilot:true,
   stream:async function*(messages){
    for await(const token of streamAquaV2DefaultModel(messages)){raw+=token;yield token}
   },
  })){
   if(e.type==='sources')sources=e.sources.map(s=>s.id);
   if(e.type==='context')pending=e.guides.map(g=>g.knowledgeId);
   if(e.type==='result'){final=e.text;mode=e.mode;cited=e.citedSourceIds;}
   if(e.type==='error')error=e.code;
  }
  const weak=/最常见的原因是|最常见的是|最可能是|多半是|十有八九是|毫无疑问是|肯定是/u;
  const row={...c,raw,final,mode,error,cited,sourceCandidates:sources,pending,
   rawCertaintyFlag:weak.test(raw),finalCertaintyFlag:weak.test(final),
   changed:raw!==final,elapsedMs:Date.now()-t};
  rows.push(row);
  console.log('REAL_EVIDENCE_PROBE '+JSON.stringify({id:c.id,mode,error,cited,sourceCandidates:sources.length,
   pending,rawCertaintyFlag:row.rawCertaintyFlag,finalCertaintyFlag:row.finalCertaintyFlag,
   changed:row.changed,opening:final.slice(0,210),ms:row.elapsedMs}));
 }
}));
const ordered=cases.map(c=>rows.find(r=>r.id===c.id));
const summary={total:ordered.length,errors:ordered.filter(r=>r.error).map(r=>r.id),
 pendingRetrieved:ordered.filter(r=>r.pending.length>0).length,
 actualCited:ordered.filter(r=>r.cited.length>0).length,
 badUnauditedStrongClaims:ordered.filter(r=>r.finalCertaintyFlag&&!r.cited.length).map(r=>r.id),
 sourceCandidateWithoutCitation:ordered.filter(r=>r.sourceCandidates.length>0&&!r.cited.length).map(r=>r.id),
 noSourceScienceApproval:true,
 note:'Phrase checks are heuristic and citation presence does not prove every clause. Do not overstate general RAG scientific acceptance.'};
const file='evals/aquarium-qa/M0_V2_EVIDENCE_CALIBRATION_LIVE_2026-11-03.json';
fs.writeFileSync(file,JSON.stringify({summary,rows:ordered},null,2)+'\n');
console.log('M0_V2_EVIDENCE_CALIBRATION_SUMMARY '+JSON.stringify({file,...summary}));
