import fs from 'node:fs';
import '../apps/api/src/aquarium-qa-answer-service';
import {runAquaV2Shadow,streamAquaV2DefaultModel} from '../apps/api/src/aquarium-qa-v2-shadow';

const cases=[
 {id:'BROWN-DUST-PLAIN',question:'新开的鱼缸，玻璃上出现一层棕色粉尘一样的东西，擦掉又出现，是怎么回事？',shouldHaveCare08:true},
 {id:'BLACK-TUFTS-PLANTS',question:'水草老叶和沉木出现黑色毛状小刷子，新叶还正常，这说明什么？',shouldHaveCare08:true},
 {id:'FISH-BODY-NOT-PLANT',question:'我的鱼身上出现黑色绒毛，可是水草很干净，这是黑毛藻吗？',shouldHaveCare08:false},
 {id:'LEAF-YELLOW-NO-ALGAE',question:'水草只是叶片发黄，没有黑毛也没有褐色藻，该怎么排查？',shouldHaveCare08:false}
];
const results=[];let idx=0;
async function worker(){while(idx<cases.length){
 const c=cases[idx++];let raw='',answer='',tokens='',sources=[],guideIds=[],cited=[],mode='',error=null;const start=Date.now();
 try{for await (const e of runAquaV2Shadow({question:c.question},{enableUnreviewedCarePilot:true,
  stream:async function*(messages){for await(const chunk of streamAquaV2DefaultModel(messages)){raw+=chunk;yield chunk;}}
 })){
  if(e.type==='context')guideIds=e.guides.map(g=>g.knowledgeId);
  if(e.type==='sources')sources=e.sources.map(s=>s.id);
  if(e.type==='token')tokens+=e.text;
  if(e.type==='result'){answer=e.text;cited=e.citedSourceIds;mode=e.mode;}
  if(e.type==='error')error=e.code;
 }}catch(err){error=String(err).slice(0,220)}
 const row={...c,raw,answer,mode,error,guideIds,sources,cited,
   expectedContext:c.shouldHaveCare08===guideIds.includes('care:care_08:summary'),
   tokensEqualFinal:tokens===answer,elapsedMs:Date.now()-start};results.push(row);
 console.log('CARE08_MODEL '+JSON.stringify({id:c.id,error,mode,guideIds,cited,expectedContext:row.expectedContext,answer:answer.slice(0,550),elapsedMs:row.elapsedMs}));
}}
await Promise.all([worker(),worker()]);
const rows=cases.map(c=>results.find(x=>x.id===c.id));
const summary={total:rows.length,nonEmpty:rows.filter(x=>x.answer).length,expectedContext:rows.filter(x=>x.expectedContext).length,
  fakeCitations:rows.filter(x=>x.cited.some(id=>!x.sources.includes(id))).map(x=>x.id),
  tokenEqualsFinal:rows.every(x=>x.tokensEqualFinal),errors:rows.filter(x=>x.error).map(x=>x.id),
  scienceStatus:'NOT_APPROVED; all Care08 pending and independent claim vetting absent'};
const file='evals/aquarium-qa/M0_CARE08_REAL_MODEL_UNSEEN_HOLDOUT_2026-11-03.json';
fs.writeFileSync(file,JSON.stringify({summary,rows},null,2)+'\n');
console.log('CARE08_MODEL_SUMMARY '+JSON.stringify({file,...summary}));
