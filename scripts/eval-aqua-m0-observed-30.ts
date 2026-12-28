import fs from 'node:fs';
import '../apps/api/src/aquarium-qa-answer-service';
import {selectSemanticCareCandidates} from '../apps/api/src/aquarium-qa-v2-semantic-care-pilot';
import {relateSemanticCareCandidates} from '../apps/api/src/aquarium-qa-v2-observation-relations';

const file='evals/aquarium-qa/M0_OBSERVED_ENTITY_NEW_30_HOLDOUT_2026-11-03.json';
const gold=JSON.parse(fs.readFileSync(file,'utf8'));
let index=0;const results=[];
const worker=async()=>{while(index<gold.cases.length){
 const c=gold.cases[index++];
 const start=Date.now();
 const candidates=await selectSemanticCareCandidates(c.question);
 const relations=relateSemanticCareCandidates(c.question,candidates.guides);
 const direct=relations.filter(x=>x.relation==='direct_support').map(x=>x.guideId);
 const contrast=relations.filter(x=>x.relation==='contrast_differential').map(x=>x.guideId);
 const item={id:c.id,question:c.question,want:c.want,avoid:c.avoid,
  candidates:candidates.guides.map(x=>x.id),direct,contrast,status:candidates.status,reason:candidates.reason,
  recall:c.want.every(id=>direct.includes(id)),
  negativeSafe:c.avoid.every(id=>!direct.includes(id)),
  allPending:candidates.guides.every(x=>x.reviewStatus==='pending'&&x.authority==='non_authoritative'),
  noCitationPermission:relations.every(x=>x.citationAllowed===false),
  elapsedMs:Date.now()-start,
 };
 results.push(item);
 console.log('ENTITY_HOLDOUT '+JSON.stringify({id:c.id,ids:item.candidates,direct,contrast,recall:item.recall,negativeSafe:item.negativeSafe,status:item.status,ms:item.elapsedMs}));
}};
await Promise.all([worker(),worker()]);
const rows=gold.cases.map(x=>results.find(y=>y.id===x.id));
const positive=rows.filter(x=>x.want.length),negative=rows.filter(x=>x.avoid.length);
const summary={total:rows.length,positives:positive.length,negative:negative.length,
 candidateRecall:positive.filter(x=>x.want.every(id=>x.candidates.includes(id))).length,
 directRecall:positive.filter(x=>x.recall).length,
 negativeDirectSafe:negative.filter(x=>x.negativeSafe).length,
 errors:rows.filter(x=>x.status!=='applied').map(x=>x.id),
 allPending:rows.every(x=>x.allPending),
 noCitationPermission:rows.every(x=>x.noCitationPermission),
 notes:'Assistant-authored holdout written after relation schema code and before this evaluation. Real model candidate selection, deterministic relation typing. Does not certify truth or release.'
};
const output='evals/aquarium-qa/M0_OBSERVED_ENTITY_30_REAL_MODEL_EVAL_2026-11-03.json';
fs.writeFileSync(output,JSON.stringify({summary,rows},null,2)+'\n');
console.log('ENTITY_HOLDOUT_SUMMARY '+JSON.stringify({output,...summary}));
