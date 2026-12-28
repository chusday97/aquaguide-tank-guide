import fs from 'node:fs';
import '../apps/api/src/aquarium-qa-answer-service';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
const cases=[
 {id:'BREEDING',q:'迷你鹦鹉鱼为什么不产卵？'},
 {id:'FILTER',q:'我的过滤器出水变小了还咕噜响，可能是什么原因？',target:'care:care_19:summary'},
 {id:'FILM',q:'水面有彩色反光油膜，鱼正常，可能是什么原因？',target:'care:care_06:summary'},
 {id:'FACT',q:'红绿灯鱼至少需要几条一起养？'},
];
const results=[];
let n=0;
const run=async({id,q,target,history=[]}: {id:string;q:string;target?:string;history?:Array<{role:'user'|'assistant';content:string}>})=>{
 let result=null,pending=[],sources=[],error=null,firstText='',start=Date.now();
 for await(const e of runAquaV2Shadow({question:q,history},{enableUnreviewedCarePilot:true})){
  if(e.type==='result')result=e;
  if(e.type==='context')pending=e.guides.map(g=>g.knowledgeId);
  if(e.type==='sources')sources=e.sources.map(g=>g.id);
  if(e.type==='error')error=e.code;
 }
 const answer=result?.text??'';
 const row={id,q,answer,mode:result?.mode,pending,sources,usedTarget:target?pending.includes(target):null,
  chars:answer.length,headers:(answer.match(/\*\*[^*]{2,13}\*\*/gu)??[]).slice(0,20),
  error,ms:Date.now()-start};
 results.push(row);
 console.log('DIALOGUE_QUALITY_CASE '+JSON.stringify(row));
 return row;
};
await Promise.all([0,1].map(async()=>{while(n<cases.length)await run(cases[n++])}));
const base=results.find(x=>x.id==='BREEDING');
const follow=await run({id:'BREEDING_FOLLOWUP',q:'那它以前已经产过卵，但这次一直不产，情况有什么不同？',history:[
 {role:'user',content:base.q},{role:'assistant',content:base.answer},
]});
results.sort((a,b)=>[...cases.map(x=>x.id),'BREEDING_FOLLOWUP'].indexOf(a.id)-[...cases.map(x=>x.id),'BREEDING_FOLLOWUP'].indexOf(b.id));
const result={cases:results,observed:{errorIds:results.filter(x=>x.error).map(x=>x.id),
 targetContextMatched:results.filter(x=>x.usedTarget===true).length,
 targetContextTotal:results.filter(x=>x.usedTarget!==null).length,
 citedFactRetained:results.find(x=>x.id==='FACT')?.mode==='retrieved_context_plus_general',
 followupContainsPriorFact:follow.answer.includes('之前')||follow.answer.includes('以前'),
 lowRiskNonEmpty:results.filter(x=>x.answer.length>70).length,
 warning:'Heuristic measurements do not certify factual correctness or genuine source entailment.'
 }};
const file='evals/aquarium-qa/M0_V2_CHAT_ANSWER_QUALITY_AFTER_LAYOUT_2026-11-03.json';
fs.writeFileSync(file,JSON.stringify(result,null,2)+'\n');
console.log('DIALOGUE_QUALITY_SUMMARY '+JSON.stringify({file,...result.observed,chars:results.map(x=>({id:x.id,chars:x.chars}))}));
