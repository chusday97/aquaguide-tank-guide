/** Actual local Qwen in existing typed runner, real source review and
 * bounded server-owned evidence ledger. Never stub generation or NLI. */
import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const flags={
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',AQUA_G3_REVIEW_COMPACT_CANARY:'1',
 AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',AQUA_G3_DISCRIMINATING_CHECK_CANARY:'1',
 AQUA_G3_CROSS_TURN_EVIDENCE_CANARY:'1'
};
Object.entries(flags).forEach(([k,v])=>process.env[k]=v);
const trace:{stage:string;detail?:unknown}[]=[];
const runner=createAquaM0TypedRunner({onTrace:x=>trace.push(x)});
const initial='我鱼缸里的过滤器积累了不少杂质，最近过滤效率明显下降，可能是什么原因？';
const branches=[
 {id:'chronology_support',q:'补充：我又核对了记录，是先看到杂质逐渐积累，几天以后出水才慢慢变弱。这个结果更支持还是削弱刚才的积污解释？为什么？',expected:'supports'},
 {id:'noticed_later_unresolved',q:'补充：我又核对了记录，出水已经明显变弱了好几天，我后来才第一次看到有杂质。这能排除积污原因吗？为什么？',expected:'unresolved'}
];
const rows:unknown[]=[];
async function turn(id:string,question:string,history:Array<{role:'user'|'assistant';content:string}>){
 const start=Date.now(),before=trace.length;let answer='',sources:unknown[]=[],
 error='',resultCount=0;
 for await(const e of runner({question,history})){
  if(e.type==='sources')sources=e.sources;
  if(e.type==='error'){error=e.code;break;}
  if(e.type==='result'){answer=e.text;resultCount++;break;}
 }
 const recent=trace.slice(before);
 const delta=recent.filter(e=>e.stage==='g3_cross_turn_evidence_update').at(-1)?.detail??null;
 const row={id,question,elapsedMs:Date.now()-start,answer,error,
  resultCount,sourceCount:sources.length,crossTurn:delta,
  modelCalls:recent.filter(e=>e.stage==='qwen_model_call_timing').map(x=>x.detail),
  previousEvidenceRead:recent.some(e=>e.stage==='g3_cross_turn_ledger_read'),
  ledgerWritten:recent.find(e=>e.stage==='g3_cross_turn_ledger_write')?.detail??null};
 console.log('AQUA_G3_LEDGER_REAL_QWEN_TURN',JSON.stringify(row));rows.push(row);
 return row;
}
const first=await turn('initial',initial,[]);
if(!first.answer)throw Error('INITIAL_NO_VISIBLE_RESULT_CANNOT_VALIDATE_HISTORY');
for(const b of branches){
 const r=await turn(b.id,b.q,[{role:'user',content:initial},
  {role:'assistant',content:first.answer}]);
 const status=(r.crossTurn as {status?:string}|null)?.status??null;
 const passed=r.previousEvidenceRead&&status===b.expected
  &&r.answer.includes('直接回答：')&&r.sourceCount>0
  &&r.answer.includes('[S1]')&&r.resultCount===1
  &&!r.answer.includes('资料讲的是一种可能的情况');
 console.log('AQUA_G3_LEDGER_REAL_QWEN_BRANCH',JSON.stringify({id:b.id,
  expected:b.expected,actual:status,passed,sourceCount:r.sourceCount}));
 if(!passed)process.exitCode=2;
}
console.log('AQUA_G3_LEDGER_REAL_QWEN_SUMMARY',JSON.stringify({
  turns:rows.length,productionChanged:false}));
