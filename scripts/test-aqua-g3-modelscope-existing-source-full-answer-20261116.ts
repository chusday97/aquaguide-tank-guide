/**
 * FULL genuine first-answer holdout using existing SHA-checked original
 * publisher passages; ZERO external search, presets, injected generator
 * or simulated Reviewer. Only a local ModelScope Reviewer execution canary.
 * Product acceptance requires actual independently audited citations,
 * task relevance and a useful answer, not just HTTP200.
 */
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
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
 ||'鱼缸最近藻明显增多，可能是什么原因？怎么区分？';
const traces:Array<{stage:string;detail?:unknown}>=[];
const started=Date.now();
let text='',errorCode='',sources:Array<{url?:string;title?:string}>=[];
const events:string[]=[];
for await(const event of createAquaM0TypedRunner({
 onTrace:x=>traces.push(x)
})({question,history:[]})){
 events.push(event.type);
 if(event.type==='sources')sources=event.sources.flatMap(s=>s.sourceLinks??[]);
 if(event.type==='result'){text=event.text;break;}
 if(event.type==='error'){errorCode=String(event.code);break;}
}
const reportStage=(s:string)=>traces.filter(x=>x.stage===s).map(x=>x.detail);
const modelCalls=reportStage('qwen_model_call_timing');
const g3=reportStage('g3_document_first_canary').at(-1)??null;
const task=reportStage('g3_first_answer_evidence_task').at(-1)??null;
const accepted=reportStage('g3_independent_source_review_attempt');
const sourceUrls=sources.map(x=>x.url).filter((u):u is string=>Boolean(u));
const sourceIsVisible=text.includes('[S1]')||text.includes('[S2]');
const reviewed=accepted.length>0
 &&modelCalls.some(x=>(x as {modelStage?:string;outcome?:string}).modelStage==='document_independent_review'
  &&(x as {outcome?:string}).outcome==='completed');
const quality=(task as {complete?:boolean;level?:string;hasSourceSupportedCause?:boolean}|null);
const lastAudit=accepted.at(-1) as {nextCheckAdmitted?:boolean}|undefined;
const asksDistinguish=/(?:怎么|如何|怎样).{0,8}(?:区分|分辨|辨别|判断)/u.test(question);
// Product acceptance: a chronology-only check is NOT an answer to
// “how do I distinguish?”. Both outcomes must say what the result means.
const actualDistinction=!asksDistinguish||(
 /更符合这一解释的结果[：:][^\n]{10,}/u.test(text)
 &&/会削弱这一解释的结果[：:][^\n]{10,}/u.test(text)
 &&/不能|不等于/u.test(text));
const usefulObservation=/(?:先看什么|下一步)[：:][^\n]{10,}/u.test(text);
const realAnswer=reviewed&&sourceUrls.length>0&&sourceIsVisible&&text.length>80
 &&!errorCode&&(g3 as {admittedClaims?:number;finalAnswerComplete?:boolean}|null)?.admittedClaims!>0
 &&quality?.complete===true
 &&(g3 as {finalAnswerComplete?:boolean}|null)?.finalAnswerComplete===true
 &&(quality.hasSourceSupportedCause===true
   ||!/(?:为什么|原因|怎么回事)/u.test(question))
  &&lastAudit?.nextCheckAdmitted===true&&usefulObservation
  &&actualDistinction;
const row={question,elapsedMs:Date.now()-started,
 provider:'modelscope',model:'Qwen/Qwen3.5-35B-A3B',
 externalLookup:false,reviewerCanary:true,
 eventTypes:events,errorCode,sourceUrls,
 modelCalls,usage:reportStage('g3_modelscope_api_usage'),
 independentAuditAttempts:accepted,
 taskQuality:task,documentQuality:g3,
 firstAnswer:text,userVisibleScientificPass:realAnswer,
 sourceCausalComplete:Boolean(quality?.hasSourceSupportedCause),
 distinctionPresent:actualDistinction,nextCheckAdmitted:Boolean(lastAudit?.nextCheckAdmitted),
 fullTaskComplete:Boolean(quality?.complete),productionChanged:false};
console.log('AQUA_G3_EXISTING_SOURCE_FULL_REAL_REVIEWER',JSON.stringify(row));
if(!realAnswer)process.exitCode=2;
