import assert from 'node:assert/strict';
import express from 'express';
import {join} from 'node:path';
import {chromium} from 'playwright';
import {writeAquariumQaStream} from '../apps/api/src/routes/aquarium-qa.ts';
import {answerAquariumQuestion,aquariumQaAskInputSchema} from '../apps/api/src/aquarium-qa-answer-service.ts';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime.ts';

const app=express();
app.use(express.json({limit:'64kb'}));
const events=[],results=[],knowledge=[],requests=[];
app.post('/api/v1/aquarium-qa/ask/stream',async(req,res)=>{
 const parsed=aquariumQaAskInputSchema.safeParse(req.body);
 if(!parsed.success){res.status(400).json({error:'INVALID_INPUT'});return}
 requests.push(parsed.data);
 await writeAquariumQaStream(res,parsed.data,async(input,callbacks)=>{
  const out=await answerAquariumQuestion(input,{
    runtimeRunner:async(q,options)=>{
      const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[]);
      options?.onKnowledgeSummary?.(runtime.planned);
      return {runtime,providerDiagnostics:{
        status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
        searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
        fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null,
      }};
    },
    generator:async()=>{throw Error('NO_CLOUD_MODEL_IN_BOUNDED_M0_TEST')},
    knowledgeGapRecorder:async()=>undefined,
    onProgress:stage=>{events.push(stage);callbacks?.onProgress?.(stage)},
    onKnowledgeSummary:summary=>{knowledge.push(summary);callbacks?.onKnowledgeSummary?.(summary)},
  });
  results.push(out);return out;
 });
});
app.use(express.static(join(process.cwd(),'dist')));
app.use((req,res)=>req.method==='GET'
 ? res.sendFile(join(process.cwd(),'dist/index.html')) : res.status(404).end());
const server=app.listen(0,'127.0.0.1');
await new Promise(resolve=>server.once('listening',resolve));
const address=server.address();assert.ok(address&&typeof address!=='string');
const base='http://127.0.0.1:'+address.port;
const browser=await chromium.launch({headless:true});
try{
 for(const width of [390,1440]){
  events.length=0;results.length=0;knowledge.length=0;requests.length=0;
  const errs=[],transport=[];
  const page=await browser.newPage({viewport:{width,height:844},isMobile:width===390});
  page.on('pageerror',error=>errs.push(error.message));
  page.on('response',r=>{
   if(r.url().includes('/aquarium-qa/ask/stream'))
     transport.push({status:r.status(),type:r.headers()['content-type']});
  });
  await page.addInitScript(()=>localStorage.setItem('aquaguide_locale','zh-CN'));
  try{
   await page.goto(base+'/care',{waitUntil:'domcontentloaded',timeout:26000});
   const panel=page.locator('[data-care-qa-panel]');await panel.waitFor({timeout:16000});
   await panel.locator('textarea').fill('新缸养水几天能放鱼？');
   await panel.getByRole('button',{name:/问 Aqua|Ask Aqua/}).click();
   await panel.locator('[data-care-qa-result]').waitFor({timeout:22000});
   await page.waitForFunction(()=>!document.querySelector('[data-care-qa-pending-question]'),null,{timeout:16000});
   const displayed=await panel.locator('[data-care-qa-result]').innerText();
   assert.match(displayed,/没有统一的养水天数/u);
   assert.match(displayed,/氨和亚硝酸盐/u);
   assert.match(displayed,/仍待逐条审核/u);
   assert.match(await panel.locator('[data-care-qa-provenance] summary').innerText(),/本次无可引用证据/u);
   assert.equal(results.length,1);
   assert.equal(requests[0].question,'新缸养水几天能放鱼？');
   assert.equal(results[0].answerMode,null);
   assert.equal(results[0].sources.length,0);
   assert.deepEqual(results[0].grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
   assert.ok(knowledge.some(s=>s.matchedCount>0&&!s.answerableFromKnowledge),'real stream must not report verified KB');
   assert.deepEqual(events,['intake','knowledge','answer']);
   assert.deepEqual(transport,[{status:200,type:'text/event-stream; charset=utf-8'}]);
   assert.deepEqual(errs,[]);
   const dims=await panel.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth}));
   assert.ok(dims.scroll<=dims.viewport+1,'horizontal overflow');
   await panel.locator('[data-care-qa-result]').scrollIntoViewIfNeeded();
   await page.screenshot({path:'evals/aquarium-qa/m0-care03-pending-evidence-'+width+'-2026-11-02.png',fullPage:false});
   console.log(JSON.stringify({test:'CARE03_REAL_LOCAL_HTTP_SSE_BROWSER',width,result:'PASS',http:transport.length,
    sourceCount:results[0].sources.length,mode:results[0].answerMode,reviewedKnowledge:false,providerCalls:0,dbWrites:0}));
  }finally{await page.close()}
 }
 console.log('M0_01_LOCAL_BROWSER=PASS actual compiled frontend and real Express stream at 390px+1440px; external provider isolated');
}finally{
 await browser.close();
 await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));
}
