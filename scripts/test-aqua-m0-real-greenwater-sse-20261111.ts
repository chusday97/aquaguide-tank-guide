/** Read-only real local Qwen SSE acceptance. Never writes Production. */
import assert from 'node:assert/strict';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';

const q='鱼缸变绿';
const controller=new AbortController();
const timeout=setTimeout(()=>controller.abort(),65000);
const start=Date.now();
let response:Response;
try{
 response=await fetch('http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream',{
  method:'POST',
  headers:{origin:'http://127.0.0.1:3000','content-type':'application/json'},
  body:JSON.stringify({question:q,history:[]}),
  signal:controller.signal,
 });
 const raw=await response.text();
 const events=raw.split(/\r?\n\r?\n/gu).flatMap(block=>{
  const name=block.match(/^event:\s*(\w+)/mu)?.[1];
  const data=block.match(/^data:\s*(.+)$/mu)?.[1];
  if(!name||!data)return[];
  try{return[{name,data:JSON.parse(data)}];}catch{return[];}
 });
 const result=events.find(e=>e.name==='result')?.data;
 const typed=result?assistantAskOutputSchema.safeParse(result):null;
 const text=typed?.success?typed.data.answer:'';
 const errors=events.filter(e=>e.name==='error').map(e=>e.data);
 const check={
  ms:Date.now()-start,http:response.status,complete:Boolean(typed?.success),
  answer:text,
  references:typed?.success?typed.data.sources.length:0,
  errors,stages:events.filter(e=>e.name==='stage').map(e=>e.data.stage),
 };
 console.log('AQUA_REAL_3135_GREENWATER',JSON.stringify(check));
 assert.equal(response.status,200);
 assert.equal(errors.length,0,'SSE ended with an answer error');
 assert.ok(typed?.success,'a valid final assistant result is required');
 assert.ok(text.length>=40,'answer too short');
 assert.match(text,/绿水|藻类|水体|附着/u);
 assert.doesNotMatch(text,/^结论：仅凭「鱼缸变绿」还不能确定具体原因或批准处理方式/u);
 const guidance=text.split('\n来源：')[0];
 assert.doesNotMatch(guidance,/(?:建议|直接|马上|立即).{0,18}(?:加药|下药|投药|换水|断电)|一定是.*病/u,
  'a prohibition notice mentioning a drug is not a drug recommendation');
 assert.match(text,/原因：.*光照.*硝酸盐.*磷酸盐/u,
  'cause question must retain source-checked general contributing factors');
}finally{clearTimeout(timeout);}
