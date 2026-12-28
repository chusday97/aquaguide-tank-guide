import fs from 'node:fs';
import {currentEligibleSemanticCareCandidates} from '../apps/api/src/aquarium-qa-v2-semantic-care-pilot';
import {extractModelObservedFacts,classifyModelObservationRelations} from '../apps/api/src/aquarium-qa-v2-observation-model';

const source=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_OBSERVATION_MODEL_55_QUESTION_EVAL_2026-11-03.json','utf8'));
const byId=new Map(currentEligibleSemanticCareCandidates().map(x=>[x.id,x]));
const rows=[];
for(const previous of source.rows){
 const parsed=await extractModelObservedFacts(previous.question,async()=>({facts:previous.facts}));
 const candidates=previous.selected.map(id=>byId.get(id)).filter(Boolean);
 const relations=classifyModelObservationRelations(parsed.facts,candidates);
 const direct=relations.filter(x=>x.relation==='direct_support').map(x=>x.guideId);
 const contrast=relations.filter(x=>x.relation==='contrast_differential').map(x=>x.guideId);
 rows.push({id:previous.id,set:previous.set,question:previous.question,
  wanted:previous.want,avoided:previous.avoid,
  direct,contrast,originalDirect:previous.direct,extracted:parsed.facts,
  recall:previous.want.every(id=>direct.includes(id)),safe:previous.avoid.every(id=>!direct.includes(id)),
  allPending:candidates.every(c=>c.reviewStatus==='pending'&&c.authority==='non_authoritative'),
  noCitation:relations.every(x=>x.citationAllowed===false)});
}
const group=set=>{const data=rows.filter(x=>x.set===set),pos=data.filter(x=>x.wanted.length),neg=data.filter(x=>x.avoided.length);return{total:data.length,positive:pos.length,negative:neg.length,recall:pos.filter(x=>x.recall).length,safe:neg.filter(x=>x.safe).length,allPending:data.every(x=>x.allPending),noCitation:data.every(x=>x.noCitation)}};
const summary={old25:group('old25'),new30:group('new30'),interpretation:'LOCAL deterministic replay of the 55 previously REAL model-extracted user text spans. No new model calls; candidate discovery outputs unchanged. Scope and negative polarity logic only; NOT scientific source validation.'};
const dest='evals/aquarium-qa/M0_OBSERVATION_RELATION_55_REPLAY_AFTER_FIXED_2026-11-03.json';
fs.writeFileSync(dest,JSON.stringify({summary,rows},null,2)+'\n');
console.log('MODEL_OBSERVATION_REPLAY '+JSON.stringify({dest,...summary}));
for(const row of rows.filter(x=>!x.recall||!x.safe))
 console.log('GAP '+JSON.stringify({set:row.set,id:row.id,question:row.question,wanted:row.wanted,avoided:row.avoided,direct:row.direct,contrast:row.contrast,extracted:row.extracted}));
