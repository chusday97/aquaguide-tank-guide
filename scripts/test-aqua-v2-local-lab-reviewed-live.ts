import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {createAquaV2LocalLabApp} from './serve-aqua-v2-local-lab';

// LIVE test: this uses the configured Qwen model for evidence relevance,
// the canonical reviewed reproduction field, a real Express SSE and Chromium.
const app=createAquaV2LocalLabApp();
const server=app.listen(0,'127.0.0.1');
await new Promise<void>(resolve=>server.once('listening',resolve));
const address=server.address();assert.ok(address&&typeof address!=='string');
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const jsErrors=[];
 page.on('pageerror',e=>jsErrors.push(e.message));
 await page.goto('http://127.0.0.1:'+address.port,{waitUntil:'domcontentloaded'});
 await page.locator('#question').fill('孔雀鱼到底会先在鱼缸里产卵，还是直接生出能游的小鱼？');
 await page.locator('#send').click();
 await page.waitForFunction(()=>document.getElementById('status')?.textContent==='回答已完成',{timeout:30000});
 await page.waitForFunction(()=>{
  const last=[...document.querySelectorAll('.turn')].at(-1);
  const container=document.getElementById('conversation');
  return Boolean(last&&container&&last.getBoundingClientRect().bottom<=container.getBoundingClientRect().bottom+3);
 },null,{timeout:2500});
 const answer=await page.locator('[data-answer-text]').first().innerText();
 assert.ok(answer.includes('直接产下可游动幼鱼'),'answer must use the reviewed actual reproduction field');
 assert.ok(answer.includes('[S1]'),'the original reference cannot silently disappear');
 assert.equal(await page.locator('[data-answer-text] strong').count(),1,'Markdown emphasis must be rendered as a safe strong element, not literal stars');
 assert.ok(!(await page.locator('[data-answer-text]').innerText()).includes('**'),'raw Markdown asterisks must not be visible');
 assert.equal(await page.locator('.source-link').count(),2,'both registered original sources should be clickable');
 const screen='evals/aquarium-qa/screenshots/M0_GUPPY_REVIEWED_REAL_LAB_390x844_2026-11-03.png';
 await mkdir('evals/aquarium-qa/screenshots',{recursive:true});
 await page.screenshot({path:screen});
 assert.deepEqual(jsErrors,[]);
 console.log('AQUA_V2_REAL_REVIEWED_BROWSER_PASS '+JSON.stringify({question:'guppy reproduction method',screen,answer,sourceLinkCount:2,viewport:390,jsErrors:0}));
 await page.close();
}finally{
 await browser.close();
 await new Promise<void>((resolve,reject)=>server.close(err=>err?reject(err):resolve()));
}
