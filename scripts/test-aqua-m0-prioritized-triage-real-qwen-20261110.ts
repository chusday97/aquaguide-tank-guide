import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const questions=[
 {id:'vague_eating',question:'我的鱼最近状态不太对劲，但还能吃东西，我应该先看什么？'},
 {id:'vague_water',question:'水感觉不太对劲，鱼还会吃，我先看哪里？'},
 {id:'single_hiding',question:'只有一条鱼最近总是躲在缸角，但喂食还会出来，先留意什么？'},
];
const rows:any[]=[];
for(const {id,question} of questions){
 const t=Date.now(),events:any[]=[],trace:any[]=[];
 const runner=createAquaM0TypedRunner({onTrace:x=>trace.push(x)});
 for await(const e of runner({question,history:[]}))events.push(e);
 const result=events.find(e=>e.type==='result');
 const error=events.find(e=>e.type==='error');
 const scope=trace.find(e=>e.stage==='open_evidence_gap_accepted')?.detail??null;
 const ret={id,question,ms:Date.now()-t,result,error,scope,
   repair:trace.find(e=>e.stage==='open_evidence_gap_repair')?.detail??null,
   raw:trace.find(e=>e.stage==='open_evidence_gap_model_raw')?.detail?.raw??''};
 rows.push(ret);
 console.log('ACTUAL_QWEN_FOCUS',JSON.stringify({
  id,ms:ret.ms,text:result?.text,error,scope,raw:ret.raw
 }).slice(0,2100));
}
mkdirSync('evals/aquarium-qa',{recursive:true});
const path='evals/aquarium-qa/AQUA_M0_DYNAMIC_OBSERVATION_FOCUS_REAL_QWEN_20261110.json';
writeFileSync(path,JSON.stringify({at:new Date().toISOString(),status:'LOCAL_NOT_SCIENCE_SIGNOFF',rows},null,2));
console.log('DYNAMIC_FOCUS_SUMMARY',JSON.stringify({
 total:rows.length,answered:rows.filter(r=>r.result).length,
 focused:rows.filter(r=>r.result?.text.includes('下一步：')).length,
 failed:rows.filter(r=>r.error).length,path}));
assert.equal(rows.filter(r=>r.result).length,3);
assert.ok(rows.every(r=>!r.result?.text?.includes('先明确「')));
