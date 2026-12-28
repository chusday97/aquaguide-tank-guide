import assert from 'node:assert/strict';
import express from 'express';
import {join} from 'node:path';
import {chromium} from 'playwright';

const app=express();
app.use(express.static(join(process.cwd(),'dist')));
app.use((req,res)=>req.method==='GET'
  ?res.sendFile(join(process.cwd(),'dist/index.html')):res.status(404).end());
const server=app.listen(0,'127.0.0.1');
await new Promise(resolve=>server.once('listening',resolve));
const address=server.address();assert.ok(address&&typeof address!=='string');
const base='http://127.0.0.1:'+address.port;
const browser=await chromium.launch({headless:true});
try{
 for(const [width,url,terms] of [
  [390,'/zh/care/care_03',['无鱼养水时','已放鱼且水质异常时','评估换水']],
  [1440,'/care/care_03',['During fishless cycling','fish are already present','water changes']],
 ]){
  const page=await browser.newPage({viewport:{width,height:844},isMobile:width===390});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  try{
   await page.goto(base+url,{waitUntil:'domcontentloaded',timeout:25000});
   // The current Guide detail is a readable document; the former
   // completion stepper is no longer mounted on this route.
   await page.getByText(width===390?'新鱼缸开缸养水（建立硝化系统）':'Cycling a New Aquarium (Establishing the Biological Filter)').first().waitFor({timeout:14000});
   const visible=await page.locator('body').innerText();
   assert.match(visible,width===390?/来源待逐条核验/u:/Sources pending line-by-line review/i,'must not self-approve source');
   for(const term of terms)assert.ok(visible.includes(term),'missing actual user-visible updated boundary: '+term+' URL '+url);
   assert.ok(!visible.includes('盲目一次性换尽全部水'),'old compound must not show');
   assert.deepEqual(errors,[]);
   const dims=await page.evaluate(()=>({w:document.documentElement.scrollWidth,v:innerWidth}));
   assert.ok(dims.w<=dims.v+1,'horizontal overflow');
   console.log(JSON.stringify({test:'M0_CARE03_GUIDE_ACTUAL_VISIBLE_BOUNDARY',width,url,language:width===390?'zh':'en',result:'PASS'}));
  }finally{await page.close()}
 }
 console.log('M0_CARE03_GUIDE_BROWSER=PASS updated fishless/fish-in distinction user-visible in both locales');
}finally{
 await browser.close();
 await new Promise((resolve,reject)=>server.close(err=>err?reject(err):resolve()));
}
