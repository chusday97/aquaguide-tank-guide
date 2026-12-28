/** Real React -> real production-shaped Express API router -> Qwen Reviewer.
 * Explicit localhost flag, not deployed. No mocked model, API or answer. */
import assert from 'node:assert/strict';
import express from 'express';
import {createServer as createViteServer} from 'vite';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {aquariumQaRouter} from '../apps/api/src/routes/aquarium-qa';
process.env.NODE_ENV='test';
process.env.AQUA_REVIEWED_SOURCE_API_LOCAL_CANARY='1';
process.env.DISABLE_HMR='true';
const app=express();
app.use(express.json({limit:'16kb'}));
app.use('/api/v1',aquariumQaRouter);
const vite=await createViteServer({
 configFile:fileURLToPath(new URL('../vite.config.ts',import.meta.url)),
 appType:'spa',server:{middlewareMode:true,hmr:false,host:'127.0.0.1'},logLevel:'error'
});
app.use(vite.middlewares);
const server=await new Promise<import('node:http').Server>((resolve,reject)=>{
 const listener=app.listen(0,'127.0.0.1',()=>resolve(listener));
 listener.once('error',reject);
});
const address=server.address();assert.ok(address&&typeof address!=='string');
const base='http://127.0.0.1:'+address.port;
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const rows=[];
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:844},locale:'zh-CN'});
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{
   const url=r.request().url();
   if(url.startsWith(base+'/')||url.startsWith('data:')||url.startsWith('blob:'))
    return r.continue();
   return r.abort('blockedbyclient');
  });
  await page.goto(base+'/care?focus=ask',{waitUntil:'domcontentloaded',timeout:45000});
  if(!await page.locator('[data-care-qa-panel]').count()){
   await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i})
    .first().click({timeout:22000});
  }
  await page.locator('[data-care-qa-panel]').waitFor({timeout:24000});
  const questions=['两只鱼一直追咬不停止','现在停了'];
  for(const [i,question] of questions.entries()){
   await page.locator('#care-qa-question').fill(question);
   const pending=page.waitForRequest(r=>
    r.url().includes('/api/v1/aquarium-qa/ask/stream')&&r.method()==='POST',
    {timeout:25000});
   const response=page.waitForResponse(r=>
    r.url().includes('/api/v1/aquarium-qa/ask/stream')&&r.request().method()==='POST',
    {timeout:25000});
   await page.locator('[data-care-qa-composer] button[type=submit]').click();
   const req=await pending,res=await response;
   await page.waitForFunction((index:number)=>
    !document.querySelector('[data-care-qa-progress]')
    &&(document.querySelector('[data-care-qa-current-question]')
      ?.getAttribute('data-care-qa-turn')===String(index)
     ||Boolean(document.querySelector('[data-care-qa-panel] [role="alert"]'))),
    i,{timeout:75000});
   const output=page.locator('[data-care-qa-result]').last();
   const visible=await output.count()?await output.innerText():'';
   const urls=await output.locator('[data-care-qa-cited-sources] a')
    .evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))).catch(()=>[]);
   const alerts=await page.locator('[data-care-qa-panel] [role="alert"]')
    .allInnerTexts();
   const condition=await output.locator('[data-care-answer-source-condition]')
    .isVisible().catch(()=>false);
   const row={viewport:width,turn:i+1,http:res.status(),
    historyCount:req.postDataJSON()?.history?.length??-1,
    visibleAnswer:visible.slice(0,550),sourceUrls:urls,
    conditionVisible:condition,alerts};
   rows.push(row);
   console.log('AQUA_REAL_FORMAL_ROUTE_REACT',JSON.stringify(row));
   assert.equal(row.http,200);
   assert.equal(row.historyCount,i*2);
   assert.equal(row.alerts.length,0);
   assert.ok(condition);
   assert.ok(urls.some(u=>u?.includes('merckvetmanual.com')));
   if(i===0)assert.match(visible,/持续追咬.*透明隔板/su);
   else assert.match(visible,/已经停止|短暂追逐/u);
  }
  assert.deepEqual(errors.filter(x=>x!=='WebSocket closed without opened.'),[]);
  await page.close();
 }
 console.log('AQUA_FORMAL_ROUTE_REAL_REACT_SSE_LOCAL_PASS',JSON.stringify({
  realChrome:true,viewports:[390,1440],turns:rows.length,
  reviewedSourceVisible:true,physicalActions:0,published:false
 }));
}finally{
 await browser.close();
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await vite.close();
}
