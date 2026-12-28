import assert from 'node:assert/strict';
import {chromium}from'playwright';
import {writeFileSync}from'node:fs';
const q='孔雀鱼拉长大便，是不是消化不良？';
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:390,height:850}});
await page.addInitScript(()=>localStorage.setItem('aquaguide_locale','zh-CN'));
const reqs:string[]=[],err:string[]=[],statuses:number[]=[];
page.on('pageerror',e=>err.push(e.message));
page.on('request',r=>{
 if(r.method()==='POST'&&r.url().includes('/aquarium-qa/ask/stream'))reqs.push(r.url());
});
page.on('response',r=>{
 if(r.url().includes('/aquarium-qa/ask/stream'))statuses.push(r.status());
});
const report:any={question:q,port:3134};
try{
 await page.goto('http://127.0.0.1:3134/care?focus=ask',
  {waitUntil:'domcontentloaded',timeout:45000});
 await page.getByRole('button',{name:/^(Search symptoms|症状搜索)$/}).first().click();
 await page.locator('#care-qa-question').fill(q);
 await page.evaluate(()=>{
  const w=window as any;w.__stages=[];
  const o=new MutationObserver(()=>{
   const els=document.querySelectorAll('[data-care-qa-progress] [data-care-qa-real-stage]');
   const phases=[...els].map(e=>e.getAttribute('data-care-qa-real-stage'));
   if(phases.length&&!w.__stages.some((a:any)=>a.join(',')===phases.join(',')))w.__stages.push(phases);
  });
  o.observe(document.body,{childList:true,subtree:true,attributes:true});
 });
 const t=Date.now();
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 await page.locator('[data-care-qa-result]').waitFor({state:'visible',timeout:120000});
 report.elapsedMs=Date.now()-t;
 const result=page.locator('[data-care-qa-result]');
 const first=await result.locator('[data-care-answer-key-point]').innerText();
 const steps=await result.locator('[data-care-answer-steps]').allTextContents();
 const process=result.locator('[data-care-qa-real-execution]');
 const phases=await page.evaluate(()=>(window as any).__stages);
 assert.ok(first);
 assert.ok(first.includes('大便')||first.includes('排便')||first.includes('粪便'),
  'direct answer must address the user’s feces question');
 assert.doesNotMatch(first,/通常提示肠道蠕动减缓|可能是正常代谢|通常无需过度担心|气泡声|吞食空气/);
 const bodyText=await page.locator('body').innerText();
 assert.ok(bodyText.includes('对话记录 ·'),
  'ordinary Chat must not be mislabeled a clinical diagnosis session');
 assert.ok(!bodyText.includes('进行中的诊断会话'),
  'the experiment cannot claim it is running a clinical diagnosis');

 assert.equal(await process.count(),1);
 assert.equal(await process.evaluate(x=>(x as HTMLDetailsElement).open),false);
 assert.ok(phases.length>0,'server-backed live steps, not fake progress');
 assert.equal(await page.locator('[data-aqua-clarification-overlay]').count(),0);
 assert.ok(reqs.some(x=>x.startsWith('http://127.0.0.1:3134/')));
 assert.ok(statuses.includes(200));
 assert.deepEqual(err.filter(e=>e!=='WebSocket closed without opened.'),[]);
 const image='evals/aquarium-qa/AQUA_ONEPASS_3134_REAL_REACT_390_20261110.png';
 await page.screenshot({path:image,fullPage:true});
 Object.assign(report,{pass:true,first,steps,phases,
  sourceDisplayCount:await result.locator('[data-care-qa-cited-sources]').count(),
  requests:reqs,statuses,errors:err,image});
 console.log('ONEPASS_REAL_BROWSER_PASS',JSON.stringify(report).slice(0,3500));
} catch(e){
 report.pass=false;report.error=String(e);
 console.log('ONEPASS_REAL_BROWSER_FAIL',JSON.stringify(report).slice(0,3500));
 process.exitCode=2;
}finally{
 writeFileSync('evals/aquarium-qa/AQUA_ONEPASS_3134_REAL_REACT_20261110.json',
  JSON.stringify(report,null,2));
 await browser.close();
}
