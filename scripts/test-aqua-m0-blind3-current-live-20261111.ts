/** Live current 3000→3135 engine: check previously collected independent forum questions.
 * This does not promote Reddit comments to biological evidence or expert review.
 */
import {readFileSync,writeFileSync} from 'node:fs';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
const suite=JSON.parse(readFileSync('evals/aquarium-qa/AQUA_RAG_M0_BLIND12_CANDIDATES_2026-11-08.json','utf8')) as {
 blindCases:Array<{id:string;topic:string;question:string;sourceUrl:string}>;
};
const selected=['aqua-blind26-01','aqua-blind26-05','aqua-blind26-07'];
const rows:any[]=[];
const out='evals/aquarium-qa/AQUA_CURRENT_3135_BLIND3_DIRECT_20261111.json';
for(const id of selected){
 const entry=suite.blindCases.find(row=>row.id===id);
 if(!entry)throw Error('MISSING_BLIND_CASE_'+id);
 const started=Date.now();
 const control=new AbortController(),timeout=setTimeout(()=>control.abort(),65000);
 let status=0,raw='',error='';
 try{
  const response=await fetch('http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream',{
   method:'POST',headers:{origin:'http://127.0.0.1:3000','content-type':'application/json'},
   body:JSON.stringify({question:entry.question,history:[]}),signal:control.signal,
  });
  status=response.status;raw=await response.text();
 }catch(e){error=String(e);}finally{clearTimeout(timeout);}
 const events=raw.split('\n\n').flatMap(block=>{
  const type=block.match(/^event:\s*(\w+)/mu)?.[1];
  const data=block.match(/^data:\s*(.+)$/mu)?.[1];
  if(!type||!data)return[];
  try{return[{type,data:JSON.parse(data)}]}catch{return[]}
 });
 const found=events.find(v=>v.type==='result')?.data;
 const parsed=found?assistantAskOutputSchema.safeParse(found):null;
 const result=parsed?.success?parsed.data:null;
 const row={id,topic:entry.topic,question:entry.question,sourceUrl:entry.sourceUrl,
  durationMs:Date.now()-started,httpStatus:status,resultReceived:Boolean(result),
  answer:result?.answer??null,answerMode:result?.answerMode??null,
  sourceCount:result?.sources.length??0,referenceIds:result?.sources.map(s=>s.id)??[],
  stages:events.filter(v=>v.type==='progress').map(v=>(v.data as any).stage),
  errors:events.filter(v=>v.type==='error').map(v=>v.data),transportError:error,
  expertScientificReview:'NOT_DONE',
  productAccept:false};
 rows.push(row);
 writeFileSync(out,JSON.stringify({createdAt:new Date().toISOString(),
  status:'LOCAL_LIVE_OBSERVATIONS_NOT_SCIENTIFIC_ACCEPTANCE',
  originalBlindSuite:suite.blindCases.length,selected:selected.length,
  rows,independentScientificSignoffs:0},null,2));
 console.log('AQUA_LIVE_3135_BLIND',JSON.stringify({
  id,topic:entry.topic,ms:row.durationMs,http:status,
  result:Boolean(result),answer:(row.answer||'').slice(0,850),
  sources:row.sourceCount,error:row.errors,transportError:error,
 }).slice(0,1850));
}
console.log('AQUA_LIVE_3135_BLIND3_SUMMARY',JSON.stringify({
 count:rows.length,resultCount:rows.filter(x=>x.resultReceived).length,
 file:out,scientificSignoffs:0
}));
