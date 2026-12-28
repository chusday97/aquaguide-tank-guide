/**
 * Real local Qwen intake + real original React CareQaPanel + live V2 RAG.
 * No canned clarification options; the ONLY assertion for science is HOLD.
 * Run against the already running loopback 3121 app.
 * Artifacts unique timestamped to avoid evidence overwrite.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';
const url='http://127.0.0.1:3121/care';
const startedAt=new Date().toISOString();
const artifact='evals/aquarium-qa/AQUA_M0_REAL_QWEN_CLARIFY_LIVE_REACT_'+startedAt.replace(/[-:.]/g,'').replace('T','_')+'.json';
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:390,height:844}});
const errors:string[]=[],requests:Array<{url:string;question:string;historyLength:number}>=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('request',request=>{
 if(!request.url().endsWith('/api/v1/aquarium-qa/ask/stream'))return;
 try{
  const body=JSON.parse(request.postData()??'{}') as {question?:string;history?:unknown[]};
  requests.push({url:request.url(),question:body.question??'',historyLength:body.history?.length??0});
 }catch{}
});
let report:Record<string,unknown>={startedAt,url,status:'TEST_STARTED',localRealQwen:true,
  scienceApproval:false,publicApiUnchanged:true};
try{
 let found=false;
 for(let attempt=1;attempt<=3;attempt++){
  const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:27000});
  if(response?.status()!==200)continue;
  try{await page.getByRole('button',{name:/Ask Aqua AI|向 Aqua AI 提问/i}).waitFor({timeout:8000});found=true;break;}catch{}
 }
 assert.ok(found,'original React Ask Aqua button not mounted');
 await page.getByRole('button',{name:/Ask Aqua AI|向 Aqua AI 提问/i}).click();
 const input=page.locator('#care-qa-question');
 await input.waitFor({timeout:15000});
 const original='我的孔雀鱼状态不太正常，怎么办？';
 await input.fill(original);
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 const modal=page.locator('[data-aqua-clarification-modal]');
 await modal.waitFor({timeout:50000});
 const prompt=await page.locator('[data-aqua-clarification-prompt]').innerText();
 const options=(await page.locator('[data-aqua-clarification-option]').allTextContents()).map(x=>x.replace(/›\s*$/g,'').trim());
 assert.ok(options.length>=2&&options.length<=4);
 assert.equal(requests.length,0,'must not call RAG before user confirms a choice');
 const chosen=options[0]!;
 await page.locator('[data-aqua-clarification-option="0"]').click();
 await page.locator('[data-care-qa-result]').waitFor({timeout:140000});
 const answer=await page.locator('[data-care-qa-result]').innerText();
 const displayQuestion=await page.locator('[data-care-qa-current-question]').innerText();
 const stages=await page.locator('[data-care-qa-executed-stage]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-care-qa-executed-stage')));
 const cited=await page.locator('[data-care-qa-evidence-status]').count()===0;
 assert.equal(requests.length,1,'one real RAG request');
 assert.ok(requests[0]!.question.startsWith(original+'；'));
 assert.ok(requests[0]!.question.includes('用户希望优先检索的方面：'+chosen));
 assert.ok(requests[0]!.question.includes('尚未报告此方面的具体异常'),'must never convert navigation selection to a confirmed symptom');
 assert.ok(options.every(option=>!/(?:或(?:者)?|还是|\/|／)/u.test(option)),'each topic button must be atomic');
 assert.ok(displayQuestion.includes(chosen));
 assert.ok(stages.includes('knowledge')&&stages.includes('answer'));
 assert.equal(errors.length,0);
 assert.ok(answer.length>60);
 report={...report,status:'REAL_BROWSER_QWEN_CLARIFICATION_AND_RAG_TECH_PASS',
  question:original,modelPrompt:prompt,modelOptions:options,chosen,
  actualRagRequest:requests[0],displayQuestion,
  answerExcerpt:answer.slice(0,900),answerChars:answer.length,
  stages,hasUnverifiedWarning:!cited,uncaughtPageErrors:errors,
  scienceApproval:false,sourceReliability:'NOT_VERIFIED',
  elapsedMs:Date.now()-new Date(startedAt).getTime()};
 console.log('AQUA_REAL_QWEN_MODAL_AND_RAG',JSON.stringify(report));
} catch(e){
 report={...report,status:'REAL_BROWSER_E2E_FAILED',error:String(e),
  uncaughtPageErrors:errors,rags:requests,elapsedMs:Date.now()-new Date(startedAt).getTime()};
 console.log('AQUA_REAL_QWEN_MODAL_AND_RAG_FAILED',JSON.stringify(report));
 throw e;
}finally{
 fs.writeFileSync(artifact,JSON.stringify(report,null,2)+'\n');
 await browser.close();
 console.log('AUDIT_FILE',artifact);
}
