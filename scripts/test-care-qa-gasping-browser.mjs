import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const sse=items=>items.map(([event,data])=>'event: '+event+'\n'+'data: '+JSON.stringify(data)+'\n\n').join('');
const original='孔雀鱼突然一直浮头，呼吸急促';
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:844},isMobile:width===390});
  const seen=[],errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('aquaguide_locale','zh-CN'));
  await page.route('**/api/v1/aquarium-qa/ask/stream',async route=>{
   const input=route.request().postDataJSON();const question=input.question;seen.push(question);
   const hasOne=/只有一条鱼持续喘气/.test(question);
   const other=question==='鼠鱼偶尔冲到水面吞一口气正常吗';
   const answer=other?'结论：偶尔吸气不一定是急性缺氧。\n\n下一步：先观察行为和呼吸。'
    :hasOne?'结论：只有这一条鱼持续喘气，不能确定病因。\n\n下一步：先增加供氧并观察呼吸。'
    :'结论：鱼持续浮头急促喘气，需要尽快排查，不能确定单一病因。\n\n下一步：先检查供氧，改善水面扰动。\n\n追问：其他鱼有同样症状吗？';
   const result={answer,answerMode:other?null:'kb_answer',risk:other?'low':'high',requiresClarification:false,
    mentionedSpeciesIds:[],sources:[],suggestedActions:[],
    grounding:{canonicalUnitIds:other?[]:['care:care_09:summary','care:care_09:immediate:1'],externalEvidenceIds:[]}};
   await route.fulfill({status:200,contentType:'text/event-stream',body:sse([
    ['progress',{stage:'intake'}],['progress',{stage:'knowledge'}],['progress',{stage:'answer'}],['result',result]
   ])});
  });
  try{
   await page.goto(base+'/care',{waitUntil:'domcontentloaded',timeout:30000});
   const panel=page.locator('[data-care-qa-panel]');await panel.waitFor({timeout:15000});
   const ask=async text=>{await panel.locator('textarea').fill(text);await panel.getByRole('button',{name:/问 Aqua|Ask Aqua/}).click()};
   await ask(original);
   await panel.getByText(/鱼持续浮头急促喘气/).waitFor({timeout:12000});
   const options=panel.locator('[data-care-qa-observation-choices]');
   assert.equal(await options.locator('button').count(),3,'three optional observation buttons');
   assert.equal(await panel.locator('[data-care-answer-optional]').count(),0,'no duplicate generic followup');
   const layout=await page.evaluate(()=>({viewport:innerWidth,page:document.documentElement.scrollWidth,
    heights:[...document.querySelectorAll('[data-care-qa-observation-choices] button')].map(e=>e.getBoundingClientRect().height)}));
   assert.ok(layout.page<=layout.viewport+1,'no sideways scroll');
   assert.ok(layout.heights.every(h=>h>=44),'minimum tap size');
   assert.equal(await panel.locator('[data-care-qa-illustrated-guide=care_09]').count(),1,'actual Care09 cited image');
   await options.locator('[data-care-qa-observation=gasp-single]').click();
   await panel.getByText(/只有这一条鱼持续喘气/).waitFor({timeout:12000});
   assert.equal(seen.length,2,'one real followup request');
   assert.ok(seen[1].startsWith(original)&&seen[1].includes('只有一条鱼持续喘气'));
   assert.equal(await panel.locator('[data-care-qa-observation-choices]').count(),0,'no repeat count question');
   assert.equal(await panel.locator('[data-care-qa-observation-applied]').count(),1);
   await ask('鼠鱼偶尔冲到水面吞一口气正常吗');
   await panel.getByText(/偶尔吸气不一定是急性缺氧/).waitFor();
   assert.equal(await panel.locator('[data-care-qa-observation-choices]').count(),0,'normal species route no acute quiz');
   assert.equal(await panel.locator('[data-care-qa-observation-applied]').count(),0,'new issue clears selection');
   assert.deepEqual(errors,[]);
   console.log('GASPING_BROWSER_PASS '+width+'px requests='+seen.length);
  }finally{await page.close()}
 }
}finally{await browser.close()}
