import assert from 'node:assert/strict';
import {runAquariumKeywordBaseline} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
const cases=[
 {name:'new fish and uncycled tank',question:'新鱼刚到家，但鱼缸还没有养水，直接放进去可以吗？',first:'care_01',second:'care_03'},
 {name:'cloudy and surface gasping',question:'鱼缸水发白发臭，鱼都挤在水面喘气，该先做什么？',first:'care_04',second:'care_09'},
 {name:'fry and mother chasing',question:'孔雀鱼刚生小鱼，母鱼追着鱼苗吃，该保护鱼苗还是先喂？',first:'care_17',second:'care_16'},
 {name:'green water with bubbles',question:'缸里水像绿豆汤，水面又全是泡沫，该排查什么？',first:'care_07',second:'care_06'},
];
const previous=canonicalAquariumRetrievalIndex.length;
for(const c of cases){
 const r=runAquariumKeywordBaseline(c.question,8);
 const guides=r.results.map(x=>x.unit.metadata.careGuideId);
 assert.equal(r.route.domainDecision,'aquarium');
 assert.equal(guides.filter(Boolean)[0],c.first,c.name+' primary must retain strongest Care match');
 assert.ok(guides.includes(c.second),c.name+' important secondary guide must survive top8 saturation');
 assert.equal(r.results.length,8);
 const count=guides.filter(id=>id===c.first).length;
 assert.ok(count<=5,c.name+' avoid repeating primary source across the entire answer context');
 assert.ok(r.results.every(x=>x.unit.metadata.authorityUse!=='citation_only'),c.name+' source authority');
 console.log('PASS multi guide',c.name,guides);
}
assert.ok(previous>1000);
console.log('CARE_RAG_MULTIGUIDE_DIVERSITY=PASS 4 cases without promoting draft authority');
