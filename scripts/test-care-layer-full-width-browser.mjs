import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const geometry=async page=>page.evaluate(()=>{
 const box=selector=>{const e=document.querySelector(selector);if(!e)throw Error('Missing '+selector);
 const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom};};
 const cardBoxes=Array.from(document.querySelectorAll('#care-results article')).slice(0,2).map(e=>{
  const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height};
 });
 const excerpt=box('.care-guide-card-excerpt');
 const title=box('.care-guide-card-title');
 const input=box('#care-qa-question');
 return{qa:box('[data-care-qa-panel]'),results:box('#care-results'),map:box('[data-care-guide-map]'),
   tank:box('[data-care-tank-illustration]'),guides:box('[data-care-map-guides]'),cards:cardBoxes,excerpt,title,input,
   windowWidth:innerWidth,documentWidth:document.documentElement.scrollWidth};
});
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 await page.goto(base+'/care',{waitUntil:'domcontentloaded'});
 await page.locator('[data-care-guide-map]').waitFor();
 const baseBoxes=await geometry(page);
 assert.ok(baseBoxes.results.width>baseBoxes.qa.width,'published guide catalog uses full page width');
 assert.ok(baseBoxes.tank.x<baseBoxes.guides.x && baseBoxes.guides.width>300,'related guides alongside layer diagram');
 assert.ok(baseBoxes.map.y>=baseBoxes.qa.bottom,'layer diagram follows Ask in vertical flow');
 assert.ok(baseBoxes.results.y>=baseBoxes.map.bottom,'full-width catalog follows the diagram, not an empty side column');
 assert.ok(baseBoxes.cards.length===2 && Math.abs(baseBoxes.cards[0].y-baseBoxes.cards[1].y)<2 && baseBoxes.cards[1].x>baseBoxes.cards[0].x,'desktop guides use a balanced two-column grid');
 assert.ok(baseBoxes.cards[0].height<180 && baseBoxes.excerpt.height<50,'desktop guide card summary must really clamp to two lines');
 assert.ok(baseBoxes.documentWidth<=baseBoxes.windowWidth,'no horizontal scrolling');
 for(const zone of ['water_surface','water_body','livestock','filter','plants','substrate']){
  await page.locator('[data-care-map-area='+zone+']').click();
  assert.ok(await page.locator('[data-care-map-guide]').count()>0,'zone requires published guide '+zone);
 }
 const sample={answer:'结论：不要仅凭持续浮头确定病因。\n\n下一步：\n• 先保证供氧，检查过滤是否正常。',answerMode:'kb_answer',risk:'high',requiresClarification:false,mentionedSpeciesIds:[],suggestedActions:[],sources:[],grounding:{canonicalUnitIds:['care:care_09:summary'],externalEvidenceIds:[]}};
 const sse='event: progress\ndata: '+JSON.stringify({stage:'answer'})+'\n\n'+'event: result\ndata: '+JSON.stringify(sample)+'\n\n';
 await page.route('**/api/v1/aquarium-qa/ask/stream',route=>route.fulfill({status:200,contentType:'text/event-stream',body:sse}));
 await page.locator('#care-qa-question').fill('鱼浮头该怎么办');
 await page.locator('[data-care-qa-panel] button[type=submit]').click();
 await page.locator('[data-care-qa-result]').waitFor();
 const expanded=await geometry(page);
 assert.ok(expanded.qa.width>expanded.tank.width/2,'expanded answer remains readable and centered');
 assert.ok(expanded.map.y>=expanded.qa.bottom,'answer grows vertically without overlapping layer navigation');
 assert.ok(expanded.results.y>=expanded.map.bottom,'catalog remains below layer navigation after answer');
 assert.ok(expanded.documentWidth<=expanded.windowWidth,'expanded layout no horizontal overflow');
 console.log('CARE_LAYER_FULL_WIDTH_DESKTOP_PASS',JSON.stringify({idle:baseBoxes,expanded}));
 await page.close();
 const mobile=await browser.newPage({viewport:{width:390,height:844}});
 await mobile.goto(base+'/care',{waitUntil:'domcontentloaded'});
 await mobile.locator('[data-care-guide-map]').waitFor();
 const m=await geometry(mobile);
 assert.ok(m.documentWidth<=m.windowWidth,'mobile never overflows sideways');
 assert.ok(m.qa.y<m.map.y&&m.map.y<m.results.y,'mobile asks first, auxiliary map after, guide list last');
 assert.ok(m.cards.length===2&&m.cards[1].y>m.cards[0].y,'mobile guides stack without horizontal clipping');
 assert.ok(m.map.height<650,'mobile six-zone map must not monopolize vertical space');
 assert.ok(m.cards[0].height<190,'mobile index card should be a compact preview, not the full article');
 assert.ok(m.title.height<47 && m.excerpt.height<48,'mobile title and summary must clamp to at most two lines');
 assert.ok(m.input.height<=100,'mobile Ask input starts compact but stays resizable');
 for(const zone of ['water_surface','water_body','livestock','filter','plants','substrate']){
   await mobile.locator('[data-care-map-area='+zone+']').click();
   assert.ok(await mobile.locator('[data-care-map-guide]').count()>0,'mobile zone needs actual guide links '+zone);
 }
 console.log('CARE_LAYER_MOBILE_NO_OVERFLOW_PASS',JSON.stringify({qa:m.qa,map:m.map,results:m.results}));
 await mobile.close();
}finally{await browser.close()}
