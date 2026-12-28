import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';

const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:390,height:844}});
const errors:string[]=[];
page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(()=>{
 localStorage.setItem('aquaguide_locale','zh-CN');
 const aquarium={
  id:'fixture-stocked-200l',name:'隔离浏览器：已养孔雀鱼',
  waterType:'Freshwater',dimensions:{length:'100',width:'40',height:'50'},
  targetTemperature:'25',ph:'7.0',
  equipment:{heater:true,filter:'桶滤',oxygen:true,light:'普通灯'},
  fishes:[{id:'browser-guppy-record',fishId:'sp_0436',quantity:5,
   entryDate:'2026-11-09T00:00:00.000Z'}],
 };
 localStorage.setItem('aquarium_app_state_v1',JSON.stringify({
  version:1,currentAquariumId:aquarium.id,aquariums:[aquarium],
  wishlist:[],dismissedRecommendations:[],diagnosisRecords:[],
  compatibilityRecords:[],deceasedRecords:[],feedingRecords:[],
  observationRecords:[],careEvents:[],riskReminderState:{},
  updatedAt:'2026-11-10T00:00:00Z',
 }));
});
try{
 await page.goto('http://127.0.0.1:3000/encyclopedia',{
  waitUntil:'domcontentloaded',timeout:45000,
 });
 await page.locator('[data-encyclopedia-quick-filter]').first().waitFor({state:'visible'});
 const facts=await page.evaluate(async()=>{
  const catalogPath='/src/data/runtimeContentCatalog.ts';
  const compatPath='/src/services/compatibility/compatibility.service.ts';
  const fitPath='/src/lib/speciesFitEngine.ts';
  const data=await import(catalogPath);
  const rules=await import(compatPath);
  const fit=await import(fitPath);
  const state=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');
  const tank=state.aquariums[0];
  const existing=fit.getCurrentLivestockForAquarium(tank,data.runtimeFishData).map(
   (x:any)=>({species:x.species,record:{quantity:x.record.quantity}}),
  );
  const statuses:Record<string,number>={};
  for(const fish of data.runtimeFishData){
   const r=rules.evaluateTankCompatibility({
    tank,existingSpecies:existing,candidateSpecies:fish,candidateQuantity:1,
   });
   statuses[r.status]=(statuses[r.status]??0)+1;
  }
  return {statuses,existingCount:existing.length,total:data.runtimeFishData.length};
 });
 assert.equal(facts.existingCount,1);
 const fitQuick=page.locator('button[data-encyclopedia-quick-filter="适合当前鱼缸"]');
 const count=await fitQuick.count();
 if((facts.statuses.compatible||0)>0){
  assert.equal(count,1,'verified compatible matches must be accessible');
  const advertised=Number(await fitQuick.getAttribute('data-result-count'));
  assert.equal(advertised,facts.statuses.compatible,'never count caution as suitable');
  await fitQuick.click();
  await page.waitForFunction((expected)=>document.querySelector('.atlas-result-summary')
   ?.textContent?.includes('('+expected+' 种)'),advertised,{timeout:20000});
 }else assert.equal(count,0,'no compatible results must not show empty shortcut');
 mkdirSync('evals/aquarium-qa',{recursive:true});
 const image='evals/aquarium-qa/AQUA_EN_STRICT_TANK_FIT_STOCKED_REAL_3000_20261110.png';
 await page.screenshot({path:image,fullPage:true});
 const result={fixture:'browser_only_200l_freshwater_with_5_guppies',...facts,
  shortcutShown:count>0,
  shortcutCount:count?Number(await fitQuick.getAttribute('data-result-count')):0,
  screenshot:image,errors:errors.filter(x=>x!=='WebSocket closed without opened.')};
 writeFileSync('evals/aquarium-qa/AQUA_EN_STRICT_TANK_FIT_STOCKED_REAL_20261110.json',
  JSON.stringify(result,null,2));
 console.log('STOCKED_TANK_MATCH_POLICY_REAL_PASS',JSON.stringify(result));
}finally{await browser.close();}
