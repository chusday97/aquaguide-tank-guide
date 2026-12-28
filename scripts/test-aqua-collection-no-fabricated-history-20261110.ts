import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
const browser=await chromium.launch({headless:true});
const rows:any[]=[];
try{
 for(const port of [3000,3132]){
  const page=await browser.newPage({viewport:{width:1180,height:860}});
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto('http://127.0.0.1:'+port+'/collection',{waitUntil:'domcontentloaded',timeout:45000});
   const timeline=page.locator('[data-collection-shelf="history-timeline"]');
   await timeline.locator('[data-collection-history-empty]').waitFor({state:'visible',timeout:45000});
   const initial=await timeline.innerText();
   const backend=await page.evaluate(async()=>{
    const apiPath='/src/lib/supabaseClient.ts';
    const api=await import(apiPath);
    const repositoryPath='/src/services/repository/repository-provider.ts';
    const repository=await import(repositoryPath);
    const storagePath='/src/services/storage/local-app-state.ts';
    const state=await import(storagePath);
    return{configured:api.isSupabaseConfigured,mode:await repository.resolveRepositoryMode(),
     persistedAquariums:state.loadAppStateFromStorage().aquariums.length};
   });
   assert.equal(backend.configured,false,'local preview must not pretend Supabase is configured');
   assert.equal(backend.mode,'local');
   assert.equal(backend.persistedAquariums,0);
   assert.match(initial,/还没有真实的养殖记录|No keeping history yet/);
   assert.doesNotMatch(initial,/Nov 2, 2026|2026年11月02日|Planted Nano|我的水草缸 1|冷水缸/);
   const emptyScreenshot='evals/aquarium-qa/AQUA_COLLECTION_EMPTY_REAL_'+port+'_20261110.png';
   await page.screenshot({path:emptyScreenshot,fullPage:true});
   // A synthetic fixture exists ONLY in this private temporary Playwright
   // browser context; never edit the user's actual browser or database.
   await page.evaluate(()=>{
    const persisted={
     version:1,currentAquariumId:'test-tank-only-in-isolated-browser',
     aquariums:[{
      id:'test-tank-only-in-isolated-browser',
      name:'测试真实记录鱼缸',
      fishes:[{id:'test-fish-record-1',fishId:'sp_0001',quantity:2,
       entryDate:'2026-11-06T08:00:00.000Z'}],
     }],
     wishlist:[],dismissedRecommendations:[],diagnosisRecords:[],compatibilityRecords:[],
     deceasedRecords:[],feedingRecords:[],observationRecords:[],careEvents:[],
     riskReminderState:{},updatedAt:'2026-11-06T08:00:00.000Z',
    };
    localStorage.setItem('aquarium_app_state_v1',JSON.stringify(persisted));
   });
   await page.reload({waitUntil:'domcontentloaded'});
   await page.locator('[data-collection-shelf="history-timeline"]').getByText('测试真实记录鱼缸')
    .first().waitFor({state:'visible',timeout:45000});
   const after=await timeline.innerText();
   assert.ok(after.includes('测试真实记录鱼缸'),'the genuine single record must not disappear');
   assert.ok(after.includes('2026')||after.includes('Nov'),'recorded date must be displayed');
   assert.doesNotMatch(after,/Planted Nano|我的水草缸 1|幼虾蜕壳不畅|独立冷水缸/);
   assert.equal(await timeline.locator('[data-collection-history-empty]').count(),0);
   rows.push({port,emptyState:true,existingSingleHistoryPreserved:true,
    initial:initial.slice(0,420),after:after.slice(0,800),
    screenshot:emptyScreenshot,backend,
    pageErrors:errors.filter(e=>e!=='WebSocket closed without opened.')});
   console.log('AQUA_COLLECTION_HISTORY_REAL_UI_PASS',JSON.stringify(rows.at(-1)).slice(0,2200));
  }finally{await page.close();}
 }
}finally{await browser.close();}
const file='evals/aquarium-qa/AQUA_COLLECTION_NO_FABRICATED_HISTORY_REAL_BROWSER_20261110.json';
writeFileSync(file,JSON.stringify({at:new Date().toISOString(),rows,scope:'local browsers only'},null,2));
console.log('AQUA_COLLECTION_NO_FAKE_HISTORY_TOTAL',{passed:rows.length,file});
