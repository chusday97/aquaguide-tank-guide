/** ACTUAL Chrome React viewport and local SSE live ModelScope, not a fixture.
 * Verifies 390px/1440px displays + two HTTP requests with real session
 * history; independent source QA is never replaced by UI presence.
 * No screenshots of private profiles, no production mutations. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const flags={
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',AQUA_G3_REVIEW_COMPACT_CANARY:'1',
 AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',AQUA_G3_DISCRIMINATING_CHECK_CANARY:'1',
 AQUA_G3_EVIDENCE_TASK_RELATION_CANARY:'1',AQUA_G3_ANSWER_PROVIDER:'modelscope',
 AQUA_G3_MODELSCOPE_TRANSPORT_RETRY_CANARY:'1',AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY:'1',
 AQUA_G3_CROSS_TURN_EVIDENCE_CANARY:'1',AQUA_G3_MULTI_SOURCE_FOLLOWUP_REVIEW_CANARY:'1',
 AQUA_G3_OUTCOME_RELATION_SECOND_REVIEW_CANARY:'1',
 AQUA_G3_REAL_WRITER_ATOMIC_REVIEW_CANARY:'1',AQUA_G3_SINGLE_FOLLOWUP_REVIEW_CANARY:'1',
 AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY:'1',
 AQUA_G3_FOLLOWUP_OBSERVATION_DELTA_CANARY:'1',DISABLE_HMR:'true'
};
Object.assign(process.env,flags);
const cases={
  p0fish:[
 '我鱼缸里有一条鱼傍晚频繁到水面张嘴，其他鱼没有这样，回到中层时它又能正常游。有哪些有专业依据的可能解释？',
 '补充：我对照前天和今天的记录，水温较高的那晚水面张嘴也明显更频繁；较低温的早晨没见到一样的频率。这足以支持或削弱原因吗？',
 ],
 p0plant:[
 '我缸中的水榕有几片旧叶在叶柄靠近根茎的地方松动脱落，但叶片并没有明显发黄，旁边还有直立新叶。能解释可能原因吗？',
 '补充：我仔细对过旧照片，只有连接根茎的旧叶叶柄附近松脱，新叶还是直立。这个新观察对原因排序有什么证据？',
 ],
 p0water:[
 '刚加了少量底砂后，鱼缸水泛起灰白雾，能看见细颗粒悬浮。粉尘和细菌性混浊分别有哪些专业支持依据？',
 '补充：隔了几小时，我看到一些小颗粒落在缸底，水也比刚铺砂时清了一些，仍有轻微雾感。这更支持粉尘，还是能够削弱其他解释？',
 ],
 p0device:[
 '我的过滤器一直工作，但滤棉积了不少褐色细碎物，水里的悬浮颗粒似乎更多。先不拆机，有哪些有专业依据的解释？',
 '补充：滤棉里的碎屑先变多，之后水里的细颗粒才增多，出水强度并没有明显变弱。这能证明滤棉堵塞吗？',
 ],

 plant:[
 '鱼缸里一株新水草的旧叶从叶尖开始发黄、透明，新长的嫩叶却保持绿色。移栽适应和缺肥该如何区分？',
 '补充：我核对照片，原来宽大的旧叶从叶尖逐渐变黄，但绿色的新叶继续长出。这个观察支持哪种解释？',
 ],
 water:[
 '鱼缸水看起来发白，能见到很细的漂浮颗粒。水中灰尘与细菌性浑水有哪些有依据的可见区别？',
 '补充：底砂前天被轻轻扰动过，今天细颗粒比昨天少；但水仍有一些乳白色。现在能支持或削弱哪些解释？',
 ],
 device:[
 '鱼缸的过滤器一直运行，出水口看起来比上周弱，滤盒有不少碎屑。我不碰设备。哪些原因有原文依据，如何区分？',
 '补充：从旧照片确认滤盒碎屑先积累，后来出水变弱，但我还没测过整个鱼缸的循环水流。这能证明是哪种原因吗？',
 ],
 fish:[
 '我的鱼缸里有一条鱼游泳时偶尔侧倾，往下潜显得费劲，但其他鱼正常游。有哪些可信的可能解释与区分线索？',
 '补充：最近两次水质指标波动的早晨，这条鱼更容易侧倾。这个新观察分别支持或削弱哪些解释？',
 ]
} as const;
const area=process.env.AQUA_G3_REACT_AREA as keyof typeof cases||'plant';
assert.ok(area in cases,'unknown area');
const view=process.env.AQUA_G3_REACT_VIEWPORT==='desktop'
 ?{width:1440,height:900}:{width:390,height:844};
const traces:Array<{stage:string;detail?:unknown}>=[];
const observed:Array<{event:string;value:unknown}>=[];
const app=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:true,maxPreviewRequests:5,
 runner:createAquaM0TypedRunner({onTrace:e=>traces.push(e)}),
 onLegacyEventForTesting:(event,value)=>observed.push({event,value})
});
const listener=app.app.listen(0,'127.0.0.1');
let browser:Awaited<ReturnType<typeof chromium.launch>>|null=null;
const rows:unknown[]=[];
const issues:string[]=[];
try{
 await new Promise<void>((resolve,reject)=>{
  if(listener.listening)return resolve();
  listener.once('listening',()=>resolve());listener.once('error',reject);
 });
 const addr=listener.address();assert.ok(addr&&typeof addr!=='string');
 const root='http://127.0.0.1:'+addr.port;
 browser=await chromium.launch({headless:true,
  executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 const page=await browser.newPage({viewport:view,locale:'zh-CN'});
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{
  const u=route.request().url();
  if(u.startsWith(root+'/')||u.startsWith('data:')||u.startsWith('blob:'))
   return route.continue();
  return route.abort('blockedbyclient');
 });
 await page.goto(root+'/care?focus=ask',
  {waitUntil:'domcontentloaded',timeout:40000});
 if(!await page.locator('[data-care-qa-panel]').count()){
  await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i})
   .first().click({timeout:16000});
 }
 await page.locator('[data-care-qa-panel]').waitFor({timeout:20000});
 for(let i=0;i<cases[area].length;i++){
  const begin=Date.now(),startTrace=traces.length,startSse=observed.length;
  const question=cases[area][i];
  await page.locator('#care-qa-question').fill(question);
  const requestWait=page.waitForRequest(r=>
   r.url().includes('/api/v1/aquarium-qa/ask/stream')&&r.method()==='POST',
   {timeout:30000});
  const responseWait=page.waitForResponse(r=>
   r.url().includes('/api/v1/aquarium-qa/ask/stream')&&r.request().method()==='POST',
   {timeout:30000});
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const request=await requestWait,response=await responseWait;
  // The REAL Gemini-era UI collapses earlier turns, so on turn 2 there
  // may still be only ONE visible [data-care-qa-turn]. Use its stable index
  // rather than counting the folded conversation elements.
  await page.waitForFunction(n=>
   !document.querySelector('[data-care-qa-progress]')
   &&(document.querySelector('[data-care-qa-current-question]')
    ?.getAttribute('data-care-qa-turn')===String(n)
    ||Boolean(document.querySelector('[data-care-qa-panel] [role="alert"]'))),
   i,{timeout:115000});
  const answerElement=page.locator('[data-care-qa-result]').last();
  const answer=await answerElement.count()?await answerElement.innerText():'';
  const sources=await answerElement.locator('[data-care-qa-cited-sources] a')
   .evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))).catch(()=>[]);
  const evidenceTitles=await answerElement.locator('[data-care-qa-provenance]')
   .allTextContents().catch(()=>[]);
  const visibleReferenceControl=await answerElement.locator('[data-care-qa-cited-sources]')
   .count();
  const alertEl=page.locator('[data-care-qa-panel] [role="alert"]');
  const alert=await alertEl.count()?await alertEl.last().innerText().catch(()=>''):'';
  const newSse=observed.slice(startSse);
  const result=(newSse.filter(x=>x.event==='result').at(-1)?.value??{}) as
   Record<string,unknown>;
  const qualityGate=(result.qualityGate??{}) as {status?:string;issueCodes?:string[]};
  const row={area,viewport:view.width,turn:i+1,http:response.status(),
   durationMs:Date.now()-begin,
   history:request.postDataJSON()?.history?.length??-1,
   quality:qualityGate.status??'missing',issueCodes:qualityGate.issueCodes??[],
   answer:answer.slice(0,1600),
   serverAnswer:String(result.answer??'').slice(0,1600),sources,evidenceTitles,
   visibleReferenceControl:visibleReferenceControl>0,alert,
   sourceReviewed:traces.slice(startTrace).some(t=>
    /g3_independent_source_review_attempt|g3_cross_turn_(?:multi_source_review|evidence_update)/u.test(t.stage)),
   modelStages:traces.slice(startTrace)
    .filter(t=>t.stage==='qwen_model_call_timing').map(t=>
     ({stage:(t.detail as any)?.modelStage,outcome:(t.detail as any)?.outcome,
      ms:(t.detail as any)?.durationMs,
      errorCode:(t.detail as any)?.errorCode??null,
      providerFailureCode:(t.detail as any)?.providerFailureCode??null})),
   transportFailures:traces.slice(startTrace)
    .filter(t=>t.stage==='g3_modelscope_transport_attempt').map(t=>({
     causeCode:(t.detail as any)?.causeCode??'unknown',
     retrying:(t.detail as any)?.retrying??false,
     attempt:(t.detail as any)?.attempt??null,
     independentReviewer:(t.detail as any)?.independentReviewer??null
    })),
   overflow:await page.evaluate(()=>
    document.documentElement.scrollWidth>window.innerWidth+3)
  };
  rows.push(row);console.log('AQUA_G3_TRUE_REACT_MODELSCOPE_TURN',JSON.stringify(row));
  if(row.history!==2*i)issues.push('HISTORY_'+(i+1));
  if(row.http!==200||!answer||alert)issues.push('UI_ANSWER_'+(i+1));
  if(row.overflow)issues.push('HORIZONTAL_OVERFLOW_'+(i+1));
  if(row.quality!=='pass')issues.push('G3_PRODUCT_QUALITY_'+(i+1));
  if(row.answer.includes('PARTIAL')&&row.quality==='pass')
   issues.push('FALSE_PARTIAL_COMPLETENESS_'+(i+1));
  if((result.sources as unknown[]|undefined)?.length&&!sources.length)
   issues.push('CITATION_LINKS_NOT_VISIBLE_'+(i+1));
  if(alert)break;
 }
 if(errors.filter(e=>e!=='WebSocket closed without opened.').length)
  issues.push('JS_ERROR');
 console.log('AQUA_G3_TRUE_REACT_MODELSCOPE_SUMMARY',JSON.stringify({
  area,viewport:view,completed:rows.length,issues,errors:errors.slice(0,4),
  noProductionWrite:true,realChromeAndModelscope:true,qualityAccepted:issues.length===0}));
 if(issues.length)process.exitCode=2;
}finally{
 await browser?.close();
 await new Promise<void>(resolve=>listener.close(()=>resolve()));
 await app.close();
}
