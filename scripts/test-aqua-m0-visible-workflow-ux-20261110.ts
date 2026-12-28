import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';

const cases=[
 {id:'sourced_breeding_mobile',width:390,
  question:'迷你鹦鹉鱼养了一个月还不产卵，怎么判断原因？',sourced:true},
 {id:'vague_fish_desktop',width:1280,
  question:'我的鱼最近状态有点不对劲，但还能吃东西，我先观察什么？',sourced:false},
] as const;
const browser=await chromium.launch({headless:true});
const results:any[]=[];
try{
 for(const {id,width,question,sourced} of cases){
  const page=await browser.newPage({viewport:{width,height:870}});
  const errors:string[]=[];
  const streamedStatuses:number[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.url().includes('/aquarium-qa/ask/stream'))streamedStatuses.push(r.status());});
  try{
   await page.goto('http://127.0.0.1:3132/care?focus=ask&qa_preview_clarify=1',{
    waitUntil:'domcontentloaded',timeout:60000});
   if(width===390)await page.getByRole('button',{name:/^(Search symptoms|症状搜索)$/})
    .first().click({timeout:30000});
   else await page.getByRole('button',{name:/Ask Aqua AI/}).first().click({timeout:30000});
   await page.locator('#care-qa-question').fill(question);
   const start=Date.now();
   await page.locator('[data-care-qa-composer] button[type=submit]').click();
   const stages=page.locator('[data-care-qa-progress] [data-care-qa-real-stage]');
   await stages.first().waitFor({state:'visible',timeout:20000});
   await page.locator('[data-aqua-clarification-overlay]').waitFor({state:'hidden',timeout:5000});
   const dynamic=page.locator('[data-care-qa-progress] [data-care-qa-verified-activity]');
   await dynamic.first().waitFor({state:'visible',timeout:35000});
   const liveActivity=await dynamic.allTextContents();
   assert.ok(liveActivity.some(s=>/资料|引用|回答|核验|事实|范围/.test(s)),'real server stage detail should appear while model is working');
   mkdirSync('evals/aquarium-qa',{recursive:true});
   const before='evals/aquarium-qa/AQUA_M0_VISIBLE_WORKFLOW_'+id+'_processing_20261110.png';
   await page.screenshot({path:before,fullPage:true});
   await page.locator('[data-care-qa-result]').waitFor({state:'visible',timeout:120000});
   const result=page.locator('[data-care-qa-result]');
   const direct=await result.locator('[data-care-answer-key-point]').innerText();
   assert.ok(direct.length>15,'direct answer immediately visible');
   assert.equal(await page.locator('[data-aqua-clarification-overlay]').count(),0,'no forced clarify popup');
   assert.equal(await result.locator('[data-care-answer-concise]').count(),1);
   assert.equal(await result.locator('text=有引用资料 · 初步判断').count(),0,'remove repeated preliminary label');
   const detail=result.locator('[data-care-qa-real-execution]');
   assert.equal(await detail.count(),1,'execution record is accessible');
   assert.equal(await detail.evaluate(e=>(e as HTMLDetailsElement).open),false,'execution record folded after completion');
   await detail.locator('summary').click();
   const reviewedDetails=await detail.locator('[data-care-qa-verified-activity]').allTextContents();
   assert.ok(reviewedDetails.length>=1);
   const completionTime=await detail.locator('[data-care-qa-real-elapsed]').innerText();
   assert.match(completionTime,/\d+\.\d 秒/);
   const usedSources=await result.locator('a[href]').evaluateAll(
    xs=>xs.map(a=>(a as HTMLAnchorElement).href));
   const optional=await result.locator('[data-care-answer-optional]').allTextContents();
   if(sourced){
    assert.ok(usedSources.some(u=>u.includes('yc6318.cn')),'species article must remain linked');
    assert.ok(reviewedDetails.some(s=>s.includes('繁殖知识')||s.includes('资料候选')),'actual sourced-retrieval reasoning stages shown');
   }else{
    assert.equal(usedSources.filter(u=>u.includes('yc6318.cn')).length,0);
    assert.equal(optional.length,1,'underspecified question should offer one optional inline narrowing question');
    assert.match(direct,/先明确/,'a vague question should begin with a useful observation direction');
    assert.doesNotMatch(direct,/不知道.*怎么办|信息不足，请先补充|目前知道的是/);
   }
   assert.ok(streamedStatuses.includes(200));
   assert.deepEqual(errors.filter(e=>e!=='WebSocket closed without opened.'),[]);
   const after='evals/aquarium-qa/AQUA_M0_VISIBLE_WORKFLOW_'+id+'_completed_20261110.png';
   await page.screenshot({path:after,fullPage:true});
   const row={id,width,question,elapsedMs:Date.now()-start,direct,liveActivity,
    reviewedDetails,optional,completionTime,usedSources,streamedStatuses,errors,
    processingImage:before,resultImage:after};
   results.push(row);
   console.log('VISIBLE_WORKFLOW_REACT_PASS',JSON.stringify({
    id,width,elapsedMs:row.elapsedMs,direct,liveActivity,reviewedDetails,optional,
    completionTime}).slice(0,2300));
  }finally{await page.close();}
 }
}finally{await browser.close();}
const out='evals/aquarium-qa/AQUA_M0_VISIBLE_WORKFLOW_UX_REACT_20261110.json';
writeFileSync(out,JSON.stringify({at:new Date().toISOString(),results,scientificSignoff:false},null,2));
console.log('VISIBLE_WORKFLOW_TOTAL',JSON.stringify({count:results.length,output:out}));
