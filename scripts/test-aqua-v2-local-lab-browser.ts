/**
 * Real Playwright + localhost Express + canonical RAG V2 SSE test.
 * No intercepted/mocked model or knowledge requests; the 3-turn breeding
 * scenario should safely use the reviewed, source-bounded knowledge fallback.
 * The local lab is independent of the production route and Gemini UI.
 */
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {createAquaV2LocalLabApp} from './serve-aqua-v2-local-lab';

// UI/history regression stays deterministic; the separate LLM-first test exercises external retrieval.
const app=createAquaV2LocalLabApp({enableExternalSearch:false,enableUnreviewedCarePilot:false,enableLlmWithSourceBoundBreeding:false});const server=app.listen(0,'127.0.0.1');
await new Promise<void>(resolve=>server.once('listening',resolve));
const address=server.address();
assert.ok(address&&typeof address!=='string');
const base='http://127.0.0.1:'+address.port;
const browser=await chromium.launch({headless:true});
const questions=[
 '迷你鹦鹉鱼为什么不产卵？',
 '两条已经一起守罐了，但一直没有见到卵。',
 '我昨天看到了鱼卵，今天不见了，那现在该怎么做？',
];
const out='evals/aquarium-qa/screenshots';
await mkdir(out,{recursive:true});
const rows=[];
try{
 for(const size of [{width:390,height:844},{width:1280,height:820}]){
  const page=await browser.newPage({viewport:size,deviceScaleFactor:1});
  const errors=[],postData=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',request=>{
   if(request.url().endsWith('/ask'))postData.push(request.postDataJSON());
  });
  await page.goto(base+'/',{waitUntil:'domcontentloaded',timeout:25000});
  await page.locator('[data-aqua-v2-local-lab]').waitFor();
  assert.match(await page.title(),/问 Aqua/);
  for(let i=0;i<questions.length;i++){
   await page.locator('#question').fill(questions[i]);
   await page.locator('#send').click();
   const expected=i+1;
   await page.waitForFunction(n=>{
    const answers=[...document.querySelectorAll('[data-answer-text]')];
    const status=document.getElementById('status');
    return answers.length===n&&status?.textContent==='回答已完成'
     &&answers.at(-1)?.textContent?.length>50;
   },expected,{timeout:18000});
   const answer=await page.locator('[data-answer-text]').nth(i).innerText();
   assert.ok(answer.includes('迷你鹦鹉鱼'),'must preserve entity across turns');
   assert.doesNotMatch(answer,/几乎可以确定.{0,8}被.{0,6}吃|水温必须为.{0,6}\d|(?:6|12)个月即成熟/u,
    'unverified breeding claims must not be displayed');
   assert.equal(await page.locator('.source-link').count(),expected);
   const sourceLabel=await page.locator('.source-link').nth(i).innerText();
   assert.match(sourceLabel,/仅支持领地\/护域，不支持繁殖原因/u);
   const currentSources=page.locator('.turn').nth(i).locator('.source-section');
   assert.match(await currentSources.locator('.source-heading').innerText(),/未使用正式引用/u,
    'reviewed retrieval candidates are not automatically citations in the answer');
   assert.match((await currentSources.locator('.source-note').allInnerTexts()).join(' | '),/本轮未被引用/u,
    'source details must disclose the difference between reviewed retrieval and cited claims');
   assert.doesNotMatch((await currentSources.locator('.source-note').allInnerTexts()).join(' | '),/Aqua 已审核知识 ·/u,
    'uncited reviewed passage must not be presented as an answer authority');
   assert.equal(postData[i]?.history?.length,i*2,'actual browser must pass 0→2→4 chat history');
   console.log('AQUA_LOCAL_SCROLL_DIAG',JSON.stringify({width:size.width,turn:expected,...await page.evaluate(()=>{
    const c=document.getElementById('conversation');
    const t=[...document.querySelectorAll('.turn')].at(-1);
    const a=t?.querySelector('.answer');
    return {scrollTop:c?.scrollTop,scrollHeight:c?.scrollHeight,clientHeight:c?.clientHeight,containerBottom:c?.getBoundingClientRect().bottom,turnBottom:t?.getBoundingClientRect().bottom,answerBottom:a?.getBoundingClientRect().bottom};
   })}));
   await page.waitForFunction(()=>{
    const last=[...document.querySelectorAll('.turn')].at(-1);
    const container=document.getElementById('conversation');
    return Boolean(last&&container&&last.getBoundingClientRect().bottom<=container.getBoundingClientRect().bottom+3);
   },null,{timeout:3500});
   const dims=await page.evaluate(()=>({
    viewport:document.documentElement.clientWidth,
    scrollWidth:document.documentElement.scrollWidth,
    composerBottom:document.querySelector('.composer').getBoundingClientRect().bottom,
    viewportHeight:window.innerHeight,
   }));
   assert.ok(dims.scrollWidth<=dims.viewport+2,'page horizontal overflow');
   assert.ok(dims.composerBottom<=dims.viewportHeight+2,'the composer is visible without page scrolling');
   rows.push({width:size.width,turn:expected,question:questions[i],historyItems:postData[i].history.length,
    answerLength:answer.length,sourceCount:await page.locator('.source-link').count()});
  }
   assert.deepEqual(errors,[],'real browser JS must have no exceptions');
   // DOM-only source classification test; not a real model/citation science test.
   const classified=await page.evaluate(async()=>{
     const modulePath=['/lab','.mjs'].join('');
     const {showSources}=await import(modulePath);
    const container=document.createElement('div');
    showSources(container,[
     {id:'S1',title:'Reviewed candidate',reviewStatus:'reviewed',sourceOrigin:'canonical',sourceLinks:[]},
     {id:'B1',title:'Only territorial context',reviewStatus:'reviewed',sourceOrigin:'canonical',citationAllowed:false,sourceLinks:[]},
    ],['S1','B1']);
    return {heading:container.querySelector('.source-heading')?.textContent||'',
     notes:[...container.querySelectorAll('.source-note')].map(e=>e.textContent||'')};
   });
   assert.match(classified.heading,/本次回答实际引用 \[S1\]/u);
   assert.doesNotMatch(classified.heading,/\[B1\]/u,'background B1 cannot be a citation');
   assert.ok(classified.notes.some(text=>text.includes('正文已引用 [S1]')));
   assert.ok(classified.notes.some(text=>text.includes('本轮未被引用')&&text.includes('Only territorial context')));
   const path=out+'/M0_LOCAL_V2_LAB_'+size.width+'x'+size.height+'_2026-11-07_OFFLINE_REGRESSION.png';
   await page.waitForTimeout(60);
  await page.screenshot({path,fullPage:false});
  const source=await page.locator('.source-link').first().getAttribute('href');
  assert.ok(source?.startsWith('https://pmc.ncbi.nlm.nih.gov/'));
  await page.locator('#reset').click();
  assert.equal(await page.locator('[data-answer-text]').count(),0,'new conversation clears prior history and visible answers');
  await page.locator('#question').fill(questions[0]);
  await page.locator('#send').click();
  await page.waitForFunction(()=>document.getElementById('status')?.textContent==='回答已完成',{timeout:18000});
  assert.equal(postData.at(-1)?.history.length,0,'reset must clear subsequent request history');
  console.log('AQUA_V2_LAB_BROWSER_WIDTH_PASS '+JSON.stringify({width:size.width,turns:3,history:[0,2,4],clearResets:true,screenshot:path,noOverflow:true,pageerrors:0}));
  await page.close();
 }
 console.log('AQUA_V2_LAB_BROWSER_REAL_SSE_PASS '+JSON.stringify({turns:rows.length,rows,productionRouteUntouched:true}));
}finally{
 await browser.close();
 await new Promise<void>((resolve,reject)=>server.close(err=>err?reject(err):resolve()));
}
