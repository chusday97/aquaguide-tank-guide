/**
 * Aqua M0 LOCAL-ONLY live source-provenance admission QA.
 * Observes genuine Qwen final answer units, not prepared answers, and never
 * treats an uncited proposition as expert-approved or source-extractible.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createAquaV2LocalOllamaRunner} from './aqua-v2-local-ollama-runner';
import type {AquaV2AnswerEvidenceAudit} from '../apps/api/src/aquarium-qa-v2-answer-evidence-audit';
const cases=[
 {id:'guppy_behavior',question:'我的孔雀鱼最近一直躲在鱼缸角落，喂食会出来，可能是什么原因？我还没有水质数据，应该先排查什么？'},
 {id:'guppy_known_environment',question:'孔雀鱼在已审核的物种资料里，水温和pH范围分别是多少？'},
] as const;
const rows=[];
for(const c of cases){
 let observed:AquaV2AnswerEvidenceAudit|undefined;
 const callKinds:string[]=[];
 const runner=createAquaV2LocalOllamaRunner({
  maxModelCalls:6,onFinalEvidenceAudit:audit=>{observed=audit;},
  onCall:call=>{if(call.phase==='completed')callKinds.push(call.kind)},
 });
 const start=Date.now(),events=[];
 for await(const event of runner.runner({question:c.question,history:[]})){
  if(event.type==='result'||event.type==='sources'||event.type==='stage')events.push(event);
 }
 const result=events.find(event=>event.type==='result');
 assert.ok(result&&result.type==='result','every real Qwen call must end in a result');
 assert.ok(observed,'local adapter must deliver the ORIGINAL final evidence ledger');
 assert.equal(observed.units.map(u=>u.text).join(''),result.text,
  'provenance must inspect the actual user-visible answer AFTER all output gates');
 assert.equal(observed.scientificApproval,false);
 assert.ok(observed.units.every(u=>u.scientificApproval===false&&u.executionAuthority==='not_granted'));
 const row={id:c.id,question:c.question,elapsedMs:Date.now()-start,
  providerCalls:runner.getModelCalls(),callKinds,answer:result.text,
  citableSourceIds:result.citedSourceIds,exactExcerptUnits:observed.exactSourceExcerptCount,
  unverifiedUnits:observed.unverifiedOutputCount,
  unitAudit:observed.units.map((u,i)=>({
   unitIndex:i+1,claim:u.text,status:u.status,
   citedSourceIds:u.citedSourceIds,sourceBoundIds:u.sourceBoundIds,
   scientificApproval:false,actionAuthority:false,
  })),
  modelValidation:'NOT_INDEPENDENT_EXPERT_REVIEW',
  productionEligible:false,
 };
 rows.push(row);
 console.log('AQUA_LIVE_CLAIM_PROVENANCE',JSON.stringify({id:row.id,providerCalls:row.providerCalls,elapsedMs:row.elapsedMs,citableSourceIds:row.citableSourceIds,exactExcerptUnits:row.exactExcerptUnits,unverifiedUnits:row.unverifiedUnits,unitCount:row.unitAudit.length,uncitedExcerpts:row.unitAudit.filter(x=>x.status==='unverified_output').slice(0,9)},null,2));
}
const file='evals/aquarium-qa/AQUA_M0_LIVE_QWEN_CLAIM_PROVENANCE_'+new Date().toISOString().replace(/[-:.]/g,'')+'.json';
fs.writeFileSync(file,JSON.stringify({schemaVersion:1,rows,scienceApproval:false,communityBlindQualified:0,independentReviewerSigned:0,releaseEligible:false},null,2)+'\n');
console.log('AQUA_M0_LIVE_QWEN_PROVENANCE_LOCAL_TECH_PASS',JSON.stringify({file,cases:rows.length,modelCalls:rows.reduce((a,r)=>a+r.providerCalls,0),unverifiedUnits:rows.reduce((a,r)=>a+r.unverifiedUnits,0),releaseEligible:false}));
