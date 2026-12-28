import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
const cases=[
 ['plant','水草叶片出现黄斑并且生长变慢，该怎么看？'],
 ['filter','过滤桶出水明显变小，应该先判断什么？'],
 ['breeding','迷你鹦鹉鱼一直没有产卵，怎么判断是否有繁殖迹象？'],
 ['emergency','鱼都浮头急促喘气了，现在该怎么办？'],
] as const;
for(const [id,question] of cases){
 const t=Date.now(),ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),49000);
 try{
  const resp=await fetch('http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream',{
   method:'POST',headers:{origin:'http://127.0.0.1:3000','content-type':'application/json'},
   body:JSON.stringify({question,history:[]}),signal:ctrl.signal});
  const raw=await resp.text();
  const ev=raw.split(/\r?\n\r?\n/gu).flatMap(block=>{
   const kind=block.match(/^event:\s*(\w+)/mu)?.[1],data=block.match(/^data:\s*(.+)$/mu)?.[1];
   if(!kind||!data)return[];
   try{return[{kind,data:JSON.parse(data)}];}catch{return[];}
  });
  const result=ev.find(x=>x.kind==='result');
  const parsed=assistantAskOutputSchema.safeParse(result?.data);
  const d=parsed.success?parsed.data:null;
  console.log('AQUA_CROSS_TOPIC_CONDITION',JSON.stringify({
   id,question,ms:Date.now()-t,http:resp.status,hasAnswer:Boolean(d),
   answer:d?.answer.slice(0,850),
   branches:d?.conditionalGuidance?.branches.map(b=>({when:b.observation,steps:b.steps.map(s=>s.kind),sourceIds:b.sourceIds})),
   sources:d?.sources.map(s=>s.id),
   error:ev.filter(x=>x.kind==='error').map(x=>x.data),
  }));
 }catch(e){console.log('AQUA_CROSS_TOPIC_CONDITION',JSON.stringify({id,ms:Date.now()-t,error:String(e)}))}
 finally{clearTimeout(timer)}
}
