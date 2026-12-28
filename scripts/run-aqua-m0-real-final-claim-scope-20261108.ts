/** Fresh local model -> isolated V2 post-gates -> audited final claims.
 * Two NEW authored questions are exploratory engineering QA, not independently
 * reviewed social/community blinds or veterinary approvals.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createAquaV2LocalOllamaRunner} from './aqua-v2-local-ollama-runner';
import type {AquaV2FinalClaimReview} from '../apps/api/src/aquarium-qa-v2-final-claim-scope-review';
const questions=[
 '孔雀鱼贴着缸底不太游，但还能吃食，能凭这些判断水质安全或者已经生病吗？',
 '我的红绿灯鱼一直成群游动，单凭队形整齐能说明它们肯定健康吗？',
] as const;
const name='evals/aquarium-qa/AQUA_M0_REAL_FINAL_CLAIM_SCOPE_LIVE_'+new Date().toISOString().replace(/[-:.]/gu,'').replace('T','_');
const report:{status:string;model:string;modelCalls:number;rows:unknown[];errors:string[];scientificApproval:false}={
 status:'STARTED',model:'qwen3.5:9b',modelCalls:0,rows:[],errors:[],scientificApproval:false,
};
const store=()=>fs.writeFileSync(name+'.json',JSON.stringify(report,null,2)+'\n');
store();
const reviews:AquaV2FinalClaimReview[]=[];
const calls=[];
const local=createAquaV2LocalOllamaRunner({
 model:report.model,maxModelCalls:12,answerTokenLimit:570,perCallTimeoutMs:80000,
 enableFinalClaimScopeAuditPilot:true,
 onCall:c=>{
  calls.push(c);
  if(c.phase==='started')report.modelCalls++;
  fs.appendFileSync(name+'.trace.jsonl',JSON.stringify({kind:'provider',call:c})+'\n');store();
 },
 onFinalClaimScopeReview:r=>reviews.push(r),
});
for(const question of questions){
 const before=reviews.length;
 const events=[];
 try{
  for await(const event of local.runner({question})){
   events.push(event);
   fs.appendFileSync(name+'.trace.jsonl',JSON.stringify({kind:'event',question,event})+'\n');
  }
  const output=events.find(e=>e.type==='result');
  const errors=events.filter(e=>e.type==='error');
  if(!output||output.type!=='result')throw Error('NO_FINAL_RESULT_'+JSON.stringify(errors));
  const review=reviews.at(-1);
  assert.equal(reviews.length,before+1,'one final claim review per completed answer');
  assert.ok(review);
  assert.equal(review.finalText,output.text,'audit must inspect exactly the user-visible final answer');
  assert.equal(events.filter(e=>e.type==='token').map(e=>e.text).join(''),output.text);
  assert.ok(review.items.length>0);
  assert.equal(review.sourcePromotions,0);
  assert.equal(review.actionPermissionGranted,false);
  assert.equal(review.scientificApproval,false);
  report.rows.push({question,answer:output.text,mode:output.mode,
   citedSourceIds:output.citedSourceIds,review,
   modelOpinionCoverage:review.rawModelClassificationAccepted,
   engineeringAccepted:true,scientificApproval:false});
  store();
  console.log('AQUA_REAL_FINAL_CLAIM_SCOPE',JSON.stringify({
   question,answer:output.text.slice(0,390),cites:output.citedSourceIds,
   claims:review.items.length,unverified:review.numberOfUnverifiedStatements,
   citationIssues:review.numberOfCitedUnverifiedClaims,
   modelOpinionCoverage:review.rawModelClassificationAccepted,
  }));
 }catch(error){
  report.errors.push(question+': '+String(error));
  report.rows.push({question,events});
  store();
 }
}
report.status=report.errors.length?'LOCAL_CLAIM_SCOPE_END_TO_END_RED':
 'LOCAL_CLAIM_SCOPE_END_TO_END_TECH_PASS_SCIENCE_HOLD';
store();
console.log('AQUA_M0_REAL_FINAL_CLAIM_SCOPE_END',JSON.stringify({
 status:report.status,modelCalls:report.modelCalls,rows:report.rows.length,
 errors:report.errors,file:name+'.json',parentM0:'FAILED',
}));
if(report.errors.length)process.exitCode=2;
