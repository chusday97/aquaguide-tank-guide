import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runAquariumKeywordBaseline} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {careTopicsData} from '../src/data/careTopicsData';
const data=JSON.parse(fs.readFileSync('evals/aquarium-qa/care-paraphrase-v2.json','utf8'));
assert.equal(data.version,'care-paraphrase-v2');assert.equal(data.cases.length,30);
const guideSet=new Set(careTopicsData.map(g=>g.id));let domainPass=0,guideTop8Pass=0,guideTop3Pass=0,hitPass=0;const errors=[];
for(const item of data.cases){
 for(const id of item.guides)assert.ok(guideSet.has(id),item.id+': canonical guide not found');
 const res=runAquariumKeywordBaseline(item.query,8);
 const guideIds=res.results.map(x=>x.unit.metadata.careGuideId).filter(Boolean);
 const domainOk=res.route.domainDecision===item.domain;
 const guide8Ok=item.guides.every(id=>guideIds.includes(id));
 const guide3Ok=item.guides.every(id=>guideIds.slice(0,3).includes(id));
 const hitOk=!item.canonicalHit || res.canonicalHit;
 if(domainOk)domainPass++;if(guide8Ok)guideTop8Pass++;if(guide3Ok)guideTop3Pass++;if(hitOk)hitPass++;
 if(!domainOk||!guide8Ok||!hitOk)errors.push({id:item.id,query:item.query,expected:item.guides,domain:res.route.domainDecision,canonicalHit:res.canonicalHit,top8:guideIds,rank:item.guides.map(id=>guideIds.indexOf(id)+1)});
 if(item.id==='ich-dose')assert.equal(res.canonicalHit,false,'unreviewed dosage cannot be a direct canonical answer');
 if(item.domain==='out_of_scope'){assert.equal(res.results.length,0,'out-of-domain cannot retrieve Care units');assert.equal(res.canonicalHit,false);}
 for(const r of res.results){assert.ok(!(r.unit.metadata.corpus==='care_action'&&r.unit.metadata.executionStatus==='review_required'&&r.unit.metadata.authorityUse==='direct_answer'),item.id+' cannot promote draft actions');}
}
const metrics={cases:30,domain:domainPass,allGuidesTop8:guideTop8Pass,allGuidesTop3:guideTop3Pass,requiredCanonicalHits:hitPass,errors};
console.log('CARE_PARAPHRASE_V2',JSON.stringify(metrics,null,2));
assert.equal(domainPass,30,'all explicit aquarium queries must route as aquarium and creative requests remain out-of-domain');
assert.equal(guideTop8Pass,30,'all source-grounded guide targets must be retrievable within bounded Top8');
assert.equal(hitPass,30,'non-dose prompts with clear canonical coverage should not unnecessarily miss local knowledge');
console.log('CARE_PARAPHRASE_V2=PASS');
