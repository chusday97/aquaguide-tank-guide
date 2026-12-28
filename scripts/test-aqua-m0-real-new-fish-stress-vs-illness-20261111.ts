import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
const question='新买的鱼入缸后一直缩鳍躲在角落趴在缸底不肯动，也不吃饲料。怎么判断是正常应激还是感染生病？要关灯静养吗？';
const start=Date.now();
const control=new AbortController(),timer=setTimeout(()=>control.abort(),76000);
try{
const response=await fetch('http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream',{
 method:'POST',headers:{'content-type':'application/json',origin:'http://127.0.0.1:3000'},
 body:JSON.stringify({question,history:[]}),signal:control.signal});
const text=await response.text();
const events=text.split(/\r?\n\r?\n/gu).flatMap(chunk=>{
 const type=chunk.match(/^event:\s*(\w+)/mu)?.[1],data=chunk.match(/^data:\s*(.+)/mu)?.[1];
 if(!type||!data)return[];try{return[{type,data:JSON.parse(data)}]}catch{return[]}
});
const result=events.find(e=>e.type==='result');
const parsed=assistantAskOutputSchema.safeParse(result?.data);
console.log('AQUA_REAL_NEW_FISH_SHOT',JSON.stringify({
 http:response.status,ms:Date.now()-start,accepted:parsed.success,
 answer:parsed.success?parsed.data.answer:null,
 sources:parsed.success?parsed.data.sources.map(x=>({id:x.id,url:x.url})):[],
 branches:parsed.success?parsed.data.conditionalGuidance?.branches.map(x=>x.observation):[],
 stages:events.filter(x=>x.type==='progress'||x.type==='error').map(x=>x.data),
}));
}finally{clearTimeout(timer)}
