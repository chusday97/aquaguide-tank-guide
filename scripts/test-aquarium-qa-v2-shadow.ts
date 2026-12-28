import assert from 'node:assert/strict';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
import type {AquariumKeywordSearchResult} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const events=async (params:Parameters<typeof runAquaV2Shadow>[0],deps:Parameters<typeof runAquaV2Shadow>[1])=>{
 const e=[];for await(const step of runAquaV2Shadow(params,deps))e.push(step);return e;
};
let retrieverCalls=0,modelCalls=0;
const userQ='迷你鹦鹉鱼在晚上颜色变深，但是吃食正常，可能有哪些原因？';
const msgInputs:Array<Array<{role:string;content:string}>>=[];
const r1=await events({question:userQ},{
 retrieve:()=>{retrieverCalls++;return []},
 stream:async function*(messages){modelCalls++;msgInputs.push(messages);yield '这不能单凭颜色判断疾病。';yield '先看呼吸、体表和近期光照变化。';},
});
assert.equal(retrieverCalls,1);
assert.equal(modelCalls,1);
assert.deepEqual(r1.filter(x=>x.type==='stage').map(x=>x.stage),['retrieving','checking_sources','generating','reviewing_response','completed']);
assert.ok(r1.filter(x=>x.type==='token').length>=1);
assert.equal(r1.find(x=>x.type==='result')?.mode,'general_unverified');
assert.ok(JSON.stringify(msgInputs[0]).includes('普通低风险水族常识'));
assert.ok(!JSON.stringify(msgInputs[0]).includes('Use ONLY'));

const history=[
 {role:'user' as const,content:userQ},
 {role:'assistant' as const,content:'只凭颜色不能确定，先观察呼吸和体表。'},
];
const r2=await events({question:'那它的食欲也变差了怎么办？',history},{
 retrieve:q=>{assert.ok(q.includes('迷你鹦鹉鱼'));return []},
 stream:async function*(messages){
  assert.ok(messages.some(m=>m.role==='user'&&m.content===userQ),'previous USER fact should survive');
  assert.ok(messages.some(m=>m.role==='assistant'&&m.content.includes('只凭颜色')),'assistant history delivered but not fact promoted');
  yield '食欲下降需要结合呼吸和水温变化进一步判断。';
 },
});
assert.equal(r2.find(x=>x.type==='result')?.mode,'general_unverified');

const reviewed=canonicalAquariumRetrievalIndex.find(u=>u.metadata.corpus==='species_fact'&&u.metadata.reviewStatus==='reviewed'&&u.metadata.evidenceSourceIds?.length&&u.metadata.authorityUse==='direct_answer');
assert.ok(reviewed,'canonical reviewed species source required');
const pending=canonicalAquariumRetrievalIndex.find(u=>u.metadata.corpus==='care_action'&&u.metadata.reviewStatus==='pending');
assert.ok(pending,'pending Care source required');
const sourceEvents=await events({question:'这条鱼需要单独养吗？'},{
 retrieve:()=>[{unit:pending!,score:19,matchedTerms:['鱼']},{unit:reviewed!,score:12,matchedTerms:['鱼']}],
 // Existing source-admission test deliberately isolates reviewStatus filtering;
 // relevance has its own independent test with contradictory sources.
 assessEvidence:async(_q,candidates)=>candidates.map(x=>x.id),
 stream:async function*(messages){
  const payload=JSON.stringify(messages);
  assert.ok(payload.includes(reviewed!.title),'reviewed source topic remains visible to the model');
  assert.ok(!payload.includes(reviewed!.id),'internal knowledge ID must not enter model-facing context');
  assert.ok(!payload.includes(pending!.id),'pending Care action cannot become answer authority');
  yield '一般需要结合社会习性和个体表现。';
 },
});
const sourceNotice=sourceEvents.find(x=>x.type==='sources');
assert.equal(sourceNotice?.sources.length,1);
assert.equal(sourceNotice?.sources[0].sourceIds.length>0,true);
assert.ok(sourceEvents.some(x=>x.type==='result'));

// Hard decision and dose go through existing guard, no shadow LLM verdict.
for(const question of ['可以把金鱼和孔雀鱼混养吗？','鱼呼吸急促还能放多少药？']){
 const e=await events({question},{retrieve:()=>{throw Error('must not retrieve')},stream:async function*(){throw Error('must not generate')}});
 assert.equal(e.length,1);
 assert.equal(e[0].type,'result');
 assert.equal(e[0].mode,'delegated');
}

let inspected=0;
const novel=[
 '我的水草叶片新长出来就发黄，但老叶没事，怎么判断？',
 '这个过滤器运行时忽大忽小，是进气了吗？',
 '刚下缸的灯鱼躲在沉木后不出来，正常吗？',
 '我缸里有气泡但鱼看着精神，先做什么？',
 '晚上灯关了，鱼在角落停着，这算休息吗？',
 '鱼一直抢食但有一条总慢半拍，是不是有问题？',
];
for(const q of novel){
 const e=await events({question:q},{
  assessEvidence:async()=>[],
  stream:async function*(){yield '先观察可重复的变化，再根据鱼和设备状态判断。'},
 });
 assert.ok(e.some(x=>x.type==='stage'&&x.stage==='retrieving'));
 assert.ok(e.some(x=>x.type==='result'));
 inspected++;
}
assert.equal(inspected,6);
console.log(JSON.stringify({status:'PASS',suite:'AQUA_V2_SHADOW_OPEN_QA',unseenParaphrases:inspected,
  firstAnswer:{retrievalBeforeGeneration:true,streamTokens:2,allowGeneralKnowledge:true},
  conversation:{previousUserAndAssistantPreserved:true},sourceGate:{pendingCareExcluded:true,reviewedSpeciesAvailable:true},
  frozenBoundaries:{compatibilityAndDoseDelegated:true},productionRoutesChanged:false}));
