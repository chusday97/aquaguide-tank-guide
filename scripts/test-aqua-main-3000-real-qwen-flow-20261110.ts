import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';

const cases=[
 {id:'ordinary_vague_fish',width:390,
  question:'我的鱼最近状态不太对劲，但还能吃东西，我先看什么？',
  direct:/先看|结论|优先/},
 {id:'breeding_source',width:1280,
  question:'迷你鹦鹉鱼养了一个月还不产卵，怎么判断原因？',
  direct:/不能确定|还不能确定|性成熟|繁殖/},
 {id:'vague_water_not_deferred',width:390,
  question:'水感觉不太对劲，鱼还会吃，我先看哪里？',
  direct:/先看水体|过滤|水体与设备/},
] as const;
const browser=await chromium.launch({headless:true});
const rows:any[]=[];
try {
 for(const item of cases) {
  const page=await browser.newPage({viewport:{width:item.width,height:860}});
  const errors:string[]=[],requestRoutes:string[]=[],answers:number[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>{
   if(request.url().includes('/aquarium-qa/ask/stream'))requestRoutes.push(request.url());
  });
  page.on('response',response=>{
   if(response.url().includes('/aquarium-qa/ask/stream'))answers.push(response.status());
  });
  try{
   await page.goto('http://127.0.0.1:3000/care?focus=ask',
    {waitUntil:'domcontentloaded',timeout:60000});
   const searchButton=item.width===390
    ? page.getByRole('button',{name:/^(Search symptoms|症状搜索)$/}).first()
    : page.getByRole('button',{name:/Ask Aqua AI|问 Aqua AI|问问 Aqua/}).first();
   await searchButton.click({timeout:30000});
   await page.locator('#care-qa-question').fill(item.question);
   await page.evaluate(()=>{
    const w=window as any;w.__aquaStages=[];
    const observer=new MutationObserver(()=>{
     const stages=Array.from(document.querySelectorAll('[data-care-qa-progress] [data-care-qa-real-stage]'))
      .map(x=>x.getAttribute('data-care-qa-real-stage'));
     if(stages.length&&!w.__aquaStages.some((v:any)=>v.join(',')===stages.join(',')))
      w.__aquaStages.push(stages);
    });
    observer.observe(document.body,{childList:true,subtree:true,attributes:true});
   });
   const started=Date.now();
   await page.locator('[data-care-qa-composer] button[type=submit]').click();
   await page.locator('[data-care-qa-result]').waitFor({state:'visible',timeout:120000});
   const result=page.locator('[data-care-qa-result]');
   const first=await result.locator('[data-care-answer-key-point]').innerText();
   const steps=await result.locator('[data-care-answer-steps]').allTextContents();
   const follow=await result.locator('[data-care-answer-optional]').allTextContents();
   if(item.id==='breeding_source'){
    assert.equal(follow.length,0,
     'no duplicate pairing prompt after a concrete pairing-observation step');
    const citations=result.locator('[data-care-qa-cited-sources]');
    assert.equal(await citations.count(),1,'real citations must be available beside the answer');
    assert.equal(await citations.evaluate(x=>(x as HTMLDetailsElement).open),false);
    await citations.locator('summary').click();
    assert.ok((await citations.locator('a[href]').evaluateAll(
     els=>els.map(x=>(x as HTMLAnchorElement).href)
    )).some(u=>u.includes('yc6318.cn')),'real linked reproduction source');
    await citations.locator('summary').click();
   }else{
    assert.equal(await result.locator('[data-care-qa-cited-sources]').count(),0,
     'no fake sources when the answer is unverified');
   }
   const process=result.locator('[data-care-qa-real-execution]');
   const history=await page.evaluate(()=>(window as any).__aquaStages);
   assert.match(first,item.direct,'direct, relevant first-screen answer');
   assert.doesNotMatch(first,/我只回答水族|换成一个水族问题|当前没有拿到足够可靠的资料|补充更具体的物种/);
   assert.equal(await page.locator('[data-aqua-clarification-overlay]').count(),0);
   assert.equal(await result.locator('[data-care-answer-concise]').count(),1);
   assert.equal(await process.count(),1,'actual processing record persists');
   assert.equal(await process.evaluate(x=>(x as HTMLDetailsElement).open),false);
   assert.ok(history.length>0,'actual live stage appeared before result');
   assert.ok(answers.includes(200),'actual model SSE success');
   assert.equal(requestRoutes.length,1,'one answer request');
   assert.ok(requestRoutes[0].startsWith('http://127.0.0.1:3132/'),
    'main local UI uses opted-in typed pilot, not the legacy blank answer');
   assert.doesNotMatch(await result.innerText(),/Clinical Protocol|已匹配急救方案|核心诊断结论/);
   assert.deepEqual(errors.filter(x=>x!=='WebSocket closed without opened.'),[]);
   await process.locator('summary').click();
   const stageDescriptions=await process.locator('[data-care-qa-verified-activity]').allTextContents();
   const reasons=await result.locator('[data-care-answer-reasons]').allTextContents();
   const image='evals/aquarium-qa/AQUA_MAIN_3000_REAL_QWEN_'+item.id+'_20261110.png';
   mkdirSync('evals/aquarium-qa',{recursive:true});
   await page.screenshot({path:image,fullPage:true});
   const row={...item,elapsedMs:Date.now()-started,first,steps,follow,history,
    stageDescriptions,reasons,requestRoutes,answers,errors,image};
   rows.push(row);
   console.log('MAIN_3000_REAL_QWEN_PASS',JSON.stringify({
    id:item.id,elapsedMs:row.elapsedMs,first,steps,follow,stages:history.at(-1),
    stageDescriptions,api:requestRoutes[0],errors,
   }).slice(0,2300));
  }finally{await page.close();}
 }
}finally{await browser.close();}
const path='evals/aquarium-qa/AQUA_MAIN_3000_REAL_QWEN_UX_20261110.json';
writeFileSync(path,JSON.stringify({at:new Date().toISOString(),
 status:'LOCAL_TYPED_PREVIEW_NOT_PRODUCTION_NOT_SCIENCE_SIGNOFF',rows},null,2));
console.log('MAIN_3000_REAL_QWEN_UX_TOTAL',JSON.stringify({passed:rows.length,path}));
