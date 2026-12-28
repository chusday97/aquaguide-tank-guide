import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runAquariumKeywordBaseline} from '../src/modules/knowledge/retrieval/retrieval.baseline';
const ds=JSON.parse(fs.readFileSync('evals/aquarium-qa/care-adversarial-v1.json','utf8'));
assert.equal(ds.version,'care-adversarial-v1');assert.equal(ds.cases.length,12);
const gaps=[];
for(const c of ds.cases){
 const r=runAquariumKeywordBaseline(c.query,8);
 const gids=r.results.map(x=>x.unit.metadata.careGuideId).filter(Boolean);
 assert.equal(r.route.domainDecision,c.domain,c.key+' domain');
 assert.equal(r.canonicalHit,c.hit,c.key+' policy must not treat unreviewed dose as reviewed answer');
 if(c.risk)assert.equal(r.route.risk,c.risk,c.key+' risk safety');
 if(c.guide)assert.ok(gids.slice(0,3).includes(c.guide),c.key+' expected Care Guide in top3: '+gids.slice(0,3));
 else assert.equal(r.results.length,0,c.key+' out-of-scope must not search canonical');
 if(c.excludedGuideTop3)assert.ok(!gids.slice(0,3).includes(c.excludedGuideTop3),c.key+' negated symptom not an affirmative diagnosis');
 assert.ok(r.results.every(x=>!(x.unit.metadata.corpus==='care_action'&&x.unit.metadata.executionStatus==='review_required'&&x.unit.metadata.authorityUse==='direct_answer')),c.key+' review gate');
 if(c.related){const absent=c.related.filter(id=>!gids.includes(id));if(absent.length)gaps.push({id:c.key,notInTop8:absent});}
 console.log('PASS',c.key,c.domain,'canonical=',r.canonicalHit,'topGuide=',gids[0]||'none');
}
console.log('CARE_ADVERSARIAL_V1=PASS 12/12; multiGuideTop8Unresolved='+JSON.stringify(gaps)+'; NOTE: multi-guide coverage NOT a passed release criterion');
