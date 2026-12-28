/** Local-only real G3 source/Writer/Reviewer trace on one user question. */
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_G3_LOCAL_REVIEW_DRAFT_TRACE='1';
const traces:Array<{stage:string;detail?:unknown}>=[];
const events:unknown[]=[];
const started=Date.now();
const runner=createAquaM0TypedRunner({onTrace:e=>traces.push(e)});
for await(const event of runner({question:'鱼打架怎么办',history:[]})){
  if(event.type==='result'||event.type==='error'){
    events.push(event);
    break;
  }
  if(event.type==='sources'){
    events.push({type:event.type,sources:event.sources});
  }
}
const stages=new Set([
'ordinary_reviewed_professional_evidence_bridge',
'local_reviewed_source_writer_raw',
'local_reviewed_source_reviewer_raw',
'dynamic_safe_subclaim_projection',
'dynamic_three_role_claim_disposition',
'dynamic_atomic_proposition_review',
'dynamic_grounded_writer',
'g3_first_answer_evidence_task',
'qwen_model_call_timing',
'aqua_model_backend_selected'
]);
console.log('AQUA_G3_REVIEWED_ORIGINAL_QUOTE_LIVE',JSON.stringify({
 elapsedMs:Date.now()-started,events,
 traces:traces.filter(t=>stages.has(t.stage))
}));
