import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:390,height:850}});
const previous='我的鱼最近游得比以前慢，但还能吃，先看什么？';
const priorAnswer={
 answer:'结论：先看游动状态。还不能确定病因。',
 answerMode:null,risk:'low',requiresClarification:false,
 mentionedSpeciesIds:[],suggestedActions:[],sources:[],
 grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
};
await page.addInitScript(({previous,priorAnswer})=>{
 const previousTurn={question:previous,displayQuestion:previous,
  historyQuestion:previous,response:priorAnswer};
 localStorage.setItem('aquaguide:care-qa:persisted-conversation:v2',
  JSON.stringify([previousTurn]));
},{previous,priorAnswer});
const network:any[]=[];
page.on('request',r=>{
 if(r.url().includes('/aquarium-qa/ask/stream'))network.push({
  url:r.url(),body:r.postDataJSON(),
 });
});
try{
 await page.goto('http://127.0.0.1:3000/care?focus=ask',{waitUntil:'domcontentloaded'});
 await page.getByRole('button',{name:/^(Search symptoms|症状搜索)$/}).first().click();
 assert.equal(await page.locator('[data-care-qa-turn]').count(),1);
 const question='顺便问一下，明天买自行车要注意什么？';
 await page.locator('#care-qa-question').fill(question);
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-turn]').length===2,null,{timeout:30000});
 const turn=page.locator('[data-care-qa-turn]').last();
 const answer=await turn.locator('[data-care-answer-key-point]').innerText();
 const shown=await turn.locator('[data-care-qa-user-message]').innerText();
 assert.equal(shown,question);
 assert.match(answer,/非水族|水族养护|其他话题/);
 assert.doesNotMatch(answer,/游动状态|浮头|鱼在水面/);
 assert.equal(network.at(-1)?.body?.history?.length,2);
 assert.equal(await page.locator('[data-aqua-clarification-overlay]').count(),0);
 const report={
  at:new Date().toISOString(),question,answer,
  priorTurnWasPreserved:true,historyLength:network.at(-1).body.history.length,
  noFishBackgroundLeak:true,api:network.at(-1).url,
 };
 writeFileSync('evals/aquarium-qa/AQUA_MAIN_3000_ISOLATED_TOPIC_SWITCH_REAL_20261110.json',
  JSON.stringify(report,null,2));
 console.log('ISOLATED_TOPIC_SWITCH_REAL_PASS',JSON.stringify(report));
}finally{await browser.close();}
