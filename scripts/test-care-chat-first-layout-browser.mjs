import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Presentation test ONLY. Browser stream is simulated with explicit stages;
// a separate existing M0 test runs real answerAquariumQuestion + canonical KB.
// Never call this live provider/RAG scientific acceptance.
const browser = await chromium.launch({headless:true});
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:844},isMobile:width===390});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   localStorage.setItem('aquaguide_locale','zh-CN');
   const originalFetch=window.fetch.bind(window);
   const enc=new TextEncoder();
   let turn=0;
   window.fetch=(input,init)=>{
    if(!String(input).includes('/aquarium-qa/ask/stream'))return originalFetch(input,init);
    const request=JSON.parse(String(init?.body||'{}'));
    const next=++turn;
    const answer=(next===1
      ?['结论：还不能只凭守罐判断已经配对。','下一步：观察两条鱼能否和平靠近同一个位置。','追问：有见到鱼卵吗？']
      :['结论：你现在已经观察到鱼卵消失，不能再当成从未产卵。','下一步：先从缸外观察原位置及亲鱼守护。'])
      .join(String.fromCharCode(10,10));
    const response={
     answer,answerMode:null,risk:'low',requiresClarification:true,mentionedSpeciesIds:['sp_0021'],
     suggestedActions:[],sources:[],grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
    };
    const NL=String.fromCharCode(10);
    const sse=(name,data)=>enc.encode(['event: '+name,'data: '+JSON.stringify(data),'',''].join(NL));
    const stream=new ReadableStream({
     start(controller){
      controller.enqueue(sse('progress',{stage:'intake'}));
      setTimeout(()=>controller.enqueue(sse('progress',{stage:'knowledge'})),120);
      setTimeout(()=>controller.enqueue(sse('knowledge_summary',{matchedCount:1,answerableFromKnowledge:false,elapsedMs:100})),190);
      setTimeout(()=>controller.enqueue(sse('progress',{stage:'answer'})),260);
      setTimeout(()=>{controller.enqueue(sse('result',response));controller.close()},640);
     },
    });
    (window).__careQARequests=[...((window).__careQARequests||[]),request];
    return Promise.resolve(new Response(stream,{status:200,headers:{'content-type':'text/event-stream'}}));
   };
  });
  try{
   await page.goto(base+'/care',{waitUntil:'domcontentloaded',timeout:30000});
   const qa=page.locator('[data-care-qa-panel]');await qa.waitFor({timeout:17000});
   for(const [i,q] of [
    '迷你鹦鹉鱼为什么不产卵',
    '昨天看见鱼卵，今天不见了，下一步呢？',
   ].entries()){
    await qa.locator('textarea').fill(q);
    await qa.getByRole('button',{name:/问 Aqua|Ask Aqua/}).click();
    await qa.locator('[data-care-qa-visible-stage=knowledge]').waitFor({timeout:12000});
    assert.equal(await qa.locator('[data-care-qa-live-detail]').getAttribute('open'),null,'technical details stay optional');
    await qa.locator('[data-care-qa-result]').getByText(i===0?/还不能只凭守罐/:/已经观察到鱼卵消失/).waitFor({timeout:15000});
    assert.equal(await qa.locator('textarea').inputValue(),'','composer ready for new conversational reply');
    assert.equal(await qa.locator('[data-care-qa-context-retained]').count(),1);
    const layout=await qa.evaluate(root=>{
     const composer=root.querySelector('[data-care-qa-composer]');
     const output=root.querySelector('[data-care-qa-output]');
     return{composer:composer.getBoundingClientRect().top,outputEnd:output.getBoundingClientRect().bottom,
      scroll:document.documentElement.scrollWidth,viewport:innerWidth,
      intro:root.querySelector('[data-care-qa-form]')?.getBoundingClientRect().top};
    });
    assert.ok(layout.composer>=layout.outputEnd-1,JSON.stringify(layout));
    assert.ok(layout.scroll<=layout.viewport+1,'mobile overflow '+JSON.stringify(layout));
    assert.equal(await qa.locator('[data-care-qa-result] [data-care-answer-decision] .sr-only').count(),1,
     'latest answer must render conversation variant, not large report headline');
    const requests=await page.evaluate(()=>(window).__careQARequests||[]);
    assert.equal(requests[i].history.length,i*2,'follow-up history '+i);
   }
   assert.equal(await qa.locator('[data-care-qa-history] [data-care-qa-turn]').count(),1);
   assert.match(await qa.locator('[data-care-qa-result]').innerText(),/原位置及亲鱼守护/);
   await qa.locator('[data-care-qa-result]').scrollIntoViewIfNeeded();
   await page.screenshot({path:'evals/aquarium-qa/m0-chat-first-'+width+'-2026-11-02.png',fullPage:false});
   await page.reload({waitUntil:'domcontentloaded'});
   await qa.waitFor();
   assert.match(await qa.locator('[data-care-qa-result]').innerText(),/原位置及亲鱼守护/);
   assert.deepEqual(errors,[]);
   console.log(JSON.stringify({status:'PASSED',width,stagesVisible:true,composerBelowOutput:true,
     returnedHistoryLengths:[0,2],reload:true,mode:'simulated SSE UI regression; NOT real RAG source'}));
  }finally{await page.close()}
 }
 console.log('AQUA_M0_CHAT_FIRST_UI_PASS');
}finally{await browser.close()}
