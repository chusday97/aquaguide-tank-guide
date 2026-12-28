import assert from 'node:assert/strict';
import express from 'express';
import {mountAquaV2CarePreviewBridge,classifyAquaPreviewFailure} from './aqua-v2-legacy-preview-sse';
import type {AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';
assert.deepEqual(classifyAquaPreviewFailure(new Error('V2_SHADOW_answer_contract_invalid')),
 {failureClass:'runner_contract',failureCode:'answer_contract_invalid'});
assert.deepEqual(classifyAquaPreviewFailure(new DOMException('secret question about illness','TimeoutError')),
 {failureClass:'model_timeout',failureCode:'TimeoutError'});
assert.deepEqual(classifyAquaPreviewFailure(Object.assign(new Error('secret source text'),{name:'ZodError'})),
 {failureClass:'adapter_validation',failureCode:'OUTPUT_SCHEMA_INVALID'});
assert.deepEqual(classifyAquaPreviewFailure(new Error('token123 secret')),
 {failureClass:'unknown',failureCode:'UNCLASSIFIED_LOCAL_BRIDGE_FAILURE'});
const app=express();
let diagnostic:any,logs:string[]=[];
const old=console.error;
const runner=async function*():AsyncGenerator<AquaV2ShadowEvent>{
 yield{type:'stage',stage:'retrieving'};
 yield{type:'stage',stage:'generating'};
 throw new Error('V2_SHADOW_answer_contract_invalid');
};
mountAquaV2CarePreviewBridge(app,{
 enabled:true,runner,onPreviewFailure:detail=>diagnostic=detail,maxRequests:3
});
const listener=app.listen(0,'127.0.0.1');
await new Promise<void>(resolve=>listener.once('listening',resolve));
try{
 console.error=(...args)=>logs.push(args.join(' '));
 const address=listener.address();assert.ok(address&&typeof address!=='string');
 const response=await fetch('http://127.0.0.1:'+address.port+'/api/v1/aquarium-qa/ask/stream',{
  method:'POST',headers:{'content-type':'application/json',origin:'http://127.0.0.1:3000'},
  body:JSON.stringify({question:'Private-user-aquarium-question-secret',history:[]}),
 });
 assert.equal(response.status,200);
 const body=await response.text();
 assert.match(body,/event: error/u);assert.match(body,/V2_PREVIEW_FAILED/u);
 assert.ok(!body.includes('answer_contract_invalid'),'internal codes never reach user');
 assert.equal(diagnostic.failureClass,'runner_contract');
 assert.equal(diagnostic.failureCode,'answer_contract_invalid');
 assert.equal(diagnostic.lastStage,'answer');
 assert.equal(logs.length,1);assert.match(logs[0],/AQUA_3135_QA_FAILURE/u);
 assert.ok(!logs[0].includes('Private-user-aquarium-question-secret'));
 assert.ok(!logs[0].includes('token123'));
 console.log('AQUA_3135_SANITIZED_FIRST_DIVERGENCE_DIAGNOSTICS_PASS',
  JSON.stringify({class:diagnostic.failureClass,code:diagnostic.failureCode,stage:diagnostic.lastStage}));
}finally{
 console.error=old;
 listener.closeAllConnections();
 await new Promise<void>(resolve=>listener.close(()=>resolve()));
}
