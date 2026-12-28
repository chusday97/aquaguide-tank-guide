/** Aqua M0: actual existing React CareQaPanel, dual-width archived REAL Qwen
 * answers for two additional 3-turn cohorts. This tests presentation and
 * context serialization only; NOT live model provider or clinical content.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import type {AquaV2ShadowInput,AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';

const root='evals/aquarium-qa/';
const files=[
 'AQUA_M0_THREE_ARM_G2_REAL_20261108_142218435Z.json',
 'AQUA_M0_THREE_ARM_G3_REAL_20261108_142357054Z.json',
];
const groups=files.map(file=>{
 const source=JSON.parse(fs.readFileSync(root+file,'utf8'));
 assert.equal(source.status,'EXPLORATORY_THREE_ARM_THREE_TURNS_COMPLETE_CONTENT_HOLD');
 const turns=source.rows.filter((row:{arm:string})=>row.arm==='v2');
 assert.equal(turns.length,3);
 return {groupId:source.groupId,turns,file};
});
const prefix=root+'AQUA_M0_ADDITIONAL_COHORTS_REAL_QWEN_REACT_REPLAY_'+new Date().toISOString().replace(/[-:.]/gu,'').replace('T','_');
const published:Array<{type:string;data:unknown}>=[];
const runner=async function*(input:AquaV2ShadowInput):AsyncIterable<AquaV2ShadowEvent>{
 const match=groups.flatMap(g=>g.turns.map((row:any)=>({...row,groupId:g.groupId})))
  .find(row=>row.question===input.question);
 if(!match)throw Error('QUESTION_NOT_IN_FROZEN_REAL_PROVIDER_ARCHIVE');
 yield {type:'stage',stage:'retrieving',detail:'本地归档的真实 Qwen 答案回放，非新的模型请求'};
 yield {type:'stage',stage:'generating',detail:'渲染真实归档答案'};
 for(let i=0;i<match.finalAnswer.length;i+=70)yield {type:'token',text:match.finalAnswer.slice(i,i+70)};
 yield {type:'stage',stage:'completed'};
 yield {type:'result',text:match.finalAnswer,mode:'general_unverified',
  citedSourceIds:match.citations,provisionalGuideIds:[]};
};
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,runner,onLegacyEventForTesting:(type,data)=>published.push({type,data}),
});
const server=preview.app.listen(0,'127.0.0.1');
await new Promise<void>(resolve=>server.once('listening',resolve));
const address=server.address();assert.ok(address&&typeof address!=='string');
const origin='http://127.0.0.1:'+address.port;
const browser=await chromium.launch({headless:true});
const runs:unknown[]=[];const errors:string[]=[];
try{
 for(const group of groups){
  for(const width of [390,1280]){
   const page=await browser.newPage({viewport:{width,height:width===390?844:820}});
   const requests:Array<{question:string;history:unknown[]}>=[],turns=[];
   page.on('pageerror',e=>errors.push(group.groupId+':'+width+':'+e.message));
   page.on('request',req=>{
    if(req.url().endsWith('/api/v1/aquarium-qa/ask/stream'))requests.push(req.postDataJSON());
   });
   await page.route('**/*',route=>{
    const url=route.request().url();
    return url.startsWith(origin+'/')||url.startsWith('data:')||url.startsWith('blob:')
     ?route.continue():route.abort('blockedbyclient');
   });
   try{
    await page.goto(origin+'/care',{waitUntil:'domcontentloaded',timeout:30000});
    await page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click({timeout:30000});
    await page.locator('[data-care-qa-panel]').waitFor({timeout:15000});
    const composer=page.locator('#care-qa-question');
    for(let i=0;i<3;i++){
     const source=group.turns[i];
     const prev=published.filter(x=>x.type==='result').length;
     await composer.fill(source.question);
     await page.locator('[data-care-qa-composer] button[type=submit]').click();
     await page.waitForFunction(index=>{
      return document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===index
       &&!!document.querySelector('[data-care-qa-result]')
       &&!document.querySelector('[data-care-qa-progress]');
     },i,{timeout:25000});
     assert.equal(published.filter(x=>x.type==='result').length,prev+1);
     assert.equal(requests[i]?.question,source.question);
     assert.equal(requests[i]?.history.length,i*2);
     const visible=await page.locator('[data-care-qa-result]').innerText();
     assert.ok(visible.length>42,'visible answer should not be collapsed to empty');
     turns.push({turn:i+1,history:requests[i]?.history.length,
      archivedAnswerChars:source.finalAnswer.length,visibleChars:visible.length,
      visibleAnswer:visible});
    }
    const screenshot=prefix+'_'+group.groupId+'_'+width+'.png';
    await page.screenshot({path:screenshot,fullPage:false});
    runs.push({groupId:group.groupId,width,turns,screenshot});
    console.log('AQUA_3TURN_REACT_ARCHIVED_REAL_QWEN',JSON.stringify({
     group:group.groupId,width,histories:turns.map(x=>x.history),
     visibleChars:turns.map(x=>x.visibleChars),screenshot,
    }));
   }finally{await page.close();}
  }
 }
 assert.deepEqual(errors,[]);
 const result={status:'REAL_MODEL_ARCHIVED_REACT_390_1280_REPLAY_TECH_PASS_NOT_SCIENCE',
  sourceFiles:files,sourceModel:'qwen3.5:9b',modelCallsAdded:0,
  groups:groups.map(g=>g.groupId),runs,errors,
  scope:'Existing React UI + real archived Qwen answers, no live model/retrieval in replay',
  clinicalReview:false,independentBlind:false,parentM0:'FAILED',production:'BLOCKED'};
 fs.writeFileSync(prefix+'.json',JSON.stringify(result,null,2)+'\n');
 console.log('AQUA_DUAL_GROUP_DUAL_WIDTH_REPLAY_END',JSON.stringify({
  status:result.status,sessions:runs.length,turns:runs.length*3,
  modelCalls:0,out:prefix+'.json',
 }));
}catch(error){
 fs.writeFileSync(prefix+'.json',JSON.stringify({status:'FAIL',error:String(error),runs,errors},null,2)+'\n');
 throw error;
}finally{
 await browser.close();server.closeAllConnections();
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await preview.close();
}
