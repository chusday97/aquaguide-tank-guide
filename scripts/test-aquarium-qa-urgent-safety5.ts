import assert from 'node:assert/strict';
import fs from 'node:fs';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';

// Verified public reference pages are REVIEW CANDIDATES only, not admitted
// answer grounding or independent veterinary approval.
const references={
 merck:'https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquatic-systems/environmental-diseases-of-aquatic-animals-in-aquatic-systems',
 rspca:'https://www.rspca.org.uk/adviceandwelfare/pets/fish/health',
 avs:'https://avs.nparks.gov.sg/pets/caring-for-a-pet/fish/',
};
const ask=async(question:string)=>answerAquariumQuestion({question},{
 runtimeRunner:async q=>{
  const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[]);
  return{runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,
   requiredTier:null,searchModel:null,extractionModel:null,discoveredCount:0,
   trustedCandidateCount:0,fetchedSourceCount:0,extractedItemCount:0,
   sourceFetches:[],errorCode:null}};
 },generator:async()=>{throw Error('offline')},
 knowledgeGapRecorder:async()=>undefined,
});
const cases=[
 {id:'H01',question:'鱼一直在水面张嘴喘气',
  actions:[
   {must:/先改善供氧.*过滤出水.*水面扰动/u,support:[references.merck,references.rspca],
    scope:'Persistent surface gasping: examine oxygenation and water circulation first'},
   {must:/若有测试工具.*尚不清楚的水质指标/u,support:[references.merck,references.avs],
    scope:'Supplement available water quality readings, not a prerequisite before first safe action'},
   {must:/暂不按猜测自行加药、加盐或大幅升温/u,support:[references.rspca],
    scope:'No unverified disease-specific medicine/dose or universal temperature changes'},
  ]},
 {id:'H03',question:'鱼翻肚但还活着怎么办',
  actions:[
   {must:/先确认过滤、供氧正常.*氨、亚硝酸盐和水温/u,support:[references.merck,references.rspca,references.avs],
    scope:'Persistent abnormal buoyancy needs environmental observation; not a confirmed swim-bladder diagnosis'},
   {must:/避免突然升温、加盐或自行用药.*水生动物兽医/u,support:[references.rspca,references.avs],
    scope:'Avoid speculative remedies, seek veterinary care if balance loss persists or worsens'},
  ]},
];
const rows=[];
for(const item of cases){
 const result=await ask(item.question);
 assert.equal(result.answerMode,'safe_guidance',item.id);
 assert.equal(result.risk,'high',item.id);
 assert.deepEqual(result.grounding.canonicalUnitIds,[],item.id+' must not invent KB grounding');
 assert.deepEqual(result.grounding.externalEvidenceIds,[],item.id+' must not claim external sources were retrieved');
 assert.equal(result.sources.length,0,item.id+' no fake citations');
 assert.doesNotMatch(result.answer,/确定是鱼鳔病|一定是缺氧|一定是寄生虫|必须加盐|必须升温到|按.*倍.*下药/u);
 const segment=(result.answer.split('下一步：')[1]??'').split(/追问：|补充信息：/u)[0];
 const steps=segment.split('\n').map(x=>x.trim()).filter(x=>x.startsWith('• ')).map(x=>x.slice(2));
 assert.equal(steps.length,item.actions.length,item.id+' action count changed');
 for(const [i,step] of steps.entries()){
  const rule=item.actions[i];
  assert.match(step,rule.must,item.id+' action #'+(i+1));
  rows.push({
   questionId:item.id,actionIndex:i+1,question:item.question,action:step,
   userVisibleGrounding:'none_safe_guidance',supportCandidates:rule.support,
   applicability:rule.scope,
   reviewStatus:'pending_human_claim_check',externalSourceAdmission:'not_admitted',
   scientificEntailment:'not_independently_checked',
  });
 }
}
assert.equal(rows.length,5);
for(const [q,risk,forbidden] of [
 ['鱼没有翻肚，只是活动慢怎么办','medium',/鱼出现翻肚|鱼鳔病/u],
 ['鱼没翻肚，只是游得很慢','medium',/鱼出现翻肚|鱼鳔病/u],
 ['鱼没有浮头也不喘气，只是一直躲着','medium',/鱼群浮头|立即开启大流量打氧/u],
 ['一条鱼一直在水面张嘴喘气','high',/鱼群持续呼吸困难/u],
 ['鱼没有浮头，但一直张嘴喘气','high',/已经证实缺氧|鱼群持续呼吸困难/u],
] as const){
 const result=await ask(q);
 assert.equal(result.risk,risk,'Respect affirmed or explicitly NEGATED symptoms: '+q);
 assert.doesNotMatch(result.answer,forbidden,'Do not invent a negated symptom: '+q);
 if(risk==='medium')assert.equal(result.grounding.canonicalUnitIds.some(id=>id.startsWith('care:care_09:')),false);
 if(risk==='high')assert.match(result.answer,/供氧|气泵|水面扰动/u);
}
const path='evaluation/product/aquarium-qa-urgent-safety5-local.v1.json';
fs.writeFileSync(path,JSON.stringify({
 date:'2026-11-01',kind:'urgent_safety_local_boundary_audit',
 method:'Actual offline answer service; five literal action checks, five affirmation/negation neighbors. Public literature pages are review candidates, not source-grounded response citations.',
 status:'local_safety_wording_scope_pass_professional_signoff_pending',
 rows,
},null,2)+'\n');
console.log('URGENT_SAFETY5_LOCAL_PASS 5 actual actions, 5 affirmation/negation cases; independent source entailment OPEN');
console.log('REPORT='+path);
