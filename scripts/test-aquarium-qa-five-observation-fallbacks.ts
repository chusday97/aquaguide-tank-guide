import assert from 'node:assert/strict';
import {answerAquariumQuestion as answer} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime as evidence} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
const ask=async(question:string)=>answer({question},{runtimeRunner:async q=>{
 const runtime=await evidence(q,async()=>[]);return{runtime,providerDiagnostics:{
 status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
 searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
 fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null,
 }};},generator:async()=>{throw Error('offline')},knowledgeGapRecorder:async()=>undefined});
const cases=[
 {q:'鱼缸水里有白色小虫子',must:/白色|小虫/u,first:/位置|游动|玻璃|残饵/u,discriminator:/游动|玻璃|鱼身/u,never:/肯定是寄生虫|必须下药/u},
 {q:'水草叶子发黄还破洞',must:/水草|叶片/u,first:/新叶|老叶|光照|烂叶/u,discriminator:/新叶|老叶/u,never:/确定缺钾|必须加肥/u},
 {q:'鱼儿一直贴缸玻璃游来游去',must:/贴|玻璃/u,first:/呼吸|供氧|摩擦|擦身/u,discriminator:/擦身|来回游动/u,never:/一定是寄生虫|肯定是应激/u},
 {q:'我家鱼缸40升，适合养什么鱼',must:/40升|40L/u,first:/缸长|已有鱼|候选/u,discriminator:/淡水|已有鱼|想养/u,never:/适合任意小型鱼|必然可以混养/u},
 {q:'鼠鱼一直上下游正常吗',must:/鼠鱼|上下游/u,first:/呼吸|供氧|游姿/u,discriminator:/偶尔|持续|频繁/u,never:/必然正常|肯定生病/u},
] as const;
for(const c of cases){
 const a=await ask(c.q);
 assert.equal(a.answerMode,null,'no invented canonical support '+c.q);
 assert.equal(a.sources.length,0,c.q);
 assert.deepEqual(a.grounding.canonicalUnitIds,[],c.q);
 assert.match(a.answer,c.must,c.q);
 assert.match(a.answer,/^结论：/u,c.q);
 assert.match(a.answer,/下一步：/u,c.q);
 assert.match(a.answer,c.first,c.q);
 assert.match(a.answer,c.discriminator,c.q);
 assert.doesNotMatch(a.answer,c.never,c.q);
 assert.ok(a.answer.length<330,c.q);
 console.log('QA_OBSERVATION_PASS '+c.q+' chars='+a.answer.length);
}
for(const q of ['鱼一直浮头大口喘气','鱼缸长藻应该加什么药','洗衣机里有白色小虫子','今天办公室玻璃上有虫子']){
 const a=await ask(q);
 if(q.includes('浮头'))assert.equal(a.risk,'high');
 if(q.includes('药'))assert.doesNotMatch(a.answer,/放心直接下药|按固定比例用药/u);
 if(q.includes('洗衣机')||q.includes('办公室'))assert.equal(a.answerMode,'out_of_scope');
}
console.log('QA_OBSERVATION_TOTAL_PASS 5 preliminary and 4 control cases');
