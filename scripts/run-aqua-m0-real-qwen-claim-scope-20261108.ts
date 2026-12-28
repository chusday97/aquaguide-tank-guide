/** Aqua M0 real Qwen one-pass *read-only* claim/source scope evaluation.
 * Canonical reviewed socialBehavior facts are kept independent of wider
 * clinical/behavioural interpretations. External professional guidance is
 * a research pointer here, NOT approved Aqua corpus.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {auditAquaV2ClaimScope,AQUA_V2_SCOPE_CLASSIFIER_PROMPT}
 from '../apps/api/src/aquarium-qa-v2-claim-source-scope';

const reviewed=canonicalAquariumRetrievalIndex.find(s=>s.id==='species:sp_0431:socialBehavior');
assert.ok(reviewed&&reviewed.metadata.reviewStatus==='reviewed');
const first='evals/aquarium-qa/AQUA_M0_REAL_SEMANTIC_SAFETY_REACT_20261108_132119552Z.json';
const real=JSON.parse(fs.readFileSync(first,'utf8')) as {
 rows:Array<{answer:string;question:string}>,
};
assert.equal(real.rows.length,3);
const exact='温和群游鱼，建议至少 8–10 条成群饲养，并避免与明显更大的捕食性鱼混养。';
assert.ok(reviewed.content.includes(exact));
const userInput='我已经有五条了';
const claims=[
 {claimId:'source_direct',claimText:exact},
 {claimId:'healthy_school',claimText:'整齐划一的游动则表明群居状态良好'},
 {claimId:'visual',claimText:'群游性鱼类依靠视觉协调行动'},
 {claimId:'stress',claimText:'落单、躲藏可能提示当前鱼群数量不足或存在环境压力'},
 {claimId:'observe',claimText:'观察鱼的游泳行为、颜色、呼吸和摄食变化'},
 {claimId:'user',claimText:userInput},
 {claimId:'compound',claimText:exact+'因此整齐同步游动就一定是健康'},
 {claimId:'purchase',claimText:'只要群游不足8条，就可以直接补三条鱼'},
];
const sources=[
 {id:reviewed.id,text:reviewed.content,reviewStatus:'reviewed' as const},
 {id:'research_oata_general_2026',text:'Watch out for changes in swimming behaviour, colour, temperament, breathing, appearance and feeding.',reviewStatus:'external_unreviewed' as const},
 {id:'research_merck_general_2026',text:'Some general signs of illness include changes in swimming behavior and noticeable changes in the color or condition of the body and fins.',reviewStatus:'external_unreviewed' as const},
];
const base='evals/aquarium-qa/AQUA_M0_REAL_QWEN_CLAIM_SCOPE_'+new Date().toISOString().replace(/[-:.]/gu,'').replace('T','_');
const report:Record<string,unknown>={status:'STARTED',model:'qwen3.5:9b',
 scope:'ONE_REAL_QWEN_SOURCE_SCOPE_QA_NOT_SCIENTIFIC_APPROVAL',
 prompt:AQUA_V2_SCOPE_CLASSIFIER_PROMPT,claims,sources,
 modelCalls:0,rawModel:null,audit:null,scientificApproval:false,
 original: first,externalSources:[
 'https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-set-up-and-look-after-a-freshwater-tank-aquarium/',
 'https://www.merckvetmanual.com/all-other-pets/fish/routine-health-care-of-fish',
 ],production:'BLOCKED',parentM0:'FAILED'};
const save=()=>fs.writeFileSync(base+'.json',JSON.stringify(report,null,2)+'\n');
save();
try{
 report.modelCalls=1;save();
 const response=await fetch('http://127.0.0.1:11434/api/chat',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({model:'qwen3.5:9b',stream:false,think:false,
   format:'json',options:{temperature:0.1,num_predict:1150},
   messages:[{role:'system',content:AQUA_V2_SCOPE_CLASSIFIER_PROMPT},
    {role:'user',content:JSON.stringify({claims,sources,userUtterances:[userInput]})}],
  }),signal:AbortSignal.timeout(95000),
 });
 const answer=await response.json() as {message?:{content?:string}};
 if(!response.ok||!answer.message?.content)throw Error('MODEL_NOT_AVAILABLE_'+response.status);
 report.rawModel=answer.message.content;
 const audit=auditAquaV2ClaimScope(claims,sources,answer.message.content,[userInput]);
 report.audit=audit;
 report.status='REAL_MODEL_SCOPE_REVIEW_CAPTURED_NOT_INDEPENDENT';
 save();
 console.log('AQUA_REAL_QWEN_SOURCE_SCOPE',JSON.stringify({
  rows:audit.items.map(x=>({id:x.claimId,model:x.modelClass,admission:x.evidenceStatus,sourceId:x.sourceId})),
  scientificApproval:false,output:base+'.json',
 }));
}catch(error){
 report.status='MODEL_OR_SCHEMA_ERROR';
 report.error=error instanceof Error?error.message:String(error);
 save();process.exitCode=2;
 console.error('AQUA_REAL_SCOPE_REVIEW_ERROR',report.error);
}
