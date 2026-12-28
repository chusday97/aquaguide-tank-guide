/**
 * Actual current React CareQaPanel in Vite with the dev-only legacy->V2 SSE bridge.
 * Deterministic runner verifies transport and UI only, not LLM content quality.
 * No provider calls, cloud, production mounting or Gemini UI changes.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import type {AquaV2ShadowInput,AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';

const root='evals/aquarium-qa';
const captured:AquaV2ShadowInput[]=[];
let injectedFailures=0;
const failQuestion='模拟问答中断需要重试';
const gapQuestion='迷你鹦鹉鱼为什么不产卵？';const mockRunner=async function*(input:AquaV2ShadowInput):AsyncGenerator<AquaV2ShadowEvent>{
 captured.push(input);
 yield {type:'stage',stage:'retrieving'};
 yield {type:'stage',stage:'checking_sources'};
 if(input.question===failQuestion && injectedFailures++===0){
  yield {type:'token',text:'未核验碎片不能出现在正式结果'};
  throw Error('SIMULATED_TRANSPORT_DISCONNECT');
 }
 if(input.question===gapQuestion){
  yield {type:'sources',sources:[{id:'B1',title:'仅限领地背景',sourceIds:['unreviewed-breeding-context'],reviewStatus:'reviewed',sourceOrigin:'canonical',sourceLinks:[],citationAllowed:false}]};
  yield {type:'stage',stage:'generating'};
  yield {type:'result',mode:'general_unverified',text:'当前没有可直接引用的已审核繁殖原因知识。先观察是否有真实产卵迹象，再根据鱼缸背景逐步排查。',citedSourceIds:[]};
  return;
 }
 yield {type:'sources',sources:[{
  id:'S1',title:'红绿灯鱼社交',knowledgeId:'species:sp_0431:socialBehavior',
  sourceIds:['seriouslyfish-paracheirodon-innesi'],reviewStatus:'reviewed',sourceOrigin:'canonical',sourceLinks:[],
 }]};
 yield {type:'stage',stage:'generating'};
 yield {type:'token',text:'不应在核验前显示的部分答案'};
 yield {type:'stage',stage:'verifying_claims'};
 const n=captured.length;
 yield {type:'result',mode:'retrieved_context_plus_general',
  text:'**直接回答**：红绿灯鱼的群体活动仍应结合当前鱼缸空间和实际观察。 [S1] 这是一条仅用于前端协议验收的确定性回答，第 '+n+' 轮。',
  citedSourceIds:['S1']};
};

const emittedLegacy:Array<{type:string;data:unknown}>=[];
const create=await createAquaV2FrontendPreviewApp({enabled:true,runner:mockRunner,
 onLegacyEventForTesting:(type,data)=>{emittedLegacy.push({type,data});},
});assert.equal(create.bridgeEnabled,true);
const server=create.app.listen(0,'127.0.0.1');
await new Promise<void>(r=>server.once('listening',r));
const address=server.address();assert.ok(address&&typeof address!=='string');
const origin='http://127.0.0.1:'+address.port;
const screenshots:string[]=[];
const report:Array<Record<string,unknown>>=[];
const jsErrors:string[]=[];
const browser=await chromium.launch({headless:true});
const out=root+'/AQUA_M0_REAL_CARE_QA_PANEL_V2_BRIDGE_2026-11-07.json';
let currentViewport=0;
try{
 for(const viewport of [{width:390,height:844},{width:1280,height:820}]){
  currentViewport=viewport.width;
  injectedFailures=0; // Each viewport must independently observe first-failure then successful retry.
  const page=await browser.newPage({viewport,deviceScaleFactor:1});
  const reqBodies:Array<{question:string;history:Array<{role:string;content:string}>}>=[];
  page.on('pageerror',e=>jsErrors.push(viewport.width+':'+e.message));
  page.on('request',req=>{
   if(req.url().includes('/api/v1/aquarium-qa/ask/stream')){
    reqBodies.push(req.postDataJSON());
   }
  });
  await page.route('**/*',route=>{
   const url=route.request().url();
   if(url.startsWith(origin+'/')||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
   return route.abort('blockedbyclient');
  });
  try{
   await page.goto(origin+'/care',{waitUntil:'domcontentloaded',timeout:30000});
   // React hydration completes after DOMContentLoaded; click the actual user-visible opener.
   const opener=page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first();
   await opener.waitFor({state:'visible',timeout:30000});
   await opener.click();
   await page.locator('[data-care-qa-panel]').waitFor({state:'visible',timeout:20000});   const composer=page.locator('#care-qa-question');
   const submit=page.locator('[data-care-qa-composer] button[type=submit]');
   const q1='红绿灯鱼的社交习性是什么？';
   const q2='我已经养了五条，鱼缸不大，怎么观察？';
   await composer.fill(q1);
   await submit.click();
   await page.locator('[data-care-qa-result]').waitFor({timeout:20000});
   assert.equal(reqBodies[0]?.history.length,0,'first request has no prior conversation');
   assert.equal(reqBodies[0]?.question,q1);
   assert.match(await page.locator('[data-care-qa-result]').innerText(),/红绿灯鱼/u);
   assert.match(await page.locator('[data-care-qa-result] details').last().innerText(),/Seriously|Neon|红绿灯鱼|source|evidence/iu);
   assert.equal(await page.locator('[data-care-qa-result] a[href^="https://"]').count(),1,
    'only reviewed cited canonical source should be shown');
   await composer.fill(q2);
   await submit.click();
   await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===1
      && !document.querySelector('[data-care-qa-progress]'),undefined,{timeout:20000});
   assert.equal(reqBodies[1]?.history.length,2,'second actual React request must preserve completed first turn');
   assert.match(reqBodies[1]!.history[0]!.content,/红绿灯鱼/u);
   assert.ok(reqBodies[1]!.history[1]!.content.includes('直接回答'));

   await composer.fill(failQuestion);
   await submit.click();
   await page.getByRole('alert').waitFor({timeout:20000});
   assert.doesNotMatch(await page.locator('[data-care-qa-panel]').innerText(),/未核验碎片不能出现在正式结果/u);
   assert.equal(await page.locator('[data-care-qa-history] [data-care-qa-turn]').count(),1);
   assert.equal(reqBodies[2]?.history.length,4);
   // Original CareQaPanel retry action should resend exactly the same failed question.
   await page.getByRole('alert').getByRole('button').click();
   await page.waitForFunction(()=>!document.querySelector('[role=alert]')
     && document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===2,
    undefined,{timeout:20000});
   assert.equal(reqBodies[3]?.history.length,4,'failed turn must not enter history before retry');
   assert.equal(reqBodies[3]?.question,failQuestion);
   assert.equal(await page.locator('[data-care-qa-result] a[href^="https://"]').count(),1);

   const shot=root+'/screenshots/M0_ACTUAL_CARE_QA_PANEL_V2_BRIDGE_'+viewport.width+'_2026-11-07.png';
   await page.screenshot({path:shot,fullPage:false});
   screenshots.push(shot);
   const dimensions=await page.evaluate(()=>({
    bodyWidth:document.documentElement.clientWidth,
    scrollWidth:document.documentElement.scrollWidth,
    panelWidth:document.querySelector('[data-care-qa-panel]')?.getBoundingClientRect().width,
    viewportWidth:window.innerWidth,
    inputVisible:(()=>{
     const a=document.querySelector('#care-qa-question')?.getBoundingClientRect();
     return Boolean(a&&a.bottom>0&&a.top<window.innerHeight&&a.width>100);
    })(),
   }));
   assert.equal(dimensions.inputVisible,true,'input must remain visible in the drawer');
   assert.ok(dimensions.scrollWidth<=dimensions.bodyWidth+3,'global page horizontal overflow');
   report.push({width:viewport.width,firstAnswer:'done',history:[0,2,4,4],
    failureRecovered:true,visibleCitedLinks:1,dimensions,shot});
   await page.locator('[data-care-qa-new-conversation]').click();
   await composer.fill('重新开始的对话');
   await submit.click();
   await page.locator('[data-care-qa-result]').waitFor({timeout:15000});
   assert.equal(reqBodies[4]?.history.length,0,'new conversation must reset model input history');
   // No reviewed reproductive claim: the real React result must not fabricate a source.
   await composer.fill(gapQuestion);
   await submit.click();
   await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===1
     && Boolean(document.querySelector('[data-care-qa-result]'))
     && !document.querySelector('[data-care-qa-progress]'),undefined,{timeout:18000});
   assert.equal(reqBodies[5]?.history.length,2,'missing-knowledge question follows completed reset turn');
   assert.match(await page.locator('[data-care-qa-result]').innerText(),/没有可直接引用的已审核繁殖原因知识/u);
   assert.equal(await page.locator('[data-care-qa-result] a[href^="https://"]').count(),0,
    'uncited background evidence must not render as reviewed sources');
   assert.doesNotMatch(await page.locator('[data-care-qa-result]').innerText(),/\[S\d+\]/u,
    'no-source final answer must have no authority marker');
   report.at(-1)!.noReviewedSourceFailClosed=true;
  }finally{await page.close();}
 }
 assert.deepEqual(jsErrors,[],'rendered React page must not throw');
 assert.equal(emittedLegacy.filter(e=>e.type==='result').length,10,
  'two viewport sessions each require five validated server final results');
 assert.equal(emittedLegacy.filter(e=>e.type==='error').length,2,
  'two deliberate failed requests must emit an SSE error, never a result');
 assert.equal(emittedLegacy.filter(e=>e.type==='result'&&(e.data as {answer:string}).answer.includes('红绿灯鱼')).length,8,
  'eight reviewed answers must retain fish context; separate no-source answers remain distinct');
 assert.equal(emittedLegacy.filter(e=>e.type==='result'&&(e.data as {answer:string}).answer.includes('没有可直接引用')).length,2,
  'two viewport sessions each need a no-source answer');
 const final={status:'REAL_REACT_CARE_PANEL_OFFLINE_BRIDGE_PASS',
  cases:report,capturedCount:captured.length,errors:jsErrors,screenshots,
  actualModelCalls:0,productionRouteUntouched:true,externalNetworkBlocked:true,
  testDescription:'Real React/Vite UI+Express SSE with deterministic V2 runner, NOT model quality validation'};
 fs.writeFileSync(out,JSON.stringify(final,null,2)+'\n');
 console.log('AQUA_ACTUAL_REACT_PANEL_V2_SSE_BRIDGE_BROWSER_PASS',JSON.stringify({cases:report.map(x=>({width:x.width,history:x.history,reset:true})),out,jsErrors:0,actualModelCalls:0}));
}catch(e){
 const error=e instanceof Error?e.message:String(e);
 fs.writeFileSync(out,JSON.stringify({status:'FAILED_FIRST_DIVERGENCE',width:currentViewport,error,
  captured,jsErrors,report},null,2)+'\n');
 throw e;
}finally{
 await browser.close();
 server.closeAllConnections();
 await new Promise<void>(r=>server.close(()=>r()));
 await create.close();
}
