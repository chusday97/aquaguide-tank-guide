import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
type BlindCase={id:string;topic:string;question:string;sourceSnapshotKind:string};
const j=JSON.parse(readFileSync('evals/aquarium-qa/AQUA_RAG_M0_BLIND12_CANDIDATES_2026-11-08.json','utf8'));
const ids=new Set(['aqua-blind26-01','aqua-blind26-02','aqua-blind26-03',
 'aqua-blind26-05','aqua-blind26-07','aqua-blind26-09']);
const cases:BlindCase[]=j.blindCases.filter((x:BlindCase)=>ids.has(x.id));
assert.equal(cases.length,6);
const rows:any[]=[];
for (const item of cases){
 const started=Date.now();
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),82000);
 const events:{event:string;data:any}[]=[];
 let status=-1,error='';
 try{
  const r=await fetch('http://127.0.0.1:3132/api/v1/aquarium-qa/ask/stream',{
   method:'POST',
   headers:{'content-type':'application/json','accept':'text/event-stream','origin':'http://127.0.0.1:3000'},
   body:JSON.stringify({question:item.question,history:[],context:{}}),signal:controller.signal,
  });
  status=r.status;
  const text=await r.text();
  for(const block of text.split(/\r?\n\r?\n/)){
   const type=block.match(/^event:\s*(.+)$/m)?.[1]?.trim()??'';
   const data=block.match(/^data:\s*(.+)$/m)?.[1]?.trim()??'';
   if(!type)continue;
   try{events.push({event:type,data:JSON.parse(data)});}
   catch{events.push({event:type,data:{unparsed:true}});}
  }
 }catch(e){error=e instanceof Error?e.message:String(e);}
 finally{clearTimeout(timeout);}
 const result=events.find(e=>e.event==='result')?.data??null;
 const output={
  id:item.id,topic:item.topic,question:item.question,
  elapsedMs:Date.now()-started,httpStatus:status,clientError:error,
  progress:events.filter(e=>e.event==='progress').map(e=>e.data),
  knowledgeSummary:events.find(e=>e.event==='knowledge_summary')?.data??null,
  resultReceived:Boolean(result),
  answer:result?.answer??null,answerMode:result?.answerMode??null,
  risk:result?.risk??null,
  sources:result?.sources??[],grounding:result?.grounding??null,
  serverErrors:events.filter(e=>e.event==='error').map(e=>e.data),
  // Diagnostics are not a scientific approval: judge facts against independent sources.
  provisionalDiagnostics:{
   directAnswerPresent:typeof result?.answer==='string'&&result.answer.trim().length>35,
   outOfDomain:result?.answerMode==='out_of_scope',
   refusedToAnswer:typeof result?.answer==='string'&&/没有拿到足够可靠的资料|换成一个水族问题/.test(result.answer),
   citationCount:(result?.sources??[]).length,
   answerLength:typeof result?.answer==='string'?result.answer.length:0,
  },
 };
 rows.push(output);
 console.log('BLIND_PRELIMINARY_REAL',JSON.stringify({
  id:output.id,topic:output.topic,time:output.elapsedMs,status,
  got:output.resultReceived,sources:output.sources.length,
  length:output.provisionalDiagnostics.answerLength,
  answer:output.answer?.slice(0,1100),errors:output.serverErrors,
 }).slice(0,2100));
 mkdirSync('evals/aquarium-qa',{recursive:true});
 writeFileSync('evals/aquarium-qa/AQUA_BLIND6_REAL_TYPED_OBSERVATIONAL_20261110.json',
  JSON.stringify({generatedAt:new Date().toISOString(),source:'existing SEARCH_EXCERPT question candidates',
   scienceReview:'NOT_INDEPENDENTLY_REVIEWED',
   independentScienceBlindPassed:0,rows},null,2));
}
console.log('BLIND6_REPLAY_FINISHED',JSON.stringify({attempted:rows.length,
 resultCount:rows.filter(x=>x.resultReceived).length,
 sourceLinked:rows.filter(x=>x.sources.length>0).length,
 p50Ms:[...rows.map(x=>x.elapsedMs)].sort((a,b)=>a-b)[2],
 source:'evals/aquarium-qa/AQUA_BLIND6_REAL_TYPED_OBSERVATIONAL_20261110.json'}));
