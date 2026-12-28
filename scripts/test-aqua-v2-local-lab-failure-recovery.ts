/**
 * Actual Chromium -> localhost Express -> genuine SSE adapter -> browser UI.
 * The runner is intentionally fault-injected, NOT a model answer-quality test.
 * No model, external network, DB or production route used.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2LocalLabApp} from './serve-aqua-v2-local-lab';
import type {AquaV2ShadowInput,AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';

let calls=0;
const requests:AquaV2ShadowInput[]=[];
const phrase='红绿灯鱼为什么要成群活动？';
const accepted='**根据资料**，红绿灯鱼的群游行为需要结合鱼群数量与实际环境评估。';
const offlineRunner=async function*(input:AquaV2ShadowInput):AsyncGenerator<AquaV2ShadowEvent>{
 calls++;
 requests.push(input);
 yield {type:'stage',stage:'retrieving'};
 if(calls===1){
  yield {type:'stage',stage:'generating'};
  yield {type:'token',text:'未经完成校验的部分草稿，不得作为正式回答！'};
  throw new Error('SIMULATED_UPSTREAM_INTERRUPTION');
 }
 if(calls===3){
  yield {type:'stage',stage:'generating'};
  yield {type:'token',text:'被用户取消的部分草稿，不应进入最终答案。'};
  await new Promise(resolve=>setTimeout(resolve,4500));
  yield {type:'result',mode:'general_unverified',text:'这段模拟回答已被取消',citedSourceIds:[]};
  return;
 }
 yield {type:'stage',stage:'reviewing_response'};
 yield {type:'token',text:accepted};
 yield {type:'result',mode:'retrieved_context_plus_general',text:accepted,citedSourceIds:[]};
};
const app=createAquaV2LocalLabApp({
 enableExternalSearch:false,
 enableUnreviewedCarePilot:false,
 offlineRunnerForTesting:offlineRunner,
});
const server=app.listen(0,'127.0.0.1');
await new Promise<void>(r=>server.once('listening',r));
const address=server.address();
assert.ok(address&&typeof address!=='string');
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const pageErrors:string[]=[];
 page.on('pageerror',e=>pageErrors.push(e.message));
 await page.goto('http://127.0.0.1:'+address.port);
 await page.locator('#question').fill(phrase);
 await page.locator('#send').click();

 // A real SSE error is returned after a fragment. It is NOT a complete answer.
 await page.locator('#status.error').waitFor({timeout:10000});
 assert.match(await page.locator('.turn').first().locator('.answer-text').innerText(),/本次回答未完成/u);
 assert.doesNotMatch(await page.locator('.turn').first().locator('.answer-text').innerText(),
  /未经完成校验的部分草稿/u,'partial/error payload cannot masquerade as a final answer');
 assert.equal(await page.locator('#question').inputValue(),phrase,'user input must be restored to retry');
 assert.equal(await page.locator('.turn').first().locator('.copy').isVisible(),false);
 assert.equal(await page.locator('#send').isEnabled(),true);

 // Retrying a failed turn must NOT pollute history.
 await page.locator('#send').click();
 await page.waitForFunction(()=>document.getElementById('status')?.textContent==='回答已完成',{timeout:10000});
 assert.equal(await page.locator('.turn').nth(1).locator('[data-answer-text]').innerText(),accepted.replaceAll('**',''));
 assert.deepEqual(requests.slice(0,2).map(r=>r.history?.length??0),[0,0]);

 // A deliberately stalled generation must offer user cancellation.
 await page.locator('#question').fill('它们的群游行为需要怎么观察？');
 await page.locator('#send').click();
 await page.locator('#cancel').waitFor({state:'visible',timeout:10000});
 await page.locator('#cancel').click();
 await page.locator('#status.error').waitFor({timeout:10000});
 assert.match(await page.locator('#status').innerText(),/已取消/u);
 assert.equal(await page.locator('#question').inputValue(),'它们的群游行为需要怎么观察？');
 assert.doesNotMatch(await page.locator('.turn').nth(2).locator('[data-answer-text]').innerText(),/被用户取消的部分草稿/u);
 assert.equal(await page.locator('#send').isEnabled(),true);

 // After cancellation, a subsequent response must have only the one completed turn.
 await page.locator('#send').click();
 await page.waitForFunction(()=>document.getElementById('status')?.textContent==='回答已完成',{timeout:10000});
 assert.equal(requests[2].history?.length,2);
 assert.equal(requests[3].history?.length,2);
 assert.deepEqual(pageErrors,[]);
 console.log('AQUA_V2_REAL_BROWSER_FAILURE_RETRY_CANCEL_PASS',JSON.stringify({
  realHttpSse:true,failuresInjected:2,initialFailureHistory:0,
  retryHistory:0,cancelHistory:2,retryAfterCancelHistory:2,
  testedWidth:390,actualModelCalls:0,productionRouteUntouched:true,
 }));
}finally{
 await browser.close();
 await new Promise<void>((resolve,reject)=>server.close(err=>err?reject(err):resolve()));
}
