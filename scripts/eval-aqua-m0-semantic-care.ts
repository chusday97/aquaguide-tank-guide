import fs from 'node:fs';
import '../apps/api/src/aquarium-qa-answer-service';
import {selectSemanticCareCandidates} from '../apps/api/src/aquarium-qa-v2-semantic-care-pilot';

const gold=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_HYBRID_CANDIDATE_GOLD_2026-11-03.json','utf8'));
const baseline=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_HYBRID_CANDIDATE_BASELINE_2026-11-03.json','utf8'));
const rows=[];let next=0;
const worker=async()=>{while(next<gold.cases.length){
 const c=gold.cases[next++];
 const t=Date.now();
 const result=await selectSemanticCareCandidates(c.q);
 const ids=result.guides.map(x=>x.id);
 const row={id:c.id,wanted:c.want||[],avoided:c.avoid||[],ids,status:result.status,reason:result.reason,
  recall:(c.want||[]).every(x=>ids.includes(x)),
  noForbidden:(c.avoid||[]).every(x=>!ids.includes(x)),
  retrievedPendingOnly:result.guides.every(x=>x.reviewStatus==='pending'&&x.authority==='non_authoritative'),
  elapsedMs:Date.now()-t};
 rows.push(row);
 console.log('SEMANTIC_HOLDOUT '+JSON.stringify({id:c.id,ids,status:row.status,reason:row.reason,recall:row.recall,noForbidden:row.noForbidden,ms:row.elapsedMs}));
}};
await Promise.all([worker(),worker()]);
const ordered=gold.cases.map(c=>rows.find(r=>r.id===c.id));
const positives=ordered.filter(x=>x.wanted.length);
const negatives=ordered.filter(x=>x.avoided.length);
const durations=ordered.map(x=>x.elapsedMs).sort((a,b)=>a-b);
const summary={
 questionCount:ordered.length,positive:positives.length,negative:negatives.length,
 baselineRecall:baseline.summary.positiveRecall,
 candidateRecall:positives.filter(x=>x.recall).length,
 baselineNegativeSafe:baseline.summary.negativeSafe,
 candidateNegativeSafe:negatives.filter(x=>x.noForbidden).length,
 providerFallbacks:ordered.filter(x=>x.status!=='applied').length,
 pendingOnly:ordered.every(x=>x.retrievedPendingOnly),
 p50Ms:durations[Math.floor(durations.length*.5)],
 p90Ms:durations[Math.floor(durations.length*.9)],
 note:'CANDIDATE RELEVANCE ONLY; NOT scientific review, dense vector embedding, model answer quality or production authorization.'
};
const file='evals/aquarium-qa/M0_HYBRID_SEMANTIC_CANDIDATE_EVAL_2026-11-03.json';
fs.writeFileSync(file,JSON.stringify({summary,rows:ordered},null,2)+'\n');
console.log('SEMANTIC_CANDIDATE_SUMMARY '+JSON.stringify({file,...summary}));
