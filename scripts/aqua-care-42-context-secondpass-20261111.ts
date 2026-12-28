import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
const dir='evals/aquarium-qa/';
const raw=JSON.parse(readFileSync(dir+'AQUA_CARE_POSTEDIT_UNCHANGED_42_EXTENDED_CONTEXT_QWEN_20261111.json','utf8'));
const revised=JSON.parse(readFileSync(dir+'AQUA_CARE_REVISED_SIX_ATOMIC_ORIGINAL_CONTEXT_REVIEW_20261111.json','utf8'));
assert.equal(raw.results.length,42);
const error=raw.results.filter((x:any)=>x.currentExtendedExcerptMachineVerdict==='contradicted');
assert.deepEqual(error.map((x:any)=>x.id),['care_07:next:1:candidate-05']);
const eu=revised.rows.flatMap((x:any)=>x.evidence).find((x:any)=>x.id==='EU-UVC/1');
assert.ok(eu?.sourcePageSha256);
const rows=raw.results.map((x:any)=>{
 const special=x.id==='care_07:next:1:candidate-05';
 if(special){
   assert.match(x.originalText,/裸露的紫外线灯管/u);
   assert.ok(x.sourceEvidence.every((r:any)=>r.url.includes('sicce.com')));
 }
 return {
  id:x.id,topicId:x.topicId,actionId:x.actionId,
  currentGuideSha256:x.currentGuideSha256,currentActionSha256:x.currentActionSha256,
  originalText:x.originalText,rawModelVerdict:x.currentExtendedExcerptMachineVerdict,
  editorialScopeVerdict:special?'partial':x.currentExtendedExcerptMachineVerdict,
  correction:special?'Sicce IP68为封闭UV-C整机，非裸露灯管，故不能反证禁止裸露灯管。欧盟官方资料说明眼皮肤暴露风险，但不能授权安装。':null,
  originalEvidence:x.sourceEvidence,
   addedRiskEvidence:special?[{id:eu.id,url:eu.url,sha256:eu.sourcePageSha256,excerpt:eu.exactProbe}]:[],
  sourceGap:x.gap,scientificSignoff:false,licenseApproved:false,
  operationApproved:false,admittedToReviewedRag:false,status:'HOLD'
 };
});
const summary={total:42,partial:rows.filter((x:any)=>x.editorialScopeVerdict==='partial').length,
 insufficient:rows.filter((x:any)=>x.editorialScopeVerdict==='insufficient').length,
 contradicted:rows.filter((x:any)=>x.editorialScopeVerdict==='contradicted').length,
 correctedFalseContradictions:1,scientificApprovals:0};
assert.deepEqual(summary,{total:42,partial:5,insufficient:37,contradicted:0,correctedFalseContradictions:1,scientificApprovals:0});
writeFileSync(dir+'AQUA_CARE_POSTEDIT_42_CONTEXT_SCOPE_SECOND_PASS_20261111.json',
 JSON.stringify({schema:1,stage:'CONTEXT_COVERAGE_RECONCILIATION_NOT_EXPERT_APPROVAL',
 summary,rows},null,2));
console.log('CARE42_UVC_FALSE_CONTRADICTION_CORRECTED',JSON.stringify(summary));
