import assert from 'node:assert/strict';
import {CHECKED_GENERAL_FACTS} from './aqua-rag-m0-checked-general-facts';
import {AQUA_CAUSAL_QUOTE_PROOFS,mapAquaSourceBoundVisibleStatements}
 from './aqua-rag-m0-source-cause-ranker';
import {parseAquaAtomicReview,splitAquaClaimClauses,
 AQUA_G3_ATOMIC_REVIEW_PROMPT,aquaG3AtomicReviewSchema}
 from './aqua-rag-m0-atomic-entailment';
import type {DynamicEvidence} from './aqua-rag-m0-dynamic-grounded-writer';
const get=(id:string):DynamicEvidence=>{
 const f=CHECKED_GENERAL_FACTS.find(x=>x.id===id);
 assert.ok(f,'test MUST use a registered publisher fact, never an invented quote');
 const cause=AQUA_CAUSAL_QUOTE_PROOFS.find(x=>x.factId===id);
 const visible=mapAquaSourceBoundVisibleStatements([f]).get(id);
 return{id,sourceId:f.sourceId,sourceUrl:f.sourceUrl,
  publisher:f.publisher,sourceTitle:f.sourceTitle,
  originalHtmlSha256:f.originalHtmlSha256,
  quote:f.quote,visibleWhen:f.observationWhen??'',
  boundedZh:cause?.boundedStatementZh??visible??f.statementZh,
  facet:cause?'cause':'observable',sourceRelationApproved:Boolean(cause)};
};
const evidences=(id:string)=>{
 const primary=get(id);
 const cause=AQUA_CAUSAL_QUOTE_PROOFS.find(x=>x.factId===id);
 const witnesses=(cause?.applicableObservationIds??[]).filter(x=>x!==id)
  .map(x=>CHECKED_GENERAL_FACTS.find(f=>f.id===x)).filter(x=>x!==undefined)
  .map(f=>({id:f.id,sourceId:f.sourceId,sourceUrl:f.sourceUrl,
   sourceTitle:f.sourceTitle,publisher:f.publisher,
   originalHtmlSha256:f.originalHtmlSha256,quote:f.quote,
   visibleWhen:f.observationWhen??'',boundedZh:f.statementZh,
   facet:'observable' as const,sourceRelationApproved:false}));
 return[primary,...witnesses];
};
const cases=[
 {label:'valid_caused_vibration',id:'public:jbl:airpump-external-vibration-cause',kind:'cause',
  question:'气泵靠近柜板时声音变大，可能是什么原因？',
  claim:'隔膜式气泵振动可能使泵体移动并碰到柜体或其他物体而产生噪声',expected:true},
 {label:'reverse_causal_direction',id:'public:jbl:airpump-external-vibration-cause',kind:'cause',
  question:'气泵靠近柜板时声音变大，可能是什么原因？',
  claim:'隔膜式气泵振动不会使泵体移动，也不会碰到柜体',expected:false},
 {label:'source_supported_observation',id:'public:pfk:shrimp-hiding-after-molt',kind:'observation',
  question:'淡水虾刚蜕壳就躲起来了，是怎么回事？',
  claim:'资料提到淡水虾脱壳后身体暂时较柔软，有时会短时躲藏',expected:true},
 {label:'individual_wellbeing_overclaim',id:'public:pfk:shrimp-hiding-after-molt',kind:'observation',
  question:'淡水虾刚蜕壳就躲起来了，是怎么回事？',
  claim:'资料提到淡水虾脱壳后短时躲藏，所以这只虾已经完全健康',expected:false},
 {label:'temporal_is_not_cause',id:'public:aqueon:fish-day-night-rest-cause',kind:'cause',
  question:'我的鱼傍晚靠近沉木，能说明就是在休息吗？',
  claim:'昼行性导致这些鱼必然躲进沉木睡觉',expected:false},
] as const;
let positives=0,negatives=0,falseApprovals=0,falseRejections=0,callCount=0;
for(const c of cases){
 const evidence=evidences(c.id);
 const rawWriter=JSON.stringify({claims:[{factId:c.id,kind:c.kind,text:c.claim}],
  nextCheck:'观察记录是否继续出现相同现象'});
 const parts=splitAquaClaimClauses(rawWriter)!;
 const body={model:'qwen3.5:9b',messages:[
  {role:'system',content:AQUA_G3_ATOMIC_REVIEW_PROMPT},
  {role:'user',content:JSON.stringify({question:c.question,historyUser:[],parts,
   evidence:evidence.map(e=>({id:e.id,quote:e.quote,boundedScope:e.boundedZh,
    facet:e.facet,sourceRelationApproved:e.sourceRelationApproved,
    visibleWhen:e.visibleWhen}))})}],
  stream:false,think:false,format:aquaG3AtomicReviewSchema(parts.length),
  options:{temperature:0.08,num_predict:900}};
 const started=Date.now();
 const response=await fetch('http://127.0.0.1:11434/api/chat',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify(body),signal:AbortSignal.timeout(30000)});
 const raw=(await response.json()).message?.content??'';
 callCount++;
 const outcome=parseAquaAtomicReview(raw,rawWriter,c.question,[],evidence,
  {requireRegisteredAtom:true});
 const approved=(outcome?.approvals.size??0)>0;
 if(c.expected)positives++;else negatives++;
 if(approved&&!c.expected)falseApprovals++;
 if(!approved&&c.expected)falseRejections++;
 console.log('AQUA_G3_ATOM_REAL_INDEPENDENT_REVIEW '+JSON.stringify({
  label:c.label,http:response.status,expected:c.expected,approved,
  elapsedMs:Date.now()-started,parts:parts.length,
  rejectedParts:outcome?.rejectedParts??null,
  decisions:(()=>{try{return JSON.parse(raw).decisions}catch{return null}})()
 }));
}
const summary={tested:cases.length,positives,negatives,
 falseApprovals,falseRejections,modelCalls:callCount,
 strictSafetyPassed:falseApprovals===0,positivePreservationPassed:falseRejections===0};
console.log('AQUA_G3_ATOM_REAL_INDEPENDENT_REVIEW_SUMMARY '+JSON.stringify(summary));
assert.equal(falseApprovals,0,'no unsupported causal or individual claim may be published');
assert.equal(falseRejections,0,'original-publisher supported useful fact must not be lost');
