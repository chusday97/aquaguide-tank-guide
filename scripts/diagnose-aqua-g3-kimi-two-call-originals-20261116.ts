/** Read-only, cost-bounded live Kimi diagnosis for the 180s G3 failure.
 * Calls at most TWO model requests: fused writer + independent reviewer.
 * It never asks Kimi for a third source ranking/fallback. Publisher
 * authenticity and four-axis admission are replayed via unchanged runner.
 * No key, reasoning_content, full prompt or answer is logged.
 */
import {runAquaG3DocumentFirst,buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {callAquaBailianKimiK3,resolveAquaG3Model} from './aqua-rag-m0-bailian-kimi-k3';
import {runAquaDocumentFirstShadow} from './aqua-rag-m0-document-first-shadow';
process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
process.env.AQUA_G3_FUSED_RANK_WRITE_CANARY='1';
process.env.AQUA_G3_REVIEW_COMPACT_CANARY='1';
process.env.AQUA_G3_TASK_EFFECT_PROOF_CANARY='1';
process.env.AQUA_G3_DISCRIMINATING_CHECK_CANARY='1';
process.env.AQUA_G3_EVIDENCE_TASK_RELATION_CANARY='1';
if(resolveAquaG3Model()!=='kimi-k3')throw Error('ANSWER_MODEL_NOT_KIMI_K3');
const question='为什么鱼缸里一些鱼熄灯后逐渐停下来，白天却又四处游动？';
const raws:string[]=[];
const calls:Array<{stage:string;ms:number;outcome:string}>=[];
const started=Date.now();
const model=async(messages:Array<{role:'system'|'user'|'assistant';content:string}>)=>{
 if(raws.length>=2||calls.length>=2)
  throw Error('AQUA_DIAGNOSTIC_STOP_AFTER_INDEPENDENT_REVIEW');
 if(Date.now()-started>105000)
  throw Error('AQUA_DIAGNOSTIC_TOTAL_BUDGET_EXCEEDED');
 const stage=messages[0]?.content.includes('DOC_REVIEW')
  ?'independent_review':'fused_rank_draft';
 const stamp=Date.now();
 try{
  const text=await callAquaBailianKimiK3(messages,
   AbortSignal.timeout(Math.min(58000,115000-(Date.now()-started))));
  raws.push(text);
  calls.push({stage,ms:Date.now()-stamp,outcome:'completed'});
  return text;
 }catch(error){
  calls.push({stage,ms:Date.now()-stamp,
   outcome:error instanceof Error?error.name:'failed'});
  throw error;
 }
};
try{
 await runAquaG3DocumentFirst({
  question,historyUser:[],generate:model,
 });
}catch(error){
 const msg=error instanceof Error?error.message:'unknown';
 console.log('AQUA_KIMI_FIRST_REVIEW_DIAG_END',JSON.stringify({
  messageCode:msg.startsWith('AQUA_DIAGNOSTIC_')?msg.slice(0,65)
   :error instanceof Error?error.name:'unknown',
  actualCalls:calls,elapsedMs:Date.now()-started}));
}
const parse=(s:string|undefined)=>{try{return JSON.parse(s??'{}') as Record<string,unknown>}
 catch{return {} as Record<string,unknown>;}};
const first=parse(raws[0]),independent=parse(raws[1]);
const json=(x:unknown):Record<string,unknown>=>
 x&&typeof x==='object'&&!Array.isArray(x)?x as Record<string,unknown>:{};
const fusedIds=Array.isArray(first.ids)?first.ids.filter(x=>typeof x==='string') as string[]:[];
const claims=(Array.isArray(first.claims)?first.claims:[]).map(json)
 .filter(c=>typeof c.id==='string'&&typeof c.passageId==='string'
  &&typeof c.text==='string'
  &&['cause','condition','observation'].includes(String(c.kind)))
 .map(c=>({id:String(c.id),passageId:String(c.passageId),
  kind:c.kind as 'cause'|'condition'|'observation',text:String(c.text)}));
const decisionRows=(Array.isArray(independent.decisions)?independent.decisions:[])
 .map(json);
console.log('AQUA_KIMI_TWO_CALL_ORIGINALS',JSON.stringify({
 answerModel:'kimi-k3',modelCalls:calls,elapsedMs:Date.now()-started,
 selectedPublisherIds:fusedIds,
 claims:claims.map(c=>({id:c.id,sourceId:c.passageId,kind:c.kind,text:c.text.slice(0,130)})),
 independent:decisionRows.map(d=>({
  claimId:String(d.id??''),sourceId:String(d.passageId??''),
  status:String(d.status??''),relation:String(d.verifiedRelation??''),
  reviewReason:String(d.reason??'').slice(0,175),
  sourceQuote:String(d.originalSpan??'').slice(0,170),
  axes:d.supportAxes,taskEffectProof:d.taskEffectProof,
  questionRelevance:d.questionRelevance
 }))
}));
if(!raws.length||!independent.decisions){
 console.log('AQUA_KIMI_TWO_CALL_DIAG_INCOMPLETE',JSON.stringify({
  reason:'first_two_calls_did_not_finish',calls}));process.exitCode=2;
}else{
 const corpus=buildAquaG3DocumentCorpus();
 let rankCount=0,writerCount=0,reviewCount=0;
 const replay=await runAquaDocumentFirstShadow({
  question,historyUser:[],documents:corpus.documents,
  verifiedSnapshots:corpus.verifiedSnapshots,
  requireFourAxis:true,requireTaskEffectProof:true,
  requireCausalDifferentiation:true,requireDiscriminatingNextCheck:true,
  requireEvidenceTaskRelation:true,
  rank:async()=>{rankCount++;return rankCount===1?fusedIds:[];},
  write:async()=>{writerCount++;return{claims,nextCheck:String(first.nextCheck??''),
   nextCheckChoices:Array.isArray(first.nextCheckChoices)
    ?first.nextCheckChoices.filter(x=>typeof x==='string') as string[]:[],
   articlePlan:{
    leadClaimIds:Array.isArray(json(first.articlePlan).leadClaimIds)
     ?json(first.articlePlan).leadClaimIds as string[]:[],
    distinctionClaimIds:Array.isArray(json(first.articlePlan).distinctionClaimIds)
     ?json(first.articlePlan).distinctionClaimIds as string[]:[]
   }};},
  review:async({claims:newClaims})=>{
   reviewCount++;
   return decisionRows.filter(d=>newClaims.some(c=>c.id===d.id
    &&c.passageId===d.passageId)).map(d=>{
    const axes=json(d.supportAxes),task=json(d.taskEffectProof);
    return{
     id:String(d.id),passageId:String(d.passageId),
     status:(['supported','insufficient','contradicted'].includes(String(d.status))
      ?d.status:'insufficient') as 'supported'|'insufficient'|'contradicted',
     verifiedRelation:(['observation','cause','condition','none'].includes(String(d.verifiedRelation))
      ?d.verifiedRelation:'none') as 'observation'|'cause'|'condition'|'none',
     originalSpan:String(d.originalSpan??''),questionRelevance:d.questionRelevance===true,
     reason:String(d.reason??''),supportAxes:{
      subject:axes.subject===true,condition:axes.condition===true,
      relation:axes.relation===true,conclusion:axes.conclusion===true},
     taskEffectProof:{
       relation:task.relation==='direct'?'direct'
        :task.relation==='specific_function'?'specific_function'
        :task.relation==='generic_background'?'generic_background':'unrelated',
      questionFocusQuote:String(task.questionFocusQuote??''),
      originalEffectQuote:String(task.originalEffectQuote??'')
     }
    };
   });
  }
 });
 console.log('AQUA_KIMI_FIRST_ROUND_PUBLISHER_REPLAY',JSON.stringify({
  resultStatus:replay.status,completeForQuestion:replay.completeForQuestion,
  approved:replay.claims.map(c=>({id:c.id,publisherId:c.passageId,
   role:c.kind,text:c.text.slice(0,150)})),
  rejected:replay.rejected,readOnlyCheck:replay.readOnlyCheck,
  taskQuality:replay.taskQuality,retrievalAttempts:replay.retrievalAttempts,
  generationAttempts:replay.generationAttempts,
  replayCalls:{rankCount,writerCount,reviewCount},
  note:'No further real model calls; replay uses actual writer/reviewer JSON and unchanged NLI admission.'
 }));
}
