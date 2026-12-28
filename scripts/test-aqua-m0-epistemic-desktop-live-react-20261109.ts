import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const url='http://127.0.0.1:3132/care?focus=ask';
const question='鱼缸里水草开灯后叶片冒出很多小泡泡，说明水质一定没问题吗？';
const browser=await chromium.launch({headless:true});
const observations:{type:string;text:string}[]=[];
let result:'PASS'|'FAIL'='FAIL',answer='',error='';
try{
 const page=await browser.newPage({viewport:{width:1280,height:850}});
 page.on('pageerror',e=>observations.push({type:'pageerror',text:e.message}));
 page.on('response',r=>{if(r.url().includes('/aquarium-qa/ask/stream'))observations.push({type:'sse_http',text:String(r.status())});});
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
 await page.getByRole('button',{name:/Ask Aqua AI/}).first().click({timeout:30000});
 await page.locator('#care-qa-question').fill(question);
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 await page.locator('[data-care-qa-progress] [data-care-qa-real-stage]').first().waitFor({state:'visible',timeout:35000});
 observations.push({type:'stream_progress_visible',text:'true'});
 await page.locator('[data-care-qa-result]').waitFor({state:'visible',timeout:140000});
 answer=await page.locator('[data-care-qa-result]').innerText();
 assert.match(answer,/直接回答/);
 assert.match(answer,/实际处理过程/);
 assert.match(answer,/水质|水草/);
 assert.ok(await page.locator('[data-care-answer-concise]').count()===1);
 assert.ok(await page.locator('[data-aqua-clarification-option]').count()===0);
 assert.doesNotMatch(answer,/RAG Verified|CLINICAL DIAGNOSIS|25%|55%|85%|95%/);
 await page.screenshot({path:'evals/aquarium-qa/AQUA_M0_EPISTEMIC_DESKTOP_REACT_RETEST_20261109.png',fullPage:true});
 result='PASS';
}catch(e){error=String(e);}
finally{await browser.close();}
const path='evals/aquarium-qa/AQUA_M0_EPISTEMIC_DESKTOP_REACT_RETEST_20261109.json';
writeFileSync(path,JSON.stringify({at:new Date().toISOString(),question,result,answer,error,observations,scientificReview:'NOT_APPROVED'},null,2));
console.log('EP_REACT',JSON.stringify({result,answer:answer.slice(0,1100),error,observations,artifact:path}));
if(result!=='PASS')process.exitCode=1;
