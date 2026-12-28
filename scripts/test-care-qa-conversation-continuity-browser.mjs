import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const browser=await chromium.launch({headless:true});
const original='迷你鹦鹉鱼为什么不产卵';
const eggs='迷你鹦鹉鱼下了蛋但没有小鱼';
const follow='那接下来要注意什么？';
const sse=events=>events.map(([event,data])=>'event: '+event+'\n'+'data: '+JSON.stringify(data)+'\n\n').join('');
const reply=(answer,extra={})=>({
 answer,answerMode:null,risk:'low',requiresClarification:true,
 mentionedSpeciesIds:['sp_0021'],suggestedActions:[],sources:[],
 grounding:{canonicalUnitIds:['species:sp_0021:socialBehavior'],externalEvidenceIds:[]},
 ...extra,
});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:844},isMobile:width===390});
  const requests=[],errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('aquaguide_locale','zh-CN'));
  await page.route('**/api/v1/aquarium-qa/ask/stream',async route=>{
   const body=route.request().postDataJSON();requests.push(body);
   const q=body.question;
   if(q.includes('故意失败')){
    await route.fulfill({status:200,contentType:'text/event-stream',body:sse([
     ['progress',{stage:'intake'}],['error',{message:'暂时无法回答，请重试'}],
    ])});return;
   }
   if(q==='补充背景问答测试'){
    const supplemented=body.context?.aquariumSummary?.includes('呼吸情况：正常');
    const result=reply(supplemented
      ?'结论：已收到补充信息，暂未发现急促呼吸。\n\n下一步：继续观察活动和水质。'
      :'结论：初步先检查呼吸。\n\n下一步：观察有没有浮头。\n\n追问：呼吸现在如何？',{
      answerMode:'safe_guidance',risk:'high',requiresClarification:!supplemented,
      clarification:supplemented?undefined:{id:'breathing',prompt:'呼吸现在如何？',options:[
       {label:'看起来正常',value:'呼吸情况：正常'},
       {label:'很急促',value:'呼吸情况：急促'},
      ]},
      grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
    });
    await route.fulfill({status:200,contentType:'text/event-stream',body:sse([
     ['progress',{stage:'intake'}],['result',result],
    ])});return;
   }
   const answer=q===original?'结论：尚不能据此判定不育。\n\n下一步：先观察鱼卵和领地冲突。'
    :q===eggs?'结论：已经有鱼卵，说明发生过产卵。\n\n下一步：观察鱼卵变化，不要盲目升温。'
    :q===follow?'结论：接着观察卵的颜色和变化。\n\n下一步：记录变化，保持水温稳定。'
    :'结论：可以先观察水质变化。\n\n下一步：记录已有鱼的状态。';
   if(q===eggs)await new Promise(resolve=>setTimeout(resolve,900));
   await route.fulfill({status:200,contentType:'text/event-stream',body:sse([
    ['progress',{stage:'intake'}],['progress',{stage:'knowledge'}],
    ['knowledge_summary',{matchedCount:1,answerableFromKnowledge:false,elapsedMs:14}],
    ['progress',{stage:'answer'}],['result',reply(answer)],
   ])});
  });
  try{
   await page.goto(base+'/care',{waitUntil:'domcontentloaded',timeout:30000});
   const qa=page.locator('[data-care-qa-panel]');await qa.waitFor({timeout:16000});
   const submit=async q=>{await qa.locator('textarea').fill(q);await qa.getByRole('button',{name:/问 Aqua|Ask Aqua/}).click()};
   await submit(original);
   await qa.locator('[data-care-qa-result]').getByText(/尚不能据此判定不育/).waitFor({timeout:12000});
   assert.equal(await qa.locator('[data-care-qa-history]').count(),0);
   assert.equal(await qa.locator('[data-care-qa-observation-choices] button').count(),4);
   await qa.locator('[data-care-qa-observation=eggs]').click();
   await qa.locator('[data-care-qa-progress]').waitFor({timeout:5000});
   assert.match(await qa.locator('[data-care-qa-result]').innerText(),/尚不能据此判定不育/,
    'first answer must remain visible while choosing');
   assert.equal(await qa.locator('[data-care-qa-live-detail]').getAttribute('open'),null,
    'technical progress stages collapsed by default');
   assert.match(await qa.locator('[data-care-qa-pending-question]').innerText(),/已经|鱼卵|卵/);
   await qa.locator('[data-care-qa-result]').getByText(/已经有鱼卵/).waitFor({timeout:12000});
   assert.equal(await qa.locator('[data-care-qa-history] [data-care-qa-turn]').count(),1);
   assert.match(await qa.locator('[data-care-qa-history]').innerText(),/尚不能据此判定不育/);
   assert.equal(requests[1].question,eggs);
   assert.equal(requests[1].history.length,2,'even null answerMode must be included');
   assert.equal(requests[1].history[0].content,original);
   assert.match(requests[1].history[1].content,/尚不能据此判定不育/);
   assert.equal(await qa.locator('[data-care-qa-observation-applied]').count(),1);
   await submit(follow);
   await qa.locator('[data-care-qa-result]').getByText(/接着观察卵/).waitFor({timeout:12000});
   assert.equal(await qa.locator('[data-care-qa-history] [data-care-qa-turn]').count(),2);
   assert.equal(requests[2].history.length,4,'3rd turn must inherit both previous Q/As');
   const viewport=await page.evaluate(()=>({page:document.documentElement.scrollWidth,inner:innerWidth}));
   assert.ok(viewport.page<=viewport.inner+1,'no mobile overflow');
   await submit('故意失败');
   await qa.getByRole('alert').getByText('暂时无法回答，请重试').waitFor({timeout:12000});
   assert.match(await qa.locator('[data-care-qa-result]').innerText(),/接着观察卵/,
    'failed new request must not remove last good reply');
   assert.equal(await qa.locator('[data-care-qa-history] [data-care-qa-turn]').count(),2);
   await page.reload({waitUntil:'domcontentloaded',timeout:30000});
   await qa.waitFor({timeout:16000});
   await qa.locator('[data-care-qa-result]').getByText(/接着观察卵/).waitFor();
   assert.equal(await qa.locator('[data-care-qa-history] [data-care-qa-turn]').count(),2,
    'conversation must survive full same-tab reload');
   await page.goto(base+'/aquarium',{waitUntil:'domcontentloaded',timeout:30000});
   await page.goto(base+'/care',{waitUntil:'domcontentloaded',timeout:30000});
   await qa.waitFor();
   await qa.locator('[data-care-qa-result]').getByText(/接着观察卵/).waitFor();
   assert.equal(await qa.locator('[data-care-qa-history] [data-care-qa-turn]').count(),2,
    'conversation must survive page navigation');
   await qa.locator('[data-care-qa-new-conversation]').click();
   assert.equal(await qa.locator('[data-care-qa-result]').count(),0);
   assert.equal(await qa.locator('[data-care-qa-history]').count(),0);
   await submit('重新开始测试');
   await qa.locator('[data-care-qa-result]').getByText(/可以先观察水质变化/).waitFor();
   assert.equal(requests.at(-1).history.length,0,'new conversation resets request history');

   await submit('补充背景问答测试');
   await qa.locator('[data-care-qa-result]').getByText(/初步先检查呼吸/).waitFor();
   const quick=qa.locator('[data-care-qa-quick]');
   await quick.getByRole('button',{name:'看起来正常'}).click();
   await qa.locator('[data-care-qa-result]').getByText(/已收到补充信息/).waitFor({timeout:12000});
   assert.ok(requests.at(-1).context.aquariumSummary.includes('呼吸情况：正常'),
     'system clarification must be sent as additional context');
   assert.ok(requests.at(-1).history.length>=4,
     'preliminary safety answers must be included in previous context');
   assert.match(await qa.locator('[data-care-qa-history]').innerText(),/初步先检查呼吸/,
     'choosing system clarification must preserve original answer');
   await submit('那接下来呢？');
   await qa.locator('[data-care-qa-result]').getByText(/可以先观察水质变化/).waitFor({timeout:12000});
   assert.ok(requests.at(-1).history.some(turn=>
     turn.role==='user'&&turn.content.includes('呼吸情况：正常')),
     'the THIRD follow-up must retain the observation that had been submitted as extraContext');
   await page.reload({waitUntil:'domcontentloaded',timeout:30000});
   await qa.waitFor();
   await submit('接着呢？');
   await qa.locator('[data-care-qa-current-question]').getByText('接着呢？').waitFor();
   await qa.locator('[data-care-qa-result]').getByText(/可以先观察水质变化/).waitFor();
   assert.ok(requests.at(-1).history.some(turn=>
     turn.role==='user'&&turn.content.includes('呼吸情况：正常')),
     'the answered observation must survive same-tab reload in API history');
   assert.deepEqual(errors,[],'no runtime errors');
   console.log('CARE_QA_CONTINUITY_BROWSER_PASS '+width+'px, requests='+requests.length);
  }finally{await page.close()}
 }
}finally{await browser.close()}
