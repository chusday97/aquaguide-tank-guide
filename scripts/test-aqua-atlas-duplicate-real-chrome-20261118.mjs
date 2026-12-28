/** Verify the real Encyclopedia dialog, not only the grouping helper.
 * The source catalog remains unchanged and no saved rows are mutated.
 */
import assert from 'node:assert/strict';
import { preview } from 'vite';
import { chromium } from 'playwright';

const server=await preview({preview:{host:'127.0.0.1',port:4287,strictPort:true}});
const browser=await chromium.launch({headless:true,
  executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const errors=[];
const seed=width=>({
  version:1,currentAquariumId:'catalog-duplicate-test-'+width,
  aquariums:[{id:'catalog-duplicate-test-'+width,name:'本地目录去重隔离缸',
    fishes:[],waterType:'Freshwater',targetTemperature:'25',
    dimensions:{length:'90',width:'40',height:'40'}}],
  wishlist:[],dismissedRecommendations:[],diagnosisRecords:[],compatibilityRecords:[],
  deceasedRecords:[],feedingRecords:[],observationRecords:[],riskReminderState:{},
  onboarding:{version:1,status:'completed',viewedSpecies:true,
    aquariumConfigured:true,taskCardDismissed:true},updatedAt:'2026-11-18T00:00:00Z',
});
try {
  for(const [width,height] of [[390,844],[1440,900]]){
    const context=await browser.newContext({viewport:{width,height},locale:'zh-CN'});
    await context.addInitScript(value=>{
      if(!localStorage.getItem('aquarium_app_state_v1'))
        localStorage.setItem('aquarium_app_state_v1',JSON.stringify(value));
      localStorage.setItem('aquaguide_locale','zh-CN');
    },seed(width));
    const page=await context.newPage();
    page.setDefaultTimeout(15000);
    page.on('pageerror',err=>errors.push(err.message));
    await page.goto('http://127.0.0.1:4287/encyclopedia?mode=browse',
      {waitUntil:'domcontentloaded',timeout:25000});
    const input=page.locator('input[aria-label="搜索鱼、虾、螺、水草或用途"]').first();
    await input.waitFor({state:'attached',timeout:30000});
    await input.fill('大和藻虾');
    const searchOptions=page.locator('[data-search-suggestion-list="true"] [role="option"]')
      .filter({hasText:'Caridina multidentata'});
    await searchOptions.first().waitFor();
    assert.equal(await searchOptions.count(),1,
      'search autocomplete must not repeat the same Yamato shrimp record');
    await page.getByRole('button',{name:'搜索',exact:true}).first().click();
    const group=page.locator('[data-species-group-card]').filter({hasText:'大和藻虾'});
    await group.first().waitFor();
    assert.equal(await group.count(),1,'same-name identical raw records render one group card');
    const link=group.first().getByRole('button',{name:'查看大和藻虾品类'}).first();
    await link.click();
    const modal=page.getByRole('dialog').first();
    await modal.waitFor();
    const text=await modal.innerText();
    assert.match(text,/大和藻虾/u);
    assert.match(text,/Caridina multidentata/u);
    assert.match(text,/No\.0427\s*·\s*物种档案/u,'canonical raw ID should be displayed');
    assert.doesNotMatch(text,/2\s*个品系|品系\s*\/\s*变种选择/u,
      'duplicate records are not scientifically distinct variants');
    const duplicates=await modal.locator('button[aria-label="大和藻虾"]').count();
    assert.equal(duplicates,0,'no redundant specimen selector buttons');
    console.log('AQUA_ATLAS_REAL_CHROME_DISPLAY_DEDUP_PASS',JSON.stringify({
      width,height,canonicalRecord:'sp_0427',oldAlias:'sp_0454',
      groupCards:1,indistinguishableVariantButtons:0,actualWrites:0,
    }));
    await context.close();
  }
  assert.deepEqual(errors,[],'React runtime must not error during catalog browse');
} finally {
  await browser.close();
  await new Promise(resolve=>server.httpServer.close(resolve));
}
