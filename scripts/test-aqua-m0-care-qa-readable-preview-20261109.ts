/** Original React CareQaPanel, real archived Qwen answer, no fabricated sources.
 * UI/transport regression at 390px and 1280px. No new model calls.
 * Runs a local isolated V2 SSE bridge, NOT the public Legacy route.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import type {AquaV2ShadowEvent,AquaV2ShadowInput} from '../apps/api/src/aquarium-qa-v2-shadow';
const path='evals/aquarium-qa/AQUA_M0_UNSEEN_RECOVERY_REAL_QWEN_20261108_162532677Z.json';
const archive=JSON.parse(fs.readFileSync(path,'utf8')) as {
 rows:Array<{id:string;question:string;answer:string;sourceIds:string[]}>;
};
const cory=archive.rows.find(r=>r.id==='unseen_cory_hiding_cause');
assert.ok(cory&&cory.answer.length>95);
assert.deepEqual(cory.sourceIds,[]);
const events:Array<{type:string;data:unknown}>=[];
const runner=async function*(input:AquaV2ShadowInput):AsyncIterable<AquaV2ShadowEvent>{
 assert.equal(input.question,cory.question);
 yield {type:'stage',stage:'retrieving'};
 yield {type:'stage',stage:'checking_sources'};
 yield {type:'sources',sources:[]};
 yield {type:'stage',stage:'generating'};
 yield {type:'stage',stage:'reviewing_response'};
 yield {type:'stage',stage:'completed'};
 yield {type:'result',mode:'general_unverified',text:cory.answer,citedSourceIds:[],provisionalGuideIds:[]};
};
// vite.config.ts determines HMR from DISABLE_HMR, not just middleware options.
// Keep this stand-alone regression isolated from the user's live preview socket.
process.env.DISABLE_HMR='true';
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,runner,onLegacyEventForTesting:(type,data)=>events.push({type,data}),
});
const listener=preview.app.listen(0,'127.0.0.1');
await new Promise<void>(resolve=>listener.once('listening',resolve));
const address=listener.address();
assert.ok(address&&typeof address!=='string');
const origin='http://127.0.0.1:'+address.port;
const browser=await chromium.launch({headless:true});
const results:unknown[]=[];
try{
 for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:width===390?844:820}});
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/care',{waitUntil:'domcontentloaded',timeout:30000});
  const open=page.getByRole('button',{name:/Ask Aqua AI|向 Aqua AI 提问/i});
  await open.waitFor({timeout:25000});await open.click();
  const input=page.locator('#care-qa-question');await input.waitFor({timeout:16000});
  await input.fill(cory.question);
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  await page.locator('[data-care-qa-result]').waitFor({timeout:30000});
  const paragraphs=await page.locator('[data-care-answer-prose] p').count();
  const main=await page.locator('[data-care-answer-decision] p').innerText();
  const statuses=await page.locator('[data-care-qa-executed-stage]')
   .evaluateAll(nodes=>nodes.map(node=>node.getAttribute('data-care-qa-executed-stage')));
  const warning=await page.locator('[data-care-qa-source-warning]').innerText();
  const badge=await page.locator('[data-care-qa-evidence-status]').innerText();
  assert.ok(main.length>20);
  assert.ok(paragraphs>=2,'natural LLM output should show paragraphs, not wall of text');
  assert.deepEqual(statuses,['knowledge','source_check','answer','final_review']);
  assert.match(warning,/No verifiable citations|没有可核验/u);
  assert.match(badge,/Unverified|待核验/u);
  if(errors.length)console.log('AQUA_BROWSER_PAGE_ERRORS',JSON.stringify({width,errors}));
  assert.equal(errors.length,0);
  const total=await page.locator('[data-care-qa-result]').innerText();
  assert.ok(!total.includes('Already verified by experts'));
  results.push({width,paragraphs,statuses,verifiedCitations:0,
   visibleAnswerChars:total.length,errors:errors.length});
  await page.close();
 }
 assert.equal(events.filter(e=>e.type==='result').length,2);
 console.log('AQUA_REAL_ARCHIVED_QWEN_UI_LAYOUT_STAGES_PROVENANCE_PASS',
  JSON.stringify({results,archivedQwen:true,newModelCalls:0,scientificApproval:false}));
}finally{
 await browser.close();listener.closeAllConnections();
 await new Promise<void>(resolve=>listener.close(()=>resolve()));
 await preview.close();
}
