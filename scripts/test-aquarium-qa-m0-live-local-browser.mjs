import assert from 'node:assert/strict';
import express from 'express';
import dotenv from 'dotenv';
import {join} from 'node:path';
import {chromium} from 'playwright';
import {writeAquariumQaStream} from '../apps/api/src/routes/aquarium-qa.ts';
import {answerAquariumQuestion,aquariumQaAskInputSchema} from '../apps/api/src/aquarium-qa-answer-service.ts';
import {buildAquariumQaNetworkProviderConfig,runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider.ts';

dotenv.config({path:'.env.local',quiet:true});
const base=buildAquariumQaNetworkProviderConfig();
const local={...base,baseUrl:'http://127.0.0.1:11434/v1',apiKey:'local-test-no-cloud-key',model:'qwen3.5:9b',
 fallbackModels:[],timeoutMs:45000,fetchTimeoutMs:10000,searchTimeoutMs:10000,maxFetchedSources:1,maxSourceChars:2400};
const question='鱼晚上睡觉吗，关灯后不动正常吗？';
const app=express();
app.use(express.json());
const requests=[],results=[],stages=[];
app.post('/api/v1/aquarium-qa/ask/stream',async(req,res)=>{
 const parsed=aquariumQaAskInputSchema.safeParse(req.body);
 if(!parsed.success){res.status(400).json({error:'BAD_INPUT'});return;}
 requests.push(parsed.data);
 await writeAquariumQaStream(res,parsed.data,async(input,callbacks)=>{
  const result=await answerAquariumQuestion(input,{
   runtimeRunner:(query,opts)=>runAquariumQaExternalEvidenceWithBailian(query,{config:local,
    ...opts,maxExternalResults:2}),
   generator:async()=>{throw Error('REMOTE_ANSWER_GENERATOR_INTENTIONALLY_OFFLINE')},
   knowledgeGapRecorder:async()=>undefined,
   onProgress:stage=>{stages.push(stage);callbacks?.onProgress?.(stage)},
   onKnowledgeSummary:summary=>callbacks?.onKnowledgeSummary?.(summary),
  });
  results.push(result);return result;
 });
});
app.use(express.static(join(process.cwd(),'dist')));
app.use((req,res)=>{if(req.method==='GET')res.sendFile(join(process.cwd(),'dist/index.html'));else res.status(404).end()});
const server=app.listen(0,'127.0.0.1');
await new Promise(resolve=>server.once('listening',resolve));
const address=server.address();assert.ok(address&&typeof address!=='string');
const origin='http://127.0.0.1:'+address.port;
const browser=await chromium.launch({headless:true});
try{
 for(const width of [390,1440]){
  const started=Date.now(),index=results.length,errors=[],http=[];
  const page=await browser.newPage({viewport:{width,height:844},isMobile:width===390});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.url().includes('/aquarium-qa/ask/stream'))
   http.push({code:r.status(),contentType:r.headers()['content-type']})});
  await page.addInitScript(()=>localStorage.setItem('aquaguide_locale','zh-CN'));
  try{
   await page.goto(origin+'/care',{waitUntil:'domcontentloaded',timeout:24000});
   const panel=page.locator('[data-care-qa-panel]');await panel.waitFor({timeout:12000});
   await panel.locator('textarea').fill(question);
   await panel.getByRole('button',{name:/问 Aqua|Ask Aqua/}).click();
   await page.waitForFunction(()=>Boolean(document.querySelector('[data-care-qa-result]')) &&
    !document.querySelector('[data-care-qa-pending-question]'),null,{timeout:75000});
   assert.equal(results.length,index+1);
   const result=results[index];
   assert.equal(result.answerMode,'evidence_answer','must be actual quote-grounded answer');
   assert.ok(result.sources.some(s=>s.url==='https://oceanservice.noaa.gov/facts/fish-sleep.html'));
   assert.ok(result.grounding.externalEvidenceIds.length>0);
   assert.match(result.answer,/休息|睡眠|不动/u);
   assert.match(result.answer,/呼吸|游动|活动|进食/u);
   assert.doesNotMatch(result.answer,/绝对正常|一定健康|不动就是睡着|直接下药/u);
   assert.ok(http.length===1 && http[0].code===200&&http[0].contentType.startsWith('text/event-stream'));
   assert.deepEqual(errors,[]);
   const pageText=await panel.locator('[data-care-qa-result]').innerText();
   assert.match(pageText,/Aqua/);
   const widthState=await panel.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth}));
   assert.ok(widthState.scroll<=widthState.viewport+1,'horizontal overflow');
   await panel.locator('[data-care-qa-result]').scrollIntoViewIfNeeded();
   await page.screenshot({path:'evals/aquarium-qa/m0-12-live-local-'+width+'-2026-11-02.png',fullPage:false});
   console.log(JSON.stringify({width,status:'PASSED',latencyMs:Date.now()-started,
    serverEvents:stages.slice(0,6),liveSources:result.sources.length,evidenceIds:result.grounding.externalEvidenceIds.length,
    answerMode:result.answerMode,http:http.length,productionCalls:0,answerPreview:result.answer.slice(0,700)}));
  }finally{await page.close();}
 }
 console.log('M0_12_REAL_NOAA_LOCAL_QWEN_BROWSER=PASSED actual source+local model+Express SSE+frontend 390/1440, no remote generator');
}finally{
 await browser.close();
 await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));
 try{await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',
 headers:{'content-type':'application/json'},body:JSON.stringify({model:'qwen3.5:9b',prompt:'',keep_alive:0}),
 signal:AbortSignal.timeout(5000)})}catch{}
}
