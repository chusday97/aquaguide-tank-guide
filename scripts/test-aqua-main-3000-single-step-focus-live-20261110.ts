import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:390,height:844}});
const requestUrls:string[]=[];
const errors:string[]=[];
page.on('request',r=>{
 if(r.method()==='POST'&&r.url().includes('/aquarium-qa/ask/stream'))requestUrls.push(r.url());
});
page.on('pageerror',e=>errors.push(e.message));
const question='我的鱼最近状态不太对劲，但还能吃东西，我先看什么？';
const out:any={question,startedAt:new Date().toISOString()};
try{
 await page.goto('http://127.0.0.1:3000/care?focus=ask',{waitUntil:'domcontentloaded',timeout:45000});
 await page.getByRole('button',{name:/^(Search symptoms|症状搜索)$/}).first().click();
 await page.locator('#care-qa-question').fill(question);
 await page.evaluate(()=>{
  const w=window as any;w.__aquaActualStages=[];
  const o=new MutationObserver(()=>{
   const nodes=document.querySelectorAll('[data-care-qa-progress] [data-care-qa-real-stage]');
   if(nodes.length){
    const current=[...nodes].map(n=>n.getAttribute('data-care-qa-real-stage'));
    if(!w.__aquaActualStages.some((v:any)=>v.join(',')===current.join(',')))w.__aquaActualStages.push(current);
   }
  });
  o.observe(document.body,{childList:true,subtree:true,attributes:true});
 });
 const t=Date.now();
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 await page.locator('[data-care-qa-result]').waitFor({state:'visible',timeout:90000});
 const result=page.locator('[data-care-qa-result]');
 const head=await result.locator('[data-care-answer-key-point]').innerText();
 const steps=result.locator('[data-care-answer-steps] li');
 assert.equal(await steps.count(),1,'one next action for simple vague question');
 assert.equal(await steps.first().locator(':scope > span').count(),1,
  'single next step has no meaningless extra 1. numbering span');
 const step=await steps.innerText();
 const process=result.locator('[data-care-qa-real-execution]');
 assert.equal(await process.count(),1);
 assert.equal(await process.evaluate(e=>(e as HTMLDetailsElement).open),false);
 const phases=await page.evaluate(()=>(window as any).__aquaActualStages);
 assert.ok(phases.length>0);
 assert.equal(await page.locator('[data-aqua-clarification-overlay]').count(),0);
 assert.match(head,/先看/);
 assert.doesNotMatch(await result.innerText(),/Clinical Protocol|已匹配急救方案/);
 assert.equal(requestUrls.length,1);
 assert.ok(requestUrls[0].startsWith('http://127.0.0.1:3132/'));
 assert.deepEqual(errors.filter(x=>x!=='WebSocket closed without opened.'),[]);
 out.elapsedMs=Date.now()-t;
 Object.assign(out,{head,step,phases,requestUrls,errors,pass:true});
 const screenshot='evals/aquarium-qa/AQUA_MAIN_3000_SINGLE_STEP_FOCUS_LIVE_20261110.png';
 await page.screenshot({path:screenshot,fullPage:true});
 out.screenshot=screenshot;
 console.log('REAL_MAIN_UI_FOCUS_PASS',JSON.stringify(out).slice(0,2350));
}finally{
 writeFileSync('evals/aquarium-qa/AQUA_MAIN_3000_SINGLE_STEP_FOCUS_LIVE_20261110.json',JSON.stringify(out,null,2));
 await browser.close();
}
