import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service.ts';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime.ts';
const browser=await chromium.launch({headless:true});
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const initial='迷你鹦鹉鱼变红不产卵';
const followup=initial+'；补充观察：暂时没有明显繁殖迹象';
const sse=events=>events.map(([type,data])=>'event: '+type+'\n'+'data: '+JSON.stringify(data)+'\n\n').join('');
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:844},isMobile:width===390});
  const requests=[],results=[],errors=[];
  page.on('pageerror',x=>errors.push(x.message));
  await page.addInitScript(()=>localStorage.setItem('aquaguide_locale','zh-CN'));
  await page.route('**/api/v1/aquarium-qa/ask/stream',async route=>{
   const body=route.request().postDataJSON();requests.push(body);
   try{
    const result=await answerAquariumQuestion(body,{
     runtimeRunner:async q=>{
      const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[]);
      return{runtime,providerDiagnostics:{
       status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
       searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
       fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null}};
     },generator:async()=>{throw Error('no model in screenshot test')},
     knowledgeGapRecorder:async()=>undefined});
    results.push(result);
    await route.fulfill({status:200,contentType:'text/event-stream',body:sse([
     ['progress',{stage:'intake'}],['progress',{stage:'knowledge'}],
     ['progress',{stage:'answer'}],['result',result]])});
   }catch(e){await route.fulfill({status:500,body:JSON.stringify({error:String(e).slice(0,200)})});}
  });
  try{
   await page.goto(base+'/care',{waitUntil:'domcontentloaded',timeout:30000});
   const panel=page.locator('[data-care-qa-panel]');await panel.waitFor({timeout:19000});
   await panel.locator('textarea').fill(initial);
   await panel.getByRole('button',{name:/问 Aqua|Ask Aqua/}).click();
   await panel.locator('[data-care-qa-observation="unknown"]').waitFor({timeout:21000});
   assert.equal(requests[0]?.question,initial);
   assert.equal(requests[0]?.history.length,0);
   await panel.locator('[data-care-qa-observation="unknown"]').click();
   await page.waitForFunction(()=>document.querySelector('[data-care-qa-result]')?.textContent?.includes('性别有没有可靠依据')
    && !document.querySelector('[data-care-qa-pending-question]'),null,{timeout:22000});
   assert.equal(requests[1]?.question,followup);
   assert.equal(requests[1]?.history.length,2);
   assert.match(results[0].answer,/变红|体色|颜色/u);
   assert.match(results[1].answer,/变红|体色|颜色/u);
   assert.equal(requests[1]?.history[0].content,initial);
   assert.match(results[1].answer,/成体|成年|成熟/u);
   assert.match(results[1].answer,/性别/u);
   assert.doesNotMatch(results[1].answer,/你目前观察到哪种繁殖迹象|如果见过鱼卵却没见鱼苗/u);
   assert.equal(await panel.locator('[data-care-qa-history] [data-care-qa-turn]').count(),1);
   const current=await panel.locator('[data-care-qa-result]').innerText();
   assert.match(current,/变红是全身颜色变深|整体体色变深|局部出现红斑/u,'follow-up must prioritize the color distinction the keeper supplied');
   const bounds=await panel.evaluate(el=>({
    width:document.documentElement.scrollWidth,viewport:innerWidth,
    composer:el.querySelector('[data-care-qa-composer]').getBoundingClientRect().top,
    messages:el.querySelector('[data-care-qa-output]').getBoundingClientRect().bottom
   }));
   assert.ok(bounds.width<=bounds.viewport+1,'mobile horizontal overflow '+JSON.stringify(bounds));
   assert.ok(bounds.composer>=bounds.messages-1,'composer below messages');
   await panel.locator('[data-care-qa-result]').scrollIntoViewIfNeeded();
   await page.screenshot({path:'evals/aquarium-qa/m0-breeding-no-signs-'+width+'-2026-11-02.png',fullPage:false});
   await page.reload({waitUntil:'domcontentloaded',timeout:30000});
   await panel.waitFor({timeout:15000});
   assert.match(await panel.locator('[data-care-qa-result]').innerText(),/性别.{0,5}可靠依据/u);
   assert.equal(await panel.locator('[data-care-qa-history] [data-care-qa-turn]').count(),1);
   assert.deepEqual(errors,[]);
   console.log(JSON.stringify({width,status:'PASSED',historyLengths:requests.map(x=>x.history.length),
    firstResponseRepeated:false,reload:true,source:'real local answer service + current KB via intercepted SSE; no paid model'}));
  }finally{await page.close();}
 }
 console.log('M0_BREEDING_NO_SIGNS_BROWSER=PASS 390+1440 screenshot choice, current KB response, history and reload');
}finally{await browser.close();}
