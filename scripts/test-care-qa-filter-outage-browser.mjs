import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const sse=events=>events.map(([event,data])=>'event: '+event+'\n'+'data: '+JSON.stringify(data)+'\n\n').join('');
const start='鱼缸停电八小时后怎么恢复过滤';
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:844},isMobile:width===390});
  const requests=[],errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>localStorage.setItem('aquaguide_locale','zh-CN'));
  await page.route('**/api/v1/aquarium-qa/ask/stream',async route=>{
   const input=route.request().postDataJSON();requests.push(input);
   const danger=/漏电/.test(input.question);
   const chosen=/外置桶滤/.test(input.question);
   const answer=danger
    ? '结论：先处理电气危险。\n\n下一步：不要接触潮湿设备。'
    : chosen
      ? '结论：已知是外置桶滤，停电八小时。\n\n下一步：检查滞留水和阀门，再按型号恢复。'
      : '结论：过滤器停电八小时，恢复前先核查设备和供氧。\n\n下一步：确认安全断电并检查过滤器类型。';
   const result={answer,answerMode:danger?'safe_guidance':null,risk:danger?'high':'low',
    requiresClarification:!danger,mentionedSpeciesIds:[],sources:[],
    suggestedActions:[],grounding:{canonicalUnitIds:[],externalEvidenceIds:[]}};
   await route.fulfill({status:200,contentType:'text/event-stream',body:sse([
    ['progress',{stage:'intake'}],['progress',{stage:'knowledge'}],['progress',{stage:'answer'}],['result',result],
   ])});
  });
  try{
   await page.goto(base+'/care',{waitUntil:'domcontentloaded',timeout:30000});
   const panel=page.locator('[data-care-qa-panel]');await panel.waitFor({timeout:15000});
   const submit=async q=>{await panel.locator('textarea').fill(q);await panel.getByRole('button',{name:/问 Aqua|Ask Aqua/}).click()};
   await submit(start);
   await panel.getByText(/过滤器停电八小时，恢复前先核查设备/).waitFor({timeout:10000});
   const choices=panel.locator('[data-care-qa-observation-choices]');
   assert.equal(await choices.locator('button').count(),5,'five real equipment types including unknown');
   assert.equal(await panel.locator('[data-care-answer-optional]').count(),0,'no duplicate followup prose');
   assert.equal(await panel.locator('[data-care-qa-illustrated-guides]').count(),0,'uncited outage must not display source images');
   const layout=await page.evaluate(()=>({
    pageWidth:document.documentElement.scrollWidth,
    viewportWidth:window.innerWidth,
    buttonHeights:Array.from(document.querySelectorAll('[data-care-qa-observation-choices] button')).map(el=>el.getBoundingClientRect().height),
   }));
   assert.ok(layout.pageWidth<=layout.viewportWidth+1,'no horizontal overflow');
   assert.ok(layout.buttonHeights.every(h=>h>=44),'touch areas remain accessible');
   await choices.locator('[data-care-qa-observation=outage-canister]').click();
   await panel.getByText(/已知是外置桶滤，停电八小时/).waitFor({timeout:10000});
   assert.equal(requests.length,2,'observation makes new actual API call');
   assert.ok(requests[1].question.includes(start),'user supplied duration retained in follow-up');
   assert.ok(requests[1].question.includes('外置桶滤'),'selected device type retained');
   assert.equal(await panel.locator('[data-care-qa-observation-choices]').count(),0,'do not ask type twice');
   assert.equal(await panel.locator('[data-care-qa-observation-applied]').count(),1);
   await submit('过滤器漏电停电一晚');
   await panel.getByText(/先处理电气危险/).waitFor({timeout:10000});
   assert.equal(await panel.locator('[data-care-qa-observation-choices]').count(),0,'danger must never offer recovery quiz');
   assert.equal(await panel.locator('[data-care-qa-observation-applied]').count(),0,'new incident clears previous selection');
   assert.deepEqual(errors,[],'no JS runtime errors');
   console.log('FILTER_OUTAGE_BROWSER_PASS '+width+'px');
  }finally{await page.close()}
 }
}finally{await browser.close()}
