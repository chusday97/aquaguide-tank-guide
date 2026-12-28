import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service.ts';
const prompts=[
 '鱼缸现在水有点浑，但鱼正常，我没有测试剂怎么办？',
 '鱼缸有点浑，但是鱼呼吸正常，过滤也正常，没买水质测试剂，现在怎么处理？',
];
const sse=events=>events.map(([event,data])=>'event: '+event+'\n'+'data: '+JSON.stringify(data)+'\n\n').join('');
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const browser=await chromium.launch({headless:true});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:844},isMobile:width===390});
  const requests=[],results=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('aquaguide_locale','zh-CN'));
  await page.route('**/api/v1/aquarium-qa/ask/stream',async route=>{
   const body=route.request().postDataJSON();
   requests.push(body);
   const stages=[],summaries=[];
   try{
    const result=await answerAquariumQuestion(body,{
     onProgress:s=>stages.push(s),
     onKnowledgeSummary:s=>summaries.push(s),
     runtimeRunner:async()=>{throw Error('M0_LOW_TOOL_CASE_MUST_NOT_CALL_REMOTE_PROVIDER')},
     knowledgeGapRecorder:async()=>undefined,
    });
    results.push({result,stages,summaries});
    await route.fulfill({status:200,contentType:'text/event-stream',body:sse([
     ...stages.map(stage=>['progress',{stage}]),
     ...summaries.map(summary=>['knowledge_summary',summary]),
     ['result',result],
    ])});
   }catch(e){
    await route.fulfill({status:500,contentType:'application/json',
     body:JSON.stringify({error:e instanceof Error?e.message:String(e)})});
   }
  });
  try{
   await page.goto(base+'/care',{waitUntil:'domcontentloaded',timeout:30000});
   const panel=page.locator('[data-care-qa-panel]');
   await panel.waitFor({timeout:20000});
   for(let i=0;i<prompts.length;i++){
    await panel.locator('textarea').fill(prompts[i]);
    await panel.getByRole('button',{name:/问 Aqua|Ask Aqua/}).click();
    await panel.locator('[data-care-qa-result]').getByText(/不依赖仪器的基础排查/).waitFor({timeout:19000});
    await page.waitForFunction(count=>Boolean(document.querySelector('[data-care-qa-current-question]')?.textContent?.includes(count)),prompts[i],{timeout:15000});
    assert.equal(requests[i]?.question,prompts[i]);
    assert.equal(requests[i]?.history.length,i*2);
    assert.equal(results[i]?.result.answerMode,null);
    assert.deepEqual(results[i]?.stages,['intake','knowledge','answer']);
    assert.deepEqual(results[i]?.result.sources,[]);
    assert.deepEqual(results[i]?.result.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
    assert.match(await panel.locator('[data-care-qa-result]').innerText(),/残饵|过滤正常出水/u);
    const bounds=await panel.evaluate(el=>({
      composer:el.querySelector('[data-care-qa-composer]').getBoundingClientRect().top,
      messagesBottom:el.querySelector('[data-care-qa-output]').getBoundingClientRect().bottom,
      pageWidth:document.documentElement.scrollWidth,
      viewport:innerWidth,
    }));
    assert.ok(bounds.composer>=bounds.messagesBottom-1,'composer must follow conversation '+JSON.stringify(bounds));
    assert.ok(bounds.pageWidth<=bounds.viewport+1,'no horizontal overflow');
   }
   assert.equal(await panel.locator('[data-care-qa-history] [data-care-qa-turn]').count(),1);
   await panel.locator('[data-care-qa-result]').scrollIntoViewIfNeeded();
   await page.screenshot({path:'evals/aquarium-qa/m0-09-no-testkit-'+width+'-2026-11-02.png',fullPage:false});
   await page.reload({waitUntil:'domcontentloaded',timeout:30000});
   await panel.waitFor({timeout:16000});
   assert.match(await panel.locator('[data-care-qa-result]').innerText(),/不依赖仪器的基础排查/);
   assert.equal(await panel.locator('[data-care-qa-history] [data-care-qa-turn]').count(),1);
   assert.deepEqual(errors,[]);
   console.log(JSON.stringify({status:'PASSED',width,realLocalAnswerService:true,realLocalKbSearch:true,
    historyLengths:requests.map(x=>x.history.length),browserReload:true,
    evidence:'uncited safety guidance; external model not called'}));
  }finally{await page.close()}
 }
 console.log('AQUA_M0_09_BROWSER_PASS');
}finally{await browser.close()}
