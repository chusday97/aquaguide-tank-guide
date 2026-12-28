/** Offline user-visible local lab routing policy regression, with real HTTP health, NO model/web calls. */
import assert from 'node:assert/strict';
import {createAquaV2LocalLabApp,resolveAquaV2LocalLabPolicy} from './serve-aqua-v2-local-lab';

const defaults=resolveAquaV2LocalLabPolicy();
assert.equal(defaults.enableLlmWithSourceBoundBreeding,true,
 'local conversation lab must not silently serve canned answers to ordinary breeding questions');
assert.equal(defaults.enableUnreviewedCarePilot,false,
 'failed pending-Care research pilot must never be on by default');
assert.equal(defaults.enableExternalSearch,true,
 'external retrieval remains optional for knowledge gaps when loopback pilot is explicitly run');
const replay=resolveAquaV2LocalLabPolicy({
 enableLlmWithSourceBoundBreeding:false,
 enableUnreviewedCarePilot:true,
 enableExternalSearch:false,
});
assert.equal(replay.enableLlmWithSourceBoundBreeding,false,
 'historical deterministic browser replay stays explicitly available');
assert.equal(replay.enableUnreviewedCarePilot,true,
 'unreviewed Care research requires an explicit opt-in');
assert.equal(replay.enableExternalSearch,false,
 'offline QA must not turn on external search');
const app=createAquaV2LocalLabApp();
const server=app.listen(0,'127.0.0.1');
await new Promise<void>(r=>server.once('listening',r));
try{
 const address=server.address();
 assert.ok(address&&typeof address!=='string');
 const response=await fetch('http://127.0.0.1:'+address.port+'/health');
 const health=await response.json() as {publicRoute?:boolean;policy?:typeof defaults};
 assert.equal(health.publicRoute,false);
 assert.deepEqual(health.policy,defaults,
  'actual loopback app must use the same audited default policy');
}finally{
 await new Promise<void>((res,rej)=>server.close(e=>e?rej(e):res()));
}
const actualOllamaLab=createAquaV2LocalLabApp({localOllama:{maxModelCalls:1}});
const ollamaServer=actualOllamaLab.listen(0,'127.0.0.1');
await new Promise<void>(resolve=>ollamaServer.once('listening',resolve));
try{
 const addr=ollamaServer.address();
 assert.ok(addr&&typeof addr!=='string');
 const h=await (await fetch('http://127.0.0.1:'+addr.port+'/health')).json() as {
  provider:string;model:string;modelCalls:number;
  policy:typeof defaults;
 };
 assert.equal(h.provider,'ollama_loopback');
 assert.equal(h.model,'qwen3.5:9b');
 assert.equal(h.modelCalls,0,'health must not invoke provider');
 assert.equal(h.policy.enableExternalSearch,false,
  'actual offline local Ollama runner must not advertise external search');
 assert.equal(h.policy.enableUnreviewedCarePilot,false);
}finally{
 await new Promise<void>((resolve,reject)=>ollamaServer.close(e=>e?reject(e):resolve()));
}
console.log('AQUA_V2_LOCAL_LAB_DEFAULT_MODEL_FIRST_NO_PENDING_CARE_POLICY_PASS');
