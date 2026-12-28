// M0 isolated release candidate: inspect real compiled Vercel app + frontend.
// LOCAL ONLY. Never POST a Q&A request, read keys, or contact a provider.
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import express from 'express';
import {chromium} from 'playwright';

const candidate=path.resolve(process.argv[2]||'');
assert.match(candidate,/^\/tmp\/aqua-m0-candidate\.[a-zA-Z0-9]+$/,'only bounded /tmp candidate path supported');
assert.ok(existsSync(path.join(candidate,'M0_CANDIDATE_METADATA.json')));
const metadata=JSON.parse(readFileSync(path.join(candidate,'M0_CANDIDATE_METADATA.json'),'utf8'));
assert.equal(metadata.copied,181);
assert.equal(metadata.typeOnlyOverlayCount,5);
assert.equal(metadata.hasGitDir,false);
const file=path.join(candidate,'api/v1/_business-app.bundle.mjs');
assert.ok(existsSync(file),'compiled serverless bundle missing');
const imported=await import(pathToFileURL(file).href);
assert.equal(typeof imported.createBusinessApiApp,'function');
const app=express();
app.use(imported.createBusinessApiApp());
app.use(express.static(path.join(candidate,'dist')));
app.use((req,res)=>req.method==='GET'
 ?res.sendFile(path.join(candidate,'dist/index.html')):res.status(404).end());
const server=app.listen(0,'127.0.0.1');
await new Promise(resolve=>server.once('listening',resolve));
const addr=server.address();
assert.ok(addr&&typeof addr!=='string');
const base='http://127.0.0.1:'+addr.port;
let browser;
try{
 for(const suffix of ['aquarium-qa/ask','aquarium-qa/ask/stream']){
  const response=await fetch(base+'/api/v1/'+suffix,{method:'OPTIONS'});
  const allow=response.headers.get('allow');
  assert.equal(response.status,200,'compiled API route should exist: '+suffix);
  assert.match(allow??'',/POST/,'compiled API must allow POST '+suffix);
  console.log(JSON.stringify({probe:'COMPILED_API_OPTIONS',route:suffix,status:response.status,allow}));
 }
 browser=await chromium.launch({headless:true});
 for(const {width,url,needle} of [
  {width:390,url:'/zh/care/care_03',needle:'已放鱼且水质异常时'},
  {width:1440,url:'/care/care_03',needle:'fish are already present'},
 ]){
  const page=await browser.newPage({viewport:{width,height:850},isMobile:width===390});
  const pageErrors=[];
  page.on('pageerror',e=>pageErrors.push(e.message));
  await page.route('**/*',route=>{
   const u=route.request().url();
   if(u.startsWith(base+'/')||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();
   return route.abort();
  });
  try{
   const response=await page.goto(base+url,{waitUntil:'domcontentloaded',timeout:28000});
   assert.equal(response?.status(),200);
   await page.getByText(needle,{exact:false}).first().waitFor({timeout:16000});
   const text=await page.locator('body').innerText();
   assert.ok(text.includes(needle),'compiled Guide missing fish-in exception '+url);
   assert.deepEqual(pageErrors,[]);
   const dimensions=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,inner:innerWidth}));
   assert.ok(dimensions.scroll<=dimensions.inner+1,'overflow on '+url);
   console.log(JSON.stringify({probe:'COMPILED_GUIDE_BROWSER',width,url,status:'PASS',errors:pageErrors.length,overflow:false}));
  }finally{await page.close()}
 }
 const qa=await browser.newPage({viewport:{width:390,height:844},isMobile:true});
 const errors=[];qa.on('pageerror',e=>errors.push(e.message));
 await qa.route('**/*',route=>{
  const u=route.request().url();
  return u.startsWith(base+'/')||u.startsWith('data:')||u.startsWith('blob:')?route.continue():route.abort();
 });
 try{
  await qa.goto(base+'/care',{waitUntil:'domcontentloaded',timeout:28000});
  await qa.locator('[data-care-qa-panel]').waitFor({timeout:16000});
  assert.ok(await qa.locator('[data-care-qa-panel] textarea').count()>0);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({probe:'COMPILED_CARE_QA_ENTRY',width:390,status:'PASS',liveProviderCalls:0,questionPosts:0}));
 }finally{await qa.close()}
 console.log('M0_COMPILED_CANDIDATE_HTTP_BROWSER=PASS actual built API and web; no inference/provider/DB calls');
}finally{
 if(browser)await browser.close();
 await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));
}
