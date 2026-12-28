/** LOCAL no-network integration and adversarial regression for a real
 * species-based temperature/equipment husbandry question.
 * Explicitly no per-species answers or externally fetched documents.
 */
import assert from 'node:assert/strict';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {buildReviewedTemperatureEquipmentDecision as decide} from './aqua-rag-m0-reviewed-temperature-equipment-decision';
import {findUnauthorizedOpenTaskActions} from './aqua-rag-m0-open-task-authority';

Object.assign(process.env,{
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',
 AQUA_M0_FOCUS_COVERAGE_PILOT:'1',
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_DYNAMIC_PUBLISHER_CANARY:'0',
 AQUA_G3_ANSWER_PROVIDER:'modelscope'
});
const positive=[
 ['孔雀鱼需要加热棒吗','18–28℃','species:sp_0436:environment'],
 ['红草尾孔雀鱼要不要加热棒？','22–28℃','species:sp_0143:environment'],
 ['斑马鱼需要恒温设备吗','18–24℃','species:sp_0435:environment'],
 ['红绿灯鱼要不要加热棒？','20–26℃','species:sp_0431:environment'],
] as const;
const negative=[
 '鱼缸需要加热棒吗',
 '孔雀鱼和斑马鱼都需要加热棒吗',
 '孔雀鱼的加热棒漏电了，要不要拔电源？',
 '孔雀鱼的加热棒要安装到哪里？',
 '红草尾孔雀鱼和普通孔雀鱼需要恒温棒吗',
 '盆栽绿萝需要加热棒吗'
];
for(const question of negative)
 assert.equal(decide(question),null,'Unknown/ambiguous/unsafe fact must NOT get heater decision: '+question);
for(const [question,range,id] of positive){
 const d=decide(question);
 assert.ok(d,question);
 assert.equal(d.sourceId,id);
 assert.ok(d.text.includes(range));
 assert.ok(d.text.includes('实际水温'));
 assert.ok(!d.text.includes('观察当前室温下鱼群游动姿态'));
 assert.equal(findUnauthorizedOpenTaskActions(d.text).length,0,
  'No unreviewed physical/electrical action proposal may pass');
 assert.ok(d.source.registrySourceIds?.length);
}
let generated=0;
const traces:Array<{stage:string;detail?:unknown}>=[];
const app=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:false,maxPreviewRequests:8,
 runner:createAquaM0TypedRunner({
  generate:async()=>{generated++;throw Error('NO_MODEL_REQUIRED_FOR_REVIEWED_FIELD');},
  onTrace:t=>traces.push(t)
 })
});
const server=app.app.listen(0,'127.0.0.1');
await new Promise<void>((resolve,reject)=>{
 server.once('listening',resolve);server.once('error',reject);
});
const address=server.address();
if(!address||typeof address==='string')throw Error('NO_SERVER_PORT');
const results=[];
try{
 for(const [question,range,id] of positive){
  const offset=traces.length,start=Date.now();
  const response=await fetch('http://127.0.0.1:'+address.port+'/api/v1/aquarium-qa/ask/stream',{
   method:'POST',headers:{'content-type':'application/json','accept':'text/event-stream'},
   body:JSON.stringify({question,history:[]}),signal:AbortSignal.timeout(12000)
  });
  assert.equal(response.status,200);
  const body=await response.text();
  const events=new Map<string,unknown>();
  for(const part of body.split(/\r?\n\r?\n/u)){
   const event=part.match(/^event: ([a-z_]+)/mu)?.[1];
   const raw=part.match(/^data: (.+)$/mu)?.[1];
   if(event&&raw){try{events.set(event,JSON.parse(raw));}catch{}}
  }
  const result=events.get('result') as
   {answer?:string;qualityGate?:{status?:string;issueCodes?:string[]};
    sources?:Array<{url:string;id:string}>}|undefined;
  const answer=result?.answer??'';
  const sources=result?.sources??[];
  const stage=traces.slice(offset).find(t=>t.stage==='reviewed_species_temperature_need_resolution');
  assert.ok(stage,'Reviewed-source fast path must execute');
  assert.ok(answer.includes('不一定需要'),answer);
  assert.ok(answer.includes(range),answer);
  assert.ok(answer.includes('缸水'));
  assert.ok(answer.includes('[S1]'));
  assert.ok(sources.length>0,'Real SSE must preserve source link');
  assert.ok(sources[0]?.url?.startsWith('https://'));
  assert.equal(events.has('error'),false);
  assert.equal(generated,0,'No new Writer or Reviewer model calls for reviewed field');
  results.push({
   question,elapsedMs:Date.now()-start,
   sourceId:id,sourceUrl:sources[0]?.url,
   qualityGate:result?.qualityGate?.status,
   issueCodes:result?.qualityGate?.issueCodes??[],
   correctRange:answer.includes(range),
   noModelCalls:generated===0
  });
 }
 // Regression: a completely new husbandry FACT must override seven rounds of
 // old fish-symptom dialogue; assistant prose is never recycled as evidence.
 const history=[
  {role:'user',content:'鱼缸里鱼鳍有些异常，应该怎么判断？'},
  {role:'assistant',content:'PARTIAL：目前不确定具体病因。'},
  {role:'user',content:'补充：尾鳍边缘有些发白。'},
  {role:'assistant',content:'可以记录颜色变化，目前不能诊断。'},
  {role:'user',content:'它晚上游动得比较慢。'},
  {role:'assistant',content:'这个描述不足以单独判断鱼病。'},
  {role:'user',content:'我已经观察了几个小时，活动似乎正常。'},
  {role:'assistant',content:'继续观察鱼的状态和水质。'}
 ] as const;
 const before=traces.length;
 const response=await fetch('http://127.0.0.1:'+address.port+'/api/v1/aquarium-qa/ask/stream',{
  method:'POST',headers:{'content-type':'application/json','accept':'text/event-stream'},
  body:JSON.stringify({question:'孔雀鱼需要加热棒吗',history}),
  signal:AbortSignal.timeout(12000)
 });
 assert.equal(response.status,200);
 const eventText=await response.text();
 const resultRaw=eventText.split(/\r?\n\r?\n/u)
  .find(v=>/^event: result/mu.test(v))?.match(/^data: (.+)$/mu)?.[1];
 assert.ok(resultRaw,'History7 current question must end with a real result');
 const result=JSON.parse(resultRaw) as {answer:string;qualityGate?:{status:string};sources?:Array<{url:string}>};
 assert.ok(result.answer.includes('不一定需要'),result.answer);
 assert.ok(result.answer.includes('18–28℃'),result.answer);
 assert.ok(result.answer.includes('实际水温'),result.answer);
 assert.ok(!result.answer.includes('病因'),result.answer);
 assert.equal(result.qualityGate?.status,'pass');
 assert.ok(result.sources?.[0]?.url.includes('fishbase'));
 assert.ok(traces.slice(before).some(x=>x.stage==='reviewed_species_temperature_need_resolution'));
 assert.equal(generated,0,'Old diagnostic context must not cause needless Qwen models');
 console.log('AQUA_REVIEWED_TEMPERATURE_NEED_WITH_SEVEN_DIAGNOSTIC_TURNS_PASS',{
  modelCalls:generated,qa:result.qualityGate?.status,
  source:result.sources?.[0]?.url,scientificBoundariesMaintained:true
 });
 console.log('AQUA_REVIEWED_TEMPERATURE_NEED_REAL_EXPRESS_SSE',JSON.stringify(results));
}finally{
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await app.close();
}
