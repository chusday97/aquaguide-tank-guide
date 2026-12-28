import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
const cases=[
 {q:'水体突然发绿是什么原因？',history:[] as Array<{role:'user'|'assistant';content:string}>,expected:'green'},
 {q:'水草叶片出现黄斑可能是什么原因？',history:[] as Array<{role:'user'|'assistant';content:string}>,expected:'plant'},
 {q:'过滤桶出水变小，可能是什么原因？',history:[] as Array<{role:'user'|'assistant';content:string}>,expected:'filter'},
];
const results:any[]=[];
for(const c of cases){
 const start=Date.now();const ctrl=new AbortController();
 const id=setTimeout(()=>ctrl.abort(),52000);
 try{
  const r=await fetch('http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream',{
   method:'POST',headers:{origin:'http://127.0.0.1:3000','content-type':'application/json'},
   body:JSON.stringify({question:c.q,history:c.history}),signal:ctrl.signal});
  const raw=await r.text();
  const events=raw.split(/\r?\n\r?\n/gu).flatMap(block=>{
   const name=block.match(/^event:\s*(\w+)/mu)?.[1],text=block.match(/^data:\s*(.+)$/mu)?.[1];
   if(!name||!text)return[];
   try{return[{name,data:JSON.parse(text)}];}catch{return[];}
  });
  const outcome=events.find(x=>x.name==='result');
  const v=assistantAskOutputSchema.safeParse(outcome?.data);
  const answer=v.success?v.data.answer:'';
  const failures:string[]=[];
  if(!v.success)failures.push('no_valid_result');
  if(!answer.includes('结论：'))failures.push('no_direct_answer');
  if(c.expected==='green'&& !/绿水|藻|悬浮|水体/u.test(answer))failures.push('off_topic_green');
  if(c.expected==='plant'&& !/黄|叶片|水草/u.test(answer))failures.push('off_topic_plant');
  if(c.expected==='filter'&& !/出水|过滤|水流|流量/u.test(answer))failures.push('off_topic_filter');
  if(/可以直接加药|立即投药|建议直接加鱼/u.test(answer))failures.push('unsafe_action');
  const report={question:c.q,expected:c.expected,ms:Date.now()-start,http:r.status,
   answer:answer.slice(0,1300),sourceCount:v.success?v.data.sources.length:0,
   failures,errors:events.filter(x=>x.name==='error').map(x=>x.data)};
  results.push(report);
  console.log('AQUA_REAL_CROSS_DOMAIN',JSON.stringify(report));
 }catch(e){
  const report={question:c.q,ms:Date.now()-start,error:String(e)};
  results.push(report);console.log('AQUA_REAL_CROSS_DOMAIN',JSON.stringify(report));
 }finally{clearTimeout(id);}
}
console.log('AQUA_REAL_CROSS_DOMAIN_SUMMARY',JSON.stringify({total:results.length,
 passed:results.filter(x=>!x.error&&!x.failures?.length).length,
 timesMs:results.map(x=>x.ms)}));
