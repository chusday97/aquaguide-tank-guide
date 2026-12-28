import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const answer={
 answer:'结论：孔雀鱼浮头大口喘气需要尽快处理，先保持过滤并增强供氧。\n\n原因：\n• 多鱼持续浮头可能和溶氧不足或水质异常有关（care:care_09:summary）。\n\n下一步：\n• 观察是否所有鱼都浮头，检查气泵和过滤是否工作。\n• 尽快测氨、亚硝酸盐和水温，按实测情况处理（care:care_09:immediate:3）。\n\n追问：鱼缸里有几条鱼浮头？',
 answerMode:'kb_answer',risk:'high',requiresClarification:false,mentionedSpeciesIds:[],
 suggestedActions:[
  {type:'open_care',label:'查看完整养护指南',careGuideId:'care_09'},
  {type:'open_care',label:'查看完整养护指南',careGuideId:'care_09'},
 ],
 sources:[],grounding:{canonicalUnitIds:['care:care_09:summary'],externalEvidenceIds:[]},
};
const browser=await chromium.launch({headless:true});
try{
 const search=await browser.newPage({viewport:{width:1440,height:900}});
 await search.addInitScript(()=>localStorage.setItem('aquaguide_locale','zh-CN'));
 await search.goto(base+'/search',{waitUntil:'domcontentloaded'});
 const emptyAsk=search.getByRole('button',{name:/问 Aqua|Ask Aqua/});
 await emptyAsk.waitFor({timeout:14000});
 assert.equal(await emptyAsk.isDisabled(),false,'Ask on empty search must not be dead');
 await emptyAsk.click();
 await search.waitForURL(/\/care\?focus=ask/,{timeout:14000});
 await search.locator('#care-qa-question').waitFor();
 assert.equal(await search.locator('#care-qa-question').evaluate(e=>document.activeElement===e),true,'empty Search Ask should focus actual question');
 await search.goto(base+'/search',{waitUntil:'domcontentloaded'});
 let jsonCalls=0;
 await search.route('**/api/v1/aquarium-qa/ask',async route=>{
  jsonCalls++;
  await route.fulfill({status:200,contentType:'application/json',
   body:JSON.stringify({data:answer,requestId:'search-qa-test'})});
 });
 const searchInput=search.locator('form').first().locator('input').first();
 await searchInput.fill('孔雀鱼一直浮头大口喘气怎么办');
 await search.getByRole('button',{name:/问 Aqua|Ask Aqua/}).click();
 await search.locator('[data-care-answer-decision]').waitFor({timeout:14000});
 assert.equal(jsonCalls,1,'search populated question sends one actual ask request');
 assert.doesNotMatch(await search.locator('[data-care-answer-structured]').innerText(),/care:care_/);
 assert.equal(await search.getByRole('button',{name:'查看完整养护指南'}).count(),1);
 await search.close();

 const page=await browser.newPage({viewport:{width:1440,height:900}});
 await page.addInitScript(()=>localStorage.setItem('aquaguide_locale','zh-CN'));
 const sse=[
  ['progress',{stage:'intake'}],['progress',{stage:'knowledge'}],['progress',{stage:'answer'}],['result',answer],
 ].map(([event,payload])=>'event: '+event+'\n'+'data: '+JSON.stringify(payload)+'\n\n').join('');
 let requests=0;
 await page.route('**/api/v1/aquarium-qa/ask/stream',async route=>{
  requests++;await route.fulfill({status:200,contentType:'text/event-stream',body:sse});
 });
 await page.goto(base+'/care',{waitUntil:'domcontentloaded'});
 const panel=page.locator('[data-care-qa-panel]');
 await panel.waitFor();
 assert.equal(await page.locator('#care-recommendations').count(),0);
 assert.equal(await page.locator('#care-categories').count(),0);
 assert.equal(await page.locator('[data-care-map-area]').count(),6);
 const aquarium=page.locator('[data-care-tank-illustration]');
 assert.equal(await aquarium.locator('.care-layer-band').count(),3,'physical water/surface/substrate zones');
 assert.equal(await aquarium.locator('.care-layer-device [data-care-map-area=filter]').count(),1,'filter anchored to side hardware');
 await panel.locator('textarea').fill('孔雀鱼一直浮头大口喘气怎么办');
 await panel.locator('button[type=submit]').click();
 const result=panel.locator('[data-care-qa-result]');
 await result.waitFor({timeout:14000});
 assert.equal(requests,1);
 assert.match(await result.locator('[data-care-answer-decision]').innerText(),/需要尽快处理/);
 assert.equal(await result.locator('[data-care-answer-steps] li').count(),2);
 assert.doesNotMatch(await result.innerText(),/care:care_/,'internal IDs must not leak to users');
 assert.equal(await result.getByRole('button',{name:'查看完整养护指南'}).count(),1,'duplicate identical guide CTA must collapse');
 assert.equal(await result.locator('[data-care-answer-optional]').count(),0,'interactive acute observation choices replace duplicate text question');
 assert.equal(await result.locator('[data-care-qa-observation-choices] button').count(),3,'unknown gasping fish count has three optional observation choices');
 const positions=await page.evaluate(()=>{
  const a=document.querySelector('[data-care-qa-form]').getBoundingClientRect();
  const b=document.querySelector('[data-care-qa-output]').getBoundingClientRect();
  const c=document.querySelector('#care-results').getBoundingClientRect();
  const d=document.querySelector('[data-care-guide-map]').getBoundingClientRect();
  return {form:{x:a.x,y:a.y,w:a.width,bottom:a.bottom},output:{x:b.x,y:b.y,w:b.width,bottom:b.bottom},map:{y:d.y,bottom:d.bottom},guides:{x:c.x,y:c.y}};
 });
 assert.ok(positions.output.y>=positions.form.bottom,'answer must appear directly below the question instead of a separate desktop-right column');
 assert.ok(positions.output.w>750,'answer must remain comfortably readable at desktop width');
 assert.ok(positions.map.y>=positions.output.bottom && positions.guides.y>=positions.map.bottom,'guide navigation and catalog must follow the complete answer without empty side columns');
 await result.getByRole('button',{name:'查看完整养护指南'}).click();
 await page.locator('.care-split-drawer').waitFor({timeout:14000});
 await page.locator('.care-split-drawer [data-care-static-guide]').waitFor({timeout:14000});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 assert.deepEqual(errors,[]);
 console.log('CARE_INTERACTION_AND_REPLY_PASS',JSON.stringify({requests,positions,guideOpens:true,areaCount:6,answerSteps:2}));
 await page.close();
}finally{await browser.close()}
