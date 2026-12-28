import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const browser=await chromium.launch({headless:true});
try{
 for(const question of ['鱼嘴红肿是什么情况？','鱼鳞一片片翘起来是什么情况','鱼腹侧有紫色斑块需要考虑哪些方向']){
  const context=await browser.newContext({viewport:{width:390,height:844}});
  const page=await context.newPage();
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
   const url=route.request().url();
   return /^http:\/\/(?:127\.0\.0\.1|localhost):(?:3000|3135)\//u.test(url)
    ||url.startsWith('data:')||url.startsWith('blob:')
     ?route.continue():route.abort('blockedbyclient');
  });
  await page.goto('http://127.0.0.1:3000/care?focus=ask',{waitUntil:'domcontentloaded',timeout:35000});
  if(!await page.locator('[data-care-qa-panel]').count())
   await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i}).first().click({timeout:18000});
  const started=Date.now();
  await page.locator('#care-qa-question').fill(question);
  const responsePromise=page.waitForResponse(resp=>resp.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'&&resp.request().method()==='POST',{timeout:60000});
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const response=await responsePromise;
  await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===1
   &&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:60000});
  const result=page.locator('[data-care-qa-result]').last();
  const answer=await result.innerText();
  const citations=await result.locator('[data-care-qa-cited-sources] a').count();
  assert.equal(response.status(),200);
  assert.ok(citations>=2,question+' missing two actual source links');
  assert.match(answer,/物理、化学或生物性压力/u,question);
  assert.match(answer,/下一步/u);
  assert.match(answer,/原 HTML 指纹和独立专业审核待完成/u);
  assert.doesNotMatch(answer,/这次回答尚未覆盖你的全部问题/u,
   question+' is a partial answer, not a user-acceptable first turn');
  const direct=answer.split('可能性 · 待核实')[0]??answer;
  if(question.includes('鱼鳞'))assert.match(direct,/鱼鳞.{0,8}(?:翘|竖)/u);
  if(question.includes('紫色'))assert.match(direct,/紫色斑块/u);
  if(question.includes('鱼嘴'))assert.match(direct,/鱼嘴/u);
  assert.doesNotMatch(answer,/已经确诊|立即下药|直接停泵/u);
  assert.deepEqual(errors,[]);
  console.log('AQUA_CC_BY_NEW_REAL_3000_PASS',JSON.stringify({
   q:question,ms:Date.now()-started,http:response.status(),citations,
   sourceWarning:answer.includes('独立专业审核待完成'),
   answer:answer.slice(0,620),
  }));
  await context.close();
 }
}finally{await browser.close()}
