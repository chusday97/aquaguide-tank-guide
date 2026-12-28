import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const base=process.env.AQUA_CARE_BROWSER_BASE_URL??'http://127.0.0.1:4208';
const scenarios=[
 {path:'/zh/care/care_19',width:390,blocked:0,mode:'routine-mobile'},
 {path:'/zh/care/care_19',width:1280,blocked:0,mode:'routine-desktop'},
 {path:'/zh/care/care_10',width:390,blocked:2,mode:'treatment-mobile'},
 {path:'/zh/care/care_10',width:1280,blocked:2,mode:'treatment-desktop'},
 {path:'/zh/care/care_02',width:390,blocked:0,mode:'negated-bath-mobile'},
 {path:'/care?topic=care_19',width:1280,blocked:0,mode:'english-desktop'},
];
const browser=await chromium.launch({headless:true});
try{
 for(const c of scenarios){
  const page=await browser.newPage({viewport:{width:c.width,height:850}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   const response=await page.goto(base+c.path,{waitUntil:'domcontentloaded',timeout:18000});
   const root=page.locator('[data-care-static-guide]').first();
   await root.waitFor({timeout:18000});
   const notice=root.locator('[data-care-guide-review-notice]');
   const references=root.locator('[data-care-guide-sources]');
   assert.equal(await notice.count(),1,c.mode+' single provenance disclosure');
   assert.equal(await references.count(),1,c.mode+' collapsible references');
   const citations=references.locator('[data-care-guide-source-link]');
   assert.ok(await citations.count()>0,c.mode+' source references retained');
   assert.equal(await root.locator('[data-care-action-evidence]').count(),0,c.mode+' no duplicated routine state badges');
   assert.equal(await root.locator('[data-care-execution-review-warning]').count(),c.blocked,c.mode+' real blockers remain');
   assert.doesNotMatch(await root.innerText(),/科学处置|verified steps|来源待逐条核验/u,c.mode+' no false certification nor noisy repeated metadata');
   await references.locator('summary').click();
   assert.equal(await references.getAttribute('open'),'',
    c.mode+' sources drawer interactive');
   const noOverflow=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
   assert.equal(noOverflow,true,c.mode+' horizontal overflow');
   assert.deepEqual(errors,[],c.mode+' browser errors');
   console.log('CARE_REVIEW_UI_BROWSER_PASS '+JSON.stringify({mode:c.mode,http:response?.status(),sources:await citations.count(),blocked:c.blocked}));
  }finally{await page.close()}
 }
 console.log('CARE_DETAIL_REVIEW_STATUS_6_BROWSER_CASES_PASS');
}finally{await browser.close()}
