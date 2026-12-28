import fs from 'node:fs';
import {currentEligibleSemanticCareCandidates} from '../apps/api/src/aquarium-qa-v2-semantic-care-pilot';
import {relateSemanticCareCandidates,extractObservedFacts} from '../apps/api/src/aquarium-qa-v2-observation-relations';

const gold=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_HYBRID_CANDIDATE_GOLD_2026-11-03.json','utf8'));
const stage1=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_HYBRID_SEMANTIC_CANDIDATE_EVAL_2026-11-03.json','utf8'));
const byId=new Map(currentEligibleSemanticCareCandidates().map(x=>[x.id,x]));
const rows=gold.cases.map(c=>{
 const prior=stage1.rows.find(x=>x.id===c.id);
 const candidates=prior.ids.map(id=>byId.get(id));
 const assessed=relateSemanticCareCandidates(c.q,candidates);
 const direct=assessed.filter(r=>r.relation==='direct_support').map(r=>r.guideId);
 const contrast=assessed.filter(r=>r.relation==='contrast_differential').map(r=>r.guideId);
 return {id:c.id,question:c.q,expected:c.want??[],avoid:c.avoid??[],candidates:prior.ids,direct,contrast,
  good:(c.want??[]).every(id=>direct.includes(id)),
  safe:(c.avoid??[]).every(id=>!direct.includes(id)),
  actualFacts:extractObservedFacts(c.q),
  assessments:assessed};
});
const pos=rows.filter(x=>x.expected.length),neg=rows.filter(x=>x.avoid.length);
const summary={total:rows.length,positives:pos.length,negatives:neg.length,
 directRecall:pos.filter(x=>x.good).length,
 negativeDirectSafe:neg.filter(x=>x.safe).length,
 firstStageRecall:stage1.summary.candidateRecall,
 firstStageNegativeSafe:stage1.summary.candidateNegativeSafe,
 riskAndAuthority:'pending/non_authoritative only; candidate relations are not claim-level scientific verification'};
const file='evals/aquarium-qa/M0_OBSERVED_ENTITY_RELATION_25_EVAL_2026-11-03.json';
fs.writeFileSync(file,JSON.stringify({summary,rows},null,2)+'\n');
console.log('OBSERVATION_RELATION_25 '+JSON.stringify({file,...summary}));
for(const r of rows.filter(x=>!x.good||!x.safe))
 console.log('GAP '+JSON.stringify({id:r.id,q:r.question,candidates:r.candidates,direct:r.direct,contrast:r.contrast,facts:r.actualFacts}));
