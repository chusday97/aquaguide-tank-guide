import {chromium}from'playwright';
import {writeFileSync}from'node:fs';
const browser=await chromium.launch({headless:true});
const report='evals/aquarium-qa/AQUA_REAL_REACT_SECOND_TURN_DOM_DIAGNOSTIC_20261111.json';
const records:any[]=[];const jsErrors:string[]=[];const consoleErrors:string[]=[];
const questions=[
 '我的20加仑鱼缸放好水、过滤和加热棒运行了5天。网上说必须等三四周才放鱼，是不是只看天数就够了？',
 '那我现在要核对什么，才能知道氮循环是不是建立了？',
];
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 page.on('pageerror',error=>jsErrors.push(String(error)));
 page.on('console',message=>{if(message.type()==='error')consoleErrors.push(message.text());});
 await page.route('**/*',route=>{
  const url=route.request().url();
  return /^http:\/\/(?:localhost|127\.0\.0\.1):(?:3000|3135)\//u.test(url)
   ||url.startsWith('data:')||url.startsWith('blob:')
   ?route.continue():route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3000/care?focus=ask',{waitUntil:'domcontentloaded'});
 const panel=page.locator('[data-care-qa-panel]');
 if(!await panel.count())await page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click();
 await panel.waitFor();
 for(let n=0;n<questions.length;n++){
  await page.locator('#care-qa-question').fill(questions[n]);
  const responsePromise=page.waitForResponse(r=>r.url().includes('/api/v1/aquarium-qa/ask/stream')&&r.request().method()==='POST');
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const response=await responsePromise;
  await page.waitForTimeout(n===0?1500:4500);
  const state=await page.evaluate(()=>{
   const history=document.querySelector('[data-care-qa-history]');
   const turns=[...document.querySelectorAll('[data-care-qa-turn]')].map(t=>({
    turn:t.getAttribute('data-care-qa-turn'),
    txt:(t as HTMLElement).innerText.slice(0,380),
   }));
   const progress=document.querySelector('[data-care-qa-progress]');
   return{
    turns,historyCount:history?.querySelectorAll('[data-care-qa-turn]').length??0,
    pendingText:document.querySelector('[data-care-qa-pending-question]')?.textContent??null,
    progressText:progress?.textContent??null,
    latestAnswer:document.querySelector('[data-care-qa-result]')?.textContent?.slice(0,1100)??null,
    composerDisabled:Boolean(document.querySelector('[data-care-qa-composer] button[type=submit]:disabled')),
    allPanelText:document.querySelector('[data-care-qa-panel]')?.textContent?.slice(-1500)??null,
   };
  });
  const record={turn:n+1,httpStatus:response.status(),responseUrl:response.url(),
   requestHistory:(response.request().postDataJSON() as any).history.length,
   state,jsErrors:[...jsErrors],consoleErrors:[...consoleErrors]};
  records.push(record);
  const screenshot=report.replace(/\.json$/,'_'+(n+1)+'.png');
  await page.screenshot({path:screenshot,fullPage:false});
  writeFileSync(report,JSON.stringify({kind:'read_only_dom_diagnostic',records},null,2));
  console.log('AQUA_SECOND_TURN_DOM_DIAGNOSTIC',JSON.stringify({
   turn:n+1,http:record.httpStatus,history:state.historyCount,pending:state.pendingText,
   progress:state.progressText?.slice(0,350),latest:state.latestAnswer?.slice(0,420),
   disabled:state.composerDisabled,jsErrors:jsErrors.slice(-2),
  }));
 }
}finally{await browser.close();}
