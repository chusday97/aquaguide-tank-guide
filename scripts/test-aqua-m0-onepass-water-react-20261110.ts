import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:390,height:840}});
const out:any={error:[],network:[],dom:[],startedAt:new Date().toISOString()};
page.on('pageerror',e=>out.error.push(e.message));
page.on('response',r=>{if(r.url().includes('/aquarium-qa/ask/stream'))out.network.push({code:r.status(),url:r.url()})});
try{
 await page.goto('http://127.0.0.1:3132/care?focus=ask',{waitUntil:'domcontentloaded',timeout:60000});
 await page.getByRole('button',{name:/^(Search symptoms|症状搜索)$/}).first().click({timeout:25000});
 await page.locator('#care-qa-question').fill('水感觉不太对劲，鱼还会吃，我先看哪里？');
 await page.evaluate(()=>{
  const win=window as any;win.__aquaObservedStages=[];win.__aquaProgressSeen=false;
  const observer=new MutationObserver(()=>{
   const stages=[...document.querySelectorAll('[data-care-qa-real-stage]')].map(n=>(n as HTMLElement).dataset.careQaRealStage);
   if(stages.length){
    win.__aquaProgressSeen=true;
    const signature=stages.join(',');
    if(!win.__aquaObservedStages.some((x:any)=>x.signature===signature))
     win.__aquaObservedStages.push({signature,at:Date.now()});
   }
  });
  observer.observe(document.body,{childList:true,subtree:true,attributes:true});
 });
 const started=Date.now();
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 await page.locator('[data-care-qa-result]').waitFor({state:'visible',timeout:120000});
 out.elapsedMs=Date.now()-started;
 out.dom=await page.evaluate(()=>{
  const win=window as any;
  return{seen:win.__aquaProgressSeen,stages:win.__aquaObservedStages,
   progress:document.querySelectorAll('[data-care-qa-real-execution]').length,
   modals:document.querySelectorAll('[data-aqua-clarification-overlay]').length,
   result:document.querySelector('[data-care-qa-result]')?.textContent?.slice(0,1700)};
 });
 const target=page.locator('[data-care-qa-result]');
 out.direct=await target.locator('[data-care-answer-key-point]').innerText();
 out.steps=await target.locator('[data-care-answer-steps]').innerText();
 out.follow=await target.locator('[data-care-answer-optional]').allTextContents();
 out.pass=out.dom.seen&&out.dom.progress>0&&!out.dom.modals
   &&out.direct.includes('先看水体与设备运行状态')
   &&out.steps.includes('过滤水流')&&out.follow.length<=1
   &&!/Clinical Protocol|已匹配急救方案/.test(out.dom.result);
 await page.screenshot({
  path:'evals/aquarium-qa/AQUA_M0_ONEPASS_WATER_REAL_REACT_390_20261110.png',
  fullPage:true,
 });
 console.log('LIVE_DOM_RESULT',JSON.stringify(out).slice(0,3800));
}finally{
 writeFileSync('evals/aquarium-qa/AQUA_M0_ONEPASS_WATER_REAL_REACT_20261110.json',JSON.stringify(out,null,2));
 await page.close();await browser.close();
}
if(!out.pass)process.exitCode=1;
