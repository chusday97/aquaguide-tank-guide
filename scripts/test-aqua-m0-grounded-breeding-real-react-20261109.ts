import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
const cases=[
 {width:390,question:'迷你鹦鹉鱼养了一个月还不产卵，怎么判断原因？'},
 {width:1280,question:'我的迷你鹦鹉鱼一直没有下蛋，是不是因为领地性太强？'},
] as const;
const browser=await chromium.launch({headless:true});
const rows:any[]=[];
try{
 for(const {width,question} of cases){
  const page=await browser.newPage({viewport:{width,height:850}});
  const pageErrors:string[]=[],sseStatuses:number[]=[];
  page.on('pageerror',error=>pageErrors.push(error.message));
  page.on('response',response=>{
   if(response.url().includes('/aquarium-qa/ask/stream'))sseStatuses.push(response.status());
  });
  try{
   await page.goto('http://127.0.0.1:3132/care?focus=ask&qa_preview_clarify=1',{
    waitUntil:'domcontentloaded',timeout:60000});
   if(width===390)
    await page.getByRole('button',{name:/^(Search symptoms|症状搜索)$/}).first().click({timeout:30000});
   else await page.getByRole('button',{name:/Ask Aqua AI/}).first().click({timeout:30000});
   await page.locator('#care-qa-question').fill(question);
   const started=Date.now();
   await page.locator('[data-care-qa-composer] button[type=submit]').click();
   await page.locator('[data-care-qa-progress] [data-care-qa-real-stage]').first()
    .waitFor({state:'visible',timeout:25000});
   assert.equal(await page.locator('[data-aqua-clarification-overlay]').count(),0,'no pre-answer modal');
   const stageIds=await page.locator('[data-care-qa-progress] [data-care-qa-real-stage]')
    .evaluateAll(elements=>elements.map(element=>element.getAttribute('data-care-qa-real-stage')));
   await page.locator('[data-care-qa-result]').waitFor({state:'visible',timeout:120000});
   const result=page.locator('[data-care-qa-result]');
   const direct=await result.locator('[data-care-answer-key-point]').innerText();
   const body=await result.innerText();
   assert.match(direct,/迷你鹦鹉鱼/);
   assert.match(direct,/不能|不足以/);
   assert.doesNotMatch(body,/一个月未产卵属正常现象|因领地性.*抑制.*产卵|影响较大.*并非异常|\\[S1\\]/,
    'no unsupported cross-field cause and no fabricated citation');
   assert.equal(await result.locator('[data-care-qa-real-execution]').count(),1);
   assert.equal(await result.locator('[data-care-qa-real-execution]').evaluate(
    el=>(el as HTMLDetailsElement).open),false);
   assert.equal(await page.locator('[data-aqua-clarification-overlay]').count(),0);
   assert.equal(await result.locator('[data-care-answer-concise]').count(),1);
   const optional=await result.locator('[data-care-answer-optional]').allTextContents();
   assert.ok(optional.length<=1,'only one optional followup');
   assert.ok(sseStatuses.includes(200),'real SSE response');
   assert.deepEqual(pageErrors.filter(x=>x!=='WebSocket closed without opened.'),[]);
   const base='evals/aquarium-qa/AQUA_M0_GROUNDED_BREEDING_REACT_'+width+'_20261109';
   mkdirSync('evals/aquarium-qa',{recursive:true});
   await page.screenshot({path:base+'.png',fullPage:true});
   rows.push({width,question,elapsedMs:Date.now()-started,direct,body:body.slice(0,1800),
    optional,stageIds,sseStatuses,pageErrors,screenshot:base+'.png'});
   console.log('BREEDING_REAL_REACT_PASS',JSON.stringify({
    width,elapsedMs:rows.at(-1).elapsedMs,direct,optional,stageIds,pageErrors,
   }).slice(0,1900));
  }finally{await page.close();}
 }
}finally{await browser.close();}
const path='evals/aquarium-qa/AQUA_M0_GROUNDED_BREEDING_REACT_20261109.json';
writeFileSync(path,JSON.stringify({at:new Date().toISOString(),scientificExpertSignoff:false,rows},null,2));
console.log('BREEDING_REAL_REACT_TOTAL',JSON.stringify({passed:rows.length,path}));
