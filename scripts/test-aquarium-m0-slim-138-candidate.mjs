// Bounded QA for uncommitted, isolated M0 reduced overlay. No Production writes.
// Read-only compiled API OPTIONS + actual Playwright render, no Q&A POST.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {pathToFileURL} from 'node:url';
import express from 'express';
import {chromium} from 'playwright';

const candidate=path.resolve(process.argv[2]||'');
assert.match(candidate,/^\/tmp\/aqua-m0-slim\.[A-Za-z0-9]+$/);
const metaPath=path.join(candidate,'M0_SLIM_METADATA.json');
assert.ok(fs.existsSync(metaPath));
const meta=JSON.parse(fs.readFileSync(metaPath,'utf8'));
const manifest=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_RELEASE_SCOPE_MANIFEST_2026-11-02.json','utf8'));
const all=new Map();
for(const key of ['api_bundle','web_entry','type_only_source'])
 for(const ref of manifest.scopes[key].inputs)all.set(ref.path,ref);
const selected=[...new Set([...meta.selectedPaths,...meta.secondaryOverlayPaths,...meta.tertiaryOverlayPaths,...meta.quaternaryOverlayPaths,...meta.quinaryOverlayPaths,...meta.senaryOverlayPaths])].sort();
assert.equal(meta.head,manifest.head);
assert.equal(meta.overlays,138);
assert.equal(selected.length,138);
assert.ok(!fs.existsSync(path.join(candidate,'.git')),'unversioned isolated snapshot must not contain Git metadata');
assert.ok(!fs.existsSync(path.join(candidate,'.env.local')),'no secret env file');
for(const file of selected){
 const ref=all.get(file);assert.ok(ref,'candidate path not in reviewed source inventory: '+file);
 const original=fs.readFileSync(file),overlay=fs.readFileSync(path.join(candidate,file));
 const hash=buf=>crypto.createHash('sha256').update(buf).digest('hex');
 assert.equal(hash(original),ref.sha256,'source drift: '+file);
 assert.equal(hash(overlay),ref.sha256,'candidate drift: '+file);
}
const bundle=path.join(candidate,'api/v1/_business-app.bundle.mjs');
assert.ok(fs.statSync(bundle).size>4000000,'API bundle missing');
const {createBusinessApiApp}=await import(pathToFileURL(bundle).href);
assert.equal(typeof createBusinessApiApp,'function');
const app=express();
app.use(createBusinessApiApp());
app.use(express.static(path.join(candidate,'dist')));
app.use((req,res)=>req.method==='GET'
  ?res.sendFile(path.join(candidate,'dist/index.html')):res.status(404).end());
const server=app.listen(0,'127.0.0.1');
await new Promise(resolve=>server.once('listening',resolve));
const address=server.address();assert.ok(address&&typeof address!=='string');
const base='http://127.0.0.1:'+address.port;
let browser;
try{
 for(const endpoint of ['ask','ask/stream']){
  const res=await fetch(base+'/api/v1/aquarium-qa/'+endpoint,{method:'OPTIONS'});
  assert.equal(res.status,200,'missing actual QA route '+endpoint);
  assert.match(res.headers.get('allow')??'',/POST/);
 }
 browser=await chromium.launch({headless:true});
 for(const task of [
  {url:'/zh/care/care_03',width:390,text:'已放鱼且水质异常时',label:'CARE_ZH'},
  {url:'/care/care_03',width:1440,text:'fish are already present',label:'CARE_EN'},
  {url:'/care',width:390,text:null,label:'CARE_QA_INPUT'},
  {url:'/compatibility',width:390,text:null,label:'COMPATIBILITY_MOBILE'},
 ]){
  const page=await browser.newPage({viewport:{width:task.width,height:852},isMobile:task.width===390});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
   const url=route.request().url();
   return url.startsWith(base+'/')||url.startsWith('data:')||url.startsWith('blob:')
     ?route.continue():route.abort();
  });
  try{
   const response=await page.goto(base+task.url,{waitUntil:'domcontentloaded',timeout:30000});
   assert.equal(response?.status(),200,'page HTTP status');
   if(task.text)await page.getByText(task.text,{exact:false}).first().waitFor({timeout:20000});
   if(task.label==='CARE_QA_INPUT'){
    await page.locator('[data-care-qa-panel] textarea').waitFor({timeout:20000});
   }
   if(task.label==='COMPATIBILITY_MOBILE'){
    // Verify real lazy-loaded calculator, not just the SPA shell.
    await page.getByText(/混养|Compatibility|Compatible|Compatibility Calculator/i).first().waitFor({timeout:20000});
   }
   const dims=await page.evaluate(()=>({total:document.documentElement.scrollWidth,view:innerWidth}));
   assert.ok(dims.total<=dims.view+1,'horizontal overflow '+task.label);
   assert.deepEqual(errors,[],'browser JS errors '+task.label);
   console.log(JSON.stringify({label:task.label,viewport:task.width,route:task.url,result:'PASS'}));
  }finally{await page.close()}
 }
 console.log(JSON.stringify({gate:'M0_SLIM_138_COMPILED_API_CARE_COMPATIBILITY_SMOKE',
  result:'PASS',runtimeOverlays:138,reductionFrom181:43,backendOptions:2,
  modelPosts:0,externalProviderCalls:0,productionChanges:0,
  approval:'LOCAL_BROWSER_SMOKE_ONLY_NOT_A_RELEASE_SIGNOFF'}));
}finally{
 if(browser)await browser.close();
 await new Promise((resolve,reject)=>server.close(err=>err?reject(err):resolve()));
}
