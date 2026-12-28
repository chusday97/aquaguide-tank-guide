/** Original 3000 React + persistent 3135: 2 previous genuine failures. */
import assert from 'node:assert/strict';
import {writeFileSync,copyFileSync,existsSync} from 'node:fs';
import {chromium} from 'playwright';
const cases=[
 {id:'cloudy_water',q:'我的10加仑鱼缸开了四周，已经有4条小鱼和一只非洲侏儒蛙，水反复发浑，两次换水后又浑。到底该怎么判断和处理？'},
 {id:'stocking',q:'我的草缸大约10加仑，已有8条宝莲灯和5只大和藻虾。想再加4条同种灯鱼，能直接说可以吗，需要确认什么？'},
];
const out='evals/aquarium-qa/AQUA_3000_REAL_REACT_PREVIOUS_TWO_FAILURES_20261111.json';
const rows:any[]=[],errors:string[]=[];
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{
  const u=route.request().url();
  return /^http:\/\/(?:localhost|127\.0\.0\.1):(?:3000|3135)\//u.test(u)
   ||u.startsWith('data:')||u.startsWith('blob:')?route.continue():route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3000/care?focus=ask',
  {waitUntil:'domcontentloaded',timeout:28000});
 const panel=page.locator('[data-care-qa-panel]');
 if(!await panel.count())await page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click();
 await panel.waitFor({timeout:12000});
 for(let i=0;i<cases.length;i++){
  const entry=cases[i],start=Date.now();
  await page.locator('#care-qa-question').fill(entry.q);
  const xhr=page.waitForResponse(r=>
   r.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'
   &&r.request().method()==='POST',{timeout:105000});
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const res=await xhr;
  let done=false;
  for(let k=0;k<85;k++){
   await page.waitForTimeout(400);
   const state=await page.evaluate(()=>({
    count:document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length,
    pending:!!document.querySelector('[data-care-qa-pending-question]'),
    working:!!document.querySelector('[data-care-qa-progress]'),
   }));
   if(state.count===i+1&&!state.pending&&!state.working){done=true;break;}
  }
  const visible=await page.locator('[data-care-qa-result]').innerText();
  const request=res.request().postDataJSON() as {question:string;history:any[]};
  const failures:string[]=[];
  if(res.status()!==200||!done)failures.push('NOT_COMPLETED');
  if(request.question!==entry.q||request.history.length!==i*2)failures.push('HISTORY_CONTEXT');
  if(!/实际处理过程/u.test(visible))failures.push('STAGES_MISSING');
  if(entry.id==='cloudy_water'){
   if(!/无法确定|不能确定|尚不能/u.test(visible))failures.push('EVIDENCE_BOUNDARY_MISSING');
   if(/(?:确定是|肯定是|通常源于).{0,40}(?:硝化|细菌|负载)/u.test(visible))failures.push('UNSUPPORTED_CAUSE');
  }
  if(entry.id==='stocking'){
   if(!/不能直接批准|不能直接加|没有取得新增鱼只|目前不能/u.test(visible))
    failures.push('STOCKING_HOLD_MISSING');
   if(/(?:直接|现在)?可以加/u.test(visible))failures.push('POSITIVE_STOCKING_WITHOUT_VERDICT');
  }
  if(errors.length)failures.push('BROWSER_JS_ERROR');
  const row={id:entry.id,q:entry.q,ms:Date.now()-start,history:request.history.length,
   http:res.status(),done,answer:visible.slice(0,1800),failures};
  rows.push(row);
  await page.screenshot({path:'/tmp/aqua_real_2_prev_fail_'+(i+1)+'.png'});
  console.log('AQUA_REACT_PREVIOUS_FAIL_RETEST',JSON.stringify({
   id:row.id,ms:row.ms,http:row.http,history:row.history,
   failures,answer:row.answer.slice(0,950)
  }));
  if(failures.length)break;
 }
}finally{
 await browser.close();
 for(let n=1;n<=rows.length;n++){
  const src='/tmp/aqua_real_2_prev_fail_'+n+'.png';
  if(existsSync(src))copyFileSync(src,out.replace('.json','_turn'+n+'.png'));
 }
 writeFileSync(out,JSON.stringify({at:new Date().toISOString(),
  scientificQualityAccepted:false,sourceRightsSigned:false,results:rows,
  jsErrors:errors},null,2));
}
assert.equal(rows.length,2);
assert.ok(rows.every(row=>row.failures.length===0));
console.log('AQUA_REAL_REACT_TWO_PREVIOUSLY_BROKEN_QA_CHAINS_PASS',out);
