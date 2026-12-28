import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
const first='鱼缸里的鱼一直浮头怎么办？',follow='那接下来怎么办？';
try{
 for(const locale of ['en','zh']){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true});
  let requests=0;
  await page.route('**/api/v1/aquarium-qa/ask',async route=>{
   const body=route.request().postDataJSON();
   requests++;
   assert.equal(body.question,requests===1?first:follow);
   if(requests===1)assert.equal(body.history.length,0);
   if(requests===2){
    assert.equal(body.history.length,2);
    assert.deepEqual(body.history[0],{role:'user',content:first});
    assert.equal(body.history[1].role,'assistant');
   }
   await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:{
    answer:requests===1?'先检查水面供氧。':'继续检查过滤和氨、亚硝酸盐。',
    answerMode:'kb_answer',risk:'high',requiresClarification:false,mentionedSpeciesIds:[],
    suggestedActions:[{type:'open_care',label:'查看完整养护指南',careGuideId:'care_09'}],
    sources:[],grounding:{canonicalUnitIds:['care:care_09:summary'],externalEvidenceIds:[]}
   }})});
  });
  try{
   await page.addInitScript(lang=>localStorage.setItem('aquaguide_locale',lang),locale==='zh'?'zh-CN':'en');
   await page.goto((process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000')+'/care');
   const qa=page.locator('[data-care-qa-panel]');
   await qa.waitFor({timeout:16000});
   await qa.locator('textarea').fill(first);
   await qa.getByRole('button',{name:/Ask Aqua|问 Aqua/i}).click();
   await qa.getByText(/先检查水面供氧/).waitFor();
   await qa.locator('textarea').fill(follow);
   await qa.getByRole('button',{name:/Ask Aqua|问 Aqua/i}).click();
   await qa.getByText(/继续检查过滤/).waitFor();
   assert.equal(requests,2);
   await qa.getByRole('button',{name:/查看完整养护指南|Open full care guide/i}).click();
   await page.locator('[data-care-active-step]').waitFor();
   console.log('PASS Care two-turn browser '+locale);
  }finally{await page.close();}
 }
 console.log('CARE_QA_FOLLOWUP_BROWSER=PASS');
}finally{await browser.close();}
