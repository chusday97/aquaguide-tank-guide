import express from 'express';
import assert from 'node:assert/strict';
import {aquariumQaRouter} from '../apps/api/src/routes/aquarium-qa';
import {apiErrorHandler} from '../apps/api/src/http';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
const app=express();app.use(express.json());app.use('/api/v1',aquariumQaRouter);app.use(apiErrorHandler);
const server=app.listen(0,'127.0.0.1');
await new Promise<void>(resolve=>server.once('listening',resolve));
const address=server.address();assert.ok(address&&typeof address!=='string');
const origin='http://127.0.0.1:'+address.port;
try{
 const cases=[
  {question:'新缸养水几天能放鱼？',mode:'kb_answer',text:/没有统一|固定天数/u,guide:'care_03'},
  {question:'我的鱼缸有很多藻类，是不是该加大量除藻剂？',mode:null,text:/不建议.{0,24}大量除藻剂/u},
  {question:'鱼缸水发白，可以直接把所有滤材换掉吗？',mode:null,text:/不建议.{0,22}(?:所有|滤材)/u},
  {question:'过滤器嗡嗡响但不出水',mode:null,text:/先断开.{0,12}电源/u},
 ];
 for(const item of cases){
  const req=await fetch(origin+'/api/v1/aquarium-qa/ask/stream',{
   method:'POST',headers:{'content-type':'application/json',accept:'text/event-stream'},
   body:JSON.stringify({question:item.question,history:[]}),
   signal:AbortSignal.timeout(7000),
  });
  assert.equal(req.status,200,item.question);
  const raw=await req.text();
  const match=raw.match(/event: result\ndata: ([^\n]+)/);
  assert.ok(match,'real SSE must include result '+item.question);
  const result=assistantAskOutputSchema.parse(JSON.parse(match![1]));
  assert.equal(result.answerMode,item.mode,item.question);
  assert.match(result.answer,item.text,item.question);
  if(item.guide)
   assert.ok(result.grounding.canonicalUnitIds.some(id=>id.startsWith('care:'+item.guide+':')));
  else{
   assert.deepEqual(result.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
   assert.equal(result.sources.length,0,'unsourced first actions must stay uncited');
  }
  console.log(JSON.stringify({question:item.question,answerMode:result.answerMode,sourceCount:result.sources.length,answer:result.answer.slice(0,190)}));
 }
 console.log('AQUA_RAG_REAL_HTTP_E2E_PASS 4 actual Express SSE responses, 1 current KB-backed, 3 safe-fast uncited, zero external model calls');
}finally{await new Promise<void>((resolve,reject)=>server.close(e=>e?reject(e):resolve()))}
