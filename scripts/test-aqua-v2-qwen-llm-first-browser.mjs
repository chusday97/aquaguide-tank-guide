import assert from 'node:assert/strict';
import dotenv from 'dotenv';
import {appendFileSync,writeFileSync} from 'node:fs';
dotenv.config({path:'.env.local',quiet:true});
const {createAquaV2LocalLabApp}=await import('./serve-aqua-v2-local-lab.ts');
const {chromium}=await import('playwright');
const artifact='evals/aquarium-qa/M0_QWEN38MAX_STRUCTURED_BROWSER_DRAFTS_2026-11-03.jsonl';
writeFileSync(artifact,JSON.stringify({model:'configured Bailian Qwen 3.8 Max',viewports:[390,1280],externalSearch:false,experimental:true})+'\n');
let modelTurn=0;
const onStructuredOutput=(phase,raw,issues)=>{
 if(phase==='draft')modelTurn++;
 appendFileSync(artifact,JSON.stringify({modelTurn,phase,raw,issues:issues??[]})+'\n');
};
const app=createAquaV2LocalLabApp({enableExternalSearch:false,enableUnreviewedCarePilot:false,enableLlmWithSourceBoundBreeding:true,enableStructuredAnswerContract:true,onStructuredOutput});
const server=app.listen(0,'127.0.0.1');
await new Promise(resolve=>server.once('listening',resolve));
const address=server.address();
if(!address||typeof address==='string')throw new Error('LOCAL_LAB_LISTEN_FAILED');
const browser=await chromium.launch({headless:true});
const questions=['迷你鹦鹉鱼为什么不产卵？','两条已经一起守罐了，但一直没有见到卵。','我昨天看到了鱼卵，今天不见了，那现在该怎么做？','鱼缸水面出现油膜是什么原因？','我已经减少投喂并清理过，第二天又出现了。'];
const results=[];
try{
 for(const viewport of [{width:390,height:844},{width:1280,height:820}]){
  const page=await browser.newPage({viewport,deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+address.port+'/',{waitUntil:'domcontentloaded',timeout:20000});
  for(let i=0;i<questions.length;i++){
   await page.locator('#question').fill(questions[i]);
   await page.locator('#send').click();
   await page.waitForFunction(()=>{
    const status=document.getElementById('status');
    return status?.textContent==='回答已完成'||status?.classList.contains('error');
   },null,{timeout:120000});
   const statusText=await page.locator('#status').innerText();
   assert.equal(statusText,'回答已完成','real model/contract failure: '+statusText);
   const answer=await page.locator('[data-answer-text]').nth(i).innerText();
   assert.ok(answer.length>80,'turn '+(i+1)+' must provide a substantive answer');
   assert.doesNotMatch(answer,/最常见|最可能|多半|大概率|十有八九|通常|往往|大多数|必然|一定是/u,'unsupported ranking/prevalence survived structured contract on turn '+(i+1));
   assert.doesNotMatch(answer,/(?:pH\s*[0-9]|[0-9]+\s*(?:℃|°C|毫升|mg|克|天|周|个月|%))/u,'unsupported exact parameter survived structured contract on turn '+(i+1));
   assert.doesNotMatch(answer,/\[(?:S|C|B)\d+\]/u,'non-admitted citation survived structured contract on turn '+(i+1));
   if(i===0)assert.match(answer,/可能性/u,'why-question must include at least one conditional explanation');
   const layout=await page.evaluate(()=>({width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,
    turnCount:document.querySelectorAll('#conversation .turn').length,
    composerBottom:document.querySelector('#ask-form')?.getBoundingClientRect().bottom,
    viewportHeight:innerHeight}));
   assert.equal(layout.turnCount,i+1,'conversation history must remain visible');
   assert.ok(layout.scrollWidth<=layout.width+2,'no horizontal overflow');
   assert.ok((layout.composerBottom??Infinity)<=layout.viewportHeight+2,'composer stays visible');
   results.push({viewport:viewport.width,turn:i+1,answer,layout});
  }
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('AQUA_V2_QWEN_LLM_FIRST_REAL_BROWSER_390_1280_PASS '+JSON.stringify({results,model:'configured Bailian Qwen 3.8 Max',structuredAnswerContract:true,externalSearch:false,unreviewedCare:false,production:false}));
}finally{
 await browser.close();
 await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));
}
