/**
 * Atomic Care07/19/24 scientific evidence triage from VERIFIED CURRENT ORIGINAL
 * short excerpts only. Advisory machine screening, NEVER expert approval.
 * Every result is attached to existing stable action SHA and original page SHA.
 */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
const draft=JSON.parse(readFileSync(
 'evals/aquarium-qa/AQUA_CARE_07_19_24_ANCHORED_ATOMIC_REVIEW_20261111.json','utf8'
)) as{rows:Array<{id:string;topicId:string;statement:string;risk:string;
 currentGuideSha256:string;currentActionSha256:string;anchor:string;applicability:string;
 reviewFlags:string[];finalDecision:string}>};
const proof=JSON.parse(readFileSync(
 'evals/aquarium-qa/AQUA_CARE_07_19_24_ORIGINAL_PUBLISHER_SHORTQUOTE_PROOF_20261111.json','utf8'
)) as{results:Array<{id:string;topicId:string;sourceUrl:string;sourceSha256:string|null;
 literalShortQuote:string;matchedInCurrentPublisherPage:boolean;applicability:string;
 scopeWarning:string|null;role:string;boundInCurrentCare:boolean}>};
assert.equal(draft.rows.length,79);
assert.equal(proof.results.length,11);
type Verdict='direct'|'partial'|'insufficient'|'contradicted'|'not_evaluated';
type Returned={id:string;verdict:Verdict;quoteIds:string[];reason:string};
const prompt=[
 '你是水族知识审计AI（不授医疗许可、操作许可，也不代替真人专业审核）。',
 '只允许根据输入的官网短摘录（quoteId，原文）判断下列中文主张是否被这些短句支持。不得使用你训练过的其他知识。',
 '必须检查每条主张的全部条件、数量、否定、适用范围、物种、设备配置。',
 '输出JSON {"results":[{"id":"原claimId","verdict":"direct|partial|insufficient|contradicted","quoteIds":["G7-S1"],"reason":"简短证据差距"}]}。',
 'direct=摘录文字明确完全支持这一独立主张且同场景（仍是机器初筛）;',
 'partial=摘录仅覆盖部分概念、未覆盖全部前置条件或物种场景;',
 'insufficient=没有支持这条主张的直接文字证据;',
 'contradicted=摘录在适用场景下明确反对主张。',
 '每一项必须给出结果，即便insufficient也必须出现，insufficient/contradicted的quoteIds可为空。',
 '来源仅谈池塘时，不能直接把它当作鱼缸的具体操作指导。',
 '有出处的操作事实 ≠ 用药/电气设备/增鱼实施许可；禁止凭宽泛水质知识证明UV、剂量和固定遮光天数。',
 '原始资料是短摘录，不是全文。机器direct同样必须等待逐篇完整上下文核验和独立专业签核。',
].join('\n');
const OUTPUT='evals/aquarium-qa/AQUA_CARE_07_19_24_SHORTQUOTE_MACHINE_TRIAGE_20261111.json';
const results:any[]=[];
const groups=['care_07','care_19','care_24'];
let passedBatches=0;let degraded=0;
for(const topicId of groups){
 const rows=draft.rows.filter(row=>row.topicId===topicId);
 const refs=proof.results.filter(row=>row.topicId===topicId&&row.matchedInCurrentPublisherPage);
 const refById=new Map(refs.map(ref=>[ref.id,ref]));
 for(let i=0;i<rows.length;i+=14){
  const batch=rows.slice(i,i+14);
  const payload={
   topicId,
   citations:refs.map(r=>({id:r.id,quote:r.literalShortQuote,
    applicability:r.applicability,warning:r.scopeWarning})),
   claims:batch.map(r=>({id:r.id,statement:r.statement,risk:r.risk,
    applicability:r.applicability,reviewFlags:r.reviewFlags})),
  };
  let parsed:{results:Returned[]}|null=null;let err='';
  try{
   const response=await fetch('http://127.0.0.1:11434/api/chat',{
    method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({model:'qwen3.5:9b',stream:false,think:false,
     format:'json',keep_alive:'1m',
     options:{temperature:0,num_ctx:10000,num_predict:2500},
     messages:[{role:'system',content:prompt},
      {role:'user',content:JSON.stringify(payload)}]}),
    signal:AbortSignal.timeout(150000),
   });
   if(!response.ok)throw Error('OLLAMA_HTTP_'+response.status);
   const data=await response.json() as{message?:{content?:string}};
   parsed=JSON.parse(data.message?.content??'{}');
   if(!Array.isArray(parsed?.results))throw Error('NO_RESULTS');
  }catch(e){err=String(e).slice(0,150);}
  const map=new Map(parsed?.results.map(x=>[x.id,x])??[]);
  for(const row of batch){
   const model=map.get(row.id);
   const valid=Boolean(model&&['direct','partial','insufficient','contradicted'].includes(model.verdict));
   const quoteIds=(valid&&Array.isArray(model?.quoteIds)?model.quoteIds:[])
    .filter(id=>typeof id==='string'&&refById.has(id));
   const supporting=quoteIds.map(id=>refById.get(id)!);
   let verdict:Verdict=valid?model!.verdict:'not_evaluated';
   let evidenceWarning=err||(valid?'':'model_missing_or_invalid_verdict');
   // A positive model prediction without an admissible excerpt is no evidence.
   if(['direct','partial'].includes(verdict)&&!supporting.length){
    verdict='insufficient';evidenceWarning='no_matching_source_excerpt_id';
   }
   if(verdict==='direct'&&supporting.every(s=>s.role==='scope_caution')){
    verdict='partial';evidenceWarning='only_scope_caution_reference';
   }
   if(verdict==='direct'&&row.reviewFlags.length){
    verdict='partial';evidenceWarning='editorial_review_flag_not_cleared';
   }
   const highRiskRequiresIndependentAuthority=
    ['electrical','medication','livestock','diagnosis'].includes(row.risk);
   results.push({
    claimId:row.id,topicId,rowStatement:row.statement,
    sourceClaimOriginalAnchor:row.anchor,
    currentGuideSha256:row.currentGuideSha256,currentActionSha256:row.currentActionSha256,
    machineOnlyVerdict:verdict,sourceQuoteIds:quoteIds,
    pages:supporting.map(s=>({id:s.id,url:s.sourceUrl,sha256:s.sourceSha256,
     originalQuote:s.literalShortQuote,scopeWarning:s.scopeWarning})),
    machineReason:valid?model!.reason?.slice(0,230)??'':'MODEL_NO_RESULT',
    evidenceWarning,
    highRiskRequiresIndependentAuthority,
    independentlyExpertReviewed:false,
    copyrightAndLicenseApproved:false,
    deterministicOperationAuthorized:false,
    releaseApproved:false,
    finalStatus:'HOLD'
   });
  }
  if(err||results.slice(-batch.length).some(r=>r.machineOnlyVerdict==='not_evaluated'))degraded++;
  else passedBatches++;
  writeFileSync(OUTPUT,JSON.stringify({schema:1,completedClaims:results.length,
   totalClaims:79,sourceQuoteCount:refs.length,results,
   machineOnly:true,professionalSignoffs:0,productionApproved:false},null,2));
  console.log('CARE_CLAIM_TRIAGE',topicId,'batch',i+1,'of',rows.length,
   'total',results.length,'batchError',err||'none');
 }
}
const summary={
 originalClaims:79,reviewedByModel:results.filter(r=>r.machineOnlyVerdict!=='not_evaluated').length,
 ...Object.fromEntries(['direct','partial','insufficient','contradicted','not_evaluated']
  .map(v=>[v,results.filter(r=>r.machineOnlyVerdict===v).length])),
 warningCount:results.filter(r=>r.evidenceWarning).length,
 highRisk:results.filter(r=>r.highRiskRequiresIndependentAuthority).length,
 passedBatches,degradedBatches:degraded,
 independentScienceApproved:0,productionApproved:0,
};
assert.equal(results.length,79);
writeFileSync(OUTPUT,JSON.stringify({schema:1,summary,
 stage:'AI_SOURCE_ONLY_EVIDENCE_TRIAGE_NO_CLINICAL_OR_PRODUCT_APPROVAL',
 results},null,2));
console.log('AQUA_CARE_07_19_24_MACHINE_SHORTQUOTE_TRIAGE_SUMMARY',JSON.stringify(summary));
