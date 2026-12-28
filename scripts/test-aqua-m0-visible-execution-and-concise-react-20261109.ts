import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';

const browser=await chromium.launch({headless:true});
const root='http://127.0.0.1:3132/care?focus=ask';
const cases=[
 {width:390,question:'缸里好几条鱼忽然在水面不停大口喘气，我应该先怎么办？'},
 {width:1280,question:'鱼缸里水草开灯后叶片冒出很多小泡泡，说明水质一定没问题吗？'},
] as const;
const rows:unknown[]=[];
try{
 for(const {width,question} of cases){
  const page=await browser.newPage({viewport:{width,height:850}});
  const pageErrors:string[]=[];
  page.on('pageerror',e=>pageErrors.push(e.message));
  await page.goto(root,{waitUntil:'domcontentloaded',timeout:60000});
  if(width===390)
   await page.getByRole('button',{name:/^(Search symptoms|症状搜索)$/}).first().click({timeout:25000});
  else
   await page.getByRole('button',{name:/Ask Aqua AI/}).first().click({timeout:25000});
  const composer=page.locator('#care-qa-question');
  await composer.waitFor({state:'visible',timeout:30000});
  await composer.fill(question);
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const live=page.locator('[data-care-qa-progress] [data-care-qa-real-execution]');
  await live.waitFor({state:'visible',timeout:20000});
  const stage=page.locator('[data-care-qa-progress] [data-care-qa-real-stage]');
  await stage.first().waitFor({state:'visible',timeout:25000});
  const inFlightText=await live.innerText();
  assert.match(inFlightText,/实际处理过程|Actual processing steps/);
  assert.doesNotMatch(inFlightText,/\b25%|\b55%|\b85%|\b95%/);
  assert.doesNotMatch(inFlightText,/临床处方|生成急诊处方/);
  const duringStages=await stage.evaluateAll(els=>els.map(e=>({
   stage:e.getAttribute('data-care-qa-real-stage'),
   state:e.getAttribute('data-care-qa-real-stage-state'),
  })));
  assert.ok(duringStages.length>0);
  mkdirSync('evals/aquarium-qa',{recursive:true});
  const base='evals/aquarium-qa/AQUA_M0_QA_REAL_PROCESS_'+width+'_20261109';
  await page.screenshot({path:base+'_loading.png',fullPage:true});
  await page.locator('[data-care-qa-result]').waitFor({state:'visible',timeout:145000});
  const output=page.locator('[data-care-qa-result]');
  const answer=await output.innerText();
  assert.match(answer,/直接回答/,'Chinese user question should have a Chinese answer heading');
  assert.match(answer,/实际处理过程/,'real progress stages should be localized to Chinese');
  assert.doesNotMatch(answer,/Direct answer|Actual processing steps|RAG Verified|Clinical Diagnosis Conclusion/);
  assert.ok((await output.locator('[data-care-answer-concise]').count())===1);
  const keyPoint=await output.locator('[data-care-answer-key-point]').innerText();
  assert.ok(keyPoint.length>=14, 'no empty core conclusion');
  assert.doesNotMatch(answer,/Clinical Diagnosis Conclusion|RAG Verified|即时处置抢救方案|病理机制与详细成因说明/);
  assert.ok(await output.locator('[data-care-qa-real-execution]').count()===1,'completed real execution view');
  const reasons=output.locator('[data-care-answer-reasons]');
  if(await reasons.count())assert.equal(await reasons.evaluate(el=>(el as HTMLDetailsElement).open),false);
  assert.equal(await page.locator('[data-aqua-clarification-option]').count(),0,'no intake modal');
  assert.ok(!pageErrors.some(e=>e!=='WebSocket closed without opened.'),'no non-HMR page errors');
  const completedStages=await output.locator('[data-care-qa-real-stage]').evaluateAll(els=>els.map(e=>({
   stage:e.getAttribute('data-care-qa-real-stage'),
   state:e.getAttribute('data-care-qa-real-stage-state'),
  })));
  assert.ok(completedStages.length>=3,'real processing stages must have arrived');
  assert.ok(completedStages.every(x=>x.state==='done'),'completed answer should show actual stages as done');
  await page.screenshot({path:base+'_result.png',fullPage:true});
  const result={width,question,keyPoint,answer:answer.slice(0,2000),
   inFlightText,duringStages,completedStages,pageErrors,loadingImage:base+'_loading.png',resultImage:base+'_result.png'};
  rows.push(result);
  console.log('UX_REAL_REACT_PASS',JSON.stringify({width,keyPoint:keyPoint.slice(0,190),
   duringStages,completedStages,pageErrors}));
  await page.close();
 }
}finally{await browser.close();}
const out='evals/aquarium-qa/AQUA_M0_QA_VISIBLE_PROCESS_AND_CONCISE_REACT_20261109.json';
writeFileSync(out,JSON.stringify({at:new Date().toISOString(),status:'LOCAL_TECH_ONLY_SCIENTIFIC_HOLD',rows},null,2));
console.log('UX_FINAL',JSON.stringify({cases:rows.length,file:out}));
