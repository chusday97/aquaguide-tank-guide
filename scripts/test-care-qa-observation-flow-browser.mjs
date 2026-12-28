import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const browser=await chromium.launch({headless:true});
const sse=events=>events.map(([event,data])=>'event: '+event+'\n'+'data: '+JSON.stringify(data)+'\n\n').join('');
const makeResult=(answer,opts={})=>({
 answer,answerMode:null,risk:'low',requiresClarification:true,
 mentionedSpeciesIds:['sp_0021'],suggestedActions:[{type:'open_species',label:'查看相关物种',speciesId:'sp_0021'}],
 sources:[],grounding:{canonicalUnitIds:['species:sp_0021:socialBehavior'],externalEvidenceIds:[]},...opts,
});
const original='迷你鹦鹉鱼为什么不产卵';
const eggQuestion='迷你鹦鹉鱼下了蛋但没有小鱼';
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:844},isMobile:width===390});
  const seen=[],errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('aquaguide_locale','zh-CN'));
  await page.route('**/api/v1/aquarium-qa/ask/stream',async route=>{
   const body=route.request().postDataJSON(),q=body.question;seen.push({q,history:body.history});
   let result;
   if(q===original)result=makeResult('结论：不能因没看到鱼卵就判定不育。\n\n下一步：先看是否共同守洞和鱼卵是否出现。\n\n追问：你目前观察到哪种繁殖迹象？');
   else if(q===eggQuestion)result=makeResult('结论：已经看到鱼卵，说明曾经产卵。\n\n下一步：记录鱼卵是消失还是仍在，勿突然升温。');
   else if(q.includes('停电后水温'))result=makeResult('结论：停电后水温下降，要优先确认供氧和安全恢复温度。\n\n下一步：根据鱼种适温逐步处理。',{answerMode:'kb_answer',risk:'medium',requiresClarification:false,mentionedSpeciesIds:[],grounding:{canonicalUnitIds:['care:care_05:summary'],externalEvidenceIds:[]},suggestedActions:[{type:'open_care',careGuideId:'care_05',label:'查看完整养护指南'}]});
   else result=makeResult('结论：优先排查呼吸和受伤情况。',{answerMode:'safe_guidance',risk:'high',requiresClarification:false,mentionedSpeciesIds:[],grounding:{canonicalUnitIds:[],externalEvidenceIds:[]}});
   await route.fulfill({status:200,contentType:'text/event-stream',body:sse([
    ['progress',{stage:'intake'}],['progress',{stage:'knowledge'}],['progress',{stage:'answer'}],['result',result],
   ])});
  });
  try{
   await page.goto(base+'/care',{waitUntil:'domcontentloaded',timeout:30000});
   const panel=page.locator('[data-care-qa-panel]');await panel.waitFor({timeout:15000});
   const ask=async q=>{await panel.locator('textarea').fill(q);await panel.getByRole('button',{name:/问 Aqua|Ask Aqua/}).click()};
   await ask(original);
   await panel.getByText(/不能因没看到鱼卵/).waitFor({timeout:10000});
   const choices=panel.locator('[data-care-qa-observation-choices]');
   assert.equal(await choices.locator('button').count(),4,'breeding first answer offers four succinct choices');
   const geometry=await page.evaluate(()=>{
    const cards=Array.from(document.querySelectorAll('[data-care-qa-observation-choices] button'));
    return{width:document.documentElement.scrollWidth,viewport:window.innerWidth,
      heights:cards.map(e=>e.getBoundingClientRect().height)};
   });
   assert.ok(geometry.width<=geometry.viewport+1,'choices cannot cause mobile horizontal scrolling');
   assert.ok(geometry.heights.every(h=>h>=44),'every choice has a usable minimum touch target');

   assert.equal(await panel.locator('[data-care-qa-illustrated-guides]').count(),0,'species social evidence must not produce an unrelated guide image');
   assert.equal(await panel.locator('[data-care-answer-optional]').count(),0,'duplicate text follow-up is suppressed when clickable choices exist');
   await choices.locator('[data-care-qa-observation=eggs]').click();
   await panel.getByText(/已经看到鱼卵，说明曾经产卵/).waitFor({timeout:10000});
   assert.deepEqual(seen.slice(0,2).map(x=>x.q),[original,eggQuestion]);
   assert.equal(await panel.locator('[data-care-qa-observation-choices]').count(),0,'no repetitive observation question after user selection');
   assert.equal(await panel.locator('[data-care-qa-observation-applied]').count(),1);
   await ask('停电后水温突然下降怎么办');
   await panel.getByText(/停电后水温下降/).waitFor();
   assert.equal(await panel.locator('[data-care-qa-observation-applied]').count(),0,'manual next question resets prior selection');
   assert.equal(await panel.locator('[data-care-qa-illustrated-guide=care_05]').count(),1,'source-grounded guide gets one illustrated preview');
   const img=panel.locator('[data-care-qa-illustrated-guide=care_05] img');
   assert.match(await img.getAttribute('src'),/care-guides-handdrawn\//);
   await img.evaluate(img=>img.decode().catch(()=>{}));
   assert.ok(await img.evaluate(img=>img.naturalWidth>0),'grounded guide cover must exist, not a broken placeholder');

   await panel.locator('[data-care-qa-illustrated-guide=care_05]').click();
   await page.locator('[data-workspace-layout=content][data-drawer-open=true]').waitFor({timeout:12000});
   assert.ok((await page.locator('[data-workspace-layout=content]').innerText()).includes('停电'),'the actual linked Guide detail must open');
   assert.deepEqual(errors,[],'no browser JS error');
   console.log('PASS CARE_OBSERVATION_FLOW width='+width+' requests='+seen.length);
  }finally{await page.close();}
 }
}finally{await browser.close();}
console.log('CARE_OBSERVATION_FLOW_BROWSER=PASS');
