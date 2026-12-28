/** Actual React/Vite + real local SSE bridge + canonical reviewed source:
 * browser proof for the exact user complaint, 390px and 1440px.
 * No model calls, live internet, deploy or Production writes. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';

Object.assign(process.env,{
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',
 AQUA_M0_FOCUS_COVERAGE_PILOT:'1',
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_DYNAMIC_PUBLISHER_CANARY:'0',
 DISABLE_HMR:'true'
});
const question='孔雀鱼需要加热棒吗';
let modelCalls=0;
const traces:Array<{stage:string;detail?:unknown}>=[];
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:true,maxPreviewRequests:4,
 runner:createAquaM0TypedRunner({
  generate:async()=>{modelCalls++;throw Error('NO_LLM_NEEDED_FOR_REVIEWED_HUSBANDRY_FACT');},
  onTrace:x=>traces.push(x)
 })
});
const server=preview.app.listen(0,'127.0.0.1');
await new Promise<void>((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
const addr=server.address();assert.ok(addr&&typeof addr!=='string');
const origin='http://127.0.0.1:'+addr.port;
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:844},locale:'zh-CN'});
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
   const url=route.request().url();
   if(url.startsWith(origin+'/')||url.startsWith('data:')||url.startsWith('blob:'))
    return route.continue();
   return route.abort('blockedbyclient');
  });
  await page.goto(origin+'/care?focus=ask',{waitUntil:'domcontentloaded',timeout:32000});
  if(!await page.locator('[data-care-qa-panel]').count()){
   await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|Search symptoms|AI 诊断/u})
    .first().click({timeout:18000});
  }
  await page.locator('[data-care-qa-panel]').waitFor({state:'visible',timeout:16000});
  await page.locator('#care-qa-question').fill(question);
  const request=new Promise<{question:string;history:unknown[]}>(resolve=>
   page.on('request',req=>{
    if(req.url().includes('/api/v1/aquarium-qa/ask/stream')
      &&req.method()==='POST')resolve(req.postDataJSON() as any);
   }));
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const payload=await Promise.race([request,new Promise<never>((_,reject)=>
   setTimeout(()=>reject(Error('NO_SSE_REQUEST')),12000))]);
  assert.equal(payload.question,question);
  await page.locator('[data-care-qa-result]').waitFor({state:'visible',timeout:18000});
  await page.waitForFunction(()=>!document.querySelector('[data-care-qa-progress]'),null,{timeout:16000});
  const result=await page.locator('[data-care-qa-result]').innerText();
  const links=await page.locator('[data-care-qa-result] a[href^="https://"]').evaluateAll(
   els=>els.map(e=>(e as HTMLAnchorElement).href));
  assert.ok(result.includes('不一定需要'),result);
  assert.ok(result.includes('18–28'),result);
  assert.ok(result.includes('实际水温'),result);
  assert.ok(result.includes('直接回答'),result);
  assert.ok(result.includes('如何判断'),result);
  assert.ok(!result.includes('应急观察与处置步骤'),result);
  assert.ok(!result.includes('核心研判'),result);
  assert.ok(!result.includes('观察当前室温下鱼群游动姿态'),result);
  assert.ok(!result.includes('核对流程已结束，但回答未完成'),result);
  assert.ok(!result.includes('还没找到足够可靠的资料'),result);
  assert.ok(links.some(x=>x.includes('fishbase')));
  assert.ok(!errors.filter(x=>!x.includes('WebSocket closed without opened.')).length,
   JSON.stringify(errors));
  assert.equal(modelCalls,0);
  const overflow=await page.evaluate(()=>
   Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth));
  assert.ok(overflow<=2,'No horizontal overflow at viewport '+width+': '+overflow);
  const screenshot='evals/aquarium-qa/screenshots/AQUA_GUPPY_HEATER_REVIEWED_REAL_REACT_'+width+'_20261119.png';
  await page.screenshot({path:screenshot,fullPage:false});
  console.log('AQUA_GUPPY_HEATER_REAL_REACT_PASS',JSON.stringify({
   viewport:width,historyLength:payload.history.length,links,
   sample:result.slice(0,365),modelCalls,overflow,pageErrors:errors,
   screenshot
  }));
  await page.close();
 }
}finally{
 await browser.close();
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await preview.close();
}
