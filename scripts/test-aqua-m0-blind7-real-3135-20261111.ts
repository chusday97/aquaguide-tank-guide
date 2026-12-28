/** Real local Aqua 3135 blind multi-domain acceptance; zero fake server. */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
const suite=JSON.parse(fs.readFileSync('evals/aquarium-qa/AQUA_RAG_M0_BLIND12_CANDIDATES_2026-11-08.json','utf8')) as {blindCases:Array<{id:string;topic:string;question:string;sourceUrl:string}>};
const allCases=process.env.AQUA_BLIND_ALL==='1';
const ids=new Set(['aqua-blind26-02','aqua-blind26-03','aqua-blind26-04','aqua-blind26-06','aqua-blind26-08','aqua-blind26-11','aqua-blind26-12']);
const targeted=process.env.AQUA_BLIND_IDS?.split(',').filter(Boolean);
const questions=suite.blindCases.filter(x=>targeted?.length?targeted.includes(x.id):allCases||ids.has(x.id));
const out='evals/aquarium-qa/'+(targeted?.length?'AQUA_3135_REAL_TARGETED_BLIND_PRODUCT_RETEST_20261111.json':allCases?'AQUA_3135_REAL_12_PRODUCT_COVERAGE_20261111.json':'AQUA_3135_BLIND7_PRODUCT_COVERAGE_20261111.json');const rows:any[]=[];
for(const entry of questions){
 const start=Date.now(),controller=new AbortController(),timer=setTimeout(()=>controller.abort(),80000);
 let status=0,raw='',transportError='';
 try{
  const response=await fetch('http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream',{
   method:'POST',headers:{origin:'http://127.0.0.1:3000','content-type':'application/json'},
   body:JSON.stringify({question:entry.question,history:[]}),signal:controller.signal,
  });
  status=response.status;raw=await response.text();
 }catch(e){transportError=String(e);}finally{clearTimeout(timer);}
 const events=raw.split(/\r?\n\r?\n/gu).flatMap(block=>{
  const name=block.match(/^event:\s*(\w+)/mu)?.[1];
  const data=block.match(/^data:\s*(.+)$/mu)?.[1];
  if(!name||!data)return[];
  try{return[{name,payload:JSON.parse(data)}]}catch{return[]}
 });
 const item=events.find(e=>e.name==='result')?.payload;
 const parsed=item?assistantAskOutputSchema.safeParse(item):null;
 const output=parsed?.success?parsed.data:null;
 const text=output?.answer??'';
 const reviewItems=[
  /(不是|不宜|不能|无法).{0,32}病因/u.test(text)?'calibrated_uncertainty':'',
  /(?:真正|只是|实际上|物理|水质|鱼只).{0,45}异常/u.test(text)?'new_unverified_claim_needs_review':'',
 ].filter(Boolean);
 const row={id:entry.id,topic:entry.topic,question:entry.question,sourceUrl:entry.sourceUrl,
  ms:Date.now()-start,http:status,complete:Boolean(output),text,answerMode:output?.answerMode??null,
  sourceCount:output?.sources.length??0,sourceUrls:output?.sources.map((s:any)=>s.url)??[],
  errorEvents:events.filter(e=>e.name==='error').map(e=>e.payload),transportError,
  possibleClaimChecks:reviewItems,
  // Only the product owner or an independent domain expert can sign off quality.
  independentlyExpertApproved:false};
 rows.push(row);
 fs.writeFileSync(out,JSON.stringify({test:'real_3135_no_mock',total:questions.length,
  completed:rows.length,scientificAcceptance:false,rows},null,2));
  console.log('AQUA_REAL_COVERAGE',JSON.stringify({id:row.id,topic:row.topic,ms:row.ms,  http:row.http,returned:row.complete,answer:text.slice(0,470),
  sourceCount:row.sourceCount,error:row.errorEvents,transport:transportError}).slice(0,1350));
}
const finished=rows.filter(r=>r.complete&&r.http===200).length;
const durations=rows.filter(r=>r.complete).map(r=>r.ms).sort((a,b)=>a-b);
const at=(p:number)=>durations.length?durations[Math.ceil((durations.length-1)*p)]:null;
console.log('AQUA_REAL_COVERAGE_SUMMARY',JSON.stringify({total:questions.length,finished,
  p50Ms:at(0.5),p95Ms:at(0.95),scientificallyAccepted:0,file:out}));
assert.equal(rows.length,questions.length);
assert.equal(finished,questions.length);
