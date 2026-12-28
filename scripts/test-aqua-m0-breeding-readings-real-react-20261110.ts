import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
const tests=[
 {width:390,question:'迷你鹦鹉鱼养了一个月还不产卵，怎么判断原因？',
  expectedDomain:'yc6318.cn',excludedDomain:undefined},
 {width:1280,question:'孔雀鱼一直不繁殖，我应该先确认哪些条件？',
  expectedDomain:'merckvetmanual.com',excludedDomain:'yc6318.cn'},
] as const;
const browser=await chromium.launch({headless:true});
const results:any[]=[];
try{
 for(const {width,question,expectedDomain,excludedDomain} of tests){
  const page=await browser.newPage({viewport:{width,height:870}});
  const errors:string[]=[],statuses:number[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',r=>{
   if(r.url().includes('/aquarium-qa/ask/stream'))statuses.push(r.status());
  });
  try{
   await page.goto('http://127.0.0.1:3132/care?focus=ask&qa_preview_clarify=1',{
    waitUntil:'domcontentloaded',timeout:60000});
   if(width===390)
    await page.getByRole('button',{name:/^(Search symptoms|症状搜索)$/}).first().click({timeout:30000});
   else await page.getByRole('button',{name:/Ask Aqua AI/}).first().click({timeout:30000});
   await page.locator('#care-qa-question').fill(question);
   const t=Date.now();
   await page.locator('[data-care-qa-composer] button[type=submit]').click();
   const progress=page.locator('[data-care-qa-progress] [data-care-qa-real-stage]');
   await progress.first().waitFor({state:'visible',timeout:35000});
   const processing=await progress.evaluateAll(e=>e.map(x=>x.getAttribute('data-care-qa-real-stage')));
   assert.equal(await page.locator('[data-aqua-clarification-overlay]').count(),0);
   await page.locator('[data-care-qa-result]').waitFor({state:'visible',timeout:130000});
   const result=page.locator('[data-care-qa-result]');
   const key=await result.locator('[data-care-answer-key-point]').innerText();
   const visibleBefore=await result.innerText();
   const reasons=result.locator('[data-care-answer-reasons]');
   assert.equal(await reasons.count(),1,'the citations should live in a separate collapsible reason section');
   assert.equal(await reasons.evaluate(el=>(el as HTMLDetailsElement).open),false,'detail starts folded');
   const firstScreen='evals/aquarium-qa/AQUA_M0_BREEDING_SOURCED_FIRST_SCREEN_'+width+'_20261110.png';
   mkdirSync('evals/aquarium-qa',{recursive:true});
   await page.screenshot({path:firstScreen,fullPage:true});
   await reasons.locator('summary').click();
   const reasonText=await reasons.innerText();
   const body=await result.innerText();
   const steps=await result.locator('[data-care-answer-steps]').allTextContents();
   const sourceLinks=await page.locator('a[href]').evaluateAll(els=>
    els.map(e=>(e as HTMLAnchorElement).href).filter(s=>/yc6318\.cn|merckvetmanual\.com/.test(s)));
   assert.match(key,/不能确定|还不能确定/,'first-screen direct answer must explain uncertainty');
   assert.match(reasonText,/性成熟|自然配对|兽医手册/,'source backed facts are visible after expanding reasons');
   assert.doesNotMatch(visibleBefore,/性成熟|自然配对|兽医手册/,'keep evidence off the default first screen');
   assert.ok(steps.length>0,'source-backed read-only observation should be formatted as next step');
   assert.ok(statuses.includes(200),'actual server SSE answered');
   assert.ok(sourceLinks.some(u=>u.includes(expectedDomain)),'expected accurate external citation link');
   if(excludedDomain)assert.ok(!sourceLinks.some(u=>u.includes(excludedDomain)),'no cross-species reference leak');
   assert.equal(await page.locator('[data-aqua-clarification-overlay]').count(),0);
   const timeline=result.locator('[data-care-qa-real-execution]');
   assert.equal(await timeline.count(),1);
   assert.equal(await timeline.evaluate(e=>(e as HTMLDetailsElement).open),false);
   assert.deepEqual(errors.filter(e=>e!=='WebSocket closed without opened.'),[]);
   assert.doesNotMatch(body,/属于正常现象.*无异常|一定是.*抑制产卵|孔雀鱼.*未产卵|立刻调高水温/);
   const image='evals/aquarium-qa/AQUA_M0_BREEDING_SOURCED_REACT_'+width+'_20261110.png';
   mkdirSync('evals/aquarium-qa',{recursive:true});
   await page.screenshot({path:image,fullPage:true});
   results.push({width,question,elapsedMs:Date.now()-t,key,
    body:body.slice(0,2700),visibleBefore:visibleBefore.slice(0,1400),reasonText,
    steps,sourceLinks,processing,statuses,errors,firstScreen,screenshot:image});
   console.log('SOURCED_BREEDING_REACT_PASS',JSON.stringify({
    width,elapsedMs:results.at(-1).elapsedMs,key,steps,
    sourceLinks,processing,errors}).slice(0,2100));
  }finally{await page.close();}
 }
}finally{await browser.close();}
const out='evals/aquarium-qa/AQUA_M0_BREEDING_SOURCED_REACT_20261110.json';
writeFileSync(out,JSON.stringify({at:new Date().toISOString(),
 status:'LOCAL_READINGS_EXCERPT_CHECKED_NOT_EXPERT_SIGNED',results},null,2));
console.log('SOURCED_BREEDING_REACT_TOTAL',JSON.stringify({passed:results.length,out}));
