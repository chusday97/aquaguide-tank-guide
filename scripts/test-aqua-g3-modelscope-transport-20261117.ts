/** No external request: a WHATWG fetch transport rejection from the
 * ModelScope boundary MUST be named, not mistaken for a programmer fault.
 */
import assert from 'node:assert/strict';
import {callAquaModelScope}
 from '../apps/api/src/aquarium-qa-modelscope-provider';
const oldToken=process.env.AQUA_MODELSCOPE_TOKEN;
const oldProvider=process.env.AQUA_G3_ANSWER_PROVIDER;
try{
 process.env.AQUA_MODELSCOPE_TOKEN='test-token-never-sent';
 process.env.AQUA_G3_ANSWER_PROVIDER='modelscope';
 let attempts=0;
 await assert.rejects(async()=>callAquaModelScope([
  {role:'system',content:'AQUA_G3_DOC_FUSED test transport'},
  {role:'user',content:JSON.stringify({candidates:[]})}
 ],undefined,{fetcher:(async()=>{
  attempts++;throw new TypeError('fetch failed');
 }) as typeof fetch}),/AQUA_MODELSCOPE_TRANSPORT_FAILURE/u);
 assert.equal(attempts,1);
 console.log('AQUA_G3_MODELSCOPE_TRANSPORT_NAMED_FAIL_CLOSED_PASS');
}finally{
 if(oldToken===undefined)delete process.env.AQUA_MODELSCOPE_TOKEN;
 else process.env.AQUA_MODELSCOPE_TOKEN=oldToken;
 if(oldProvider===undefined)delete process.env.AQUA_G3_ANSWER_PROVIDER;
 else process.env.AQUA_G3_ANSWER_PROVIDER=oldProvider;
}
