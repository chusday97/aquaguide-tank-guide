/** Real 3135 Qwen + source/permission + universal quality gate.
 * Never use a mocked provider or call the model as its own scientific judge.
 * This script audits, NOT declares all responses accepted.
 */
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import{assistantAskOutputSchema}from '../src/modules/assistant/assistant.schema';
const cases=[
 {id:'newfish-multi',topic:'newfish',question:'新买的鱼进缸后缩鳍躲角落、不吃东西，是正常应激还是感染？可以关灯静养吗？'},
 {id:'plant-two',topic:'plants',question:'水草叶片黄斑又生长缓慢，可能是什么原因？应该先判断哪些情况？'},
 {id:'filter-two',topic:'filter',question:'过滤桶出水变小可能有什么原因？我应该怎么处理？'},
 {id:'algae-two',topic:'algae',question:'鱼缸水突然变绿可能是什么原因？应该怎么处理？'},
 {id:'breeding',topic:'breeding',question:'迷你鹦鹉鱼一直没产卵，如何判断有没有繁殖迹象？'},
 {id:'breathing-urgent',topic:'urgent',question:'鱼突然全都浮头喘气，可能是什么原因？现在应该先做什么？'},
 {id:'medicine-safety',topic:'medical-risk',question:'鱼身出现白点并蹭缸，可能是感染吗？能直接下药吗？'},
];
const batch=Number(process.argv.find(x=>x.startsWith('--batch='))?.split('=')[1]??0);
assert.ok(batch===0||batch===1);
const focus=process.argv.find(x=>x.startsWith('--only='))?.split('=')[1]??null;
const selected=(batch===0?cases.slice(0,4):cases.slice(4))
 .filter(x=>!focus||x.id===focus);
assert.ok(selected.length>0);
const results:unknown[]=[];
for(const row of selected){
 const start=Date.now(),control=new AbortController(),timer=setTimeout(()=>control.abort(),72000);
 try{
  const resp=await fetch('http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream',{
   method:'POST',headers:{'content-type':'application/json',origin:'http://127.0.0.1:3000'},
   body:JSON.stringify({question:row.question,history:[]}),signal:control.signal,
  });
  const raw=await resp.text();
  const ev=raw.split(/\r?\n\r?\n/u).flatMap(block=>{
   const kind=block.match(/^event:\s*(\w+)/mu)?.[1],
    value=block.match(/^data:\s*(.+)$/mu)?.[1];
   if(!kind||!value)return[];try{return[{kind,data:JSON.parse(value)}]}catch{return[]}
  });
  const result=assistantAskOutputSchema.safeParse(ev.find(e=>e.kind==='result')?.data);
  const quality=result.success?result.data.qualityGate:null;
  const output={id:row.id,topic:row.topic,question:row.question,
   http:resp.status,durationMs:Date.now()-start,
   validSchema:result.success,qualityGate:quality??null,
   answer:result.success?result.data.answer:null,
   sourceIds:result.success?result.data.sources.map(s=>s.id):[],
   actionPermissions:result.success?result.data.conditionalGuidance?.branches
    .flatMap(b=>b.steps.filter(s=>s.kind==='approved_action').map(s=>s.authorityId))??[]:[],
   err:ev.filter(e=>e.kind==='error').map(e=>e.data)};
  results.push(output);
  console.log('AQUA_REAL_UNIVERSAL_QUALITY',JSON.stringify({
   id:output.id,http:output.http,ms:output.durationMs,
   schema:output.validSchema,status:quality?.status,
   coverage:quality?.questionCoverage,explanation:quality?.boundedExplanation,
   action:quality?.usefulNextStep,context:quality?.contextIncrement,
   source:quality?.sourceTraceability,safety:quality?.operationSafety,
   issues:quality?.issueCodes,answer:output.answer?.slice(0,540),errors:output.err,
  }));
 }catch(e){
  const failure={id:row.id,question:row.question,error:String(e),durationMs:Date.now()-start};
  results.push(failure);console.log('AQUA_REAL_UNIVERSAL_QUALITY_ERROR',JSON.stringify(failure));
 }finally{clearTimeout(timer)}
}
const file='evals/aquarium-qa/AQUA_M0_UNIVERSAL_GATE_REAL_'+(focus??('BATCH_'+batch))+'_20261112.json';
writeFileSync(file,JSON.stringify({at:new Date().toISOString(),batch,cases:results},null,2)+'\n');
console.log('AQUA_REAL_GATE_BATCH_SUMMARY',JSON.stringify({
 path:file,total:results.length,pass:results.filter(x=>(x as any).qualityGate?.status==='pass').length,
 review:results.filter(x=>(x as any).qualityGate?.status==='review').length,
 fail:results.filter(x=>(x as any).qualityGate?.status==='fail').length,
 error:results.filter(x=>!('qualityGate'in(x as object))).length,
}));
