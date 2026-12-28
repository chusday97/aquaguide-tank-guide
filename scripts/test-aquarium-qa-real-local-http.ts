import assert from 'node:assert/strict';
import express from 'express';
import {aquariumQaRouter} from '../apps/api/src/routes/aquarium-qa';
import {apiErrorHandler} from '../apps/api/src/http';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';

// Actual Express QA routes and real answer service, over loopback HTTP.
// Only questions served by CURRENT local Guide source rails; no live model,
// external evidence provider, Production database or paid remote requests.
const app=express();
app.use(express.json());
app.use('/api/v1',aquariumQaRouter);
app.use(apiErrorHandler);
const server=app.listen(0,'127.0.0.1');
await new Promise<void>(resolve=>server.once('listening',resolve));
const address=server.address();
assert.ok(address&&typeof address!=='string');
const base='http://127.0.0.1:'+address.port+'/api/v1/aquarium-qa/ask';
const post=async(route:'stream'|'json',body:unknown)=>fetch(base+(route==='stream'?'/stream':''),
 {method:'POST',headers:{'content-type':'application/json','accept':route==='stream'?'text/event-stream':'application/json'},
  body:JSON.stringify(body),signal:AbortSignal.timeout(12000)});
const parseSse=(raw:string)=>{
 const events:Array<{event:string;data:unknown}>=[];
 for(const item of raw.split('\n\n')){
  const type=item.split('\n').find(x=>x.startsWith('event: '))?.slice(7);
  const data=item.split('\n').find(x=>x.startsWith('data: '))?.slice(6);
  if(type&&data)events.push({event:type,data:JSON.parse(data)});
 }
 return events;
};
try{
 const question='新开的鱼缸需要养水多久';
 const first=await post('stream',{question,history:[],context:{aquariumSummary:'35升新缸',selectedSpeciesIds:[]}});
 assert.equal(first.status,200);
 assert.match(first.headers.get('content-type')??'',/text\/event-stream/);
 const sse=parseSse(await first.text());
 assert.deepEqual(sse.filter(x=>x.event==='result').length,1);
 const firstAnswer=assistantAskOutputSchema.parse(sse.find(x=>x.event==='result')?.data);
 assert.equal(firstAnswer.answerMode,'kb_answer');
 assert.match(firstAnswer.answer,/没有统一|固定天数/u);
 assert.ok(firstAnswer.grounding.canonicalUnitIds.every(id=>id.startsWith('care:care_03:')));
 assert.ok(sse.some(x=>x.event==='progress'));
 const follow='新缸养水几天可以下鱼';
 const second=await post('json',{
  question:follow,
  history:[{role:'user',content:question},{role:'assistant',content:firstAnswer.answer.slice(0,1200)}],
  context:{aquariumSummary:'35升新缸',selectedSpeciesIds:[]},
 });
 assert.equal(second.status,200);
 const json=await second.json() as {data:unknown};
 const next=assistantAskOutputSchema.parse(json.data);
 // The Care03 stocking-readiness follow-up is not independently signed.
 // Keep the preliminary answer useful, but never upgrade it to cited KB.
 assert.equal(next.answerMode,null,'stocking actions must remain unsigned until reviewed');
 assert.deepEqual(next.grounding.canonicalUnitIds,[],'unsigned stocking steps cannot borrow reviewed citations');
 assert.deepEqual(next.grounding.externalEvidenceIds,[]);
 assert.match(next.answer,/没有统一|固定天数/u);
 assert.match(next.answer,/氨和亚硝酸盐/u);
 assert.match(next.answer,/仍待逐条审核|不代表已经通过专业验收/u);
 assert.ok(next.suggestedActions.some(action=>action.type==='open_care'&&action.careGuideId==='care_03'));
 console.log('REAL_LOCAL_QA_HTTP=PASS reviewed initial Care03 KB; unsigned stocking-readiness follow-up with no invented citations; real SSE/progress/history; 0 paid model requests');
 // Bad requests must not consume the rate-limited model/retrieval budget.
 // All requests are to this isolated loopback app; 0 paid model calls.
 for(let i=0;i<23;i++){
  const bad=await post(i%2?'json':'stream',{question:''});
  assert.equal(bad.status,400,'bad input must fail before quota gate');
  const b=await bad.json() as {error?:{code?:string}};
  assert.equal(b.error?.code,'VALIDATION_ERROR');
 }
 // Only valid requests count; retain the protective 20/IP/hour ceiling.
 for(let i=0;i<18;i++){
  const r=await post(i%2?'json':'stream',{question:follow,history:[],
   context:{aquariumSummary:'',selectedSpeciesIds:[]}});
  assert.equal(r.status,200,'valid request '+i+' accepted despite earlier invalid attempts');
  await r.text();
 }
 const denied=await post('stream',{question:follow,history:[]});
 assert.equal(denied.status,429,'21st valid request remains rate limited');
 const retry=Number(denied.headers.get('Retry-After'));
 assert.ok(Number.isInteger(retry)&&retry>=1&&retry<=3600,'give honest retry time');
 const deniedData=await denied.json() as {error?:{code?:string}};
 assert.equal(deniedData.error?.code,'RATE_LIMITED');
 console.log('REAL_LOCAL_QA_RATE_GATE=PASS 23 invalid requests cost 0 quota; 20 valid same-IP requests allowed; 21st 429 with Retry-After='+retry+'s');
}finally{
 await new Promise<void>((resolve,reject)=>server.close(error=>error?reject(error):resolve()));
}
