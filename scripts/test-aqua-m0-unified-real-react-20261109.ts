import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdirSync} from 'node:fs';
const base='http://127.0.0.1:3131/care';
const out='evals/aquarium-qa/AQUA_M0_UNIFIED_REAL_REACT_390_20261109.png';
const browser=await chromium.launch({headless:true});
let errors:string[]=[];
try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto(base+'?focus=ask',{waitUntil:'domcontentloaded',timeout:60000});
 console.log('TITLE',await page.title());
 await page.getByRole('button',{name:/^(Search symptoms|症状搜索)$/}).first().click({timeout:25000});
 const input=page.locator('#care-qa-question');
 await input.waitFor({state:'visible',timeout:30000});
 const question='鱼缸里的鱼突然大面积在水面急促浮头大口喘气，是不是严重缺氧或氨氮中毒？现在该怎么紧急抢救？';
 await input.fill(question);
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 await page.locator('[data-care-qa-result]').waitFor({state:'visible',timeout:100000});
 const first=await page.locator('[data-care-qa-result]').innerText();
 console.log('FIRST',first.slice(0,2400));
 assert.match(first,/增氧|供氧/,'urgent must include aeration');
 assert.match(first,/氨|亚硝酸盐/,'urgent must preserve testing direction');
 assert.doesNotMatch(first,/固定换水.{0,8}(?:25%|1\/4)|药浴.{0,8}分钟/);
 mkdirSync('evals/aquarium-qa',{recursive:true});
 await page.screenshot({path:out,fullPage:true});
 console.log('SCREENSHOT',out);
 // Second genuine turn uses the actual UI history. The claim has to evolve.
 await input.fill('补充：过滤器出水正常，但这群鱼还是持续喘气，能直接判断就是缺氧吗？');
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 await page.waitForFunction(()=>document.querySelector('[data-care-qa-result]')?.textContent?.includes('过滤器出水正常'),null,{timeout:100000});
 const second=await page.locator('[data-care-qa-result]').innerText();
 console.log('SECOND',second.slice(0,2100));
 assert.match(second,/不能|不应|无法|需要|可能/);
 assert.ok((await page.locator('[data-care-qa-turn]').count())>=1,'previous turn retained separately from current answer');
 assert.deepEqual(errors,[],'no browser JS exceptions');
 console.log('AQUA_M0_UNIFIED_REAL_REACT_PASS',JSON.stringify({width:390,turns:2,errors:0,screenshot:out}));
}finally{await browser.close();}
