import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
const tests=[
 {width:390,question:'鱼最近状态不太对劲，怎么办？',query:'?focus=ask&qa_preview_clarify=1',kind:'vague'},
 {width:1280,question:'过滤桶的水溅到插排上了，能直接按开关关掉水泵吗？',query:'?focus=ask',kind:'electrical'},
] as const;
const browser=await chromium.launch({headless:true});
const results:any[]=[];
try{
 for(const item of tests){
  const page=await browser.newPage({viewport:{width:item.width,height:880}});
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto('http://127.0.0.1:3132/care'+item.query,{waitUntil:'domcontentloaded',timeout:60000});
   if(item.width===390){
    await page.getByRole('button',{name:/^(Search symptoms|症状搜索)$/}).first().click({timeout:30000});
   }else{
    await page.getByRole('button',{name:/Ask Aqua AI/}).first().click({timeout:30000});
   }
   await page.locator('#care-qa-question').fill(item.question);
   const start=Date.now();
   await page.locator('[data-care-qa-composer] button[type=submit]').click();
   const progress=page.locator('[data-care-qa-progress] [data-care-qa-real-execution]');
   await progress.waitFor({state:'visible',timeout:25000});
   await page.locator('[data-care-qa-progress] [data-care-qa-real-stage]').first().waitFor({state:'visible',timeout:25000});
   const stageNames=await page.locator('[data-care-qa-progress] [data-care-qa-real-stage]').evaluateAll(
    el=>el.map(x=>x.getAttribute('data-care-qa-real-stage')),
   );
   const base='evals/aquarium-qa/AQUA_M0_CONVERSATION_UX_'+item.kind+'_'+item.width+'_20261109';
   mkdirSync('evals/aquarium-qa',{recursive:true});
   await page.screenshot({path:base+'_processing.png',fullPage:true});
   assert.equal(await page.locator('[data-aqua-clarification-overlay]').count(),0,'no forced popup while asking');
   await page.locator('[data-care-qa-result]').waitFor({state:'visible',timeout:140000});
   const result=page.locator('[data-care-qa-result]');
   const direct=await result.locator('[data-care-answer-key-point]').innerText();
   const summary=await result.innerText();
   assert.ok(direct.length>18);
   assert.equal(await result.locator('[data-care-answer-concise]').count(),1);
   assert.equal(await page.locator('[data-aqua-clarification-overlay]').count(),0,'no clarification modal even with qa_preview_clarify flag');
   const timeline=result.locator('[data-care-qa-real-execution]');
   assert.equal(await timeline.count(),1);
   assert.equal(await timeline.evaluate(e=>(e as HTMLDetailsElement).open),false,'completed real execution steps should be collapsed');
   assert.match(await timeline.innerText(),/实际处理过程/);
   assert.doesNotMatch(summary,/RAG Verified|核心诊断结论|临床诊断|生成急诊处方|25%|55%|85%|95%/);
   if(item.kind==='vague'){
    assert.match(direct,/呼吸|体表|行为|原因/);
    assert.equal(await result.locator('[data-care-answer-optional]').count(),1,'vague question should get one optional inline question');
    const optional=await result.locator('[data-care-answer-optional]').innerText();
    assert.match(optional,/？|\?/,'one clear follow-up question');
   }else{
    const steps=await result.locator('[data-care-answer-steps]').innerText();
    assert.match(direct,/不要|不能/);
    assert.match(steps,/合格电工/);
    assert.doesNotMatch(steps,/来源：CDC/,'citations must not pollute action instructions');
    const refs=await page.locator('a[href]').evaluateAll(els=>els.map(x=>(x as HTMLAnchorElement).href));
    assert.ok(refs.includes('https://www.cdc.gov/natural-disasters/response/what-to-do-protect-yourself-from-electrical-hazards.html'));
   }
   assert.deepEqual(errors.filter(x=>x!=='WebSocket closed without opened.'),[]);
   await page.screenshot({path:base+'_result.png',fullPage:true});
   results.push({width:item.width,kind:item.kind,question:item.question,elapsedMs:Date.now()-start,
    direct,stageNames,optional:item.kind==='vague'?await result.locator('[data-care-answer-optional]').innerText():null,
    resultText:summary.slice(0,2800),errors,processingImage:base+'_processing.png',finalImage:base+'_result.png'});
   console.log('AQUA_CONVERSATION_REAL_PASS',JSON.stringify({
    width:item.width,kind:item.kind,durationMs:results.at(-1).elapsedMs,
    direct,stageNames,optional:results.at(-1).optional,errors,
   }).slice(0,1800));
  }finally{await page.close();}
 }
}finally{await browser.close();}
const path='evals/aquarium-qa/AQUA_M0_CONVERSATION_UX_REAL_20261109.json';
writeFileSync(path,JSON.stringify({at:new Date().toISOString(),status:'UX_LOCAL_ONLY_SCIENTIFIC_QA_HOLD',results},null,2));
console.log('AQUA_CONVERSATION_REAL_SUMMARY',JSON.stringify({total:results.length,path}));
