/** Existing source authority for differently described pump noises. */
import assert from 'node:assert/strict';
import {findCheckedGeneralEnvironmentalFacts,renderCheckedGeneralFactAnswer} from './aqua-rag-m0-checked-general-facts';
import {mapAquaApprovedCausalStatements} from './aqua-rag-m0-source-cause-ranker';
const task=(q:string)=>({task:'cause' as const,subjectQuote:q,target:q,searchTerms:[]});
const requests=[
 '鱼缸气泵偶尔发出嗡嗡声，气泡数量基本正常，是什么原因？',
 '鱼缸增氧泵有时发出异响，气泡并没有变少，是什么原因？',
 '鱼缸空气泵持续有噪声，但出气还正常，可能怎么回事？',
];
for(const q of requests){
 const facts=findCheckedGeneralEnvironmentalFacts(q,task(q));
 assert.equal(facts.length,2,q+' should retrieve existing verified JBL publisher facts');
 assert.ok(facts.every(f=>f.topic==='air_pump_noise'));
 const r=mapAquaApprovedCausalStatements(q,facts);
 assert.ok(r.has('public:jbl:airpump-external-vibration-cause'),q+' should conditionally admit independently source-bound external vibration');
 const compiled=renderCheckedGeneralFactAnswer(facts,{ids:facts.map(f=>f.id),
  check:'观察气泵外壳是否与柜壁等其他物体接触'},q);
 assert.match(compiled.text,/可能|振动/u);
 assert.doesNotMatch(compiled.text,/轴承损坏|内部风扇|电压故障|拆开|关闭电源/u);
 assert.deepEqual(compiled.sourceIds,['public:jbl:airpump-installation-noise']);
}
for(const q of [
 '汽车发动机偶尔发出嗡嗡声是什么原因？',
 '鱼缸气泵漏电，怎么拆开维修？',
 '鱼缸里的虾发出异响，怎么回事？',
]){
 const fs=findCheckedGeneralEnvironmentalFacts(q,task(q));
 assert.equal(fs.filter(f=>f.topic==='air_pump_noise').length,0,q);
}
console.log('AQUA_G3_JBL_GENERAL_PUMP_NOISE_SOURCE_SCOPE_PASS');
