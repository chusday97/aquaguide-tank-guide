import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {mkdirSync,writeFileSync} from 'node:fs';
const cases=[
 {id:'old_real_breeding_red',q:'迷你鹦鹉鱼养了一个月还不产卵，怎么判断原因？'},
 {id:'fresh_breeding_rephrase',q:'家里的迷你鹦鹉鱼到家五周了没见产卵，我应该先弄清楚什么？'},
 {id:'unseen_vague_aquarium',q:'我缸里的鱼最近不太活跃，但还会抢食，是什么问题？'},
];
const rows:any[]=[];
for(const {id,q} of cases){
 const traces:any[]=[],events:any[]=[];const started=Date.now();
 const runner=createAquaM0TypedRunner({onTrace:r=>traces.push(r)});
 for await(const e of runner({question:q,history:[]}))events.push(e);
 const result=events.find(e=>e.type==='result')??null;
 const error=events.find(e=>e.type==='error')??null;
 const row={id,q,elapsedMs:Date.now()-started,result,error,traces};
 rows.push(row);
 console.log('REAL_GROUNDED_CASE',JSON.stringify({
  id,q,elapsedMs:row.elapsedMs,answer:result?.text,error,
  traceStages:traces.map(t=>t.stage),
  sourceIDs:result?.citedSourceIds??[],
  freshModelFollowup:traces.find(x=>x.stage==='open_evidence_gap_accepted')?.detail??null,
 }).slice(0,3000));
}
mkdirSync('evals/aquarium-qa',{recursive:true});
const out='evals/aquarium-qa/AQUA_M0_FIELD_SCOPE_GROUNDED_REAL_QWEN_20261109.json';
writeFileSync(out,JSON.stringify({at:new Date().toISOString(),scientificStatus:'NOT_EXPERT_APPROVED',rows},null,2));
console.log('GROUNDED_SUMMARY',JSON.stringify({tested:rows.length,
 answered:rows.filter(r=>r.result).length,
 derivedFromUser:rows.filter(r=>r.traces.some((t:any)=>t.stage==='open_evidence_gap_accepted')).length,
 conservative:rows.filter(r=>r.traces.some((t:any)=>t.stage==='open_evidence_gap_conservative')).length,
 failures:rows.filter(r=>r.error).length,output:out}));
