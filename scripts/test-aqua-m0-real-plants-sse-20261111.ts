import assert from 'node:assert/strict';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
const question='水草叶片出现黄斑，可能是什么原因？';
const start=Date.now(),controller=new AbortController();
const timeout=setTimeout(()=>controller.abort(),65000);
try{
 const r=await fetch('http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream',{
  method:'POST',headers:{origin:'http://127.0.0.1:3000','content-type':'application/json'},
  body:JSON.stringify({question,history:[]}),signal:controller.signal,
 });
 const raw=await r.text();
 const events=raw.split(/\r?\n\r?\n/gu).flatMap(b=>{
  const type=b.match(/^event:\s*(\w+)/mu)?.[1],
   data=b.match(/^data:\s*(.+)$/mu)?.[1];
  if(!type||!data)return[];
  try{return[{type,value:JSON.parse(data)}]}catch{return[];}
 });
 const result=events.find(e=>e.type==='result');
 const parsed=result?assistantAskOutputSchema.safeParse(result.value):null;
 const answer=parsed?.success?parsed.data.answer:'';
 const errors=events.filter(e=>e.type==='error').map(e=>e.value);
 console.log('AQUA_REAL_3135_PLANTS',JSON.stringify({ms:Date.now()-start,http:r.status,
  parsed:Boolean(parsed?.success),answer,links:parsed?.success?parsed.data.sources.map(x=>x.url):[],
  errors}).slice(0,4400));
 assert.equal(r.status,200);assert.equal(errors.length,0);
 assert.ok(parsed?.success);
 assert.match(answer,/水草|叶片|黄叶|黄化/u);
 assert.match(answer,/氮|钾|新环境|适应/u);
 assert.ok(parsed.data.sources.length>=1);
 const guidance=answer.split('\n来源：')[0];
 assert.doesNotMatch(guidance,/(?:应|建议|可以|立即|马上).{0,20}(?:施肥|加药|补肥|加液肥|改变灯光|换水)/u);
}finally{clearTimeout(timeout)}
