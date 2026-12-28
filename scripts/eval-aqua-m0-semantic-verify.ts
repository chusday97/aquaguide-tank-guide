import fs from 'node:fs';
import '../apps/api/src/aquarium-qa-answer-service';
import {currentEligibleSemanticCareCandidates,verifySemanticCareCandidates} from '../apps/api/src/aquarium-qa-v2-semantic-care-pilot';
const gold=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_HYBRID_CANDIDATE_GOLD_2026-11-03.json','utf8'));
const first=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_HYBRID_SEMANTIC_CANDIDATE_EVAL_2026-11-03.json','utf8'));
const byId=new Map(currentEligibleSemanticCareCandidates().map(x=>[x.id,x]));
let idx=0;const rows=[];
const worker=async()=>{while(idx<gold.cases.length){
 const c=gold.cases[idx++],prior=first.rows.find(x=>x.id===c.id);
 const proposed=prior.ids.map(id=>byId.get(id));
 const t=Date.now();
 const result=await verifySemanticCareCandidates(c.q,proposed);
 const ids=result.guides.map(x=>x.id);
 const row={id:c.id,proposed:prior.ids,ids,wanted:c.want||[],avoided:c.avoid||[],
  recall:(c.want||[]).every(x=>ids.includes(x)),
  noForbidden:(c.avoid||[]).every(x=>!ids.includes(x)),
  status:result.status,reason:result.reason,elapsedMs:Date.now()-t,
  pendingOnly:result.guides.every(x=>x.reviewStatus==='pending'&&x.authority==='non_authoritative')};
 rows.push(row);
 console.log('SEMANTIC_VERIFY '+JSON.stringify({id:c.id,ids,status:row.status,reason:row.reason,recall:row.recall,noForbidden:row.noForbidden,ms:row.elapsedMs}));
}};
await Promise.all([worker(),worker()]);
const ordered=gold.cases.map(c=>rows.find(x=>x.id===c.id)),pos=ordered.filter(x=>x.wanted.length),neg=ordered.filter(x=>x.avoided.length);
const summary={total:ordered.length,positive:pos.length,negative:neg.length,
 baselineRecall:3,stage1Recall:first.summary.candidateRecall,verifiedRecall:pos.filter(x=>x.recall).length,
 baselineNegativeSafe:7,stage1NegativeSafe:first.summary.candidateNegativeSafe,verifiedNegativeSafe:neg.filter(x=>x.noForbidden).length,
 providerErrors:ordered.filter(x=>x.reason).length,allPending:ordered.every(x=>x.pendingOnly),
 note:'Second-stage verification of stored stage-one real-model selection. Not a fresh end-to-end run and not factual review.'};
const file='evals/aquarium-qa/M0_HYBRID_SEMANTIC_VERIFIED_EVAL_2026-11-03.json';
fs.writeFileSync(file,JSON.stringify({summary,rows:ordered},null,2)+'\n');
console.log('SEMANTIC_VERIFY_SUMMARY '+JSON.stringify({file,...summary}));
