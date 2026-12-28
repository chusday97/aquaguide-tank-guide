import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service.ts';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime.ts';

const prompts=[
 '迷你鹦鹉鱼为什么不产卵',
 '两条已经一起守罐了，但一直没有见到卵',
 '我昨天看到了鱼卵，今天不见了，那现在该怎么做？',
];
const sse=events=>events.map(([event,data])=>'event: '+event+'\n'+'data: '+JSON.stringify(data)+'\n\n').join('');
const browser=await chromium.launch({headless:true});
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:844},isMobile:width===390});
  const requests=[],outputs=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('aquaguide_locale','zh-CN'));
  await page.route('**/api/v1/aquarium-qa/ask/stream',async route=>{
   const body=route.request().postDataJSON();
   requests.push(body);
   try{
    const result=await answerAquariumQuestion(body,{
     runtimeRunner:async q=>{
      const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[]);
      return{runtime,providerDiagnostics:{
       status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
       searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
       fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null,
      }};
     },
     generator:async()=>{throw Error('NO_LLM_IN_BROWSER_FIRST_DIVERGENCE_TEST')},
     knowledgeGapRecorder:async()=>undefined,
    });
    outputs.push(result);
    await route.fulfill({status:200,contentType:'text/event-stream',body:sse([
     ['progress',{stage:'intake'}],['progress',{stage:'knowledge'}],
     ['progress',{stage:'answer'}],['result',result],
    ])});
   }catch(err){
    await route.fulfill({status:500,contentType:'application/json',
     body:JSON.stringify({error:String(err).slice(0,160)})});
   }
  });
  try{
   await page.goto(base+'/care',{waitUntil:'domcontentloaded',timeout:30000});
   const qa=page.locator('[data-care-qa-panel]');await qa.waitFor({timeout:16000});
   for(let i=0;i<prompts.length;i++){
    await qa.locator('textarea').fill(prompts[i]);
    await qa.getByRole('button',{name:/问 Aqua|Ask Aqua/}).click();
    await page.waitForFunction(expected=>document.querySelectorAll('[data-care-qa-pending-question]').length===0
      && Boolean(document.querySelector('[data-care-qa-result]')?.textContent?.includes(expected)),
      [i===0?'迷你鹦鹉鱼':i===1?'共同守着陶罐':'鱼卵'],{timeout:22000});
    // Wait for the answer most recently requested, not just a stale
    // previous result containing the same species and egg terms.
    await page.waitForFunction(n=>document.querySelector('[data-care-qa-result]')?.textContent?.includes(
       n===1?'共同守着陶罐':n===2?'原位置和周围':'迷你鹦鹉鱼'),i,{timeout:15000});
    assert.equal(requests[i]?.question,prompts[i],width+' turn '+i);
    assert.equal(requests[i]?.history.length,i*2,width+' turn '+i+' history length');
    if(i>0)assert.equal(requests[i]?.history[2*(i-1)].content,prompts[i-1]);
   }
   assert.equal(outputs.length,3);
   assert.notEqual(outputs[1].answerMode,'out_of_scope');
   assert.notEqual(outputs[2].answerMode,'out_of_scope');
   assert.match(outputs[2].answer,/已经产卵/);
   assert.match(outputs[2].answer,/原位置和周围/);
   assert.notEqual(outputs[1].answer,outputs[2].answer);
   await page.screenshot({path:'evals/aquarium-qa/m0-breeding-'+width+'-2026-11-02.png',fullPage:false});
   await page.reload({waitUntil:'domcontentloaded'});
   const qaAfter=page.locator('[data-care-qa-panel]');await qaAfter.waitFor();
   assert.match(await qaAfter.locator('[data-care-qa-result]').innerText(),/原位置和周围/,
    width+' should reload most recent completed conversation');
   assert.deepEqual(errors,[],width+' browser pageerrors');
   console.log(JSON.stringify({width,requests:requests.length,historyLengths:requests.map(x=>x.history.length),
    modelsCalled:0,externalOriginalsFetched:0,sourceKind:'real answerAquariumQuestion + current canonical index through Playwright intercepted SSE',reloaded:true,status:'PASSED'}));
  }finally{await page.close();}
 }
 console.log('AQUA_M0_BREEDING_BROWSER=PASS real local answer-service code, 390+1440, history 0/2/4, reload, no LLM/web or database');
}finally{await browser.close();}
