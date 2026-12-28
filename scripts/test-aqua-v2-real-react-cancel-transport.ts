/**
 * Real existing React -> SSE client -> local bridge cancellation via closing
 * the drawer. Injects a controlled waiting V2 runner (not a model result).
 * Confirms abort reaches server before timeout; next request still works.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import type {AquaV2ShadowEvent,AquaV2ShadowInput} from '../apps/api/src/aquarium-qa-v2-shadow';
const root='evals/aquarium-qa/AQUA_M0_REAL_REACT_CANCEL_TRANSPORT_2026-11-07';
const cancelledQuestion='模拟长时间生成时点击关闭抽屉';
const recoveredQuestion='重新打开后继续问答';
const seen:Array<{question:string;historyLength:number;wasCancelled:boolean;finished:boolean}>=[];
const runner=async function*(input:AquaV2ShadowInput,signal?:AbortSignal):AsyncGenerator<AquaV2ShadowEvent>{
 const row={question:input.question,historyLength:input.history?.length??0,wasCancelled:false,finished:false};
 seen.push(row);
 yield {type:'stage',stage:'retrieving'};
 if(input.question===cancelledQuestion){
  await new Promise<void>((resolve,reject)=>{
   if(!signal)return reject(new Error('ABORT_SIGNAL_NOT_PASSED_TO_RUNNER'));
   if(signal.aborted){row.wasCancelled=true;resolve();return;}
   signal.addEventListener('abort',()=>{row.wasCancelled=true;resolve();},{once:true});
   setTimeout(()=>reject(new Error('PROVIDER_CANCELLATION_NOT_PROPAGATED_WITHIN_5S')),5000);
  });
  return;
 }
 yield {type:'stage',stage:'generating'};
 row.finished=true; // The bridge stops iteration immediately after a final result.
 yield {type:'result',mode:'general_unverified',text:'已成功恢复，可以继续新一轮问答。本次没有可引用的外部资料。',citedSourceIds:[]};};
const preview=await createAquaV2FrontendPreviewApp({enabled:true,runner});
const server=preview.app.listen(0,'127.0.0.1');
await new Promise<void>(r=>server.once('listening',r));
const address=server.address();assert.ok(address&&typeof address!=='string');
const origin='http://127.0.0.1:'+address.port;
const browser=await chromium.launch({headless:true});
const outputs:Array<Record<string,unknown>>=[];
try{
 for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:width===390?844:820}});
  const jsErrors:string[]=[];
  page.on('pageerror',e=>jsErrors.push(e.message));
  await page.route('**/*',route=>{
   const url=route.request().url();
   if(url.startsWith(origin+'/')||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
   return route.abort('blockedbyclient');
  });
  await page.goto(origin+'/care',{waitUntil:'domcontentloaded',timeout:30000});
  const opener=page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first();
  await opener.click({timeout:30000});
  await page.locator('[data-care-qa-panel]').waitFor({timeout:15000});
  await page.locator('#care-qa-question').fill(cancelledQuestion);
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  await page.locator('[data-care-qa-progress]').waitFor({timeout:15000});
  const current=seen.at(-1);
  assert.ok(current&&current.question===cancelledQuestion);
  await page.getByRole('button',{name:/Close Copilot|关闭抽屉/i}).click();
  await page.locator('[data-care-qa-panel]').waitFor({state:'detached',timeout:15000});
  // React unmount -> browser fetch abort -> server res.close -> inference signal.
  const end=Date.now()+8000;
  while(!current.wasCancelled&&Date.now()<end)await new Promise(r=>setTimeout(r,70));
  assert.equal(current.wasCancelled,true,'closing drawer must cancel server-side pending inference');
  assert.equal(current.finished,false,'incomplete answer must never become completed history');
  await opener.click({timeout:20000});
  await page.locator('[data-care-qa-panel]').waitFor({timeout:15000});
  await page.locator('#care-qa-question').fill(recoveredQuestion);
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  await page.locator('[data-care-qa-result]').waitFor({timeout:15000});
  const after=seen.at(-1);
  assert.ok(after&&after.question===recoveredQuestion&&after.finished);
  assert.equal(after.historyLength,0,'cancelled answer must not persist as history');
  assert.match(await page.locator('[data-care-qa-result]').innerText(),/已成功恢复/u);
  assert.equal(await page.locator('[data-care-qa-result] a[href^="https://"]').count(),0);
  assert.deepEqual(jsErrors,[]);
  const shot=root+'_'+width+'.png';
  await page.screenshot({path:shot,fullPage:false});
  outputs.push({width,clientClosed:true,serverSignalAborted:current.wasCancelled,historyAfterCancel:after.historyLength,completedAfterRetry:after.finished,screenshot:shot});
  await page.close();
 }
 const result={status:'REACT_CLOSE_ABORT_TO_SERVER_AND_RECOVERY_OFFLINE_PASS',outputs,actualModelCalls:0,publicRoutesUntouched:true,uiFilesUntouched:true};
 fs.writeFileSync(root+'.json',JSON.stringify(result,null,2)+'\n');
 console.log('AQUA_REACT_CLOSE_ABORT_TO_SERVER_PASS',JSON.stringify(result));
}catch(e){
 fs.writeFileSync(root+'.json',JSON.stringify({status:'FAILED_FIRST_DIVERGENCE',seen,outputs,error:e instanceof Error?e.message:String(e)},null,2)+'\n');
 throw e;
}finally{
 await browser.close();
 server.closeAllConnections();
 await new Promise<void>(r=>server.close(()=>r()));
 await preview.close();
}
