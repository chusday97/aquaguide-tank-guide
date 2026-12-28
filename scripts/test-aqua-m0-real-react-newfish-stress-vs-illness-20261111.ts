import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
try{
 const ctx=await browser.newContext({viewport:{width:390,height:844}});
 const page=await ctx.newPage(),errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{
  const url=route.request().url();
  if(/^http:\/\/(?:127\.0\.0\.1|localhost):(?:3000|3135)\//u.test(url)
   ||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 const t=Date.now();
 await page.goto('http://127.0.0.1:3000/care?focus=ask',{waitUntil:'domcontentloaded',timeout:37000});
 if(!await page.locator('[data-care-qa-panel]').count())
  await page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click({timeout:16000});
 await page.locator('[data-care-qa-panel]').waitFor({timeout:18000});
 const question='新买的鱼入缸后一直缩鳍躲在角落趴在缸底不肯动，也不吃饲料。怎么判断是正常应激还是感染生病？要关灯静养吗？';
 const t0=Date.now();
 await page.locator('#care-qa-question').fill(question);
 const api='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream';
 const r1=page.waitForResponse(x=>x.url()===api&&x.request().method()==='POST',{timeout:75000});
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 const res1=await r1;
 await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===1
  &&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:76000});
 const latest=page.locator('[data-care-qa-result]');
 const summary=await latest.locator('[data-care-answer-key-point]').innerText();
 const steps=await latest.locator('[data-care-answer-steps]').innerText();
 const choices=latest.locator('[data-aqua-condition-option]');
 const branchCount=await choices.count();
 const links=await latest.locator('[data-care-qa-cited-sources] a[href^="https://"]').evaluateAll(
  nodes=>nodes.map(x=>(x as HTMLAnchorElement).href));
 assert.match(summary,/应激/u);
 assert.match(summary,/缩鳍/u);
 assert.match(summary,/不能直接|不能仅/u);
 assert.match(steps,/关灯/u);
 assert.match(steps,/水温|氨|亚硝酸盐/u);
 assert.match(steps,/呼吸|失衡/u);
 assert.ok(branchCount>=2);
 assert.ok(links.some(l=>l.includes('ornamentalfish.org')));
 assert.doesNotMatch(summary+steps,/已经确诊|必须立即下药|只能观察/u);
 const midpoint=Date.now();
 const selected=choices.filter({hasText:/呼吸看起来平稳/u}).first();
 const chosen=await selected.innerText();
 const r2=page.waitForResponse(x=>x.url()===api&&x.request().method()==='POST',{timeout:75000});
 await selected.click();
 const res2=await r2;
 const payload=res2.request().postDataJSON() as {question:string;history:any[]};
 assert.ok(payload.question.includes(chosen));
 assert.equal(payload.history.length,2);
 await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===2
  &&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:76000});
 const secondAnswer=await latest.innerText();
 assert.match(secondAnswer,/呼吸平稳且能保持平衡|呼吸看起来平稳/u);
 assert.match(secondAnswer,/可以先作为新环境适应/u);
 assert.doesNotMatch(secondAnswer,/1\.\s*要不要关灯|2\.\s*先排查水质/u,
  'the selected condition must CHANGE the answer, not repeat first-turn checklist');
 assert.match(secondAnswer,/应激|环境变化|新环境适应/u);
 assert.match(secondAnswer,/呼吸|水质/u);
 assert.equal(await latest.locator('[data-aqua-selected-condition] [data-aqua-step-kind="approved_action"]').count(),1);
 assert.equal(await latest.locator('[data-aqua-lowrisk-authority="care01:temporary-newfish-light-comfort"]').count(),1);
 assert.doesNotMatch(secondAnswer,/暂不按本条事实自行实施加药、调灯/u);
 assert.doesNotMatch(secondAnswer,/已确诊|直接加药|关过滤/u);
 assert.deepEqual(errors,[]);
 console.log('AQUA_REAL_3000_NEW_FISH_PROBLEM_SOLVED',JSON.stringify({
  firstMs:midpoint-t0,secondMs:Date.now()-midpoint,
  http:[res1.status(),res2.status()],firstSummary:summary,
  firstSteps:steps.slice(0,850),branches:branchCount,
  chosen,history:payload.history.length,sources:links,errors,
  secondAnswer:secondAnswer.slice(0,780),
 }));
}finally{await browser.close()}
