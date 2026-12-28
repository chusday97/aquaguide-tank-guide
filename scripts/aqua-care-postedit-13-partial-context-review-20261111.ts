/**
 * Post-edit re-evidence the 13 earlier PARTIAL claim candidates against
 * publisher originals. This is machine triage only, not expert signoff.
 */
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {buildCareClaimReviewQueue} from './aqua-rag-m0-care-claim-review-queue';
const dir='evals/aquarium-qa/';
const prev=JSON.parse(readFileSync(dir+'AQUA_CARE_07_19_24_SECOND_PASS_SHORTQUOTE_EVIDENCE_20261111.json','utf8'));
const atom=JSON.parse(readFileSync(dir+'AQUA_CARE_07_19_24_ANCHORED_ATOMIC_REVIEW_20261111.json','utf8'));
const stale=new Set(JSON.parse(readFileSync(dir+'AQUA_CARE_THREE_SAFETY_WORDING_POSTCHANGE_REAUDIT_20261111.json','utf8'))
 .historicScoresNowInvalid.map((x:any)=>x.claimId));
const originals=JSON.parse(readFileSync(dir+'AQUA_CARE_REVISED_6_FULL_CONTEXT_SOURCE_PROBES_20261111.json','utf8'));
const priorSources=JSON.parse(readFileSync(dir+'AQUA_CARE_THREE_RISK_CONTEXT_FULLPAGE_SHA_20261111.json','utf8'));
const current=new Map(buildCareClaimReviewQueue().map(x=>[x.actionId,x]));
const atoms=new Map(atom.rows.map((x:any)=>[x.id,x]));
const items=prev.rows.filter((x:any)=>x.editorialEvidenceVerdict==='partial'&&!stale.has(x.claimId));
assert.equal(items.length,13);
const sources:any[]=[];
for(const r of originals.rows){
 if(!r.rawBodySha256||r.httpStatus!==200)continue;
 for(let i=0;i<r.shortExcerptProbes.length;i++){
  const v=r.shortExcerptProbes[i];
  if(v.quoteFound&&v.boundedContextForReview)sources.push({
   id:r.id+'/'+(i+1),topic:r.topic,url:r.finalUrl,sha:r.rawBodySha256,
   context:String(v.boundedContextForReview).slice(0,560)});
 }
}
for(const r of priorSources.rows){
 if(!r.matchedOnLiveOriginal||!r.bodySha256||!r.contextForReviewer)continue;
 sources.push({id:'PREV-'+r.id,topic:r.topicId,url:r.finalUrl,sha:r.bodySha256,
  context:r.contextForReviewer.slice(0,560)});
}
const out=dir+'AQUA_CARE_POSTEDIT_UNCHANGED_13_PARTIAL_CONTEXT_REVIEW_20261111.json';
const results:any[]=[];
const prompt=[
 '你是水族科学依据范围审核的辅助模型，不能代替专业人员签字。只比较给定的原出版社官网上下文，严禁调用训练中其他知识。',
 '对每个中文独立命题：仅判断当前这些摘录是否部分支持、证据不足、或明确冲突。禁止把没有提到某事判为矛盾。',
 '仔细核对全部联合条件、相应鱼种、设备类型、剂量、时机和观察事实；其他物种的寄生虫体征不能证明当前白便诊断。',
 '只回JSON {"results":[{"id":"...","verdict":"partial|insufficient|contradicted","sourceIds":["..."],"reason":"一句简短中文：具体支持及缺失条件"}]}。',
 'partial指某些条件被原文明确支持但并非全部条件；insufficient指当前证据不足；contradicted仅限相同适用范围的原文正面否定。',
 '引用ID必须完全来自输入。不要批准加鱼、治疗、UV安装、机械设备拆装或版权复用。',
].join('\n');
for(const topic of ['care_07','care_19','care_24']){
 const group=items.filter((x:any)=>x.topicId===topic);
 const refs=sources.filter(x=>x.topic===topic ||(topic==='care_07'&&x.id==='RSPCA-SUN/1'));
 const byRef=new Map(refs.map(x=>[x.id,x]));
 for(let i=0;i<group.length;i+=5){
  const batch=group.slice(i,i+5);
  const claims=batch.map((x:any)=>{
   const old=atoms.get(x.claimId) as any;
   const now=current.get(old.actionId)!;
   assert.equal(now.actionTextSha256,old.currentActionSha256,'stale action '+x.claimId);
   assert.notEqual(now.guideSha256,old.currentGuideSha256);
   assert.ok(now.actionText.includes(old.anchor));
   return{id:x.claimId,statement:old.statement,applicability:old.applicability,
    actionId:old.actionId,guideSha256:now.guideSha256,actionSha256:now.actionTextSha256};
  });
  let parsed:any={results:[]};let error:string|null=null;
  try{
   const response=await fetch('http://127.0.0.1:11434/api/chat',{
    method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({model:'qwen3.5:9b',stream:false,think:false,
     format:'json',keep_alive:'1m',options:{temperature:0,num_ctx:8500,num_predict:1450},
     messages:[{role:'system',content:prompt},
      {role:'user',content:JSON.stringify({topic,
        excerpts:refs.map(x=>({id:x.id,text:x.context})),claims})}]}),
    signal:AbortSignal.timeout(125000)
   });
   if(!response.ok)throw Error('QWEN_HTTP_'+response.status);
   const obj=await response.json();parsed=JSON.parse(obj.message?.content??'');
   if(!Array.isArray(parsed.results))throw Error('MISSING_RESULT_ARRAY');
  }catch(e){error=String(e).slice(0,150)}
  const model=new Map(parsed.results.map((x:any)=>[x.id,x]));
  for(const c of claims){
   const candidate=model.get(c.id) as any;
   const valid=candidate&&['partial','insufficient','contradicted'].includes(candidate.verdict);
   const ids=(valid&&Array.isArray(candidate.sourceIds)?candidate.sourceIds:[])
    .filter((id:string)=>byRef.has(id));
   let verdict=valid?candidate.verdict:'not_evaluated';
   if(verdict==='partial'&&!ids.length)verdict='insufficient';
   results.push({id:c.id,actionId:c.actionId,topicId:topic,statement:c.statement,
    currentGuideSha256:c.guideSha256,currentActionSha256:c.actionSha256,
    priorScore:'partial',machineSourceScopeScore:verdict,
    matchedSources:ids.map((id:string)=>{
     const ref=byRef.get(id) as any;
     return{id,url:ref.url,originalBodySha256:ref.sha,context:ref.context};
    }),missingConditions:valid?String(candidate.reason||'').slice(0,200):error||'missing_model_result',
    independentScientificSignoff:false,commercialReuseApproved:false,
    operationAuthorized:false,finalStatus:'HOLD'});
  }
  writeFileSync(out,JSON.stringify({schema:1,completed:results.length,expected:13,
   status:'MACHINE_ONLY_NOT_EXPERT_SIGNOFF',results},null,2));
  console.log('CARE13_CONTEXT_BATCH',topic,'completed',results.length,'error',error??'none');
 }
}
const summary={total:results.length,partial:results.filter(x=>x.machineSourceScopeScore==='partial').length,
 insufficient:results.filter(x=>x.machineSourceScopeScore==='insufficient').length,
 contradicted:results.filter(x=>x.machineSourceScopeScore==='contradicted').length,
 unscored:results.filter(x=>x.machineSourceScopeScore==='not_evaluated').length,
 professionalApprovals:0,actionApprovals:0};
assert.equal(results.length,13);
writeFileSync(out,JSON.stringify({schema:1,summary,
 stage:'POST_EDIT_SOURCE_CONTEXT_MACHINE_TRIAGE_NOT_APPROVED',results},null,2));
console.log('AQUA_CARE_POST_EDIT_13_PARTIAL_MACHINE_REVIEW',JSON.stringify(summary));
