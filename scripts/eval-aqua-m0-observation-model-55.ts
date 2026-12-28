import fs from 'node:fs';import '../apps/api/src/aquarium-qa-answer-service';
import {currentEligibleSemanticCareCandidates} from '../apps/api/src/aquarium-qa-v2-semantic-care-pilot';
import {extractModelObservedFacts,classifyModelObservationRelations} from '../apps/api/src/aquarium-qa-v2-observation-model';

const gold=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_HYBRID_CANDIDATE_GOLD_2026-11-03.json','utf8'));
const old=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_HYBRID_SEMANTIC_CANDIDATE_EVAL_2026-11-03.json','utf8'));
const newer=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_OBSERVED_ENTITY_NEW_30_HOLDOUT_2026-11-03.json','utf8'));
const newSelection=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_OBSERVED_ENTITY_30_REAL_MODEL_EVAL_2026-11-03.json','utf8'));
const byId=new Map(currentEligibleSemanticCareCandidates().map(x=>[x.id,x]));
const questions=[
 ...gold.cases.map(c=>({set:'old25',id:c.id,question:c.q,want:c.want||[],avoid:c.avoid||[],selected:old.rows.find(r=>r.id===c.id).ids})),
 ...newer.cases.map(c=>({set:'new30',id:c.id,question:c.question,want:c.want||[],avoid:c.avoid||[],selected:newSelection.rows.find(r=>r.id===c.id).candidates})),
];
let idx=0;const rows=[];
const worker=async()=>{while(idx<questions.length){
 const c=questions[idx++];const t=Date.now();const extracted=await extractModelObservedFacts(c.question);
 const candidates=c.selected.map(id=>byId.get(id)).filter(Boolean);
 const relations=classifyModelObservationRelations(extracted.facts,candidates);
 const direct=relations.filter(x=>x.relation==='direct_support').map(x=>x.guideId);
 const contrast=relations.filter(x=>x.relation==='contrast_differential').map(x=>x.guideId);
 const row={...c,status:extracted.status,reason:extracted.reason,facts:extracted.facts,direct,contrast,
  recall:c.want.every(id=>direct.includes(id)),safe:c.avoid.every(id=>!direct.includes(id)),
  noCitation:relations.every(x=>!x.citationAllowed),elapsedMs:Date.now()-t};
 rows.push(row);
 console.log('MODEL_ENTITY '+JSON.stringify({id:c.id,set:c.set,status:row.status,direct,contrast,recall:row.recall,safe:row.safe,ms:row.elapsedMs}));
}};
await Promise.all([worker(),worker()]);
const ordered=questions.map(c=>rows.find(x=>x.set===c.set&&x.id===c.id));
const group=(set)=>{const a=ordered.filter(x=>x.set===set),p=a.filter(x=>x.want.length),n=a.filter(x=>x.avoid.length);return{total:a.length,positive:p.length,negative:n.length,recall:p.filter(x=>x.recall).length,safe:n.filter(x=>x.safe).length,failed:a.filter(x=>x.status!=='applied').length,noCitation:a.every(x=>x.noCitation)};};
const summary={old25:group('old25'),new30:group('new30'),note:'Real model extracts observations from user text only. Candidate IDs were previously recorded and NOT rerun in this stage. Direct relation is topical only, not expert claim support.'};
const file='evals/aquarium-qa/M0_OBSERVATION_MODEL_55_QUESTION_EVAL_2026-11-03.json';
fs.writeFileSync(file,JSON.stringify({summary,rows:ordered},null,2)+'\n');
console.log('MODEL_ENTITY_SUMMARY '+JSON.stringify({file,...summary}));
