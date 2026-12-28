import fs from 'node:fs';
import { chromium } from 'playwright';

// Read-only real-page triage evidence. A generic warning is not automatically
// wrong; classifying it as a risk candidate requires a source/claim comparison.
// The historical cohort is stable even after the current matrix promotes
// scoped warning regressions. Never derive it from current notMeasured status.
const baseline=JSON.parse(fs.readFileSync('evaluation/product/care-bilingual-unmeasured-browser-baseline.v1.json','utf8'));
const ids=[...new Set(baseline.records.map(r=>r.id))];
if(ids.length!==22)throw Error('Expected original 22-Guide survey cohort');
const browser=await chromium.launch({headless:true});
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const results=[];
try{
 for(const id of ids){
  for(const locale of ['en','zh']){
   const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true});
   try{
    const response=await page.goto(base+(locale==='en'?'/care/':'/zh/care/')+id,{waitUntil:'domcontentloaded',timeout:20000});
    const next=page.getByRole('button',{name:/^(?:Done · Next|Review pending · Next|完成这一步 · 下一步|待核验 · 查看下一步)$/});
    await next.waitFor({timeout:15000});
    for(let i=0;i<3;i++)await next.click();
    const warning=page.locator('[data-care-step-warning]');
    const count=await warning.count();
    const text=count===1?await warning.innerText():'';
    results.push({id,locale,httpStatus:response?.status(),warningCount:count,warning:text, generic:/Condition worsens suddenly|状态突然变差/.test(text),
      riskSignals:{automaticWaterChange:/少量换入等温除氯水|暂停喂食，少量换水|少量换入等温水/.test(text),empiricalBath:/决定是否药浴|药浴/.test(text),gasping:/鱼浮头|水面聚集|浮头或呼吸急促/.test(text)},
      finalStepText:await page.locator('[data-care-active-step]').innerText().then(s=>s.slice(0,900)).catch(()=>null)});
   }catch(e){results.push({id,locale,error:String(e).slice(0,370)})}
   finally{await page.close()}
  }
 }
}finally{await browser.close()}
const sum={count:results.length,failed:results.filter(x=>x.error||x.warningCount!==1).length,genericEnglish:results.filter(x=>x.locale==='en'&&x.generic).length,
  genericChinese:results.filter(x=>x.locale==='zh'&&x.generic).length,
  zhAutomaticWaterChange:results.filter(x=>x.locale==='zh'&&x.riskSignals?.automaticWaterChange).length,
  zhEmpiricalBath:results.filter(x=>x.locale==='zh'&&x.riskSignals?.empiricalBath).length,
  zhGasping:results.filter(x=>x.locale==='zh'&&x.riskSignals?.gasping).length};
const out='evaluation/product/care-bilingual-unmeasured-browser-current.v1.json';
fs.writeFileSync(out,JSON.stringify({schemaVersion:1,scope:'22 previously unmeasured Guides, mobile real pages, read-only',disclaimer:'Observed text is not a clinical verdict. Generic, warning presets, and step text need claim-level review. No action evidence approval.',summary:sum,records:results},null,2)+'\n');
console.log('CARE_WARNING_UNMEASURED_SURVEY '+JSON.stringify(sum));
for(const id of ids){const a=results.filter(r=>r.id===id);console.log(id, a.map(r=>r.locale+':'+(r.error?'ERROR':r.warning.replace(/\s+/g,' ').slice(0,220))).join(' | '))}
if(sum.failed>0)process.exitCode=2;
