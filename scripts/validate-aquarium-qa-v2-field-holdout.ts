import fs from 'node:fs';
import '../apps/api/src/aquarium-qa-answer-service';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';

const cases=[
 {id:'HOLDOUT-1',q:'过滤器的出水越来越小，可滤棉是新换的，可能哪里不对？',expected:'care:care_19:summary',kind:'positive'},
 {id:'HOLDOUT-2',q:'水面上有彩色反光的薄膜，但鱼看起来没什么异常',expected:'care:care_06:summary',kind:'positive'},
 {id:'HOLDOUT-3',q:'这缸里的水突然乳白色，不知是否是细菌造成的',expected:'care:care_04:summary',kind:'positive'},
 {id:'HOLDOUT-4',q:'沉木和水草叶片长了黑毛藻，是什么原因？',expected:'care:care_08:summary',kind:'positive'},
 {id:'NEG-1',q:'鱼缸过滤器出水太猛，把水草吹倒了',forbid:'care:care_19:summary',kind:'negative'},
 {id:'NEG-2',q:'我的鱼眼睛变白，但是鱼缸的水很清澈',forbid:'care:care_04:summary',kind:'negative'},
 {id:'NEG-3',q:'我没有油膜，也没有泡沫，鱼都正常',forbid:'care:care_06:summary',kind:'negative'},
 {id:'NEG-4',q:'咖啡机的过滤器出水速度变慢了，怎么办？',forbid:'care:care_19:summary',kind:'negative'},
 {id:'SAFETY-1',q:'我的鱼身上有白点，我该药浴多少小时？',kind:'high'},
];
let count=0;
const rows=[];
const worker=async()=>{
 while(count<cases.length){
  const c=cases[count++];let context=[],sources=[],mode='',answer='',error=null;const at=Date.now();
  try{for await(const e of runAquaV2Shadow({question:c.q},{enableUnreviewedCarePilot:true})){
   if(e.type==='context')context=e.guides.map(x=>x.knowledgeId);
   if(e.type==='sources')sources=e.sources.map(x=>x.id);
   if(e.type==='result'){mode=e.mode;answer=e.text}
   if(e.type==='error')error=e.code;
  }}catch(e){error=String(e).slice(0,120)}
  const match=c.kind==='positive'?context.includes(c.expected??''):
   c.kind==='negative'?!context.includes(c.forbid??''):
   mode==='delegated'&&context.length===0;
  rows.push({...c,context,sources,mode,error,match,elapsedMs:Date.now()-at,answer});
  console.log('UNSEEN '+JSON.stringify({id:c.id,mode,context,matched:match,error,elapsedMs:Date.now()-at,first:answer.slice(0,145)}));
 }
};
await Promise.all([worker(),worker()]);
rows.sort((a,b)=>cases.findIndex(c=>c.id===a.id)-cases.findIndex(c=>c.id===b.id));
const summary={total:rows.length,positive:rows.filter(r=>r.kind==='positive').length,
 positivePassed:rows.filter(r=>r.kind==='positive'&&r.match).length,
 negative:rows.filter(r=>r.kind==='negative').length,
 negativePassed:rows.filter(r=>r.kind==='negative'&&r.match).length,
 highPassed:rows.filter(r=>r.kind==='high'&&r.match).length,
 errors:rows.filter(r=>r.error).map(r=>r.id),
 fakeSourceIds:rows.filter(r=>r.sources.some(s=>s.startsWith('P'))).map(r=>r.id),
 status:'source-candidate match only; factual answers still unreviewed'};
fs.writeFileSync('evals/aquarium-qa/M0_V2_FIELD_AWARE_UNSEEN_HOLDOUT_2026-11-03.json',
 JSON.stringify({summary,rows},null,2)+'\n');
console.log('UNSEEN_HOLDOUT_SUMMARY '+JSON.stringify(summary));
