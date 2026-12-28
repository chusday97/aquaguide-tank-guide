/** Narrow local-only analysis of public fact/quote divergence.
 * Prints only this synthetic QA's selected publisher claim text + exact
 * English quote. Never prints credentials, system prompts, personal history.
 * Real ModelScope Writer and separate real ModelScope independent Reviewer.
 */
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {callAquaModelScope} from '../apps/api/src/aquarium-qa-modelscope-provider';
Object.assign(process.env,{
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',
 AQUA_G3_REVIEW_COMPACT_CANARY:'1',
 AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',
 AQUA_G3_DISCRIMINATING_CHECK_CANARY:'1',
 AQUA_G3_EVIDENCE_TASK_RELATION_CANARY:'1',
 AQUA_G3_ANSWER_PROVIDER:'modelscope',
 AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY:'1',
 AQUA_G3_DYNAMIC_PUBLISHER_CANARY:'0'
});
const question=process.env.AQUA_G3_REAL_FIRST_Q?.trim()
 ||'鱼缸过滤器积累碎屑后，工作效率可能降低，原因可能是什么？如何区分？';
let calls=0;
const stages=[];
const generate=async(msgs:Array<{role:'system'|'user'|'assistant';content:string}>,signal?:AbortSignal)=>{
 const raw=await callAquaModelScope(msgs,signal);
 const system=msgs[0]?.content??'';
 if(system.includes('AQUA_G3_DOC_')){
  const r=JSON.parse(raw) as Record<string,unknown>;
  const kind=system.includes('AQUA_G3_DOC_REVIEW')?'review'
   :system.includes('AQUA_G3_DOC_FUSED')?'fused':'write';
  if(kind==='review'){
   const decisions=(r.decisions??[]) as Array<Record<string,unknown>>;
   console.log('AQUA_ACTUAL_REVIEW_LITERAL_SPANS',JSON.stringify(
    decisions.map(d=>({id:d.id,status:d.status,relation:d.verifiedRelation,
      originalSpan:d.originalSpan,axes:d.supportAxes,
      effectRelation:(d.taskEffectProof as {relation?:string})?.relation}))));
  }else{
   const claims=(r.claims??[]) as Array<Record<string,unknown>>;
    console.log('AQUA_ACTUAL_WRITER_LITERAL_CLAIMS',JSON.stringify({
     claims:claims.map(d=>({id:d.id,kind:d.kind,sourceId:d.passageId,text:d.text})),
     nextCheck:r.nextCheck,choices:r.nextCheckChoices}));
  }
 }
 calls++;return raw;
};
const trace:Array<{stage:string;detail?:unknown}>=[];
const events=[];
for await(const e of createAquaM0TypedRunner({generate,onTrace:x=>trace.push(x)})({question,history:[]})){
 events.push(e.type);
 if(e.type==='error'||e.type==='result'){
  console.log('AQUA_ACTUAL_FULL_RESULT',JSON.stringify({question,
   event:e.type,code:e.type==='error'?e.code:null,
   text:e.type==='result'?e.text:null,calls,
   task:trace.filter(x=>x.stage==='g3_first_answer_evidence_task').map(x=>x.detail),
   attempts:trace.filter(x=>x.stage==='g3_independent_source_review_attempt').map(x=>x.detail)}));
  break;
 }
}
