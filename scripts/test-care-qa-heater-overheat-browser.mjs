import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const sse=events=>events.map(([event,payload])=>'event: '+event+'\n'+'data: '+JSON.stringify(payload)+'\n\n').join('');
const original='加热棒温度突然升高怎么办';
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:844},isMobile:width===390});
  const seen=[],errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('aquaguide_locale','zh-CN'));
  await page.route('**/api/v1/aquarium-qa/ask/stream',async route=>{
   const body=route.request().postDataJSON(),q=body.question;seen.push(q);
   const danger=/漏电|玻璃破裂/u.test(q);
   const measured=/独立温度计实测水温偏高/u.test(q);
   const answer=danger?'结论：加热棒破裂漏电属于电气危险。\n\n下一步：不要触碰水或潮湿插头；安全断开上游电源。'
    :measured?'结论：实际水温已经测得偏高，先按可能的过热处理。\n\n下一步：在安全位置停用异常加热器，维持增氧，不要骤降水温。'
    :'结论：不能将加热棒显示或设定值当成实际水温。\n\n下一步：先用独立温度计核实水温；如持续加热，在安全位置断电。';
   const result={answer,answerMode:danger?'safe_guidance':null,risk:danger||measured?'high':'medium',
    requiresClarification:!danger,mentionedSpeciesIds:[],sources:[],suggestedActions:[],
    grounding:{canonicalUnitIds:[],externalEvidenceIds:[]}};
   await route.fulfill({status:200,contentType:'text/event-stream',body:sse([
     ['progress',{stage:'intake'}],['progress',{stage:'knowledge'}],['progress',{stage:'answer'}],['result',result]
   ])});
  });
  try{
   await page.goto(base+'/care',{waitUntil:'domcontentloaded',timeout:30000});
   const panel=page.locator('[data-care-qa-panel]');await panel.waitFor({timeout:15000});
   const ask=async q=>{await panel.locator('textarea').fill(q);await panel.getByRole('button',{name:/问 Aqua|Ask Aqua/}).click()};
   await ask(original);
   await panel.getByText(/不能将加热棒显示或设定值当成实际水温/).waitFor({timeout:12000});
   const choices=panel.locator('[data-care-qa-observation-choices]');
   assert.equal(await choices.locator('button').count(),3,'only three bounded temperature evidence choices');
   assert.equal(await panel.locator('[data-care-answer-optional]').count(),0,'no duplicated raw followup question');
   assert.equal(await panel.locator('[data-care-qa-illustrated-guides]').count(),0,'no unrelated Guide image without eligible source');
   const dims=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth,
     heights:[...document.querySelectorAll('[data-care-qa-observation-choices] button')].map(e=>e.getBoundingClientRect().height)}));
   assert.ok(dims.scroll<=dims.viewport+1,'mobile no horizontal overflow');
   assert.ok(dims.heights.every(h=>h>=44),'minimum 44px tap targets');
   await choices.locator('[data-care-qa-observation=heater-measured]').click();
   await panel.getByText(/实际水温已经测得偏高/).waitFor({timeout:12000});
   assert.equal(seen.length,2,'button reruns live Ask endpoint once');
   assert.ok(seen[1].includes('独立温度计实测水温偏高'));
   assert.equal(await panel.locator('[data-care-qa-observation-choices]').count(),0,'do not re-ask measured status');
   assert.equal(await panel.locator('[data-care-qa-observation-applied]').count(),1);
   await ask('鱼缸加热棒裂了漏电，水温升高');
   await panel.getByText(/加热棒破裂漏电属于电气危险/).waitFor();
   assert.equal(await panel.locator('[data-care-qa-observation-applied]').count(),0,'unrelated question resets selection');
   assert.equal(await panel.locator('[data-care-qa-observation-choices]').count(),0,'wet electrical hazard has no questionnaire');
   assert.deepEqual(errors,[],'no browser JS errors');
   console.log('HEATER_OVERHEAT_BROWSER_PASS '+width+'px requests='+seen.length);
  }finally{await page.close()}
 }
}finally{await browser.close()}
