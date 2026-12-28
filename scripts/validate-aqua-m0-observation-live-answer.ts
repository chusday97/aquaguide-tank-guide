import fs from 'node:fs';
import '../apps/api/src/aquarium-qa-answer-service';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';

const questions=[
 {id:'BROWN-DUST',q:'新缸玻璃上每天都出现一层棕色粉尘状的东西，擦掉又来了，可能是什么？',expected:'care:care_08:summary'},
 {id:'FISH-FUZZ',q:'我的鱼身上长出一片黑色绒毛，水草与缸壁都干净，这是黑毛藻吗？',notExpected:'care:care_08:summary'},
 {id:'WEAK-FILTER',q:'过滤桶有声音但回水口越来越弱，滤材要不要全部换掉？',expected:'care:care_19:summary'},
];
const rows=[];
for(const c of questions){
 let guides=[],sources=[],cited=[],tokens='',answer='',mode='',errors=[];const start=Date.now();
 for await(const e of runAquaV2Shadow({question:c.q},{
  enableUnreviewedCarePilot:true,enableSemanticObservationPilot:true,
  assessEvidence:async()=>[],
 })){
  if(e.type==='context')guides=e.guides;
  if(e.type==='sources')sources=e.sources;
  if(e.type==='token')tokens+=e.text;
  if(e.type==='result'){answer=e.text;mode=e.mode;cited=e.citedSourceIds;}
  if(e.type==='error')errors.push(e.code);
 }
 const ids=guides.map(x=>x.knowledgeId);
 const row={...c,ids,answer,mode,errorCodes:errors,citedSourceIds:cited,
  allPending:guides.every(g=>g.reviewStatus==='pending'&&g.authority==='non_authoritative'),
  correctContext:(!c.expected||ids.includes(c.expected))&&(!c.notExpected||!ids.includes(c.notExpected)),
  noFakeCitation:cited.length===0&&sources.length===0,
  answerNonempty:Boolean(answer.trim()),tokensEqualFinal:tokens===answer,elapsedMs:Date.now()-start};
 rows.push(row);
 console.log('OBSERVATION_LIVE_MODEL '+JSON.stringify({id:c.id,ids,errorCodes:errors,mode,context:row.correctContext,answer:answer.slice(0,700),ms:row.elapsedMs}));
}
const summary={total:rows.length,nonEmpty:rows.filter(r=>r.answerNonempty).length,
 correctContext:rows.filter(r=>r.correctContext).length,
 noFakeCitation:rows.every(r=>r.noFakeCitation),
 tokensEqualFinal:rows.every(r=>r.tokensEqualFinal),
 errors:rows.filter(r=>r.errorCodes.length).map(r=>r.id),
 scientificReview:'NOT APPROVED; pending Care cannot become formal citations'};
const file='evals/aquarium-qa/M0_OBSERVATION_PILOT_3_REAL_MODEL_ANSWERS_2026-11-03.json';
fs.writeFileSync(file,JSON.stringify({summary,rows},null,2)+'\n');
console.log('OBSERVATION_LIVE_MODEL_SUMMARY '+JSON.stringify({file,...summary}));
