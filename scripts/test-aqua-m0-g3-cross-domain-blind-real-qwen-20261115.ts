/** Blind three-domain G3 local QA: REAL Qwen on freeform previously unused questions.
 * No answer text, passage ID or source selection is injected. Reviewer is live.
 * Report source selection, model stages, user-visible content, and failures. */
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const flags={
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',AQUA_G3_REVIEW_COMPACT_CANARY:'1',
 AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',AQUA_G3_DISCRIMINATING_CHECK_CANARY:'1',
 AQUA_G3_CROSS_TURN_EVIDENCE_CANARY:'1'
};
for(const [key,value] of Object.entries(flags))process.env[key]=value;
const cases=[
 {id:'fish_rest',domain:'鱼类行为',
  first:'我注意到鱼缸里的小型鱼白天活动，晚上多数停在水草附近休息，这是为什么？',
  followup:'补充：连续几天都是夜里活动减少，白天又恢复游动。这更支持还是削弱你刚才的昼夜作息解释？'},
 {id:'plant_new_translucent',domain:'水草',
  first:'刚入缸的新水草叶片逐渐发黄、变得半透明，这种变化更可能和什么有关？',
  followup:'补充：这株水草是刚买来放入鱼缸的，之后叶片才逐渐变半透明。这更支持还是削弱你刚才提到的可能原因？'},
 {id:'airpump_vibration',domain:'设备',
  first:'鱼缸的气泵开着时伴随有节奏的撞击声，可以解释一下有哪些可能原因吗？',
  followup:'补充：我从外部观察到气泵运行时轻微晃动，撞击声也恰好同时出现。这更支持还是削弱之前外部振动的解释？'}
];
const rows=[];
let failed=0;
for(const x of cases){
 const trace:{stage:string;detail?:unknown}[]=[];
 const runner=createAquaM0TypedRunner({onTrace:v=>trace.push(v)});
 async function run(question:string,history:Array<{role:'user'|'assistant';content:string}>){
  const start=Date.now(),at=trace.length;
  let text='',error='',sources:{sourceLinks?:{url?:string}[]}[]=[];
  for await(const e of runner({question,history})){
   if(e.type==='sources')sources=e.sources;
   if(e.type==='result'){text=e.text;break;}
   if(e.type==='error'){error=e.code;break;}
  }
  const current=trace.slice(at);
  const result={ms:Date.now()-start,error,text,
    sources:sources.flatMap(x=>x.sourceLinks??[]).map(s=>s.url),
    compared:current.filter(t=>t.stage==='g3_cross_turn_evidence_update')
      .at(-1)?.detail??null,
    models:current.filter(t=>t.stage==='qwen_model_call_timing')
      .map(t=>t.detail),
    ledgerWritten:current.find(t=>t.stage==='g3_cross_turn_ledger_write')?.detail??null
  };
  return result;
 }
 const first=await run(x.first,[]);
 const firstUseful=first.text.includes('直接回答：') && first.sources.length>0
  && Boolean((first.ledgerWritten as {stored?:boolean}|null)?.stored);
 let second:null|Awaited<ReturnType<typeof run>>=null;
 if(firstUseful)second=await run(x.followup,[{role:'user',content:x.first},
  {role:'assistant',content:first.text}]);
 const secondUseful=Boolean(second?.text&&second.sources.length
  &&(second.compared as {status?:string}|null)?.status
    &&(second.compared as {status?:string}|null)?.status!=='not_admissible'
  &&!/(?:立即加药|断电后|一定确诊|已经确诊)/u.test(second.text));
 const row={id:x.id,domain:x.domain,first,second,firstUseful,secondUseful,
  reviewerStatus:(second?.compared as {status?:string}|null)?.status??null,
  acceptedAsFullScientificQA:false};
 console.log('AQUA_G3_THREE_DOMAIN_REAL_QWEN',JSON.stringify(row));
 rows.push(row);
 if(!firstUseful||!secondUseful)failed++;
}
console.log('AQUA_G3_THREE_DOMAIN_SUMMARY',JSON.stringify({
 domains:rows.length,firstUseful:rows.filter(x=>x.firstUseful).length,
 followupUseful:rows.filter(x=>x.secondUseful).length,
 scientificQA:'REQUIRES_INDEPENDENT_CONTENT_REVIEW',
 productionChanged:false}));
if(failed)process.exitCode=2;
