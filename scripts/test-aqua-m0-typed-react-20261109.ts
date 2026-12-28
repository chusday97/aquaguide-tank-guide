/** Actual React/Playwright and Ollama, local-only; no mocked answers. */
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {chromium} from 'playwright';
const base='http://127.0.0.1:3132/care';
const q1='鱼缸里的鱼突然大面积在水面急促浮头大口喘气，是不是严重缺氧或氨氮中毒？现在该怎么紧急抢救？';
const q2='补充：过滤器出水正常，但这群鱼还是持续喘气，能直接判断就是缺氧吗？';
const browser=await chromium.launch({headless:true});
const results:any[]=[];
try{
 const runs=process.env.AQUA_M0_ONLY_DESKTOP==='1'?[[1280,1]]:[[390,2],[1280,1]];
 for(const [width,turns] of runs){
  const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:1});
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto(base+'?focus=ask',{waitUntil:'domcontentloaded',timeout:60000});
   if(width<600){
    await page.getByRole('button',{name:/^(Search symptoms|症状搜索)$/}).first().click({timeout:25000});
   }else{
    await page.getByRole('button',{name:/Ask Aqua AI/}).first().click({timeout:35000});
   }
   const input=page.locator('#care-qa-question');
   await input.waitFor({state:'visible',timeout:30000});
   for(let turn=1;turn<=turns;turn++){
    const question=turn===1?q1:q2;
    await input.fill(question);
    await page.locator('[data-care-qa-composer] button[type=submit]').click();
    if(turn===1){
     await page.locator('[data-care-qa-result]').waitFor({state:'visible',timeout:130000});
    }else{
     await page.waitForFunction(()=>{
      const s=document.querySelector('[data-care-qa-result]')?.textContent??'';
      return s.includes('过滤器出水正常')&&s.includes('不能');
     },null,{timeout:130000});
    }
    const rendered=await page.locator('[data-care-qa-result]').innerText();
    assert.match(rendered,/结论|直接回答|CLINICAL DIAGNOSIS CONCLUSION|Direct answer/i);
    if(turn===1){
     assert.match(rendered,/供氧|增氧/);
     assert.match(rendered,/氨|亚硝酸盐/);
     assert.doesNotMatch(rendered,/固定换水.{0,8}(25%|1\/4)|加倍用药/);
    }
    results.push({width,turn,question,answer:rendered.slice(0,3500),errors:[...errors]});
    console.log('REACT_TYPED_TURN',width,turn,rendered.slice(0,600).replace(/\n/g,' '));
   }
   const devSocketErrors=errors.filter(e=>e==='WebSocket closed without opened.');
   const applicationErrors=errors.filter(e=>e!=='WebSocket closed without opened.');
   assert.deepEqual(applicationErrors,[],'no application runtime exceptions');
   console.log('DEV_TRANSPORT_WARNINGS',width,devSocketErrors.length);
   mkdirSync('evals/aquarium-qa',{recursive:true});
   await page.screenshot({path:'evals/aquarium-qa/AQUA_M0_TYPED_REACT_'+width+'_20261109.png',fullPage:true});
  }finally{await page.close();}
 }
}finally{await browser.close();}
writeFileSync('evals/aquarium-qa/AQUA_M0_TYPED_REACT_RESULT_20261109.json',
 JSON.stringify({date:new Date().toISOString(),status:'TECH_ONLY_SCIENCE_PENDING',results},null,2));
console.log('AQUA_M0_TYPED_REACT_TECH_PASS_WITH_DEV_SOCKET_WARN',JSON.stringify({
 turns:results.length,widths:results.map(x=>x.width),appErrors:0,
 devSocketWarnings:results.reduce((n,x)=>n+x.errors.filter((e:string)=>e==='WebSocket closed without opened.').length,0),
 scientificReview:'NOT_APPROVED',
}));
