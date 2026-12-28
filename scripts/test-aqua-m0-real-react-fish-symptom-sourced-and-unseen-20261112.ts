import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
try{
 const checks=[
  {question:'鱼身上有白点',sourced:true,anchor:/白点病是需要排查|盐粒/u},
  {question:'鱼鳍边缘发红',sourced:false,anchor:/鱼鳍边缘发红|边缘|红色/u},
  {question:'鱼鳍边缘破损',sourced:false,anchor:/鱼鳍|破损|缺损/u},
 ];
 for(const sample of checks){
  const context=await browser.newContext({viewport:{width:390,height:844}}),page=await context.newPage();
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
   const u=route.request().url();
   return /^http:\/\/(?:127\.0\.0\.1|localhost):(?:3000|3135)\//u.test(u)
    ||u.startsWith('data:')||u.startsWith('blob:')?route.continue():route.abort('blockedbyclient');
  });
  await page.goto('http://127.0.0.1:3000/care?focus=ask',{waitUntil:'domcontentloaded',timeout:35000});
  if(!await page.locator('[data-care-qa-panel]').count())
   await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i}).first().click({timeout:18000});
  const endpoint='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream';
  const ask=async(q:string,count:number)=>{
   const started=Date.now();
   await page.locator('#care-qa-question').fill(q);
   const promise=page.waitForResponse(r=>r.url()===endpoint&&r.request().method()==='POST',{timeout:68000});
   await page.locator('[data-care-qa-composer] button[type=submit]').click();
   const response=await promise;
   await page.waitForFunction(n=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===n
    &&!document.querySelector('[data-care-qa-progress]'),count,{timeout:68000});
   return{http:response.status(),ms:Date.now()-started,
    text:await page.locator('[data-care-qa-result]').last().innerText(),
    post:response.request().postDataJSON() as {history:any[]}};
  };
  const first=await ask(sample.question,1);
  assert.equal(first.http,200);
  assert.match(first.text,sample.anchor);
  assert.match(first.text,/下一步/u);
  assert.equal(await page.locator('[data-care-qa-result] [data-care-answer-permission]:not(details)').count(),0);
  assert.doesNotMatch(first.text,/尾鳍发白腐烂伴充血发红|确定患|已确诊/u);
  const links=await page.locator('[data-care-qa-result] a[href^="https://"]').count();
  if(sample.sourced){
   assert.ok(links>=2,'verified white spots need actual source URLs');
   assert.match(first.text,/不能|不可|不足/u);
   const second=await ask('我看到的是像盐粒一样的独立白点，鱼的呼吸目前看起来平稳。现在应优先看什么？',2);
   assert.equal(second.http,200);
   assert.equal(second.post.history.length,2);
   assert.notEqual(first.text,second.text);
   assert.match(second.text,/根据你补充的/u);
   assert.equal(await page.locator('[data-care-qa-result] [data-aqua-selected-condition]').count(),1,
    'new observed salt-grain evidence must narrow to ONE currently relevant branch');
   assert.doesNotMatch(second.text,/水霉相关病变|棉絮样丝状团块/u,
    'do not repeat unselected cotton-like condition after salt-grain observation');
   assert.doesNotMatch(second.text,/其余操作限制：|停泵|下药剂量/u,
    'observational symptom follow-up must not be dominated by physical approval HOLD');
   assert.doesNotMatch(second.text,/已经确诊|现在正常无病/u);
   console.log('AQUA_REAL_3000_SOURCE_BOUND_WHITE_SPOTS_TWO_TURN_PASS',JSON.stringify({
    firstMs:first.ms,secondMs:second.ms,history:second.post.history.length,sourceLinks:links,
    firstAnswer:first.text.slice(0,900),secondAnswer:second.text.slice(0,650),jsErrors:errors.length,
   }));
  }else{
   assert.ok(await page.locator('[data-care-qa-result] [data-care-qa-unverified-source]').count()>=1);
   assert.match(first.text,/怎么区分|观察|待核实/u);
   console.log('AQUA_REAL_3000_UNSEEN_FISH_SYMPTOM_PASS',JSON.stringify({
    question:sample.question,ms:first.ms,links,answer:first.text.slice(0,850),jsErrors:errors.length,
   }));
  }
  assert.deepEqual(errors,[]);
  await context.close();
 }
}finally{await browser.close()}
