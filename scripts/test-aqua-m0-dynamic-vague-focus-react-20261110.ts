import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
const browser=await chromium.launch({headless:true});
const result:any={at:new Date().toISOString(),scenario:'real_ollama_qwen3.5_9b_local_3132'};
try{
 const page=await browser.newPage({viewport:{width:390,height:860}});
 const statuses:number[]=[],errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.url().includes('/aquarium-qa/ask/stream'))statuses.push(r.status())});
 await page.goto('http://127.0.0.1:3132/care?focus=ask&qa_preview_clarify=1',{
  waitUntil:'domcontentloaded',timeout:60000});
 await page.getByRole('button',{name:/^(Search symptoms|症状搜索)$/}).first().click({timeout:30000});
 const question='我的鱼最近状态不太对劲，但还能吃东西，我应该先看什么？';
 await page.locator('#care-qa-question').fill(question);
 const started=Date.now();
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 await page.locator('[data-care-qa-progress] [data-care-qa-real-stage]').first()
  .waitFor({state:'visible',timeout:25000});
 await page.locator('[data-care-qa-result]').waitFor({state:'visible',timeout:130000});
 const target=page.locator('[data-care-qa-result]');
 const direct=await target.locator('[data-care-answer-key-point]').innerText();
 const stepText=await target.locator('[data-care-answer-steps]').innerText();
 const follow=await target.locator('[data-care-answer-optional]').allTextContents();
 assert.match(direct,/先看(?:呼吸|游动|体表|进食|水体|鱼只|实际繁殖|最明显)/,'one prioritized observation first');
 assert.ok(stepText.length>26,'a concrete read-only observation should be shown instead of only asking for more information');
 assert.doesNotMatch(direct,/先明确「|不知道|信息不足，请先补充/);
 assert.ok(follow.length<=1,'at most one inline optional follow-up');
 assert.equal(await page.locator('[data-aqua-clarification-overlay]').count(),0);
 assert.equal(await target.locator('[data-care-qa-real-execution]').count(),1);
 assert.equal(await target.locator('[data-care-qa-real-execution]').evaluate(
  el=>(el as HTMLDetailsElement).open),false);
 assert.ok(statuses.includes(200));
 const path='evals/aquarium-qa/AQUA_M0_DYNAMIC_VAGUE_PRIORITY_REACT_390_20261110.png';
 mkdirSync('evals/aquarium-qa',{recursive:true});
 await page.screenshot({path,fullPage:true});
 Object.assign(result,{question,elapsedMs:Date.now()-started,direct,stepText,follow,
  statuses,errors,screenshot:path});
 console.log('REAL_QWEN_VAGUE_UX_ACCEPTED',JSON.stringify(result).slice(0,2600));
 await page.close();
}finally{await browser.close();}
const out='evals/aquarium-qa/AQUA_M0_DYNAMIC_VAGUE_PRIORITY_REACT_20261110.json';
writeFileSync(out,JSON.stringify(result,null,2));
console.log('RESULT_SAVED',out);
