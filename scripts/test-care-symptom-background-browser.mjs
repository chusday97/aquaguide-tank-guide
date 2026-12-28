import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const question='孔雀鱼头变大，不活跃';
const reply={
 answer:'结论：需要排查，但不能确定病因。\n\n原因：\n• 需要区分局部肿块与眼球凸出。\n\n下一步：\n• 先检查供氧和水质。\n\n追问：鱼缸多少升？持续多久？',
 answerMode:'safe_guidance',risk:'high',requiresClarification:true,
 clarification:{id:'swelling_location',prompt:'变大的是哪个位置？',options:[
  {label:'眼睛鼓出来',value:'症状位置：眼球凸出'},
  {label:'眼睛旁边肿',value:'症状位置：眼睛旁边肿'},
  {label:'整个头变大',value:'症状位置：整个头变大'},
  {label:'不清楚',value:'症状位置：不清楚'},
 ]},
 mentionedSpeciesIds:[],suggestedActions:[{type:'open_aquarium',label:'查看鱼缸资料（可选）'}],
 sources:[],grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
};
const browser=await chromium.launch({headless:true});
try{
 for(const language of ['zh','en']){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];const requests=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/api/v1/aquarium-qa/ask',async route=>{
    const payload=route.request().postDataJSON();requests.push(payload);
    const answer=requests.length===2
      ? {...reply,answer:'结论：仍需观察。\n\n原因：\n• 你补充了眼睛旁边肿，先区分眼周局部肿胀和眼球突出。\n\n下一步：\n• 检查呼吸。',
        clarification:{id:'breathing',prompt:'鱼现在呼吸怎么样？',options:[
          {label:'看起来正常',value:'呼吸情况：呼吸正常'},
          {label:'很急促',value:'呼吸情况：呼吸急促'},
          {label:'不清楚',value:'呼吸情况：不清楚'},
        ]}}
      : requests.length===3
      ? {...reply,answer:'结论：目前呼吸正常。\n\n下一步：\n• 持续记录变化。',
        clarification:{id:'onset',prompt:'持续多久了？',options:[
          {label:'今天开始',value:'持续时间：今天开始'},
          {label:'两三天了',value:'持续时间：持续两三天'},
          {label:'不清楚',value:'持续时间：不清楚'},
        ]}}
      : requests.length===4
      ? {...reply,answer:'结论：已经结合60L和观察时间更新判断。\n\n下一步：\n• 检查过滤和水质。',
        clarification:undefined,requiresClarification:false}
      : reply;
    await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:answer,requestId:'symptom-triage-browser'})});
  });
  try{
    await page.addInitScript(value=>localStorage.setItem('aquaguide_locale',value),language==='zh'?'zh-CN':'en');
    await page.goto(base+'/care',{waitUntil:'domcontentloaded',timeout:25000});
    const panel=page.locator('[data-care-qa-panel]');await panel.waitFor({timeout:16000});
    await panel.locator('textarea').fill(question);
    await panel.getByRole('button',{name:/Ask Aqua|问 Aqua/i}).click();
    const background=panel.locator('[data-care-qa-background]');await background.waitFor({timeout:12000});
    assert.equal(requests.length,1);
    assert.equal(requests[0].question,question);
    assert.equal(await background.locator('input').count(),0,'no four-field form on first screen');
    assert.equal(await background.locator('[data-care-qa-quick] button').count(),4);
    await background.getByRole('button',{name:'眼睛旁边肿'}).click();
    await panel.locator('[data-care-qa-result]').getByText(/你补充了眼睛旁边肿/).waitFor({timeout:12000});
    assert.equal(requests.length,2);
    assert.equal(requests[1].question,question);
    assert.match(requests[1].context?.aquariumSummary??'',/症状位置：眼睛旁边肿/);
    await background.getByRole('button',{name:'看起来正常'}).click();
    await panel.locator('[data-care-qa-result]').getByText(/目前呼吸正常/).waitFor({timeout:12000});
    assert.equal(requests.length,3);
    assert.match(requests[2].context?.aquariumSummary??'',/眼睛旁边肿；呼吸情况：呼吸正常/);
    await background.getByRole('button',{name:/还有其他信息|I want to add other details/}).click();
    assert.equal(await background.locator('input').count(),1,'optional one-line text only');
    await background.locator('input').fill('60L，水温25℃，氨未测，昨天开始');
    await background.getByRole('button',{name:/更新建议|Check again/}).click();
    await panel.locator('[data-care-qa-result]').getByText(/已经结合60L和观察时间更新判断/).waitFor({timeout:12000});
    assert.equal(requests.length,4);
    assert.equal(requests[3].question,question);
    const ctx=requests[3].context?.aquariumSummary??'';
    for(const v of ['症状位置：眼睛旁边肿','呼吸情况：呼吸正常','60L','25℃','氨未测'])assert.ok(ctx.includes(v),v);
    assert.deepEqual(requests[3].context?.selectedSpeciesIds,[]);
    assert.deepEqual(errors,[]);
    console.log('CARE_ONE_TAP_BROWSER_PASS '+language+' 390px quick answers, cumulative context and optional single-line detail');
  }finally{await page.close()}
 }
}finally{await browser.close()}
