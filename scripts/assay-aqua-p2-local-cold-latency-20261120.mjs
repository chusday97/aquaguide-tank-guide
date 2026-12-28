/** Aqua P2 read-only local latency observation. No writes to real user data.
 * Browser cold = fresh Chrome context; warm = same route reload, not OS/server cold.
 * Record DOM readiness, first task control visible, long tasks and real API timing.
 */
import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
const root=process.env.AQUA_UI_BASE||'http://127.0.0.1:3000';
const cases=[
 {path:'/encyclopedia?mode=browse',control:'button[aria-label="搜索"]:visible',module:'atlas'},
 {path:'/care',mobileControl:'button:has-text("养护指南库"):visible',desktopControl:'button[id^="care-article-"]:visible',module:'care'},
 {path:'/compatibility?tank=tank-B&species=sp_0017%2Csp_0436',mobileControl:'button:has-text("2. 混养诊断报告"):visible',desktopControl:'[data-ui-block="compatibility-first-verdict"]:visible',module:'compatibility'}
];
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--no-sandbox']});
const rows=[];
const appState={version:1,currentAquariumId:'tank-B',aquariums:[{id:'tank-A',name:'基准 A',fishes:[],dimensions:{length:'100',width:'45',height:'45'},waterType:'Freshwater',targetTemperature:'25'},{id:'tank-B',name:'基准 B',fishes:[],waterType:'Freshwater',targetTemperature:'24'}],wishlist:[],dismissedRecommendations:[],diagnosisRecords:[],compatibilityRecords:[],deceasedRecords:[],feedingRecords:[],observationRecords:[],riskReminderState:{},
 onboarding:{version:1,status:'completed',goal:'browse_species',viewedSpecies:true,aquariumConfigured:true,taskCardDismissed:true},updatedAt:'2026-11-20T00:00:00Z'};
try{
 for(const width of [390,1440]){
  for(const item of cases){
   const context=await browser.newContext({viewport:{width,height:width===390?844:900},locale:'zh-CN',reducedMotion:'reduce'});
   await context.addInitScript(initial=>{
    if(!localStorage.getItem('aquarium_app_state_v1'))localStorage.setItem('aquarium_app_state_v1',JSON.stringify(initial));
    localStorage.setItem('aquaguide_locale','zh-CN');
    window.__aquaLongTasks=[];
    new PerformanceObserver(list=>{for(const e of list.getEntries())window.__aquaLongTasks.push(Math.round(e.duration))}).observe({entryTypes:['longtask']});
   },appState);
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   for(const phase of ['fresh-context','same-context-reload']){
    const start=Date.now();
    let dclMs=null,taskReadyMs=null,err=null;
    try{
     if(phase==='fresh-context')await page.goto(root+item.path,{waitUntil:'domcontentloaded',timeout:40000});
     else await page.reload({waitUntil:'domcontentloaded',timeout:40000});
     dclMs=Date.now()-start;
     // Compare actual clickable task controls on responsive layouts;
     // do not wait for a result that requires a user selection not made.
     const target=page.locator((width===390?item.mobileControl:item.desktopControl)||item.control).first();
     await target.waitFor({state:'visible',timeout:18000});
     taskReadyMs=Date.now()-start;
    }catch(e){err=e instanceof Error?e.message.slice(0,260):String(e)}
    const perf=await page.evaluate(()=>({nav:performance.getEntriesByType('navigation').map(n=>({domContentLoadedEventEnd:Math.round(n.domContentLoadedEventEnd),loadEventEnd:Math.round(n.loadEventEnd),responseEnd:Math.round(n.responseEnd)})).slice(-1),longTasks:(window.__aquaLongTasks||[]).slice(-25)})).catch(()=>({nav:[],longTasks:[]}));
    const row={width,module:item.module,phase,dclMs,taskReadyMs,error:err,errors,nav:perf.nav,longTaskCount:perf.longTasks.length,longestMainThreadMs:Math.max(0,...perf.longTasks)};
    rows.push(row);console.log('AQUA_P2_BROWSER_OBS',JSON.stringify(row));
   }
   await context.close();
  }
 }
}finally{await browser.close()}
for(let i=0;i<5;i++){
 const start=Date.now();
 let http=null,error=null,bytes=null,source=null;
 try{
  const r=await fetch(root+'/api/v1/content-bootstrap?locale=zh-CN',{signal:AbortSignal.timeout(20000),headers:{'cache-control':'no-cache'}});
  http=r.status;const body=await r.text();bytes=body.length;
  if(r.ok){const env=JSON.parse(body),data=env.data||env;source=data.authority}
 }catch(e){error=e instanceof Error?e.name+':'+e.message:String(e)}
 const row={sample:i+1,http,elapsedMs:Date.now()-start,error,responseChars:bytes,source};
 rows.push({module:'api-bootstrap',...row});
 console.log('AQUA_P2_API_OBS',JSON.stringify(row));
}
const report='evals/aquarium-qa/AQUA_P2_UI_AND_CONTENT_API_LATENCY_CORRECTED_20261120.json';
writeFileSync(report,JSON.stringify({createdAt:new Date().toISOString(),scope:'local-browser-fresh-context-not-os-cold',realBackend:true,noMock:true,noProductionWrites:true,rows},null,2)+'\n',{flag:'wx'});
console.log('AQUA_P2_LATENCY_REPORT',report,rows.length);
