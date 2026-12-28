import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const sse=events=>events.map(([event,data])=>'event: '+event+'\n'+'data: '+JSON.stringify(data)+'\n\n').join('');
const browser=await chromium.launch({headless:true});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:844},isMobile:width===390});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('aquaguide_locale','zh-CN'));
  await page.route('**/api/v1/aquarium-qa/ask/stream',async route=>{
   const question=route.request().postDataJSON().question;
   if(question==='限流查询'){
    await route.fulfill({status:429,contentType:'application/json',
     headers:{'Retry-After':'240'},
     body:JSON.stringify({error:{code:'RATE_LIMITED',message:'本小时的问答次数已用完'}})});
   }else if(question==='错误输入查询'){
    await route.fulfill({status:400,contentType:'application/json',
     body:JSON.stringify({error:{code:'VALIDATION_ERROR'}})});
   }else{
    await route.fulfill({status:200,contentType:'text/event-stream',body:sse([
     ['progress',{stage:'intake'}],['result',{answer:'结论：先检查鱼缸状态。\n\n下一步：观察呼吸和过滤。',
       answerMode:null,risk:'low',requiresClarification:false,mentionedSpeciesIds:[],
       suggestedActions:[],sources:[],grounding:{canonicalUnitIds:[],externalEvidenceIds:[]}}],
    ])});
   }
  });
  try{
   await page.goto(base+'/care',{waitUntil:'domcontentloaded',timeout:30000});
   const qa=page.locator('[data-care-qa-panel]');await qa.waitFor();
   const ask=async q=>{
    await qa.locator('textarea').fill(q);
    await qa.getByRole('button',{name:/问 Aqua|Ask Aqua/}).click();
   };
   await ask('鱼缸状态');
   await qa.locator('[data-care-qa-result]').getByText(/先检查鱼缸状态/).waitFor();
   await ask('限流查询');
   await qa.getByRole('alert').getByText(/本小时的问答次数已用完，约 4 分钟后再试/).waitFor();
   assert.match(await qa.locator('[data-care-qa-result]').innerText(),/先检查鱼缸状态/);
   assert.equal(await qa.locator('[data-care-qa-history]').count(),0,'unsuccessful requests are not completed turns');
   await ask('错误输入查询');
   await qa.getByRole('alert').getByText(/问题内容不符合要求，请修改后再试/).waitFor();
   assert.match(await qa.locator('[data-care-qa-result]').innerText(),/先检查鱼缸状态/);
   assert.deepEqual(errors,[]);
   console.log('CARE_QA_QUOTA_BROWSER_PASS width='+width+'px; honest retry time, validation, previous reply remains');
  }finally{await page.close()}
 }
}finally{await browser.close()}
