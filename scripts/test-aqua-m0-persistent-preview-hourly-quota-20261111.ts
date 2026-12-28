/** Verify persistent local bridge quota resets after one hour; no real model. */
import assert from 'node:assert/strict';
import express from 'express';
import {mountAquaV2CarePreviewBridge} from './aqua-v2-legacy-preview-sse';
import type {AquaV2ShadowEvent,AquaV2ShadowInput} from '../apps/api/src/aquarium-qa-v2-shadow';
const app=express();
let now=10_000_000,started=0;
const runner=async function*(_input:AquaV2ShadowInput):AsyncGenerator<AquaV2ShadowEvent>{
 started++;
 yield{type:'stage',stage:'retrieving'};
 yield{type:'sources',sources:[]};
 yield{type:'result',mode:'general_unverified',text:'结论：这是测试用的本地临时协议响应，不代表任何科学判断。',citedSourceIds:[]};
};
mountAquaV2CarePreviewBridge(app,{enabled:true,runner,maxRequests:2,now:()=>now});
const server=app.listen(0,'127.0.0.1');
await new Promise<void>(ok=>server.once('listening',ok));
try{
 const address=server.address();assert.ok(address&&typeof address!=='string');
 const url='http://127.0.0.1:'+address.port+'/api/v1/aquarium-qa/ask/stream';
 const send=()=>fetch(url,{method:'POST',headers:{'content-type':'application/json',origin:'http://127.0.0.1:3000'},body:JSON.stringify({question:'孔雀鱼怎么辨公母？',history:[]})});
 for(let n=1;n<=2;n++){
  const response=await send();assert.equal(response.status,200);
  assert.match(await response.text(),/event: result/);
 }
 const blocked=await send();assert.equal(blocked.status,429);
 assert.equal(blocked.headers.get('Retry-After'),'3600');
 assert.equal(started,2,'blocked request must not run the model');
 now+=60*60*1000+1;
 const fresh=await send();assert.equal(fresh.status,200);
 assert.match(await fresh.text(),/event: result/);
 assert.equal(started,3,'one-hour refresh must restore normal Q&A without process restart');
 const next=await send();assert.equal(next.status,200);
 assert.equal((await send()).status,429);
 console.log('AQUA_PERSISTENT_3135_HOURLY_QUOTA_RESET_PASS',JSON.stringify({initial:2,blocked:429,retrySeconds:3600,afterWindow:2,modelCalls:4}));
}finally{
 server.closeAllConnections();
 await new Promise<void>(ok=>server.close(()=>ok()));
}
