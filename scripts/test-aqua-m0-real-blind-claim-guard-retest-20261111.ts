import {readFileSync,writeFileSync} from 'node:fs';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
const all=JSON.parse(readFileSync('evals/aquarium-qa/AQUA_RAG_M0_BLIND12_CANDIDATES_2026-11-08.json','utf8')).blindCases as Array<{id:string;topic:string;question:string}>;
const chosen=['aqua-blind26-04','aqua-blind26-08'];
const results:any[]=[];
for(const id of chosen){
 const entry=all.find(x=>x.id===id)!;const started=Date.now();
 let raw='',status=0,error='';
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),71000);
 try{
  const r=await fetch('http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream',{
   method:'POST',headers:{'content-type':'application/json','origin':'http://127.0.0.1:3000'},
   body:JSON.stringify({question:entry.question,history:[]}),signal:ctrl.signal,
  });
  status=r.status;raw=await r.text();
 }catch(e){error=String(e);}finally{clearTimeout(timer);}
 const events=raw.split('\n\n').flatMap(b=>{
  const name=b.match(/^event:\s*(\w+)/mu)?.[1];
  const json=b.match(/^data:\s*(.+)$/mu)?.[1];
  if(!name||!json)return[];
  try{return[{name,body:JSON.parse(json)}]}catch{return[];}
 });
 const payload=events.find(e=>e.name==='result')?.body;
 const parsed=payload?assistantAskOutputSchema.safeParse(payload):null;
 const output=parsed?.success?parsed.data:null;
 const text=output?.answer??'';
 const result={id,topic:entry.topic,question:entry.question,ms:Date.now()-started,
  http:status,returned:Boolean(output),answer:text,sources:output?.sources.map(s=>s.url)??[],
  errors:events.filter(e=>e.name==='error').map(e=>e.body),transport:error,
  unapprovedNumericRange:/\d+\s*[-–至]\s*\d+\s*(?:℃|°C|华氏度)/u.test(text),
  unsupportedOxygenGuarantee:/(?:说明|表明|意味着).{0,35}(?:溶氧|供氧).{0,30}(?:足够|维持|安全)/u.test(text),
  independentScientificReview:false};
 results.push(result);
 console.log('AQUA_BLIND_RETEST',JSON.stringify(result).slice(0,1900));
}
const file='evals/aquarium-qa/AQUA_3135_REAL_BLIND_CLAIM_GUARD_RETEST_20261111.json';
writeFileSync(file,JSON.stringify({date:new Date().toISOString(),rows:results,
 scientificAcceptance:false},null,2));
console.log('AQUA_BLIND_RETEST_SUMMARY',JSON.stringify({
 returned:results.filter(x=>x.returned).length,total:results.length,
 unsourcedNewTemperature:results.filter(x=>x.unapprovedNumericRange).length,
 oxygenGuarantee:results.filter(x=>x.unsupportedOxygenGuarantee).length,
 file}));
