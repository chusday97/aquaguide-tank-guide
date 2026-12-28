import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';

process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
// One isolated candidate, no restart/reconfiguration of the user-facing 3135.
const port=3136;
const metrics:any[]=[];
const trace=(e:any)=>{if(e.stage==='qwen_model_call_timing')metrics.push(e.detail)};
const app=await createAquaV2FrontendPreviewApp({
 enabled:true,runner:createAquaM0TypedRunner({onTrace:trace}),withVite:false,
});
const server=app.app.listen(port,'127.0.0.1');
const browser=await chromium.launch({headless:true});
try{
 const ctx=await browser.newContext({viewport:{width:390,height:844}});
 const page=await ctx.newPage();
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{
  const u=route.request().url();
  if(u==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'){
   return route.continue({url:'http://127.0.0.1:3136/api/v1/aquarium-qa/ask/stream'});
  }
  if(/^http:\/\/(?:127\.0\.0\.1|localhost):(?:3136|3135|3000)\//u.test(u)
    ||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3000/care?focus=ask',
  {waitUntil:'domcontentloaded',timeout:40000});
 if(!await page.locator('[data-care-qa-panel]').count())
  await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i}).first().click({timeout:17000});
 await page.locator('[data-care-qa-panel]').waitFor({timeout:20000});
 const question='鱼缸水面出现一层薄膜，我应该从哪些方向理解？';
 const started=Date.now();
 await page.locator('#care-qa-question').fill(question);
 const resp=page.waitForResponse(x=>x.url().includes('/api/v1/aquarium-qa/ask/stream')&&x.request().method()==='POST',{timeout:69000});
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 const response=await resp;
 await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length>=1&&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:69000});
 const text=await page.locator('[data-care-qa-result]').last().innerText();
 const citations=await page.locator('[data-care-qa-result] [data-care-qa-cited-sources] a').count();
 const report={question,http:response.status(),ms:Date.now()-started,answer:text.slice(0,1250),citations,
  modelCalls:metrics.length,modelTiming:metrics,pageErrors:errors};
 console.log('AQUA_TRUE_REACT_ISOLATED_CANDIDATE_3136',JSON.stringify(report));
 assert.equal(response.status(),200);
 assert.ok(text.length>50,'no blank result');
 assert.equal(citations,0,'no fake references when no verified source');
 assert.deepEqual(errors,[]);
 await ctx.close();
}finally{
 await browser.close();
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await app.close();
}
