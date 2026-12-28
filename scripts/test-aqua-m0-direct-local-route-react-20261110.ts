/**
 * Real browser smoke of the ACTUAL local default Aqua route:
 * React at 3000 -> SSE 3135 -> Qwen intent-first RAG -> UI.
 * NO Playwright network interception of ask requests. NO mock provider.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
import {parseCareAnswer} from '../src/components/care/care-answer-presentation';
const id=new Date().toISOString().replace(/[-:.]/g,'').replace('T','_');
const path='evals/aquarium-qa/AQUA_DIRECT_LOCAL_3000_TO_3135_REAL_QWEN_'+id;
const questions=[
 '孔雀鱼成体怎样辨别公母？',
 '孔雀鱼拉长大便，是不是消化不良？',
 '那如果只是偶尔这样，它也照常吃食，我先留意什么？',
];
const rows:any[]=[],errors:string[]=[];
const report:any={kind:'REAL_3000_TO_3135_NO_INTERCEPTION',at:new Date().toISOString(),
  questions,rows,developerRoute:'direct',productionReleased:false,scientificApproved:false};
const save=()=>fs.writeFileSync(path+'.json',JSON.stringify(report,null,2)+'\n');
save();
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 page.on('pageerror',e=>errors.push(e.message));
 // Only block unrelated external network. This is NOT a rewrite of URLs.
 await page.route('**/*',route=>{
  const url=route.request().url();
  if(/^http:\/\/(?:127\.0\.0\.1|localhost):(?:3000|3135)\//u.test(url) ||
    url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3000/care?focus=ask',{waitUntil:'domcontentloaded',timeout:30000});
 const qa=page.locator('[data-care-qa-panel]');
 if(!await qa.count())await page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click({timeout:18000});
 await qa.waitFor({timeout:10000});
 const input=page.locator('#care-qa-question');
 const send=page.locator('[data-care-qa-composer] button[type=submit]');
 for(let i=0;i<questions.length;i++){
  const started=Date.now();
  await input.fill(questions[i]);
  const responsePromise=page.waitForResponse(resp=>resp.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'
   &&resp.request().method()==='POST',{timeout:80000});
  await send.click();
  const response=await responsePromise;
  const request=response.request();
  const body=request.postDataJSON() as {question:string;history:any[]};
   // Chromium's CDP may not retain an SSE body even after React consumes it.
   // Evidence for complete SSE is the ACTUAL React completion and citations,
   // not a second fetch or a Playwright route.fulfill mock.
   const rawSseBodyAvailable=false;  let browserWait='';
  try{
   await page.waitForFunction(({turn})=>
    document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===turn
    && !document.querySelector('[data-care-qa-progress]')
     && !!document.querySelector('[data-care-qa-result]'),{turn:i+1},{timeout:80000});  }catch(e){browserWait=String(e);}
  const current=page.locator('[data-care-qa-result]');
  const shown=await current.count()?await current.innerText():'';
  const clickable=await current.locator('a[href^="https://"]').evaluateAll(els=>
    els.map(el=>(el as HTMLAnchorElement).href));
   const issues:string[]=[];
   const provenance=await current.locator('[data-care-qa-provenance]').textContent()||'';
   const reviewedUnitIds=await current.locator('[data-care-qa-execution-summary]').textContent()||'';
   const sourceWarning=await current.locator('[data-care-qa-source-warning]').textContent()||'';
   if(response.status()!==200)issues.push('HTTP_NOT_200');
   if(request.headers().authorization)issues.push('EXPERIMENT_RECEIVED_AUTH_TOKEN');
   if(body.question!==questions[i])issues.push('QUESTION_NOT_FORWARDED');
   if(body.history?.length!==i*2)issues.push('HISTORY_NOT_0_2_4');
   if(!shown.includes('直接回答')||shown.length<35)issues.push('NO_COMPLETE_VISIBLE_REPLY');
   if(!shown.includes('实际处理过程'))issues.push('SERVER_STAGES_NOT_RENDERED');
   if(i===0&&(clickable.length!==2||!reviewedUnitIds.includes('sexIdentification')))
    issues.push('REVIEWED_RAG_PROVENANCE_NOT_VISIBLE');
   if(i>0&&(clickable.length!==0||reviewedUnitIds.trim()!==''))
    issues.push('GENERAL_QWEN_MISLABELED_REVIEWED_RAG');
   if(browserWait)issues.push('BROWSER_WAIT_FAILED');
   if(errors.some(e=>!e.includes('WebSocket closed without opened')))issues.push('PAGE_JS_ERROR');  const shot=path+'_turn_'+(i+1)+'.png';
  await page.screenshot({path:shot,fullPage:false});
   rows.push({turn:i+1,question:questions[i],durationMs:Date.now()-started,requestUrl:request.url(),
    historyLength:body.history?.length,httpStatus:response.status(),answer:shown.slice(0,1400),
    sourceWarning,reviewedUnitIds,provenance,sourceLinks:clickable,
    sseBodyReadableInCDP:rawSseBodyAvailable,
    issues,wait:browserWait,screenshot:shot,
   });
   report.status=issues.length?'FAILED_FIRST_DIVERGENCE_TURN_'+(i+1):'TURN_'+(i+1)+'_TECH_PASS';
   save();
   console.log('AQUA_REAL_DIRECT_3000_3135_TURN',JSON.stringify({
    turn:i+1,ms:Date.now()-started,history:body.history?.length,httpStatus:response.status(),
    sources:clickable.length,answer:shown.slice(0,350),issues,
    }));  if(issues.length)break;
 }
 report.pageErrors=errors;
 report.status=rows.length===3&&rows.every(r=>r.issues.length===0)
  ?'DIRECT_3000_3135_TECH_PASS_SCIENCE_HOLD':'FAILED_FIRST_DIVERGENCE';
 save();
 console.log('AQUA_REAL_DIRECT_3000_3135_END',JSON.stringify({
  status:report.status,rows:rows.length,file:path+'.json',
  errors:rows.flatMap(r=>r.issues),history:rows.map(r=>r.historyLength),
 }));
 if(report.status!=='DIRECT_3000_3135_TECH_PASS_SCIENCE_HOLD')process.exitCode=2;
}finally{await browser.close();}
