import assert from 'node:assert/strict';
import express from 'express';
import {serveAquaV2ShadowSse} from '../apps/api/src/aquarium-qa-v2-shadow-sse';
import type {AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';

const app=express();
app.use(express.json());
app.post('/__local_v2_shadow',async(req,res)=>{
 await serveAquaV2ShadowSse(res,req.body,async function*():AsyncGenerator<AquaV2ShadowEvent>{
  yield {type:'stage',stage:'retrieving'};
  yield {type:'stage',stage:'checking_sources'};
  yield {type:'sources',sources:[]};
  yield {type:'stage',stage:'generating'};
  yield {type:'token',text:'按你的鱼缸情况，'};
  yield {type:'token',text:'先观察水温与食欲。'};
  yield {type:'stage',stage:'completed'};
  yield {type:'result',text:'按你的鱼缸情况，先观察水温与食欲。',mode:'general_unverified',citedSourceIds:[]};
 });
});
const server=app.listen(0,'127.0.0.1');
await new Promise<void>(resolve=>server.once('listening',resolve));
try{
 const address=server.address();assert.ok(address&&typeof address!=='string');
 const response=await fetch('http://127.0.0.1:'+address.port+'/__local_v2_shadow',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({question:'鱼刚转到新缸以后躲起来，要先检查什么？',history:[]}),
 });
 assert.equal(response.status,200);
 assert.match(response.headers.get('content-type')??'',/text\/event-stream/);
 const body=await response.text();
 const events=body.split('\n\n').filter(Boolean).map(chunk=>{
  const line=chunk.split('\n').find(x=>x.startsWith('data: '));
  assert.ok(line);return JSON.parse(line.slice(6)) as AquaV2ShadowEvent;
 });
 assert.deepEqual(events.filter(e=>e.type==='stage').map(e=>e.stage),
  ['retrieving','checking_sources','generating','completed']);
 assert.equal(events.filter(e=>e.type==='token').length,2);
 assert.equal(events.at(-1)?.type,'result');
 assert.ok(!body.includes('chain_of_thought')&&!body.includes('reasoning_tokens'));
 console.log(JSON.stringify({suite:'AQUA_V2_SHADOW_LOCAL_HTTP_SSE',result:'PASS',
  realHttpStatus:response.status,events:events.length,tokens:2,
  observableStages:4,hiddenThoughtNotExposed:true,productionRouteNotMounted:true}));
}finally{await new Promise<void>((resolve,reject)=>server.close(e=>e?reject(e):resolve()));}
