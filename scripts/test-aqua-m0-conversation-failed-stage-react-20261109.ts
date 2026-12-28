/**
 * Browser failure-state test only. First turn is REAL Qwen; second SSE failure
 * is deliberately injected to prove a new failed request cannot mislabel a
 * previous successful answer's stage timeline as "completed".
 */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
const browser=await chromium.launch({headless:true});
const record:any={at:new Date().toISOString(),firstTurn:'REAL_QWEN',secondTurn:'INJECTED_SSE_FAILURE'};
try{
 const page=await browser.newPage({viewport:{width:390,height:850}});
 await page.goto('http://127.0.0.1:3132/care?focus=ask',{waitUntil:'domcontentloaded',timeout:60000});
 await page.getByRole('button',{name:/^(Search symptoms|症状搜索)$/}).first().click({timeout:25000});
 const field=page.locator('#care-qa-question');
 await field.fill('鱼缸插座进水了，现在还能直接摸它的开关吗？');
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 await page.locator('[data-care-qa-result]').waitFor({state:'visible',timeout:90000});
 const firstAnswer=await page.locator('[data-care-answer-key-point]').innerText();
 assert.match(firstAnswer,/不要/);
 assert.equal(await page.locator('[data-care-qa-process-completed]').count(),1);
 await page.route('**/aquarium-qa/ask/stream',async route=>{
  const body=[
   'event: progress',
   'data: {"stage":"knowledge"}',
   '',
   'event: progress',
   'data: {"stage":"source_check"}',
   '',
   'event: progress',
   'data: {"stage":"answer"}',
   '',
   'event: error',
   'data: {"message":"测试中断：上游回答没有通过审核"}',
   '',
   '',
  ].join('\n');
  await route.fulfill({status:200,contentType:'text/event-stream; charset=utf-8',body});
 });
 await field.fill('我的鱼最近一直躲起来，是什么情况？');
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 await page.getByRole('alert').filter({hasText:'测试中断'}).waitFor({state:'visible',timeout:25000});
 assert.equal(await page.locator('[data-care-qa-process-completed]').count(),0,
  'do not attach the failed new request stages to the old success result');
 assert.equal(await page.locator('[data-care-qa-incomplete-execution]').count(),1);
 const stages=await page.locator('[data-care-qa-failed-stage]').allTextContents();
 assert.equal(stages.length,3);
 assert.match(stages.at(-1)??'',/未确认完成/);
 assert.equal(await page.locator('[data-care-qa-result]').count(),1,
  'last completed answer remains readable after a failed next turn');
 assert.equal(await page.locator('[data-aqua-clarification-overlay]').count(),0);
 mkdirSync('evals/aquarium-qa',{recursive:true});
 const screenshot='evals/aquarium-qa/AQUA_M0_CONVERSATION_FAILED_STAGE_REACT_390_20261109.png';
 await page.screenshot({path:screenshot,fullPage:true});
 Object.assign(record,{firstAnswer,stages,result:'PASS',screenshot});
 console.log('CONVERSATION_FAILED_STAGE_REACT_PASS',JSON.stringify({firstAnswer,stages,screenshot}));
}finally{await browser.close();}
const path='evals/aquarium-qa/AQUA_M0_CONVERSATION_FAILED_STAGE_REACT_20261109.json';
writeFileSync(path,JSON.stringify(record,null,2));
