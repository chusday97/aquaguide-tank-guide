import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL??'http://127.0.0.1:3000';
const browser=await chromium.launch({headless:true});
const response={
 answer:'结论：需要先区分是真正堵塞，还是管路进气。\n\n可能原因：\n'+
  Array.from({length:24},(_,i)=>'- **排查方向 '+(i+1)+'：** 这里是浏览器可读性测试文本，不代表真实养护建议。').join('\n')+
  '\n\n建议：记录观察后再判断。',
 answerMode:null,risk:'low',requiresClarification:false,mentionedSpeciesIds:[],
 suggestedActions:[],sources:[],grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
};
const sse=(events)=>events.map(([type,data])=>'event: '+type+'\ndata: '+JSON.stringify(data)+'\n\n').join('');
try{
 for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:800}});
  const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/api/v1/aquarium-qa/ask/stream',async route=>{
   const body=route.request().postDataJSON();requests.push(body);
   await route.fulfill({status:200,contentType:'text/event-stream',body:sse([
    ['progress',{stage:'intake'}],['progress',{stage:'knowledge'}],
    ['progress',{stage:'answer'}],['result',response],
   ])});
  });
  await page.goto(base+'/care',{waitUntil:'domcontentloaded',timeout:20000});
  await page.getByRole('button',{name:/Ask Aqua AI|问 Aqua/}).first().click();
  const qa=page.locator('[data-care-qa-panel]');await qa.waitFor({timeout:8000});
  const submit=async(q)=>{await qa.locator('textarea').fill(q);await qa.locator('button[type=submit]').click()};
  await submit('我过滤器突然出水变小了，怎么排查？');
  await qa.locator('[data-care-qa-result]').getByText(/需要先区分/,{exact:false}).first().waitFor({timeout:12000});
  const scroll=page.locator('aside[role=dialog] [data-care-qa-output]');
  await scroll.evaluate(x=>x.scrollTop=x.scrollHeight);
  const first=await qa.evaluate(el=>{
   const composer=el.querySelector('[data-care-qa-composer]');
   const output=el.querySelector('[data-care-qa-output]');
   const aside=el.closest('aside');
   const rect=composer.getBoundingClientRect(),out=output.getBoundingClientRect(),dialog=aside.getBoundingClientRect();
   return {composerY:rect.top,composerBottom:rect.bottom,asideBottom:dialog.bottom,outputTop:out.top,outputBottom:out.bottom,
    outputScrollable:output.scrollHeight>output.clientHeight+60,withinDrawer:rect.top>=dialog.top&&rect.bottom<=dialog.bottom,
    viewportScroll:window.scrollY};
  });
  console.log('MAIN_CARE_DRAWER_'+width+' '+JSON.stringify(first));
  assert.ok(first.outputScrollable,'history and answers must scroll inside own pane');
  assert.ok(first.withinDrawer,'composer must remain in view after long response scrolling');
  assert.ok(first.composerY>first.outputTop,'composer belongs below message pane');
  await submit('我再补充：滤棉是干净的');
  await qa.locator('[data-care-qa-history] [data-care-qa-turn]').first().waitFor({timeout:12000});
  assert.equal(requests[1].history.length,2,'follow-up sends previous Q and A');
  assert.deepEqual(errors,[],'no react errors');
  await page.close();
 }
 console.log('MAIN_CARE_CHAT_DRAWER_BROWSER_PASS_390_1280');
}finally{await browser.close()}
