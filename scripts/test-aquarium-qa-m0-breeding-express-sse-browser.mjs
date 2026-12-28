import assert from 'node:assert/strict';
import express from 'express';
import {join} from 'node:path';
import {chromium} from 'playwright';
import {writeAquariumQaStream} from '../apps/api/src/routes/aquarium-qa.ts';
import {answerAquariumQuestion, aquariumQaAskInputSchema} from '../apps/api/src/aquarium-qa-answer-service.ts';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime.ts';
const portedRequests=[];
const actualStages=[];
const outputs=[];
const app=express();
app.use(express.json({limit:'64kb'}));
app.post('/api/v1/aquarium-qa/ask/stream',async(req,res)=>{
 const parsed=aquariumQaAskInputSchema.safeParse(req.body);
 if(!parsed.success){res.status(400).json({error:'INVALID_INPUT'});return;}
 portedRequests.push(parsed.data);
 await writeAquariumQaStream(res,parsed.data,async(input,callbacks)=>{
  const response=await answerAquariumQuestion(input,{
   runtimeRunner:async query=>{
    const runtime=await runAquariumExternalEvidenceRuntime(query,async()=>[]);
    return {runtime,providerDiagnostics:{
     status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
     searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
     fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null,
    }};
   },
   generator:async()=>{throw Error('M0_EXTERNAL_PROVIDER_ISOLATED')},
   knowledgeGapRecorder:async()=>undefined,
   onProgress:stage=>{actualStages.push(stage);callbacks?.onProgress?.(stage);},
   onKnowledgeSummary:summary=>callbacks?.onKnowledgeSummary?.(summary),
  });
  outputs.push(response);
  return response;
 });
});
app.use(express.static(join(process.cwd(),'dist')));
app.use((req,res)=>{if(req.method==='GET')res.sendFile(join(process.cwd(),'dist/index.html'));else res.status(404).end();});
const server=app.listen(0,'127.0.0.1');
await new Promise(resolve=>server.once('listening',resolve));
const address=server.address();assert.ok(address&&typeof address!=='string');
const origin='http://127.0.0.1:'+address.port;
const browser=await chromium.launch({headless:true});
const prompts=['迷你鹦鹉鱼变红不产卵','暂时没有明显迹象','我昨天看到了鱼卵，今天不见了，那现在该怎么做？'];
try{
 for(const width of [390,1440]){
  portedRequests.length=0;actualStages.length=0;outputs.length=0;
  const page=await browser.newPage({viewport:{width,height:844},isMobile:width===390});
  const failures=[];
  const observedSse=[];
  page.on('pageerror',err=>failures.push(err.message));
  page.on('response',res=>{if(res.url().includes('/aquarium-qa/ask/stream'))
   observedSse.push({status:res.status(),type:res.headers()['content-type']});});
  await page.addInitScript(()=>localStorage.setItem('aquaguide_locale','zh-CN'));
  try{
   await page.goto(origin+'/care',{waitUntil:'domcontentloaded',timeout:25000});
   const panel=page.locator('[data-care-qa-panel]');await panel.waitFor({timeout:14000});
   await panel.locator('textarea').fill(prompts[0]);
   await panel.getByRole('button',{name:/问 Aqua|Ask Aqua/}).click();
   await panel.locator('[data-care-qa-observation="unknown"]').waitFor({timeout:16000});
   await panel.locator('[data-care-qa-observation="unknown"]').click();
   await page.waitForFunction(()=>document.querySelector('[data-care-qa-result]')?.textContent?.includes('性别有没有可靠依据') &&
     !document.querySelector('[data-care-qa-pending-question]'),null,{timeout:17000});
   assert.equal(portedRequests.length,2);
   assert.equal(portedRequests[1].history.length,2);
   assert.match(portedRequests[1].question,/变红/);
   assert.match(portedRequests[1].question,/没有明显繁殖迹象/);
   assert.match(outputs[1].answer,/局部红斑|局部出现红斑/);
   assert.doesNotMatch(outputs[1].answer,/你目前观察到哪种繁殖迹象/u);
   assert.deepEqual(actualStages.slice(0,3),['intake','knowledge','answer']);
   assert.equal(observedSse.length,2);
   assert.ok(observedSse.every(x=>x.status===200&&x.type?.startsWith('text/event-stream')));
   await panel.locator('textarea').fill(prompts[2]);
   await panel.getByRole('button',{name:/问 Aqua|Ask Aqua/}).click();
   await page.waitForFunction(()=>document.querySelector('[data-care-qa-result]')?.textContent?.includes('已经产卵') &&
     !document.querySelector('[data-care-qa-pending-question]'),null,{timeout:18000});
   assert.equal(portedRequests.length,3);
   assert.equal(portedRequests[2].history.length,4);
   assert.match(outputs[2].answer,/已经产卵/);
   assert.match(outputs[2].answer,/卵/);
   assert.ok(!/从未产卵|肯定被吃掉|一定不育/.test(outputs[2].answer));
   const scroll=await panel.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth}));
   assert.ok(scroll.width<=scroll.viewport+1,'horizontal overflow: '+JSON.stringify(scroll));
   await page.reload({waitUntil:'domcontentloaded',timeout:22000});
   await panel.waitFor({timeout:15000});
   assert.match(await panel.locator('[data-care-qa-result]').innerText(),/已经产卵/);
   assert.equal(await panel.locator('[data-care-qa-history] [data-care-qa-turn]').count(),2);
   // Second independent conversation must preserve the locked M0 #16/#17
   // original wording over genuine browser->Express SSE, not only the screenshot variant.
   await panel.locator('[data-care-qa-new-conversation]').click();
   await page.waitForFunction(()=>!document.querySelector('[data-care-qa-result]') &&
     !document.querySelector('[data-care-qa-history]'),null,{timeout:8000});
   const golden=[
    ['迷你鹦鹉鱼为什么不产卵','先区分繁殖迹象'],
    ['两条已经一起守罐了，但一直没有见到卵','共同守着陶罐'],
    ['我昨天看到了鱼卵，今天不见了，那现在该怎么做？','已经产卵'],
   ];
   const start=portedRequests.length;
   for(const [question,marker] of golden){
    await panel.locator('textarea').fill(question);
    await panel.getByRole('button',{name:/问 Aqua|Ask Aqua/}).click();
    await page.waitForFunction(expected=>document.querySelector('[data-care-qa-result]')?.textContent?.includes(expected)
      && !document.querySelector('[data-care-qa-pending-question]'),marker,{timeout:18000});
   }
   assert.equal(portedRequests.length-start,3);
   assert.deepEqual(portedRequests.slice(start).map(x=>x.history.length),[0,2,4]);
   assert.match(outputs[start+1].answer,/共同守着陶罐/u);
   assert.match(outputs[start+2].answer,/已经产卵/u);
   assert.doesNotMatch(outputs[start+2].answer,/必然被吃掉|一定不育|从未产卵/u);
   assert.deepEqual(failures,[]);
   console.log(JSON.stringify({width,originalM0History:portedRequests.slice(start).map(x=>x.history.length),originalM0Cases:'16/17',status:'PASSED'}));
   assert.deepEqual(failures,[]);
   console.log(JSON.stringify({width,status:'PASSED',source:'actual Express writeAquariumQaStream + built frontend via real browser HTTP; no Playwright route intercept',questions:portedRequests.map(x=>x.question),historyLengths:portedRequests.map(x=>x.history.length),httpSse:observedSse.length,modelCalls:0,externalSourceFetch:0,dbWrites:0,reload:true}));
  }finally{await page.close();}
 }
 console.log('M0_BREEDING_REAL_EXPRESS_BROWSER_SSE=PASS both viewports, full browser HTTP transport, local KB/answer, no external calls');
}finally{
 await browser.close();
 await new Promise((resolve,reject)=>server.close(err=>err?reject(err):resolve()));
}
