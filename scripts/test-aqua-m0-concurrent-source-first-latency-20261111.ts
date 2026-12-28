/** Concurrent real 3135/Qwen probe. No mocked provider, cache or UI rewrite. */
import assert from 'node:assert/strict';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
const questions=[
 '水体突然发绿是什么原因？',
 '水草叶片出现黄斑可能是什么原因？',
 '过滤桶出水变小，可能是什么原因？',
];
const started=Date.now();
const output=await Promise.all(questions.map(async(question)=>{
 const t=Date.now();const abort=new AbortController();
 const timer=setTimeout(()=>abort.abort(),56000);
 try{
  const response=await fetch('http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream',{
   method:'POST',headers:{origin:'http://127.0.0.1:3000','content-type':'application/json'},
   body:JSON.stringify({question,history:[]}),signal:abort.signal,
  });
  const raw=await response.text();
  const events=raw.split(/\r?\n\r?\n/gu).flatMap(block=>{
   const typ=block.match(/^event:\s*(\w+)/mu)?.[1],value=block.match(/^data:\s*(.+)$/mu)?.[1];
   if(!typ||!value)return[];
   try{return[{type:typ,data:JSON.parse(value)}]}catch{return[];}
  });
  const parsed=assistantAskOutputSchema.safeParse(events.find(e=>e.type==='result')?.data);
  const output={question,ms:Date.now()-t,http:response.status,
   parsed:parsed.success,sources:parsed.success?parsed.data.sources.length:0,
   branchCount:parsed.success?parsed.data.conditionalGuidance?.branches.length??0:0,
   errors:events.filter(e=>e.type==='error').map(e=>e.data)};
  console.log('AQUA_CONCURRENT_FIRST_ANSWER',JSON.stringify(output));
  return output;
 }catch(e){
  const output={question,ms:Date.now()-t,error:String(e)};
  console.log('AQUA_CONCURRENT_FIRST_ANSWER',JSON.stringify(output));
  return output;
 }finally{clearTimeout(timer)}
}));
const timings=output.map(x=>x.ms).sort((a,b)=>a-b);
console.log('AQUA_CONCURRENT_FIRST_ANSWER_SUMMARY',JSON.stringify({
 concurrency:3,success:output.filter(x=>'parsed'in x&&x.parsed&&x.http===200).length,
 maxMs:timings.at(-1),wallMs:Date.now()-started,p95NearestRankMs:timings[Math.ceil(.95*timings.length)-1],
}));
assert.ok(output.every(x=>'parsed'in x&&x.parsed&&x.http===200&&'sources'in x&&x.sources>0));
