import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdirSync,writeFileSync } from 'node:fs';
const b=await chromium.launch({headless:true});
const p=await b.newPage({viewport:{width:390,height:844}});
const questions=[
 '我的鱼最近状态不太对劲，但还能吃东西，我先看什么？',
 '它现在经常躲在角落里，游动比以前少了，这能说明什么？',
 '还有，它呼吸看起来正常，但我昨天刚换过过滤棉，这会改变你的判断吗？',
];
const network:any[]=[];
p.on('request',r=>{
 if(r.url().includes('/aquarium-qa/ask/stream')&&r.method()==='POST'){
  const body=r.postDataJSON() as {question:string;history:any[];context:any};
  network.push({question:body.question,historyCount:body.history?.length??-1,
   history:body.history?.map((x:any)=>({role:x.role,content:x.content.slice(0,175)})),
   target:r.url()});
 }
});
const row:any[]=[];
try{
 await p.goto('http://127.0.0.1:3000/care?focus=ask',{waitUntil:'domcontentloaded',timeout:45000});
 await p.getByRole('button',{name:/^(Search symptoms|症状搜索)$/}).first().click();
 for(let i=0;i<questions.length;i++){
  const q=questions[i];
  await p.locator('#care-qa-question').fill(q);
  const started=Date.now();
  await p.locator('[data-care-qa-composer] button[type=submit]').click();
  await p.locator('[data-care-qa-result]').waitFor({state:'visible',timeout:95000});
  await p.waitForFunction(expected=>
   document.querySelectorAll('[data-care-qa-turn]').length>=expected,
   i+1,{timeout:15000});
  const cards=p.locator('[data-care-qa-turn]');
  const latest=cards.last();
  const first=await latest.locator('[data-care-answer-key-point]').innerText();
  const steps=await latest.locator('[data-care-answer-steps]').allTextContents();
  const extra=await latest.locator('[data-care-answer-optional]').allTextContents();
  const whole=await latest.innerText();
  const entry={index:i+1,question:q,elapsedMs:Date.now()-started,
   first,steps,extra,whole:whole.slice(0,1550),
   count:await cards.count(),
   overlays:await p.locator('[data-aqua-clarification-overlay]').count(),
   network:network.at(-1)};
  assert.equal(entry.count,i+1,'must wait for the newly completed turn');
  assert.equal(entry.overlays,0,'no forced clarification');
  assert.equal(network.length,i+1,'exactly one real API request per user turn');
  assert.equal(entry.network.historyCount,i*2,'real history length must grow by two');
  assert.equal((await latest.locator('[data-care-qa-user-message]').innerText()).trim(),q,
    'never accept a previous answer card as the latest turn');
  assert.ok(first.length>12);
  assert.doesNotMatch(first,/我只回答水族|当前没有拿到足够可靠的资料|还不能确认「这能说明什么」/);
  if(i===1){
   assert.match(first,/躲在角落|游动比以前少/);
   assert.ok(steps.length>0,'the second turn must advance to a useful new observation');
   assert.notDeepEqual(steps,row[0].steps,'do not repeat first-turn observation');
  }
  if(i===2){
   assert.match(first,/呼吸/);
   assert.match(first,/过滤棉/,'the latest new fact must replace stale first-turn facts');
   assert.ok(steps.length>0);
   assert.notDeepEqual(steps,row[1].steps,'the third turn must update the observation');
  }
  row.push(entry);
  console.log('AQUA_MAIN_MULTITURN_REAL',JSON.stringify(entry).slice(0,2300));
 }
 mkdirSync('evals/aquarium-qa',{recursive:true});
 const screenshot='evals/aquarium-qa/AQUA_MAIN_3000_MULTITURN_REAL_QWEN_20261110.png';
 await p.screenshot({path:screenshot,fullPage:true});
 const out='evals/aquarium-qa/AQUA_MAIN_3000_MULTITURN_VERIFIED_20261110.json';
 writeFileSync(out,JSON.stringify({at:new Date().toISOString(),rows:row,
  network,screenshot,pass:true,
  scope:'history transport, relevant new observations, no old-card result; NOT scientific expert approval',
  scienceSignoff:false},null,2));
 console.log('AQUA_MAIN_MULTITURN_CONTEXT_UX_PASS',out);
}finally{await b.close();}
