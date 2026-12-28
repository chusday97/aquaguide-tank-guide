/** Real local HTTP/SSE helpdesk acceptance; public project catalog only.
 * Uses actual preview adapter + production-shaped request payload. Never
 * fabricates a signed-in user or connects to private database records. */
import assert from 'node:assert/strict';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const previous=process.env.AQUA_PRODUCT_HELPDESK_CANARY;
process.env.AQUA_PRODUCT_HELPDESK_CANARY='1';
let modelCalls=0;
const runner=createAquaM0TypedRunner({generate:async()=>{
 modelCalls++;throw Error('model_not_required_for_app_helpdesk');
}});
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:false,maxPreviewRequests:5,runner});
const listener=preview.app.listen(0,'127.0.0.1');
try{
 await new Promise<void>((resolve,reject)=>{
  if(listener.listening)return resolve();
  listener.once('listening',()=>resolve());
  listener.once('error',reject);
 });
 const address=listener.address();assert.ok(address&&typeof address!=='string');
 const url='http://127.0.0.1:'+address.port+'/api/v1/aquarium-qa/ask/stream';
 const submit=async(question:string)=>{
  const res=await fetch(url,{method:'POST',
   headers:{'content-type':'application/json','accept':'text/event-stream'},
   body:JSON.stringify({question,history:[],userId:'forged-user-id',
    aquariumId:'forged-user-tank-id'})});
  const raw=await res.text();const map=new Map<string,any>();
  for(const piece of raw.split(/\r?\n\r?\n/gu)){
   const key=piece.match(/^event:\s*(\w+)/mu)?.[1];
   const body=piece.match(/^data:\s*(.*)$/mu)?.[1];
   if(key&&body)try{map.set(key,JSON.parse(body))}catch{}
  }
  assert.equal(res.status,200);
  assert.equal(map.has('error'),false);
  assert.equal(typeof map.get('result')?.answer,'string');
  return map.get('result') as {answer:string;qualityGate:{status:string;scope:string}};
 };
 const route=await submit('混养功能在哪个页面？');
 assert.match(route.answer,/\/compatibility/u);
 assert.equal(route.qualityGate.status,'pass','product navigation needs its OWN QA');
 const catalog=await submit('图鉴里有没有收录极火虾？');
 assert.match(catalog.answer,/sp_0001/u);
 assert.equal(catalog.qualityGate.status,'pass');
 const privateData=await submit('我的鱼缸里现在有几条鱼？');
 assert.match(privateData.answer,/不能直接查询或猜测/u);
 assert.doesNotMatch(privateData.answer,/已养.{0,12}\d+条|查询成功|已读取/u);
 assert.equal(privateData.qualityGate.status,'pass','correctly blocking forged identity is a PASS');
 assert.equal(modelCalls,0,'FAQ and private request must never incur model or DB read');
 console.log('AQUA_SMART_HELPDESK_REAL_LOCAL_HTTP_SSE_ROUTE_PUBLIC_DATA_AUTH_HOLD_PASS');
}finally{
 await new Promise<void>(resolve=>listener.close(()=>resolve()));
 await preview.close();
 if(previous===undefined)delete process.env.AQUA_PRODUCT_HELPDESK_CANARY;
 else process.env.AQUA_PRODUCT_HELPDESK_CANARY=previous;
}
