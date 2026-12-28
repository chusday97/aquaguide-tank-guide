import {chromium}from'playwright';
import {mkdirSync,writeFileSync}from'node:fs';
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:390,height:850}});
const network:any[]=[];const errors:string[]=[];
page.on('request',r=>{if(r.url().includes('/aquarium-qa/ask/stream'))network.push({url:r.url(),method:r.method()});});
page.on('response',r=>{if(r.url().includes('/aquarium-qa/ask/stream'))network.push({url:r.url(),status:r.status()});});
page.on('pageerror',e=>errors.push(e.message));
const outcome:any={question:'孔雀鱼拉长大便',port:3133,passed:false};
try{
 await page.goto('http://127.0.0.1:3133/care?focus=ask',{waitUntil:'domcontentloaded',timeout:45000});
 await page.getByRole('button',{name:/^(Search symptoms|症状搜索)$/}).first().click();
 const input=page.locator('#care-qa-question');
 await input.fill(outcome.question);
 await page.evaluate(()=>{
  const w=window as any;w.__aquaStageSeen=[];
  const observer=new MutationObserver(()=>{
   const stages=[...document.querySelectorAll('[data-care-qa-progress] [data-care-qa-real-stage]')]
    .map(x=>x.getAttribute('data-care-qa-real-stage'));
   if(stages.length&&!w.__aquaStageSeen.some((x:any)=>x.join('|')===stages.join('|')))
    w.__aquaStageSeen.push(stages);
  });
  observer.observe(document.body,{subtree:true,childList:true,attributes:true});
 });
 const t=Date.now();
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 await page.locator('[data-care-qa-result]').waitFor({state:'visible',timeout:88000});
 outcome.elapsedMs=Date.now()-t;
 const result=page.locator('[data-care-qa-result]');
 outcome.direct=await result.locator('[data-care-answer-key-point]').innerText();
 outcome.steps=await result.locator('[data-care-answer-steps]').allTextContents();
 outcome.sources=await result.locator('[data-care-qa-cited-sources] a').evaluateAll(
  nodes=>nodes.map(x=>({text:x.textContent,url:(x as HTMLAnchorElement).href})));
 outcome.stageSeen=await page.evaluate(()=>(window as any).__aquaStageSeen);
 outcome.hasProgressRecord=await result.locator('[data-care-qa-real-execution]').count();
 outcome.noModal=(await page.locator('[data-aqua-clarification-overlay]').count())===0;
 outcome.hasNoClinicalLabels=!/(?:Clinical Protocol|已匹配急救方案)/.test(await result.innerText());
 outcome.passed=Boolean(outcome.direct&&outcome.stageSeen.length&&outcome.noModal
  &&outcome.hasNoClinicalLabels&&outcome.hasProgressRecord===1);
} catch(error){outcome.error=String(error);}
finally{
 outcome.network=network;outcome.pageErrors=errors;
 mkdirSync('evals/aquarium-qa',{recursive:true});
 const screen='evals/aquarium-qa/AQUA_MODEL_FIRST_3133_GUPPY_REAL_20261110.png';
 await page.screenshot({path:screen,fullPage:true}).catch(()=>{});
 outcome.screenshot=screen;
 writeFileSync('evals/aquarium-qa/AQUA_MODEL_FIRST_3133_GUPPY_REAL_20261110.json',
  JSON.stringify(outcome,null,2));
 await browser.close();
}
console.log('MODEL_FIRST_REAL_REACT_RESULT',JSON.stringify(outcome).slice(0,4800));
if(!outcome.passed)process.exitCode=2;
