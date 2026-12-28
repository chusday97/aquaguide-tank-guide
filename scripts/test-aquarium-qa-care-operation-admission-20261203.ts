import assert from 'node:assert/strict';
import express from 'express';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {composeCurrentGuideCareAnswer,composeUnsignedCarePreliminary} from '../apps/api/src/aquarium-qa-care-grounded-rail';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {careTopicsData} from '../src/data/careTopicsData';
import {careActionReviewRegistry,getCareActionEvidence} from '../src/data/careEvidence';
import {writeAquariumQaStream} from '../apps/api/src/routes/aquarium-qa';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';

const cases=[
 {guide:'care_18',q:'新鱼一直啄老鱼，老鱼掉鳞了，该怎么办？',match:/追咬|受伤/u},
 {guide:'care_09',q:'鱼群浮头大口喘气，如何处理？',match:/浮头|呼吸/u},
 {guide:'care_19',q:'过滤器生化陶瓷环能用自来水洗吗？',match:/滤材|过滤/u},
 {guide:'care_21',q:'换水需要固定每周30%吗？',match:/换水|水质/u},
 {guide:'care_10',q:'鱼身上很多小白点，怎么处理？',match:/白点/u},
] as const;
let networkAttempts=0;
const runtime=(q:string,opts:any)=>runAquariumQaExternalEvidenceWithBailian(q,{
 ...opts,fetchImpl:async()=>{networkAttempts++;throw Error('T3_NO_NETWORK');},
});
const nativeFetch=globalThis.fetch;
globalThis.fetch=async(input,init)=>{
 if(String(input).startsWith('http://127.0.0.1:'))return nativeFetch(input,init);
 networkAttempts++;throw Error('T3_NO_PAID_MODEL');
};
const answer=(question:string)=>answerAquariumQuestion({question,history:[]},{
 runtimeRunner:runtime,knowledgeGapRecorder:async()=>undefined,
});
try {
 for(const c of cases){
  const got=await answer(c.q);
  assert.equal(got.answerMode,null,c.guide+' unsigned action must not become KB');
  assert.equal(got.qualityGate?.status,'review');
  assert.ok(got.qualityGate?.issueCodes.includes('T3_CARE_OPERATION_REVIEW_PENDING'));
  assert.match(got.answer,c.match);
  assert.match(got.answer,/尚未完成独立逐条审核/u);
  assert.ok(got.answer.includes('下一步：'));
  assert.deepEqual(got.sources,[]);
  assert.deepEqual(got.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
  assert.deepEqual(got.suggestedActions.map(a=>a.type),['open_care']);
  assert.equal(got.suggestedActions[0]?.careGuideId,c.guide);
 }
 assert.doesNotMatch((await answer(cases[2].q)).answer,/拔掉过滤器插头|取出最表层滤棉/u);
 assert.doesNotMatch((await answer(cases[0].q)).answer,/将伤鱼温和转入已循环/u);
 const context=['summary','immediate:1'].map(s=>{
  const u=canonicalAquariumRetrievalIndex.find(x=>x.id==='care:care_18:'+s)!;
  return{id:u.id,content:u.content,authorityUse:u.metadata.authorityUse,executionStatus:u.metadata.executionStatus};
 });
 assert.equal(composeUnsignedCarePreliminary('已经停止追咬，接下来观察什么？',context),null);
 assert.equal(composeCurrentGuideCareAnswer(cases[0].q,context),null);
 const topic=careTopicsData.find(x=>x.id==='care_18');assert.ok(topic);
 const id='care_18:immediate:1',unit=canonicalAquariumRetrievalIndex.find(x=>x.id==='care:'+id);assert.ok(unit);
 const action=getCareActionEvidence(topic).find(x=>x.id===id);assert.ok(action);
 const citation=action.citations.find(x=>x.reviewStatus==='reviewed'&&x.url.startsWith('https://'));assert.ok(citation);
 const prior=careActionReviewRegistry[id],priorUnit=unit.metadata.reviewStatus;
 try {
  careActionReviewRegistry[id]={
   reviewedAt:'2026-12-03',reviewedBy:'T3-SYNTHETIC-TEST-ONLY',
   reviewedText:action.text,citationIds:[citation.id],
   evidencePassageLocators:[{citationId:citation.id,locator:'T3 synthetic exact action citation passage'}],
  };
  Object.assign(unit.metadata,{reviewStatus:'reviewed'});
  assert.equal(getCareActionEvidence(topic).find(x=>x.id===id)?.reviewStatus,'reviewed');
  const positive=composeCurrentGuideCareAnswer(cases[0].q,context);
  assert.ok(positive);
  assert.deepEqual(positive.approvedUnitIds,['care:'+id]);
  assert.deepEqual(positive.nextSteps,[action.text]);
  const formal=await answer(cases[0].q);
  assert.equal(formal.answerMode,'kb_answer');
  assert.deepEqual(formal.grounding.canonicalUnitIds,['care:'+id]);
  assert.ok(formal.sources.some(x=>x.id===citation.id));
  careActionReviewRegistry[id]={...careActionReviewRegistry[id],reviewedText:action.text+' stale'};
  assert.equal(composeCurrentGuideCareAnswer(cases[0].q,context),null);
  careActionReviewRegistry[id]={...careActionReviewRegistry[id],reviewedText:action.text,evidencePassageLocators:[]};
  assert.equal(composeCurrentGuideCareAnswer(cases[0].q,context),null);
 }finally{
  if(prior)careActionReviewRegistry[id]=prior;
  else delete careActionReviewRegistry[id];
  Object.assign(unit.metadata,{reviewStatus:priorUnit});
 }
 assert.equal(getCareActionEvidence(topic).find(x=>x.id===id)?.reviewStatus,'draft');
 assert.equal((await answer(cases[0].q)).answerMode,null);
 const app=express();app.use(express.json());
 app.post('/api/v1/aquarium-qa/ask/stream',(req,res)=>
  writeAquariumQaStream(res,req.body,b=>answer((b as {question:string}).question)));
 const server=app.listen(0,'127.0.0.1');await new Promise<void>(r=>server.once('listening',r));
 const address=server.address();assert.ok(address&&typeof address!=='string');
 try{
  const response=await fetch('http://127.0.0.1:'+address.port+'/api/v1/aquarium-qa/ask/stream',{
   method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({question:cases[0].q,history:[]}),signal:AbortSignal.timeout(12000),
  });
  assert.equal(response.status,200);
  const raw=await response.text(),m=raw.match(/event: result\ndata: ([^\n]+)/u);assert.ok(m);
  const sse=assistantAskOutputSchema.parse(JSON.parse(m[1]));
  assert.equal(sse.answerMode,null);
  assert.equal(sse.qualityGate?.status,'review');
  assert.deepEqual(sse.sources,[]);
  assert.deepEqual(sse.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
 }finally{await new Promise<void>((resolve,reject)=>server.close(err=>err?reject(err):resolve()));}
 console.log('T3_FIVE_UNSIGNED_CARE_NOT_FORMAL_KB_BUT_RELEVANT_OBSERVATION_PASS');
 console.log('T3_SYNTHETIC_SIGNED_SINGLE_ACTION_EXACT_CITATION_AND_STALE_REJECTION_PASS');
 console.log('T3_FORMAL_EXPRESS_SSE_REVIEW_NO_FALSE_CITATIONS_PASS');
 console.log('T3_PAID_MODEL_CALLS_ZERO_NETWORK_BLOCKED_'+networkAttempts);
}finally{globalThis.fetch=nativeFetch;}
