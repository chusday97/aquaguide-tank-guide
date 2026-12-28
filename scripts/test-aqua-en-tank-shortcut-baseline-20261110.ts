import {chromium}from'playwright';
const b=await chromium.launch({headless:true});
const page=await b.newPage({viewport:{width:1280,height:900}});
await page.addInitScript(()=>{
 localStorage.setItem('aquaguide_locale','zh-CN');
 const aquarium={
  id:'browser-only-200l-tank',name:'临时验收鱼缸',
  waterType:'Freshwater',dimensions:{length:'100',width:'40',height:'50'},
  targetTemperature:'25',ph:'7.0',equipment:{heater:true,filter:'桶滤',oxygen:true,light:'普通灯'},
  fishes:[],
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
 await page.goto('http://127.0.0.1:3000/encyclopedia',{waitUntil:'domcontentloaded',timeout:45000});
 await page.locator('[data-encyclopedia-quick-filter]').first().waitFor({state:'visible'});
 await page.waitForTimeout(500);
 const counts=await page.evaluate(async()=>{
  const catalogPath='/src/data/runtimeContentCatalog.ts';
  const data=await import(catalogPath);
  const encyclopediaPath='/src/services/encyclopedia/encyclopedia.service.ts';
  const service=await import(encyclopediaPath).catch(()=>null);
  const compatibilityPath='/src/services/compatibility/compatibility.service.ts';
  const fit=await import(compatibilityPath);
  const tank=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}').aquariums[0];
  const cat=Array.isArray(data.runtimeFishData)?data.runtimeFishData:[];
  const statuses:Record<string,number>={};
  for(const f of cat){
   const r=fit.evaluateTankCompatibility({tank,existingSpecies:[],candidateSpecies:f,candidateQuantity:1});
   statuses[r.status]=(statuses[r.status]??0)+1;
  }
  return {statuses,rawCatalog:cat.length};
 });
 const buttons=await page.locator('[data-encyclopedia-quick-filter]').evaluateAll(xs=>xs.map(x=>({
  label:x.getAttribute('data-encyclopedia-quick-filter'),
  count:x.getAttribute('data-result-count'),
 })));
 console.log('REAL_TANK_FIXTURE_BASELINE',JSON.stringify({counts,buttons}));
}finally{await b.close();}
