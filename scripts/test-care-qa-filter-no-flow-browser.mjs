import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const sse=(events)=>events.map(([event,payload])=>'event: '+event+'\n'+'data: '+JSON.stringify(payload)+'\n\n').join('');
const noFlow='过滤器嗡嗡响但不出水';
const canister='我用的是外置桶滤，现在电机有声音但不出水';
try{
 for(const [width,height] of [[390,844],[1440,900]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:width===390});
  const seen=[],errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.addInitScript(()=>localStorage.setItem('aquaguide_locale','zh-CN'));
  await page.route('**/api/v1/aquarium-qa/ask/stream',async route=>{
   const data=route.request().postDataJSON(),q=data.question;seen.push(q);
   const danger=/漏电/.test(q),first=q===noFlow,known=q===canister;
   const answer=danger
    ? '结论：漏电是电气危险。\n\n下一步：不要触碰水或潮湿插头，从安全的断路器断电并联系专业人员。'
    : first
      ? '结论：目前过滤器没有形成正常出水，不是单纯噪声。\n\n下一步：先断开电源，核对水位、进水口与管路。\n\n追问：你用的是哪种过滤器？'
      : known
        ? '结论：你用的是桶滤，没有正常出水。\n\n下一步：在断电后核对软管、阀门和引水状态，按型号说明操作。'
        : '结论：请确认异常设备。\n\n下一步：暂时停用并检查。';
   const result={answer,answerMode:danger?'safe_guidance':null,risk:danger?'high':'medium',
    requiresClarification:!danger,mentionedSpeciesIds:[],sources:[],
    suggestedActions:[],grounding:{canonicalUnitIds:[],externalEvidenceIds:[]}};
   await route.fulfill({status:200,contentType:'text/event-stream',body:sse([
    ['progress',{stage:'intake'}],['progress',{stage:'knowledge'}],['progress',{stage:'answer'}],['result',result],
   ])});
  });
  try{
   await page.goto(base+'/care',{waitUntil:'domcontentloaded'});
   const panel=page.locator('[data-care-qa-panel]');await panel.waitFor({timeout:15000});
   const submit=async q=>{await panel.locator('textarea').fill(q);await panel.getByRole('button',{name:/问 Aqua|Ask Aqua/}).click();};
   await submit(noFlow);
   await panel.getByText(/目前过滤器没有形成正常出水/).waitFor();
   const options=panel.locator('[data-care-qa-observation-choices] button');
   assert.equal(await options.count(),4,'four equipment choices, optional');
   assert.equal(await panel.locator('[data-care-answer-optional]').count(),0,'no duplicate follow-up');
   assert.equal(await panel.locator('[data-care-qa-illustrated-guides]').count(),0,'no invented filter image without matching cited guide');
   const geom=await page.evaluate(()=>({max:document.documentElement.scrollWidth,viewport:window.innerWidth,
    heights:[...document.querySelectorAll('[data-care-qa-observation-choices] button')].map(x=>x.getBoundingClientRect().height)}));
   assert.ok(geom.max<=geom.viewport+1&&geom.heights.every(h=>h>=44),'mobile options fit and are touchable');
   await panel.locator('[data-care-qa-observation=filter-canister]').click();
   await panel.getByText(/你用的是桶滤，没有正常出水/).waitFor();
   assert.deepEqual(seen.slice(0,2),[noFlow,canister],'choice re-runs API with explicit device type');
   assert.equal(await panel.locator('[data-care-qa-observation-choices]').count(),0,'already answered equipment type not asked twice');
   assert.equal(await panel.locator('[data-care-qa-observation-applied]').count(),1);
   await submit('鱼缸过滤器漏电不出水');
   await panel.getByText(/漏电是电气危险/).waitFor();
   assert.equal(await panel.locator('[data-care-qa-observation-applied]').count(),0);
   assert.equal(await panel.locator('[data-care-qa-observation-choices]').count(),0,'electrical danger cannot show generic equipment quiz');
   assert.deepEqual(errors,[]);
   console.log('FILTER_NO_FLOW_BROWSER_PASS '+width+'px '+seen.length+' requests');
  }finally{await page.close();}
 }
}finally{await browser.close();}
