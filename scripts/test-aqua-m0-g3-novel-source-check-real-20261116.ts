/** 2026-11-16 blind first-answer holdout.
 * Real locally configured Qwen + original publisher corpus + independent
 * reviewer; prompts contain no source ids, selected documents or answers.
 * This deliberately reports product-quality failures rather than awarding
 * success for HTTP/result existence.
 */
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const enabled={
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',AQUA_G3_REVIEW_COMPACT_CANARY:'1',
 AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',
 AQUA_G3_DISCRIMINATING_CHECK_CANARY:'1',
 AQUA_G3_EVIDENCE_TASK_RELATION_CANARY:'1'
};
for(const [key,value] of Object.entries(enabled))process.env[key]=value;
const questions=[
 {id:'light_cycle_unseen',domain:'fish_behavior',
  question:'为什么鱼缸里一些鱼熄灯后逐渐停下来，白天却又四处游动？'},
 {id:'fresh_rhizome_unseen',domain:'aquatic_plants',
  question:'水草刚栽进鱼缸几天，部分叶面开始变淡、微微透光，这种变化可能提示什么？'},
 {id:'pump_contact_unseen',domain:'equipment',
  question:'鱼缸气泵放在柜内时会轻微晃动，偶尔碰到柜壁发出敲击声，有什么可能解释？'}
] as const;
const rows=[];
const selectedCase=process.env.AQUA_G3_NOVEL_REAL_CASE??'';
for(const c of questions.filter(x=>!selectedCase||x.id===selectedCase)){ const traces:Array<{stage:string;detail?:unknown}>=[];
 const run=createAquaM0TypedRunner({onTrace:event=>traces.push(event)});
 const start=Date.now();let text='',error='';
 let urls:string[]=[];
 for await(const e of run({question:c.question,history:[]})){
  if(e.type==='sources')urls=e.sources.flatMap(s=>s.sourceLinks??[])
   .map(l=>l.url??'').filter(Boolean);
  if(e.type==='result'){text=e.text;break;}
  if(e.type==='error'){error=String(e.code);break;}
 }
 const task=traces.filter(t=>t.stage==='g3_first_answer_evidence_task').at(-1)?.detail??null;
 const document=traces.filter(t=>t.stage==='g3_document_first_canary').at(-1)?.detail??null;
 const timing=traces.filter(t=>t.stage==='qwen_model_call_timing').map(t=>t.detail);
  const usage=traces.filter(t=>t.stage==='g3_kimi_api_usage').map(t=>t.detail);
  const audits=traces.filter(t=>t.stage==='g3_independent_source_review_attempt').map(t=>t.detail);
  const row={...c,elapsedMs:Date.now()-start,modelCalls:timing.length,
   timing,usage,audits,task,document,sources:urls,error,
   firstAnswer:text.slice(0,1200),answerDisplayed:Boolean(text),
   sourceDisplayed:urls.length>0};
 console.log('AQUA_G3_NEW_HOLDOUT_REAL_QWEN',JSON.stringify(row));
 rows.push(row);
}
const summary={total:rows.length,
 sourcesPresent:rows.filter(r=>r.sourceDisplayed).length,
 partialAnswers:rows.filter(r=>(r.task as {level?:string}|null)?.level==='bounded_explanation').length,
 zeroSourceAnswers:rows.filter(r=>!r.sourceDisplayed).length,
 repeatedModelCalls:rows.map(r=>({id:r.id,n:r.modelCalls,ms:r.elapsedMs})),
 fullScientificQA:false,productionChanged:false};
console.log('AQUA_G3_NEW_HOLDOUT_SUMMARY',JSON.stringify(summary));
if(rows.some(r=>r.error||!r.answerDisplayed))process.exitCode=2;
