import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';
const base='http://127.0.0.1:4192/';
const source={id:'S1',title:'红绿灯鱼｜社会性',sourceIds:['seriouslyfish-paracheirodon-innesi'],reviewStatus:'reviewed',sourceLinks:[{sourceId:'seriouslyfish-paracheirodon-innesi',title:'Seriously Fish｜红绿灯鱼',url:'https://www.seriouslyfish.com/species/paracheirodon-innesi/'}]};
const enc=e=>'data: '+JSON.stringify(e)+'\n\n';
const reply=(idx)=>{
 const cited=idx===2;
 const stream=[
  {type:'stage',stage:'retrieving'},
  {type:'stage',stage:'checking_sources'},
  {type:'sources',sources:[source]},
  {type:'context',guides:[{knowledgeId:'care:care_19:summary',title:'清洗过滤器滤材',reviewStatus:'pending',authority:'non_authoritative'}]},
  {type:'stage',stage:'generating'},
  {type:'result',text:cited?'已审物种记录最低群体数为8条 [S1]。另一些一般性解释尚未逐句核验。':'一般性回答，当前没有通过引文核验的事实。',mode:cited?'retrieved_context_plus_general':'general_unverified',citedSourceIds:cited?['S1']:[],provisionalGuideIds:['care:care_19:summary']},
 ];
 return stream.map(enc).join('');
};
const browser=await chromium.launch({headless:true});
try{
 for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:800}});let calls=0;const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(base,async route=>route.fulfill({status:200,contentType:'text/html',body:readFileSync('scripts/aqua-v2-preview.html','utf8')}));
  await page.route('**/api/shadow-stream',async route=>{
   calls++;const payload=reply(calls);
   await route.fulfill({status:200,contentType:'text/event-stream',body:payload});
  });
  await page.goto(base,{waitUntil:'domcontentloaded',timeout:12000});
  const ask=async q=>{
   await page.locator('#question').fill(q);await page.locator('#send').click();
   await page.waitForFunction(n=>document.querySelectorAll('.exchange .meta').length===n&&!document.querySelector('#send')?.disabled,calls+0,{timeout:12000});
  };
  await ask('这个鱼最少几条？');
  const a=page.locator('.exchange').first();
  const summary1=await a.locator('.evidence summary').innerText();
  const body1=await a.locator('.evidence-body').textContent();
  const count1=await a.locator('.evidence-body a').count();
  console.log('PROVENANCE_NO_CITE '+JSON.stringify({width,summary1,body1,count1}));
  assert.match(summary1,/已核对引用\s*0/,'candidate is not used citation');
  assert.ok(!summary1.includes('已审核 1'),'do not pass off a candidate as an actual citation');
  assert.equal(count1,0,'uncited source link not displayed as used');
  await ask('再说详细一点');
  const b=page.locator('.exchange').nth(1);
  const summary2=await b.locator('.evidence summary').innerText();
  const body2=await b.locator('.evidence-body').textContent();
  const link=await b.locator('.evidence-body a').count();
  console.log('PROVENANCE_USED_CITE '+JSON.stringify({width,summary2,body2,link}));
  assert.match(summary2,/已核对引用\s*1/);
  assert.equal(link,1);
  assert.ok(body2.includes('尚未经过逐句来源支持性核验'));
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('RAG_SOURCE_USAGE_BROWSER_PASS');
}finally{await browser.close()}
