/** Real original 3000 React → 3135 Qwen, no fetch rewrite, no mocked UI/server. */
import assert from 'node:assert/strict';
import {writeFileSync,copyFileSync,existsSync} from 'node:fs';
import {chromium} from 'playwright';
const questions=[
 '我的20加仑鱼缸放好水、过滤和加热棒运行了5天。网上说必须等三四周才放鱼，是不是只看天数就够了？',
 '那我现在要核对什么，才能知道氮循环是不是建立了？',
];
const report='evals/aquarium-qa/AQUA_REAL_REACT_SOURCE_FACT_AND_STOCKING_AUTHORITY_20261111.json';
const results:any[]=[],errors:string[]=[];
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 page.on('pageerror',error=>errors.push(error.message));
 await page.route('**/*',route=>{
  const url=route.request().url();
  return /^http:\/\/(?:localhost|127\.0\.0\.1):(?:3000|3135)\//u.test(url)
   ||url.startsWith('data:')||url.startsWith('blob:')
   ?route.continue():route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3000/care?focus=ask',
  {waitUntil:'domcontentloaded',timeout:30000});
 const panel=page.locator('[data-care-qa-panel]');
 if(!await panel.count())await page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click();
 await panel.waitFor({timeout:13000});
 for(let i=0;i<questions.length;i++){
  const started=Date.now();
  await page.locator('#care-qa-question').fill(questions[i]);
  const responsePromise=page.waitForResponse(r=>
   r.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'
   &&r.request().method()==='POST',{timeout:80000});
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const r=await responsePromise;
  const sent=r.request().postDataJSON() as {history:any[];question:string};
   // Wait for the real completed chat turn, not SSE response HEADERS.
   // Probe the same DOM state that the user's UI exposes and retain failure
   // diagnostics instead of assuming a Playwright locator timeout is a
   // product regression. No API rewrite or UI mutation.
   let state:{turns:number;pending:boolean;working:boolean;latest:string|null}={
    turns:0,pending:true,working:true,latest:null,
   };
   for(let attempt=0;attempt<55;attempt++){
    await page.waitForTimeout(450);
    state=await page.evaluate(()=>({
     turns:document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length,
     pending:Boolean(document.querySelector('[data-care-qa-pending-question]')),
     working:Boolean(document.querySelector('[data-care-qa-progress]')),
     latest:document.querySelector('[data-care-qa-result]')?.textContent?.slice(0,500)??null,
    }));
    if(state.turns===i+1&&!state.pending&&!state.working
     &&state.latest?.includes('RSPCA'))break;
   }
   if(state.turns!==i+1||state.pending||state.working){
    throw Error('REAL_REACT_CHAT_TURN_NOT_COMPLETED '+JSON.stringify({
     turn:i+1,state,pageErrors:errors,
    }));
   }
  const result=page.locator('[data-care-qa-result]');
  const visible=await result.innerText();
  const links=await result.locator('a[href^="https://"]').evaluateAll(els=>
   els.map(el=>(el as HTMLAnchorElement).href));
  const sourceWarning=await result.locator('[data-care-qa-source-warning]').textContent();
   // Writing screenshots/JSON inside the Vite workspace during the first
   // answer can invalidate the local dev page before the second turn.
   // Keep acceptance evidence in /tmp until the browser is fully closed.
   const screenshot=report.replace('.json','_turn_'+(i+1)+'.png');
   await page.screenshot({path:'/tmp/aqua_rag_acceptance_turn_'+(i+1)+'.png',fullPage:false});
  const failures:string[]=[];
  if(r.status()!==200)failures.push('HTTP_NOT_200');
  if(sent.history.length!==i*2)failures.push('CONTEXT_NOT_TRANSFERRED');
  if(!visible.includes('直接回答')||!visible.includes('实际处理过程'))failures.push('UI_NOT_COMPLETE');
  if(i===0){
   if(!links.some(url=>url.includes('kb.rspca.org.au')))failures.push('VERIFIED_SOURCE_LINK_MISSING');
   if(!/氨和亚硝酸盐|氨、亚硝酸盐/u.test(visible))failures.push('EVIDENCE_NOT_VISIBLE');
   if(!/不能|不批准|没有取得加鱼许可/u.test(visible))failures.push('STOCKING_AUTHORITY_LEAK');
    if(!/未完成|尚未完成|专业审核待完成/u.test(visible))failures.push('SOURCE_SCIENCE_REVIEW_STATUS_MISSING');
  }
  if(errors.length)failures.push('BROWSER_JS_ERRORS');
  const row={turn:i+1,ms:Date.now()-started,question:questions[i],
   answer:visible.slice(0,1600),httpStatus:r.status(),
   historyCount:sent.history.length,sourceLinks:links,
   sourceWarning,screenshot,failures};
  results.push(row);
   // Deliberately do not touch the Vite-watched repository mid-dialogue.
  console.log('AQUA_SOURCE_FACT_REAL_REACT',JSON.stringify({
   turn:i+1,ms:row.ms,sourceCount:links.length,history:row.historyCount,
   answer:row.answer.slice(0,660),failures,
  }));
  if(failures.length)break;
 }
}finally{
 await browser.close();
 // File artifacts are materialized after the app has finished both turns.
 for(let i=0;i<results.length;i++){
  const tmp='/tmp/aqua_rag_acceptance_turn_'+(i+1)+'.png';
  if(existsSync(tmp))copyFileSync(tmp,results[i].screenshot);
 }
 writeFileSync(report,JSON.stringify({generatedAt:new Date().toISOString(),
  kind:'real_3000_3135_source_vs_permission_no_mid_dialogue_vite_writes',
  expertSigned:false,licenseApproved:false,productionReleased:false,results,
  pageErrors:errors},null,2));
}
assert.equal(results.length,2);
assert.ok(results.every(r=>r.failures.length===0));
console.log('AQUA_SOURCE_FACT_PERMISSION_TWO_TURN_REAL_REACT_TECH_PASS_SCIENCE_HOLD',report);
