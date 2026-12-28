import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const items=[
 {width:390,question:'我刚换了过滤棉，鱼游得很好，能证明溶氧一定达标吗？'},
 {width:1280,question:'灯一开水草叶子就冒泡，这是不是说明我的水质绝对安全？'},
] as const;
const browser=await chromium.launch({headless:true});
const rows:any[]=[];
try{
 for(const {width,question} of items){
  const page=await browser.newPage({viewport:{width,height:850}});
  const pageErrors:string[]=[],requests:number[]=[];
  page.on('pageerror',e=>pageErrors.push(e.message));
  page.on('response',r=>{if(r.url().includes('/aquarium-qa/ask/stream'))requests.push(r.status());});
  try{
   await page.goto('http://127.0.0.1:3132/care?focus=ask',{waitUntil:'domcontentloaded',timeout:60000});
   if(width===390)
    await page.getByRole('button',{name:/^(Search symptoms|症状搜索)$/}).first().click({timeout:30000});
   else
    await page.getByRole('button',{name:/Ask Aqua AI/}).first().click({timeout:30000});
   await page.locator('#care-qa-question').fill(question);
   const started=Date.now();
   await page.locator('[data-care-qa-composer] button[type=submit]').click();
   await page.locator('[data-care-qa-progress] [data-care-qa-real-stage]').first().waitFor({state:'visible',timeout:30000});
   const stagedBefore=await page.locator('[data-care-qa-progress] [data-care-qa-real-stage]').evaluateAll(els=>els.map(e=>e.getAttribute('data-care-qa-real-stage')));
   await page.locator('[data-care-qa-result]').waitFor({state:'visible',timeout:110000});
   const rendered=await page.locator('[data-care-qa-result]').innerText();
   const key=await page.locator('[data-care-qa-result] [data-care-answer-key-point]').innerText();
   assert.match(key,/不能确认|不能据此确定|无法确认|无法据此确认|还不能/,'direct answer must not assert unsupported conclusions');
   assert.match(key,/溶氧|水质/);
   assert.doesNotMatch(key,/低氧下.*活跃|代谢速率|二氧化碳浓度|氨氮超标导致|应立即加药/);
   assert.equal(await page.locator('[data-care-answer-concise]').count(),1);
   assert.equal(await page.locator('[data-aqua-clarification-option]').count(),0);
   assert.ok(requests.includes(200),'real SSE 200 response');
   const appErrors=pageErrors.filter(e=>e!=='WebSocket closed without opened.');
   assert.deepEqual(appErrors,[]);
   const screenshot='evals/aquarium-qa/AQUA_M0_SOURCE_GAP_REACT_'+width+'_20261109.png';
   mkdirSync('evals/aquarium-qa',{recursive:true});
   await page.screenshot({path:screenshot,fullPage:true});
   rows.push({width,question,answer:rendered,key,elapsedMs:Date.now()-started,
    stagedBefore,requests,pageErrors,screenshot});
   console.log('REACT_SOURCE_GAP_PASS',JSON.stringify({width,elapsedMs:rows.at(-1).elapsedMs,
    key,sourceWarning:/暂无可核验的引用/.test(rendered),stagedBefore,pageErrors}));
  }finally{await page.close();}
 }
}finally{await browser.close();}
const output='evals/aquarium-qa/AQUA_M0_SOURCE_GAP_REACT_RESULT_20261109.json';
writeFileSync(output,JSON.stringify({at:new Date().toISOString(),rows,scientificReview:'NOT_APPROVED'},null,2));
console.log('REACT_SOURCE_GAP_TOTAL',JSON.stringify({passed:rows.length,output}));
