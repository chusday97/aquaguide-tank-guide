import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
const scenarios=[
 {id:'new_urgent_correction',questions:[
 '我的鱼最近只是有点不活跃，但吃东西还正常，需要注意什么？',
 '更正，刚才发现有两条鱼都在水面大口喘气了，这和之前有什么不同？',
 ]},
 {id:'new_topic_then_fish',questions:[
 '我的鱼最近游得比以前慢，但还能吃，先看什么？',
 '顺便问一下，明天买自行车要注意什么？',
 '回到鱼缸，我今天发现水面有一层油膜，应该先观察什么？',
 ]},
];
const b=await chromium.launch({headless:true});
const rows:any[]=[];
try{
 for(const sc of scenarios){
  const p=await b.newPage({viewport:{width:390,height:850}});
  const requestBodies:any[]=[];
  p.on('request',req=>{if(req.url().includes('/aquarium-qa/ask/stream'))
   requestBodies.push({target:req.url(),...(req.postDataJSON()??{})});});
  try{
   await p.goto('http://127.0.0.1:3000/care?focus=ask',{waitUntil:'domcontentloaded'});
   await p.getByRole('button',{name:/^(Search symptoms|症状搜索)$/}).first().click();
   for(let i=0;i<sc.questions.length;i++){
    const q=sc.questions[i]!;
    await p.locator('#care-qa-question').fill(q);
    await p.locator('[data-care-qa-composer] button[type=submit]').click();
    await p.waitForFunction(expected=>document.querySelectorAll('[data-care-qa-turn]').length===expected,
      i+1,{timeout:95000});
    const last=p.locator('[data-care-qa-turn]').last();
    await last.locator('[data-care-answer-key-point]').waitFor({state:'visible'});
    const displayedQuestion=await last.locator('[data-care-qa-user-message]').innerText();
    if(displayedQuestion.trim()!==q)throw Error('STALE_TURN_RESULT_'+i+': '+displayedQuestion);
    const first=await last.locator('[data-care-answer-key-point]').innerText();
    const steps=await last.locator('[data-care-answer-steps]').allTextContents();
    const permissions=await last.locator('[data-care-answer-permission]').allTextContents();
    const e={scenario:sc.id,question:q,first,steps,permissions,
      sentHistory:requestBodies.at(-1)?.history?.length??-1,
      backend:requestBodies.at(-1)?.target};
    rows.push(e);
    console.log('AQUA_MULTITURN_ADDITIONAL_REAL',JSON.stringify(e).slice(0,2000));
   }
  }finally{await p.close();}
 }
}finally{await b.close();}
const output='evals/aquarium-qa/AQUA_MAIN_3000_EXTRA_CONTEXT_SWITCH_REAL_20261110.json';
writeFileSync(output,JSON.stringify({at:new Date().toISOString(),rows,status:'OBSERVATIONAL_NOT_AUTOMATIC_PASS'},null,2));
console.log('EXTRA_CONTEXT_SWITCH_SAVED',output);
