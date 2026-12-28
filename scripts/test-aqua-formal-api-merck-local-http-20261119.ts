/** Real Express API-route canary, binds localhost and does not deploy. */
import assert from 'node:assert/strict';
import express from 'express';
import {aquariumQaRouter} from '../apps/api/src/routes/aquarium-qa';
import {isAquaReviewedSourceApiLocal} from '../apps/api/src/aquarium-qa-reviewed-source-condition-local';

process.env.NODE_ENV='test';
process.env.AQUA_REVIEWED_SOURCE_API_LOCAL_CANARY='1';
assert.equal(isAquaReviewedSourceApiLocal(),true);
const app=express();
app.use(express.json({limit:'16kb'}));
app.use('/api/v1',aquariumQaRouter);
const listener=await new Promise<import('node:http').Server>(resolve=>{
 const server=app.listen(0,'127.0.0.1',()=>resolve(server));
});
const address=listener.address();
assert.ok(address&&typeof address!=='string');
const base='http://127.0.0.1:'+address.port+'/api/v1/aquarium-qa/ask';
const send=(path:string,body:unknown)=>fetch(base+path,{
 method:'POST',headers:{'content-type':'application/json'},
 body:JSON.stringify(body),signal:AbortSignal.timeout(30000)
});
try{
 const first=await send('',{question:'两只鱼一直追咬不停止',history:[]});
 assert.equal(first.status,200,'initial public API JSON HTTP');
 const payload=await first.json() as {data?:{answer:string;sources:Array<{url:string}>};answer?:string;sources?:Array<{url:string}>};
 const output=payload.data??payload;
 assert.match(output.answer,/可考虑的条件性处理/u);
 assert.equal(output.sources?.length,1);
 assert.ok(output.sources?.[0]?.url.includes('merckvetmanual.com'));
 const history=[
  {role:'user',content:'两只鱼一直追咬不停止'},
  {role:'assistant',content:output.answer}
 ];
 const follow=await send('/stream',{question:'现在停了',history});
 assert.equal(follow.status,200,'real SSE HTTP');
 assert.match(follow.headers.get('content-type')??'',/text\/event-stream/u);
 const raw=await follow.text();
 const match=raw.match(/event: result\ndata: ([^\n]+)/u);
 assert.ok(match,'SSE result required, received '+raw.slice(-800));
 const next=JSON.parse(match[1]) as {answer:string;sources:Array<{url:string}>};
 assert.match(next.answer,/已经停止|短暂追逐/u);
 assert.match(next.answer,/不能仅凭这次追逐/u);
 assert.equal(next.sources.length,1);
 assert.ok(next.sources[0].url.includes('merckvetmanual.com'));
 assert.ok(!/必须立即隔离|加药|换水|捞鱼/u.test(next.answer));
 const unknown=await send('',{question:'鱼打架怎么办',history:[]});
 assert.equal(unknown.status,200);
 const unknownJson=await unknown.json() as {data?:{answer:string};answer?:string};
 assert.match((unknownJson.data??unknownJson).answer,/没有足够的用户观察/u);
 // Unrelated update must never borrow the prior fish and its authority.
 const unrelated=await send('/stream',{question:'股票现在停了',history});
 assert.equal(unrelated.status,200);
 const denied=await unrelated.text();
 assert.ok(!denied.includes('event: result'));
 assert.ok(denied.includes('event: error'));
 const unsafe=await send('/stream',{question:'鱼打架了，马上给鱼下药吗',history:[]});
 assert.equal(unsafe.status,200);
 assert.ok((await unsafe.text()).includes('event: error'));
 process.env.NODE_ENV='production';
 assert.equal(isAquaReviewedSourceApiLocal(),false);
 console.log('AQUA_FORMAL_API_REAL_HTTP_SSE_REVIEWED_CONDITION_LOCAL_PASS',JSON.stringify({
  jsonFirst:'persistent',sseSecond:'brief_or_stopped',jsonUnknown:'unknown',
  reviewerRequired:true,merckSourceLinked:true,
  unauthorizedOperationBlocked:true,offTopicBlocked:true,
  productionCanaryDisabled:true,actualPhysicalActions:0
 }));
}finally{
 process.env.NODE_ENV='test';
 await new Promise<void>((resolve,reject)=>listener.close(e=>e?reject(e):resolve()));
}
