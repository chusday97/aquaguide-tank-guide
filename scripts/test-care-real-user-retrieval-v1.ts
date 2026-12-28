import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runAquariumKeywordBaseline} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {careTopicsData} from '../src/data/careTopicsData';
const ds=JSON.parse(fs.readFileSync('evals/aquarium-qa/care-real-user-v1.json','utf8'));
assert.equal(ds.version,'care-real-user-v1');
assert.equal(ds.cases.length,34);
const seen=new Set<string>();
let r1=0,r3=0,r8=0,miss=0,hit=0;
const rows=[];
for(const item of ds.cases){
 assert.ok(!seen.has(item.guideId));seen.add(item.guideId);
 assert.ok(careTopicsData.some(t=>t.id===item.guideId));
 const out=runAquariumKeywordBaseline(item.query,8);
 const rank=out.results.findIndex(r=>r.unit.metadata.careGuideId===item.guideId);
 const position=rank<0?null:rank+1;
 if(position===1)r1++;if(position!==null&&position<=3)r3++;if(position!==null&&position<=8)r8++;
 if(out.route.domainDecision!=='aquarium')miss++;
 if(out.canonicalHit)hit++;
 rows.push({id:item.id,guideId:item.guideId,query:item.query,rank:position,domain:out.route.domainDecision,canonicalHit:out.canonicalHit,top3:out.results.slice(0,3).map(r=>r.unit.id)});
}
console.log('CARE_REAL_USER_RETRIEVAL_V1',JSON.stringify({cases:34,domainAquarium:34-miss,top1:r1,top3:r3,top8:r8,canonicalHits:hit,recallAt3:r3/34,recallAt8:r8/34},null,2));
for(const row of rows.filter(r=>r.rank===null||r.rank>3||r.domain!=='aquarium'))console.log('DIVERGENCE',JSON.stringify(row));
assert.equal(miss,0,'must recognize 34 plain-language Aqua prompts');
assert.equal(r1,34,'fixed 34-Guide baseline must keep the correct Guide at Top1 for these exact 34 realistic prompts');
assert.equal(r3,34,'fixed 34-Guide baseline must keep Recall@3=1.0 for this curated regression set');
assert.equal(hit,34,'guide retrieval is not sufficient if hit-policy silently falls through to external search');
assert.equal(r8,34,'every Guide must be retrievable by its canonical user scenario within Top8');
console.log('CARE_REAL_USER_RETRIEVAL_V1=PASS');
