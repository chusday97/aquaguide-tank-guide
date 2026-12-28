/** Aqua actual 3135 preview UI gate: no mocks or URL rewrites. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const browser=await chromium.launch({headless:true});
try{
 const context=await browser.newContext({viewport:{width:390,height:844},locale:'zh-CN'});
 const page=await context.newPage(),errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto('http://127.0.0.1:3135/care?focus=ask',{waitUntil:'domcontentloaded'});
 if(!await page.locator('[data-care-qa-panel]').count())
  await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i}).first().click();
 await page.locator('[data-care-qa-panel]').waitFor({timeout:20000});
 await page.locator('#care-qa-question').fill('鱼翻肚皮');
 const firstResponse=page.waitForResponse(res=>res.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream', {timeout:25000});
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 assert.equal((await firstResponse).status(),200);
 await page.locator('[data-care-qa-history] [data-care-qa-turn]').first().waitFor({timeout:60000});
 await page.locator('[data-care-qa-progress]').waitFor({state:'detached',timeout:20000}).catch(()=>{});
 const answer=page.locator('[data-care-qa-result]').last();
 await answer.locator('[data-care-answer-concise]').waitFor({timeout:7000});
 const first=await answer.innerText();
 const heading=first.slice(0,180);
 assert.doesNotMatch(first,/已匹配急救方案|即时处置抢救方案|智能急诊处方|核心诊断结论/u,
  'No source-free observation may be presented as a confirmed rescue protocol');
 assert.match(first,/直接回答/u);
 assert.match(first,/下一步/u);
 assert.match(first,/呼吸|翻正/u);
 const decision=answer.locator('[data-care-answer-decision]');
 const step=answer.locator('[data-care-answer-steps]');
 const urgent=answer.locator('[data-care-answer-urgent-signs]');
 assert.equal(await decision.count(),1);
 assert.equal(await step.count(),1);
 assert.equal(await urgent.count(),1);
 const positions={decision:(await decision.boundingBox())?.y,step:(await step.boundingBox())?.y,urgent:(await urgent.boundingBox())?.y};
 assert.ok((positions.decision??999)<(positions.step??-1));
 assert.ok((positions.step??999)<(positions.urgent??-1));
 const composer=await page.locator('[data-care-qa-composer]').boundingBox();
 assert.ok((positions.step??999)<(composer?.y??0), 'Next action must be reachable above fixed input composer');
 const choices=page.locator('[data-care-qa-observation-next-option]');
 const choiceCount=await choices.count();
 assert.ok(choiceCount<=2,'At most two selectable observations for the first turn');
 const priority=answer.locator('[data-care-answer-hypotheses]');
 assert.ok(await priority.count()<=1,'The prioritized causes panel must not be duplicated');
  const choiceRect=await answer.locator('[data-care-qa-observation-next]').boundingBox();
  if(await priority.count()){
   const causeY=(await priority.boundingBox())?.y??9999;
   assert.ok((positions.decision??999)<(positions.step??999)
    &&(positions.step??999)<(choiceRect?.y??9999)
    &&(choiceRect?.y??9999)<causeY,
    'Direct answer → actual next check → optional choice → extended differences');
  }else{
   assert.ok((positions.step??999)<(choiceRect?.y??-1),
    'Actual next check must precede optional user confirmation');
  }
 await page.screenshot({path:'evals/aquarium-qa/AQUA_3135_CONCISE_INTENT_FIRST_20261113.png',fullPage:false});
 console.log('AQUA_3135_REAL_UI_FIRST',JSON.stringify({heading,positions,composerY:composer?.y,choiceCount,
  unverifiedMark:await answer.locator('[data-care-qa-unverified-source]').count()}));
 assert.ok(choiceCount>=1,'User must have an optional concrete observation branch to progress with one tap');
 const selectedIndex=process.env.AQUA_3135_TEST_RECOVERED==='1'?1:0;
 const selected=choices.nth(selectedIndex);
 const chosen=(await selected.innerText()).trim();
 assert.doesNotMatch(chosen,/惊吓|环境变化|病原|鱼鳔/u,
  'Model-suggested unverified cause must not become a user observation option');
 const secondRequestP=page.waitForRequest(req=>req.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'
  &&req.method()==='POST',{timeout:30000});
 await selected.click();
 const request=await secondRequestP;
 const sent=request.postDataJSON();
 assert.equal(sent.history.length,2);
 assert.match(sent.question,/补充：我观察到/u);
 assert.ok(sent.question.includes(chosen),'Selected observation must be a confirmed user fact');
 await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length>=2,
  undefined,{timeout:65000});
 const second=await page.locator('[data-care-qa-result]').last().innerText();
 assert.equal(await page.locator('[data-care-qa-observation-next-option]').count(),0,
  'No new quiz after the first optional clarification; second answer must stand alone');
 assert.equal(await page.locator('[data-aqua-condition-option]').count(),0,
  'Condition selection cannot restart indefinitely on a follow-up');
 assert.ok(second.length>=35);
 assert.doesNotMatch(second,/不能批准新增鱼只|已匹配急救方案|即时处置抢救方案/u);
 assert.match(second,/你确认|根据你确认|已确认|已报告/u,'Follow-up must acknowledge selected user fact');
 assert.match(second,/呼吸|鳃盖/u);
 if(selectedIndex===1)assert.match(second,/恢复|反复|再次出现/u);
 assert.doesNotMatch(second,/这次回答尚未覆盖你的全部问题|要区分短暂翻转后恢复/u);
 await page.screenshot({path:'evals/aquarium-qa/AQUA_3135_CONCISE_INTENT_FOLLOWUP_20261113.png',fullPage:false});
 const appErrors=errors.filter(x=>x!=='WebSocket closed without opened.');
 assert.deepEqual(appErrors,[]);
 console.log('AQUA_3135_REAL_UI_OBSERVATION_CONTINUATION_PASS',JSON.stringify({
  url:page.url(),firstHttp200:true,turns:2,choiceCount,chosen,
  history:sent.history.length,secondText:second.slice(0,700),appErrors:appErrors.length
 }));
}finally{await browser.close()}
