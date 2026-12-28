import fs from 'node:fs';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';

const gold=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_HYBRID_CANDIDATE_GOLD_2026-11-03.json','utf8'));
const rows=[];
for(const c of gold.cases){
 const selected=[];let mode='',cites=[],errored=false;
 for await(const e of runAquaV2Shadow({question:c.q},{enableUnreviewedCarePilot:true,
  assessEvidence:async()=>[],stream:async function*(){yield '先看现象发生在哪里，再核对对应资料。';},
 })){if(e.type==='context')selected.push(...e.guides.map(g=>g.knowledgeId.replace('care:','').replace(':summary','')));
  if(e.type==='result'){mode=e.mode;cites=e.citedSourceIds;}
  if(e.type==='error')errored=true;}
 const wanted=c.want||[];const avoided=c.avoid||[];
 rows.push({id:c.id,wanted,avoided,selected,recall:wanted.every(id=>selected.includes(id)),noForbidden:avoided.every(id=>!selected.includes(id)),fakeCitation:cites.length>0,mode,errored});
}
const positive=rows.filter(r=>r.wanted.length),negative=rows.filter(r=>r.avoided.length);
const summary={total:rows.length,positive:positive.length,negative:negative.length,
 positiveRecall:positive.filter(r=>r.recall).length,negativeSafe:negative.filter(r=>r.noForbidden).length,
 errors:rows.filter(r=>r.errored).length,fakeCitations:rows.filter(r=>r.fakeCitation).length};
const file='evals/aquarium-qa/M0_HYBRID_CANDIDATE_BASELINE_2026-11-03.json';
fs.writeFileSync(file,JSON.stringify({summary,rows},null,2)+'\n');
console.log('HYBRID_CANDIDATE_BASELINE '+JSON.stringify(summary));
for(const r of rows.filter(r=>!r.recall||!r.noForbidden))console.log('GAP '+JSON.stringify({id:r.id,want:r.wanted,avoid:r.avoided,selected:r.selected}));
