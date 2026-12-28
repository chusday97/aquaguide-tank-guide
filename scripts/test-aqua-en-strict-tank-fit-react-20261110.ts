import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';

const browser=await chromium.launch({headless:true});
const records:any[]=[];
try {
 for(const port of [3000,3132]) {
  const page=await browser.newPage({viewport:{width:390,height:850}});
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   localStorage.setItem('aquaguide_locale','zh-CN');
   const aquarium={
    id:'temporary-200l-for-browser-qa',name:'本地隔离验收鱼缸',
    fishes:[],waterType:'Freshwater',
    dimensions:{length:'100',width:'40',height:'50'},
    targetTemperature:'25',ph:'7.0',
    equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'},
   };
   localStorage.setItem('aquarium_app_state_v1',JSON.stringify({
    version:1,currentAquariumId:aquarium.id,aquariums:[aquarium],
    wishlist:[],dismissedRecommendations:[],diagnosisRecords:[],
    compatibilityRecords:[],deceasedRecords:[],feedingRecords:[],
    observationRecords:[],careEvents:[],riskReminderState:{},
    updatedAt:'2026-11-10T00:00:00Z',
   }));
  });
  try {
   await page.goto('http://127.0.0.1:'+port+'/encyclopedia',{
    waitUntil:'domcontentloaded',timeout:45000,
   });
   const fitQuick=page.locator('button[data-encyclopedia-quick-filter="适合当前鱼缸"]');
   await fitQuick.waitFor({state:'visible',timeout:45000});
   const displayed=Number(await fitQuick.getAttribute('data-result-count'));
   const statusFacts=await page.evaluate(async()=>{
    const catalog='/src/data/runtimeContentCatalog.ts';
    const compat='/src/services/compatibility/compatibility.service.ts';
    const data=await import(catalog);
    const rules=await import(compat);
    const tank=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}').aquariums[0];
    const statuses:Record<string,number>={};
    for(const fish of data.runtimeFishData) {
     const verdict=rules.evaluateTankCompatibility({
      tank,existingSpecies:[],candidateSpecies:fish,candidateQuantity:1,
     });
     statuses[verdict.status]=(statuses[verdict.status]||0)+1;
    }
    return statuses;
   });
   assert.ok((statusFacts.caution||0)>0,'fixture must include caution cases');
   assert.ok((statusFacts.compatible||0)>0,'fixture must include truly compatible cases');
   assert.equal(displayed,statusFacts.compatible,
    'the suitable shortcut must include ONLY compatible; never caution');
   const crew=page.locator('button[data-encyclopedia-quick-filter="清洁工具"]');
   await crew.click();
   const crewCount=Number(await crew.getAttribute('data-result-count'));
   assert.ok(crewCount>0);
   await page.waitForFunction((expected)=>document.querySelector('.atlas-result-summary')
    ?.textContent?.includes('('+expected+' 种)'),crewCount,{timeout:20000});
   await fitQuick.click();
   await page.waitForFunction((expected)=>document.querySelector('.atlas-result-summary')
    ?.textContent?.includes('('+expected+' 种)'),displayed,{timeout:20000});
   const summary=await page.locator('.atlas-result-summary').innerText();
   const shown=Number(summary.match(/\((\d+) 种\)/)?.[1]??0);
   assert.equal(shown,displayed,'switching quick tags must discard stale facets');
   assert.ok(!summary.includes('0 species'));
   mkdirSync('evals/aquarium-qa',{recursive:true});
   const image='evals/aquarium-qa/AQUA_EN_STRICT_TANK_FIT_REAL_'+port+'_20261110.png';
   await page.screenshot({path:image,fullPage:true});
   const entry={port,fixture:'isolated_browser_200l_freshwater_empty_livestock',
    statuses:statusFacts,eligible:displayed,shown,
    cautionExcluded:statusFacts.caution,errors:errors.filter(x=>x!=='WebSocket closed without opened.'),
    image};
   records.push(entry);
   console.log('STRICT_TANK_FIT_REACT_PASS',JSON.stringify(entry));
  }finally{await page.close();}
 }
 const noTank=await browser.newPage({viewport:{width:390,height:850}});
 await noTank.addInitScript(()=>localStorage.setItem('aquaguide_locale','zh-CN'));
 await noTank.goto('http://127.0.0.1:3000/encyclopedia',{
  waitUntil:'domcontentloaded',timeout:45000,
 });
 const q=noTank.locator('[data-encyclopedia-quick-filter]');
 await q.first().waitFor({state:'visible',timeout:30000});
 assert.equal(await noTank.locator('[data-encyclopedia-quick-filter="适合当前鱼缸"]').count(),0);
 const other=await q.evaluateAll(e=>e.map(x=>({
  label:x.getAttribute('data-encyclopedia-quick-filter'),
  count:Number(x.getAttribute('data-result-count')),
 })));
 assert.equal(other.length,3);
 assert.ok(other.every(x=>x.count>0));
 records.push({port:3000,fixture:'no_tank',quickFilters:other,noSuitableShortcut:true});
 await noTank.close();
}finally{await browser.close();}
const output='evals/aquarium-qa/AQUA_EN_STRICT_TANK_FIT_REAL_REACT_20261110.json';
writeFileSync(output,JSON.stringify({at:new Date().toISOString(),records},null,2));
console.log('STRICT_TANK_FIT_TOTAL',{cases:records.length,output});
