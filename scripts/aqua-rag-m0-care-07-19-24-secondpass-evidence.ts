/**
 * Second-pass editorial evidence coverage reconciliation. Not a science
 * approval; only downgrades overclaimed machine scores and records why.
 */
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const root='evals/aquarium-qa/';
const raw=JSON.parse(readFileSync(root+'AQUA_CARE_07_19_24_SHORTQUOTE_MACHINE_TRIAGE_20261111.json','utf8'));
const corrections:Record<string,{corrected:'partial'|'insufficient';missingEvidence:string}>={
 'care_07:immediate:2:candidate-01':{
  corrected:'partial',missingEvidence:'原引文支持避免直射日光，但没有验证照明时长或营养来源这一组合主张的全部条件。'},
 'care_07:immediate:2:candidate-04':{
  corrected:'insufficient',missingEvidence:'原引文没有提及黑塑料袋或全缸密封；缺少依据不等于原文明确反对该禁止性建议。'},
 'care_19:immediate:2:candidate-02':{
  corrected:'partial',missingEvidence:'原引文支持使用缸水清洗过滤海绵，但没有证明一次性更换所有滤棉的管理要求。'},
 'care_19:immediate:2:candidate-03':{
  corrected:'partial',missingEvidence:'原引文限定了机械预过滤棉，但没有验证按具体厂商说明操作的全部前置条件；混合功能滤材也未覆盖。'},
};
const original=new Map(raw.results.map((x:any)=>[x.claimId,x]));
assert.equal(raw.results.length,79);
for(const [id,correct] of Object.entries(corrections)){
 const prior=original.get(id) as any;
 assert.ok(prior,'missing source claim '+id);
 assert.ok(prior.machineOnlyVerdict==='direct'||prior.machineOnlyVerdict==='contradicted',
  'documented overclaim changed unexpectedly '+id);
 if(id==='care_07:immediate:2:candidate-04')
  assert.equal(prior.machineOnlyVerdict,'contradicted');
 else assert.equal(prior.machineOnlyVerdict,'direct');
}
const rows=raw.results.map((r:any)=>{
 const overclaim=corrections[r.claimId];
 return{
  claimId:r.claimId,topicId:r.topicId,actionOriginalSha:r.currentActionSha256,
  sourceQuoteIds:r.sourceQuoteIds,
  machineReportedVerdict:r.machineOnlyVerdict,
  editorialEvidenceVerdict:overclaim?.corrected??r.machineOnlyVerdict,
  secondPassReason:overclaim?.missingEvidence??null,
  noHumanExpertSignoff:true,licensePending:true,
  physicalActionPermission:false,scientificReleasePermission:false,
  status:'HOLD',
 };
});
const count=(label:string)=>rows.filter((x:any)=>x.editorialEvidenceVerdict===label).length;
const summary={
 total:rows.length,rawModelClaimOverstatements:Object.keys(corrections).length,
 directlyEstablishedByShortQuoteOnly:count('direct'),
 partiallyEstablishedByShortQuoteOnly:count('partial'),
 insufficientShortQuote:count('insufficient'),
 contradictsShortQuote:count('contradicted'),
 notEvaluated:count('not_evaluated'),
 independentExpertApprovals:0,
 approvedSourceAndActionPairs:0,
};
assert.equal(summary.total,79);
assert.equal(summary.directlyEstablishedByShortQuoteOnly,0);
assert.equal(summary.partiallyEstablishedByShortQuoteOnly,15);
assert.equal(summary.insufficientShortQuote,64);
assert.equal(summary.contradictsShortQuote,0);
assert.equal(summary.notEvaluated,0);
writeFileSync(root+'AQUA_CARE_07_19_24_SECOND_PASS_SHORTQUOTE_EVIDENCE_20261111.json',
 JSON.stringify({schema:1,stage:'editorial_source_scope_check_NOT_expert_science_review',
 summary,corrections,rows},null,2));
console.log('AQUA_SECOND_PASS_SOURCE_SCOPE_OVERCALL_CORRECTED',JSON.stringify(summary));
