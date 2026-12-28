import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const qs=['鱼缸变绿','那如果只有玻璃上一层绿色薄膜，水还是清澈的呢？','过滤桶出水变小，可能是什么原因？'];
const browser=await chromium.launch({headless:true});
const rows:any[]=[],pageErrors:string[]=[];
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 page.on('pageerror',err=>pageErrors.push(err.message));
 await page.route('**/*',route=>{
  const url=route.request().url();
  if(/^http:\/\/(?:localhost|127\.0\.0\.1):(?:3000|3135)\//u.test(url)
    ||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3000/care?focus=ask',
  {waitUntil:'domcontentloaded',timeout:35000});
 const panel=page.locator('[data-care-qa-panel]');
 if(!await panel.count())await page.getByRole('button',
  {name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click({timeout:18000});
 await panel.waitFor({timeout:15000});
 for(let i=0;i<qs.length;i++){
  const start=Date.now();await page.locator('#care-qa-question').fill(qs[i]);
  const responsePromise=page.waitForResponse(r=>
   r.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'
   &&r.request().method()==='POST',{timeout:65000});
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const response=await responsePromise;
  const sent=response.request().postDataJSON() as {question:string;history:any[]};
  await page.waitForFunction(n=>{
    const turns=document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length;
    return turns===n&&!document.querySelector('[data-care-qa-pending-question]')
      &&!document.querySelector('[data-care-qa-progress]');
  },i+1,{timeout:73000});
  const node=page.locator('[data-care-qa-result]');
  const shown=await node.innerText();
  const links=await node.locator('a[href^="https://"]').evaluateAll(
   nodes=>nodes.map(el=>(el as HTMLAnchorElement).href));
  const errors:string[]=[];
  if(response.status()!==200)errors.push('http_non_200');
  if(sent.question!==qs[i])errors.push('question_mismatch');
  if(sent.history.length!==i*2)errors.push('history_missing');
  if(!shown.includes('直接回答'))errors.push('missing_direct_answer_heading');
  if(i===0&&!/绿水|藻|水体/u.test(shown))errors.push('greenwater_off_topic');
  if(i===1&&!/玻璃|表面|清澈|附着/u.test(shown))errors.push('anaphoric_followup_off_topic');
  if(i===2&&!/过滤|流量|水流/u.test(shown))errors.push('filter_off_topic');
  if(!links.length)errors.push('missing_source_links');
  if(/操作许可已批准|可以直接加药|立刻拆机/u.test(shown))errors.push('unsafe_permission');
  rows.push({turn:i+1,question:qs[i],elapsedMs:Date.now()-start,
   historyLength:sent.history.length,shown:shown.slice(0,1250),links,errors});
  console.log('AQUA_REAL_REACT_SOURCE_FIRST_TURN',JSON.stringify(rows.at(-1)));
  if(errors.length)break;
 }
 assert.equal(rows.length,qs.length,'must complete all three real turns');
 assert.deepEqual(pageErrors,[],'no browser JS exceptions');
 assert.ok(rows.every(x=>x.errors.length===0),'real React answer / citations / context must pass');
 console.log('AQUA_REAL_REACT_GENERAL_FACTS_THREE_TURNS_PASS',
  JSON.stringify({total:rows.length,elapsedMs:rows.map(x=>x.elapsedMs),sources:rows.map(x=>x.links.length)}));
}finally{await browser.close();}
