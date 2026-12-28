import assert from 'node:assert/strict';
import express from 'express';
import {aquariumQaRouter} from '../apps/api/src/routes/aquarium-qa';
import {apiErrorHandler} from '../apps/api/src/http';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';

const app=express();
app.use(express.json());
app.use('/api/v1',aquariumQaRouter);
app.use(apiErrorHandler);
const server=app.listen(0,'127.0.0.1');
await new Promise<void>(resolve=>server.once('listening',resolve));
const address=server.address();assert.ok(address && typeof address!=='string');
const url='http://127.0.0.1:'+address.port+'/api/v1/aquarium-qa/ask/stream';
try{
 const questions=[
  '鱼缸现在水有点浑，但鱼正常，我没有测试剂怎么办？',
  '鱼缸有点浑，但是鱼呼吸正常，过滤也正常，没买水质测试剂，现在怎么处理？',
 ];
 for(const question of questions){
  const t=Date.now();
  const response=await fetch(url,{method:'POST',
   headers:{'content-type':'application/json',accept:'text/event-stream'},
   body:JSON.stringify({question,history:[]}),signal:AbortSignal.timeout(6000)});
  assert.equal(response.status,200);
  const raw=await response.text();
  const resultLine=raw.match(/event: result\ndata: ([^\n]+)/);
  assert.ok(resultLine,'SSE must end with an actual result');
  const result=assistantAskOutputSchema.parse(JSON.parse(resultLine![1]));
  assert.equal(result.answerMode,null);
  assert.equal(result.risk,'low');
  assert.deepEqual(result.sources,[]);
  assert.deepEqual(result.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
  assert.match(result.answer,/没有测试剂|没有水质测试剂/u);
  assert.match(result.answer,/过滤正常出水/u);
  assert.match(result.answer,/残饵/u);
  const stages=[...raw.matchAll(/event: progress\ndata: \{"stage":"([^"]+)"\}/g)].map(x=>x[1]);
  assert.deepEqual(stages,['intake','knowledge','answer']);
  assert.match(raw,/event: knowledge_summary\ndata: \{"matchedCount":\d+,"answerableFromKnowledge":false/);
  console.log(JSON.stringify({question,elapsedMs:Date.now()-t,stages,mode:result.answerMode,
   sources:result.sources.length,summary:'source unapproved; conservative first action',status:'PASSED'}));
 }
 console.log('AQUA_M0_09_REAL_EXPRESS_SSE_PASS');
}finally{await new Promise<void>((resolve,reject)=>server.close(e=>e?reject(e):resolve()))}
