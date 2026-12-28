import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';

const b=await chromium.launch({headless:true});
const p=await b.newPage({viewport:{width:390,height:850}});
const previous='我的鱼最近只是有点不活跃，但吃东西还正常，需要注意什么？';
const question='更正，刚才发现有两条鱼都在水面大口喘气了，这和之前有什么不同？';
const previousAnswer={
 answer:'结论：先看游动变化，暂时无法确定病因。',
 answerMode:null,risk:'low',requiresClarification:false,
 mentionedSpeciesIds:[],suggestedActions:[],sources:[],
 grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
};
await p.addInitScript(({previous,previousAnswer})=>{
 localStorage.setItem('aquaguide:care-qa:persisted-conversation:v2',JSON.stringify([{
  question:previous,displayQuestion:previous,historyQuestion:previous,
  response:previousAnswer,
 }]));
},{previous,previousAnswer});
const network:any[]=[];
p.on('request',r=>{
 if(r.url().includes('/aquarium-qa/ask/stream')){
  network.push({url:r.url(),request:r.postDataJSON()});
 }
});
let responseStatus:number|null=null;
p.on('response',r=>{if(r.url().includes('/aquarium-qa/ask/stream'))responseStatus=r.status();});
try{
 await p.goto('http://127.0.0.1:3000/care?focus=ask',{waitUntil:'domcontentloaded',timeout:45000});
 await p.getByRole('button',{name:/^(Search symptoms|症状搜索)$/}).first().click();
 assert.equal(await p.locator('[data-care-qa-turn]').count(),1);
 const started=Date.now();
 await p.locator('#care-qa-question').fill(question);
 await p.locator('[data-care-qa-composer] button[type=submit]').click();
 await p.waitForFunction(()=>document.querySelectorAll('[data-care-qa-turn]').length===2,null,{timeout:90000});
 const turn=p.locator('[data-care-qa-turn]').last();
 assert.equal((await turn.locator('[data-care-qa-user-message]').innerText()).trim(),question);
 const first=await turn.locator('[data-care-answer-key-point]').innerText();
 const actions=await turn.locator('[data-care-answer-steps]').innerText();
 const reasons=await turn.locator('[data-care-answer-reasons]').allTextContents();
 const sources=await turn.locator('[data-care-qa-cited-sources] a[href]').evaluateAll(links=>
  links.map(x=>(x as HTMLAnchorElement).href));
 const stages=await turn.locator('[data-care-qa-real-stage]').allTextContents();
 const elapsedMs=Date.now()-started;
 assert.equal(responseStatus,200);
 assert.equal(network.length,1);
 assert.equal(network[0].request.history.length,2);
 assert.match(first,/水面|浮头|喘气|供氧/);
 assert.match(actions,/供氧|增氧|过滤|检测/);
 assert.match(actions,/设备及插座干燥|漏电|进水风险/);
 assert.ok(sources.some((url:string)=>url.includes('rspca.org.uk')));
 assert.ok(sources.some((url:string)=>url.includes('pubmed.ncbi.nlm.nih.gov')));
 assert.equal(await p.locator('[data-aqua-clarification-overlay]').count(),0);
 assert.equal(await p.locator('[role=alert]').count(),0);
 assert.ok(elapsedMs<90000);
 const screenshot='evals/aquarium-qa/AQUA_MAIN_3000_URGENT_CORRECTION_REAL_20261110.png';
 await p.screenshot({path:screenshot,fullPage:true});
 const row={at:new Date().toISOString(),previous,question,elapsedMs,
  first,actions,reasons,sources,stages,
  network:network.map(x=>({target:x.url,history:x.request.history.length})),
  responseStatus,screenshot,scienceExpertSigned:false,pass:true};
 const path='evals/aquarium-qa/AQUA_MAIN_3000_URGENT_CORRECTION_REAL_20261110.json';
 writeFileSync(path,JSON.stringify(row,null,2));
 console.log('AQUA_MAIN_3000_URGENT_CORRECTION_REAL_PASS',JSON.stringify(row).slice(0,2800));
}finally{await b.close();}
