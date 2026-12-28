import assert from 'node:assert/strict';
import {chromium} from 'playwright';

// Intercept all model requests: no paid model invocation or production writes.
const base=process.env.AQUA_PREVIEW_URL||'http://127.0.0.1:3135';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const reply={
  answer:'测试回答：先核对水质记录和过滤状态。这是隔离浏览器的虚构测试回执，不是实际养护建议。',
  answerMode:null,risk:'low',requiresClarification:false,mentionedSpeciesIds:[],
  suggestedActions:[],sources:[],grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
};
const sse=events=>events.map(([event,data])=>'event: '+event+'\ndata: '+JSON.stringify(data)+'\n\n').join('');
const errors=[];
try{
  for(const width of [1280,390]){
    const context=await browser.newContext({viewport:{width,height:844},locale:'zh-CN'});
    const page=await context.newPage();page.setDefaultTimeout(25000);
    const calls=[],requests=[];
    let releaseFirstReply;
    const firstReplyGate = new Promise(resolve => { releaseFirstReply = resolve; });
    page.on('pageerror',e=>errors.push({width,error:e.message}));
    await page.addInitScript(()=>{
      window.__careScrollOps=[];
      const orig=Element.prototype.scrollIntoView;
      Element.prototype.scrollIntoView=function(...args){
        if(this.closest('[data-care-qa-panel]'))
          window.__careScrollOps.push({type:'ancestor-scroll',args:args[0]||null});
        return orig.apply(this,args);
      };
      const scrollTo=Element.prototype.scrollTo;
      Element.prototype.scrollTo=function(...args){
        if(this.matches('[data-care-qa-output]'))
          window.__careScrollOps.push({type:'internal-pane',args:args[0]||null});
        return scrollTo.apply(this,args);
      };
    });
    await page.route('**/api/v1/aquarium-qa/ask/stream',async route=>{
      const body=route.request().postDataJSON();requests.push(body);
      if(requests.length===1) await firstReplyGate;
      else await new Promise(r=>setTimeout(r,180));
      await route.fulfill({status:200,contentType:'text/event-stream',body:sse([
        ['progress',{stage:'intake'}],
        ['progress',{stage:'knowledge'}],
        ['progress',{stage:'answer'}],
        ['result',reply],
      ])});
    });
    await page.goto(base+'/care',{waitUntil:'domcontentloaded'});
    await page.getByRole('button',{name:/立即问诊/}).first().click();
    const panel=page.locator('[data-care-qa-panel]');
    await panel.waitFor();
    const input=panel.locator('input[data-care-qa-question]');
    await input.fill('我的鱼缸水质突然浑浊，应该先检查什么？');
    assert.equal(await input.evaluate(el=>document.activeElement===el),true);
    await panel.getByRole('button',{name:'发送'}).click();
    await page.waitForTimeout(160);
    assert.equal(await input.isEnabled(),true,'next draft must remain editable during response');
    await input.fill('补充：滤棉刚清洗过');
    const draft=await input.inputValue();
    assert.equal(draft,'补充：滤棉刚清洗过');
    assert.equal(await panel.getByRole('button',{name:'发送'}).count(),0,
      'send action must be replaced with Cancel while a model request is active');
    assert.equal(await panel.locator('[data-care-qa-cancel]').count(),1,
      'single active request offers explicit cancellation instead');
    assert.equal(requests.length,1,'concurrent request never dispatched');
    releaseFirstReply();
    await panel.getByText(/测试回答：先核对水质记录和过滤状态/).waitFor({timeout:13000});
    assert.equal(await input.inputValue(),draft,'draft must survive completion');
    const afterFirst=await page.evaluate(()=>({
      ops:window.__careScrollOps,
      scrollY:window.scrollY,
      composerFocused:document.activeElement?.id==='care-qa-question'
    }));
    assert.equal(afterFirst.ops.filter(o=>o.type==='ancestor-scroll').length,0,
      'care messages must not invoke scrollIntoView on ancestors');
    assert.ok(afterFirst.ops.every(o=>o.type==='internal-pane'));
    await panel.getByRole('button',{name:'发送'}).click();
    await panel.locator('[data-care-qa-context-retained]').getByText(/2 轮/).waitFor({timeout:15000});
    assert.equal(requests.length,2);
    assert.equal(requests[1].question,draft);
    assert.equal(requests[1].history.length,2,'second request retains first exchange');
    assert.equal(await input.inputValue(),'');
    const afterSecond=await page.evaluate(()=>({
      ops:window.__careScrollOps,
      scrollY:window.scrollY,
      focused:document.activeElement?.id,
      outputTop:document.querySelector('[data-care-qa-output]')?.scrollTop
    }));
    assert.equal(afterSecond.ops.filter(o=>o.type==='ancestor-scroll').length,0);
    assert.deepEqual(errors.filter(e=>e.width===width),[]);
    console.log('AQUA_CARE_QA_DRAFT_DURING_STREAM_NO_PAGE_JITTER_PASS',
      JSON.stringify({width,requests:requests.length,
        firstQuestionRetained:true,firstDraft: draft,
        scrollCalls:afterSecond.ops.length,ancestorScrollCalls:0,windowY:afterSecond.scrollY,
        internalScrollCalls:afterSecond.ops.filter(o=>o.type==='internal-pane').length}));
    await context.close();
  }
  assert.deepEqual(errors,[]);
  console.log('AQUA_CARE_QA_CONTINUOUS_INPUT_AND_SAFE_SCROLL_E2E_PASS');
}finally{await browser.close()}
