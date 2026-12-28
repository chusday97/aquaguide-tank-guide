import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const browser=await chromium.launch({headless:true});
const successAnswer={
 answer:'结论：先改变过滤器出水方向。\n\n原因：水流太急可能干扰游动。\n\n下一步：将出水转向缸壁，同时保持过滤和供氧。',
 answerMode:'kb_answer',risk:'medium',requiresClarification:false,mentionedSpeciesIds:[],
 suggestedActions:[{type:'open_care',label:'查看完整养护指南',careGuideId:'care_06'}],sources:[],
 grounding:{canonicalUnitIds:['care:care_06:immediate:3'],externalEvidenceIds:[]},
};
const sse=(events)=>events.map(([event,payload])=>'event: '+event+'\n'+'data: '+JSON.stringify(payload)+'\n\n').join('');
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 let streamCount=0,legacyCount=0;
 await page.route('**/api/v1/aquarium-qa/ask/stream',async route=>{
   if(route.request().method()!=='POST')return route.continue();
   const payload=route.request().postDataJSON();
   if(!payload){console.log('UNEXPECTED_STREAM_REQUEST',route.request().method(),route.request().url(),route.request().postData());return route.fulfill({status:400,body:'no payload'});}
   streamCount++;
   const q=payload.question;
   if(q.includes('外部证据示例')){
     const external={...successAnswer,answerMode:'evidence_answer',
       sources:[{id:'example1',title:'Original Care Reference',publisher:'Example Publisher',
         url:'https://example.org/care-source',sourceOrigin:'external_ephemeral',tier:'trusted'}],
       grounding:{canonicalUnitIds:[],externalEvidenceIds:['quote1']}};
     await route.fulfill({status:200,contentType:'text/event-stream',body:sse([
       ['progress',{stage:'intake'}],['progress',{stage:'knowledge'}],
       ['knowledge_summary',{matchedCount:2,answerableFromKnowledge:false,elapsedMs:23}],
       ['progress',{stage:'web_search'}],['progress',{stage:'evidence_check'}],
       ['progress',{stage:'answer'}],['result',external],
     ])});return;
   }
   if(q.includes('安全分流示例')){
     const safe={...successAnswer,answerMode:'safe_guidance',sources:[],
       grounding:{canonicalUnitIds:[],externalEvidenceIds:[]}};
     await route.fulfill({status:200,contentType:'text/event-stream',body:sse([
       ['progress',{stage:'intake'}],['result',safe],
     ])});return;
   }

   if(q.includes('长耗时')){
     await new Promise(resolve=>setTimeout(resolve,3000));
     try{await route.fulfill({status:200,contentType:'text/event-stream',body:sse([['progress',{stage:'intake'}],['result',successAnswer]])});}catch{}
     return;
   }
   if(q.includes('旧服务')){
     await route.fulfill({status:404,contentType:'application/json',body:JSON.stringify({error:{message:'Not found'}})});return;
   }
   if(q.includes('失败')){
     await route.fulfill({status:200,contentType:'text/event-stream',body:sse([
       ['progress',{stage:'intake'}],['progress',{stage:'web_search'}],['error',{message:'联网证据服务暂时不可用，请重试。'}],
     ])});return;
   }
   await route.fulfill({status:200,contentType:'text/event-stream',body:sse([
     ['progress',{stage:'intake'}],['progress',{stage:'knowledge'}],
     ['knowledge_summary',{matchedCount:4,answerableFromKnowledge:true,elapsedMs:12}],
     ['progress',{stage:'answer'}],['result',successAnswer],
   ])});
 });
 await page.route('**/api/v1/aquarium-qa/ask',async route=>{
   legacyCount++;
   await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:successAnswer,requestId:'legacy-contract'})});
 });
 await page.goto(base+'/care',{waitUntil:'domcontentloaded',timeout:30000});
 const panel=page.locator('[data-care-qa-panel]');await panel.waitFor({timeout:18000});
 const submit=async q=>{
   await panel.locator('textarea').fill(q);
   await panel.getByRole('button',{name:/问 Aqua|Ask Aqua/}).click();
 };
 await submit('过滤器水流太急怎么办');
 await panel.locator('[data-care-qa-result]').getByText(/先改变过滤器出水方向/).waitFor({timeout:12000});
 assert.equal(await panel.locator('[data-care-qa-trace] li').count(),3,'actual steps preserved with final reply');
 assert.equal(await panel.locator('[data-care-qa-trace] [data-stage-status="done"]').count(),3,'finished stages marked complete only after reply');
 assert.match((await panel.locator('[data-care-qa-trace] li').allTextContents()).join(' '),/检索本地养护资料|Checking local care guidance/);
 assert.doesNotMatch((await panel.locator('[data-care-qa-trace] li').allTextContents()).join(' '),/联网查找|Searching external sources/,'local answer must never fake internet');
 await panel.locator('[data-care-qa-trace] summary').click();
 assert.match(await panel.locator('[data-care-qa-knowledge-summary]').innerText(),/候选片段 4 条|4 candidate passages/);
 assert.match(await panel.locator('[data-care-qa-knowledge-summary]').innerText(),/用时 0.01 秒|0.01s/);

 const provenance=panel.locator('[data-care-qa-provenance]');
 assert.match(await provenance.locator('summary').innerText(),/引用知识片段 1 条|1 knowledge passages used/);
 await provenance.locator('summary').click();
 assert.equal(await provenance.locator('[data-care-qa-evidence-guide=care_06]').count(),1,
  'user can inspect a Guide actually cited by the answer, not an invented thinking step');
 assert.doesNotMatch(await provenance.innerText(),/尝试联网|external lookup was attempted/,
  'local response must not claim external search');

 await submit('联网失败模拟');
 await panel.getByRole('alert').getByText('联网证据服务暂时不可用，请重试。').waitFor({timeout:12000});
 assert.equal(await panel.locator('[data-care-qa-trace] [data-stage-status="failed"]').count(),1,'actual unfinished phase marked failed, not completed');
 const retry=panel.getByRole('button',{name:/重新查询|Retry/});
 await retry.click();
 await panel.getByRole('alert').waitFor({timeout:12000});
 assert.equal(streamCount,3,'retry must issue exactly one fresh request');
 await submit('外部证据示例');
 await panel.locator('[data-care-qa-current-question]').getByText('外部证据示例').waitFor({timeout:12000});
 await panel.locator('[data-care-qa-result] a[href="https://example.org/care-source"]').waitFor({state:'attached',timeout:12000});
 const ext=panel.locator('[data-care-qa-provenance]');
 if(!(await panel.locator('[data-care-qa-trace]').evaluate(el=>el.open)))await panel.locator('[data-care-qa-trace] summary').click();
 assert.match(await ext.locator('summary').innerText(),/引用外部来源 1 个|1 external sources cited/);
 await ext.locator('summary').click();
 assert.equal(await ext.locator('[data-care-qa-evidence-guide]').count(),0,'external-only reply must not invent a local guide');
 assert.match(await panel.locator('[data-care-qa-knowledge-summary]').innerText(),/候选片段 2 条|2 candidate passages/);
 assert.equal(await panel.locator('[data-care-qa-result] a[href="https://example.org/care-source"]').count(),1,
   'external provenance must lead to the actual cited original');
 await submit('安全分流示例');
 await panel.locator('[data-care-qa-current-question]').getByText('安全分流示例').waitFor({timeout:12000});
 await panel.locator('[data-care-qa-result]').getByText(/安全优先建议|Safety-first advice/).waitFor({timeout:12000});
 const safe=panel.locator('[data-care-qa-provenance]');
 assert.match(await safe.locator('summary').innerText(),/本次无可引用证据|No citable evidence/);
 assert.equal(await panel.locator('[data-care-qa-trace] li').count(),1,'early safety route must never fake KB or web stages');
 assert.equal(await panel.locator('[data-care-qa-knowledge-summary]').count(),0,'early safety path must not invent a KB summary');
 await safe.locator('summary').click();
 assert.match(await safe.innerText(),/安全优先的初步建议|preliminary safety guidance/);

 await submit('旧服务测试');
 await panel.locator('[data-care-qa-current-question]').getByText('旧服务测试').waitFor({timeout:12000});
 await panel.locator('[data-care-qa-result]').getByText(/先改变过滤器出水方向/).waitFor({timeout:12000});
 assert.equal(legacyCount,1,'404 stream capability falls back to JSON once');
 assert.equal(await panel.locator('[data-care-qa-knowledge-summary]').count(),0,'legacy result must not reuse prior SSE KB summary');
 await submit('长耗时取消测试');
 await panel.locator('[data-care-qa-cancel]').click();
 await panel.getByRole('alert').getByText(/Question cancelled|已取消本次查证/).waitFor({timeout:12000});
 assert.equal(await panel.locator('[data-care-qa-progress]').count(),0,'cancel stops the visible in-progress state');
 assert.equal(await panel.locator('[data-care-qa-history] [data-care-qa-turn]').count(),3,'prior completed replies remain visible during later requests');
 assert.deepEqual(errors,[]);
 const desktop=await browser.newPage({viewport:{width:1440,height:900}});
 await desktop.goto(base+'/care',{waitUntil:'domcontentloaded',timeout:30000});
 await desktop.locator('[data-care-qa-panel]').waitFor();
 const layout=await desktop.evaluate(()=>{
   const r=(selector)=>{const e=document.querySelector(selector);if(!e)throw new Error('missing '+selector);
     const b=e.getBoundingClientRect();return {x:b.x,y:b.y,bottom:b.bottom};};
   return {qa:r('[data-care-qa-panel]'),guides:r('#care-results'),map:r('[data-care-guide-map]')};
 });
 assert.ok(layout.qa.y<layout.map.y&&layout.map.y<layout.guides.y,
   'current vertical hierarchy is Ask then map then guides');
 assert.equal(await desktop.locator('#care-recommendations').count(),0,'obsolete current-tank recommendation is removed');
 assert.equal(await desktop.locator('#care-categories').count(),0,'duplicate category selector is removed');
 assert.ok(layout.map.x<=layout.guides.x+1&&layout.map.y>=layout.qa.bottom,
   'map spans full content width without displacing answer or catalog');
 await desktop.close();
 console.log('QA_PROGRESS_BROWSER_PASS grounded KB/external/safety trace, live/failure/retry, old-server fallback, vertical layout');
}finally{await browser.close()}
