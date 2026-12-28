import assert from 'node:assert/strict';
import {createAquaM0TypedRunner,projectAquaCompatibilityRagAnswer} from './aqua-rag-m0-typed-runner';
const pairs=[
 {question:'迷你鹦鹉鱼和天使鱼可以混养吗？有什么风险与条件？推荐温和替代鱼',status:'caution',risk:'fin_nipping_target_vulnerability'},
 {question:'迷你鹦鹉鱼和白金雷龙能混养吗？',status:'not_recommended',risk:'pair_rule_predation_threat'},
 {question:'宝莲灯和熊猫鼠能一起养吗？',status:'caution',risk:'ph_range_edge_overlap'},
 {question:'月光鱼和樱桃灯可以一起养吗？',status:'compatible',risk:null},
] as const;
let modelCalls=0;
const runner=createAquaM0TypedRunner({generate:async()=>{modelCalls++;throw Error('UNAUTHORIZED_MODEL_CALL');}});
for(const pair of pairs){
 const projection=projectAquaCompatibilityRagAnswer(pair.question);
 assert.ok(projection,pair.question);
 assert.equal(projection.status,pair.status);
 assert.equal(projection.scope,'species_only');
 // Domain metadata is not the user-facing risk list. A directly reviewed
 // PairRule may be summarized as reviewed_pair_rule in metadata, while the
 // exact predation risk must still be preserved in riskRuleCodes.
 assert.ok(projection.ruleCodes.length>0,'canonical domain metadata required');
 if(pair.risk)assert.ok(projection.riskRuleCodes.includes(pair.risk),pair.risk);
 assert.ok(projection.text.includes('入缸权限'));
 assert.ok(projection.text.includes('水质参考'));
 assert.ok(projection.text.includes('更合适的选择'));
 assert.ok(!/允许直接入缸|已批准入缸|可以放心入缸/u.test(projection.text));
 assert.doesNotMatch(projection.text,/水质稳住就能养|每种至少养\s*\d+\s*[–—-]\s*\d+\s*条|更好伺候/u);
 if(pair.risk==='ph_range_edge_overlap'){
  assert.match(projection.text,/没有稳定缓冲空间|没有调整余量/u);
  assert.match(projection.text,/不构成正式加鱼许可/u);
 }
 const events=[];
 for await(const event of runner({question:pair.question,history:[]}))
  events.push(event);
 const output=events.find(x=>x.type==='result');
 assert.ok(output,'a pair question must reach the user-visible result');
 assert.equal(output.text,projection.text,'one existing Domain verdict must be used by RAG');
 assert.ok(events.some(e=>e.type==='sources'));
 assert.ok(events.some(e=>e.type==='stage'&&e.stage==='completed'));
 console.log('AQUA_RAG_COMPAT_REAL_DOMAIN_RESULT',JSON.stringify({species:projection.selectedSpeciesIds,status:projection.status,risks:projection.ruleCodes,alternatives:projection.alternativeSpeciesIds,sources:projection.sources.length,mode:output.mode}));
}
assert.equal(modelCalls,0,'no paid/local model needed for exact structured pairing');
for(const q of ['迷你鹦鹉鱼怎么养？','股票适不适合买？','熊猫鼠能不能单独养？'])
 assert.equal(projectAquaCompatibilityRagAnswer(q),null,'non-pair RAG topics stay on existing paths');
console.log('AQUA_RAG_COMPATIBILITY_DOMAIN_PROJECTION_PASS',JSON.stringify({cases:pairs.length,modelCalls,sourceOwner:'existing_compatibility_domain',stockingPermissionsAdded:0}));
