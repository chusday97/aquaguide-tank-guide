import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const sample='过滤器滤材可以用自来水直接冲吗？';
const reply={answer:'结论：清洗生化滤材前先断电，用原缸旧水轻柔漂洗。',answerMode:'kb_answer',risk:'low',requiresClarification:false,mentionedSpeciesIds:[],suggestedActions:[{type:'open_care',label:'查看完整养护指南',careGuideId:'care_19'}],sources:[],grounding:{canonicalUnitIds:['care:care_19:summary','care:care_19:immediate:1'],externalEvidenceIds:[]}};
const browser=await chromium.launch({headless:true});
try {
 for(const locale of ['en','zh']){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const errors=[];let requests=0;
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/api/v1/aquarium-qa/ask',async route=>{
   requests++;const body=route.request().postDataJSON();assert.equal(body.question,sample);assert.ok(body.context && typeof body.context.aquariumSummary==='string');
   await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:reply,requestId:'care-qa-e2e'})});
  });
  try{
   await page.addInitScript(selectedLocale => localStorage.setItem('aquaguide_locale',selectedLocale),locale==='zh'?'zh-CN':'en');
   await page.goto(base+'/care',{waitUntil:'domcontentloaded',timeout:25000});
   const qa=page.locator('[data-care-qa-panel]');await qa.waitFor({timeout:15000});
   await qa.locator('textarea').fill(sample);
   await qa.getByRole('button',{name:locale==='zh'?/搜索指南/:/Search guides/i}).click();
   assert.equal(requests,0,'classic search cannot call LLM');
   await qa.locator('textarea').fill(sample);
   await qa.getByRole('button',{name:/问 Aqua|Ask Aqua/i}).click();
   await qa.locator('[data-care-qa-result]').getByText(/原缸旧水/).waitFor({timeout:15000});
   assert.equal(requests,1);
   await qa.getByRole('button',{name:/查看完整养护指南|Open full care guide/i}).click();
   await page.locator('[data-care-active-step]').waitFor({timeout:15000});
   assert.match(await page.locator('[data-care-active-step]').innerText(),/过滤|Filter|滤材/i);
   assert.deepEqual(errors,[]);
   console.log('PASS care ask + old search + guide handoff '+locale);
  }finally{await page.close()}
 }
 console.log('CARE_QA_RAG_DUAL_ENTRY_BROWSER=PASS bilingual mobile');
}finally{await browser.close()}
