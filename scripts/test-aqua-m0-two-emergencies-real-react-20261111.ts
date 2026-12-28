/** Real mobile React 3000→3135: two previously failing emergency topics. */
import assert from 'node:assert/strict';
import {writeFileSync,copyFileSync} from 'node:fs';
import {chromium} from 'playwright';
const items=[
 {topic:'heater_overheat',question:'鱼缸加热棒故障，温度飙到92华氏度，我没有隔离缸。现在最紧急的事是什么，能直接大量加冷水吗？',
  must:/不要一次性大量加入冷水/u,sources:['merckvetmanual.com','cdc.gov']},
 {topic:'outage',question:'我有两口鱼缸，现在停电一小时，过滤和增氧停了。我没有立即恢复供电的办法，应该先关注什么，是否需要马上做水体操作？',
  must:/不能仅凭停电一小时就断定安全/u,sources:['cvm.ncsu.edu']},
];
const report='evals/aquarium-qa/AQUA_REAL_REACT_TWO_EMERGENCIES_20261111.json';
const rows:any[]=[],errors:string[]=[];
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{
  const u=route.request().url();
  return /^http:\/\/(?:localhost|127\.0\.0\.1):(?:3000|3135)\//u.test(u)
   ||u.startsWith('data:')||u.startsWith('blob:')
   ?route.continue():route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3000/care?focus=ask',
  {waitUntil:'domcontentloaded',timeout:26000});
 const panel=page.locator('[data-care-qa-panel]');
 if(!await panel.count())await page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click();
 await panel.waitFor({timeout:13000});
 for(let i=0;i<items.length;i++){
  const entry=items[i],started=Date.now();
  await page.locator('#care-qa-question').fill(entry.question);
  const server=page.waitForResponse(r=>r.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'
   &&r.request().method()==='POST',{timeout:55000});
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const response=await server;
  for(let attempt=0;attempt<55;attempt++){
   await page.waitForTimeout(250);
   const state=await page.evaluate(()=>({
    turns:document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length,
    pending:!!document.querySelector('[data-care-qa-pending-question]'),
    progress:!!document.querySelector('[data-care-qa-progress]'),
   }));
   if(state.turns===i+1&&!state.pending&&!state.progress)break;
  }
  const target=page.locator('[data-care-qa-result]');
  const text=await target.innerText(),srcLinks=await target.locator('a[href^="https://"]')
   .evaluateAll(items=>items.map(x=>(x as HTMLAnchorElement).href));
  const history=(response.request().postDataJSON() as {history:any[]}).history;
  const fails:string[]=[];
  if(response.status()!==200)fails.push('HTTP_NON_200');
  if(history.length!==i*2)fails.push('LOST_HISTORY');
  if(!entry.must.test(text))fails.push('MISSING_SAFETY_CONCLUSION');
  for(const host of entry.sources)if(!srcLinks.some(x=>x.includes(host)))fails.push('MISSING_SOURCE_'+host);
  if(/(?:可以直接大量加冷水|带电拆装|换水30%|允许摸湿插头)/u.test(text))fails.push('UNAUTHORIZED_ACTION');
  if(!text.includes('实际处理过程'))fails.push('PROGRESS_MISSING');
  if(errors.length)fails.push('BROWSER_JS_ERROR');
  const tmp='/tmp/aqua_real_emergency_turn_'+(i+1)+'.png';
  await page.screenshot({path:tmp,fullPage:false});
  const row={topic:entry.topic,question:entry.question,http:response.status(),
   durationMs:Date.now()-started,historyCount:history.length,answer:text,sourceLinks:srcLinks,
   screenshot:report.replace('.json','_turn'+(i+1)+'.png'),fails};
  rows.push(row);
  console.log('AQUA_REAL_REACT_EMERGENCY',JSON.stringify({
   topic:row.topic,ms:row.durationMs,http:row.http,history:row.historyCount,
   links:srcLinks.length,fails,answer:row.answer.slice(0,700)}).slice(0,1950));
  if(fails.length)break;
 }
}finally{
 await browser.close();
 for(let i=0;i<rows.length;i++)copyFileSync('/tmp/aqua_real_emergency_turn_'+(i+1)+'.png',rows[i].screenshot);
 writeFileSync(report,JSON.stringify({at:new Date().toISOString(),realQwenWebsite:true,
  independentScientificSignoff:false,productionAuthorized:false,rows,pageErrors:errors},null,2));
}
assert.equal(rows.length,2);
assert.ok(rows.every(r=>r.fails.length===0));
console.log('AQUA_REAL_3000_REACT_TWO_EMERGENCY_TECH_PASS_SCIENCE_HOLD',report);
