import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';

const browser=await chromium.launch({headless:true});
const records:any[]=[];
try{
 for(const port of [3000,3132]){
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  const pageErrors:string[]=[];
  page.on('pageerror',error=>pageErrors.push(error.message));
  try{
   await page.goto('http://127.0.0.1:'+port+'/encyclopedia#suitable-current-tank',{
    waitUntil:'domcontentloaded',timeout:45000,
   });
   const pills=page.locator('[data-encyclopedia-quick-filter]');
   await pills.first().waitFor({state:'visible',timeout:45000});
   const available=await pills.evaluateAll(elements=>elements.map(element=>({
    label:element.getAttribute('data-encyclopedia-quick-filter'),
    count:Number(element.getAttribute('data-result-count')),
    name:element.textContent?.trim(),
   })));
   assert.equal(available.length,3,'show three options only when they have a match');
   assert.ok(available.every(x=>x.count>0),'no zero-result quick-filter pills');
   assert.ok(available.every(x=>x.label!=='适合当前鱼缸'),'never offer tank-matching to a user with no tank');
   const tested:any[]=[];
   for(const {label,count} of available){
    // Stable data attribute is independent of locale/translated button copy.
    await page.locator('button[data-encyclopedia-quick-filter="'+label+'"]').click();
    await page.waitForTimeout(160);
    const summary=await page.locator('.atlas-result-summary').innerText();
    const found=summary.match(/\((\d+) 种\)/)?.[1] ?? '';
    assert.equal(Number(found),count,'actual result count must match advertised count for '+label+': '+summary);
    assert.ok(count>0);
    assert.ok(!summary.includes('0 species')&&!summary.includes('0 种'));
    tested.push({label,count,shown:Number(found),summary:summary.slice(0,180)});
   }
   mkdirSync('evals/aquarium-qa',{recursive:true});
   const image='evals/aquarium-qa/AQUA_ENCYCLOPEDIA_QUICK_FILTERS_NONEMPTY_'+port+'_20261110.png';
   await page.screenshot({path:image,fullPage:true});
   const record={port,initialHashEmptyTank:true,available,tested,
    pageErrors:pageErrors.filter(x=>x!=='WebSocket closed without opened.'),image};
   records.push(record);
   console.log('AQUA_QUICK_FILTERS_BROWSER_PASS',JSON.stringify(record).slice(0,2200));
  }finally{await page.close();}
 }
}finally{await browser.close();}
const path='evals/aquarium-qa/AQUA_ENCYCLOPEDIA_QUICK_FILTERS_REAL_20261110.json';
writeFileSync(path,JSON.stringify({at:new Date().toISOString(),records},null,2));
console.log('QUICK_FILTERS_TOTAL',{passed:records.length,path});
