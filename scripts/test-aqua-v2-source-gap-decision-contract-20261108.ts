/** Source-gap prompt gate is general, not case-specific, source-improvising or public-route. */
import assert from 'node:assert/strict';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';
import {AQUA_V2_SOURCE_GAP_DECISION_CONTRACT} from '../apps/api/src/aquarium-qa-v2-source-gap-policy';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

type Msg={role:'system'|'user'|'assistant';content:string};
const promptOnly=async(question:string,retrieve:()=>any[]=()=>[],assessEvidence=async()=>[] as string[])=>{
 let prompt:Msg[]=[];let called=0;const events=[];
 for await(const event of runAquaV2LocalModelFirst({question},{
  retrieve,assessEvidence,verifyClaims:async()=>[],
  stream:async function*(messages){called++;prompt=messages;yield '现在还不能仅凭观察确定原因，可以先核对现有设备是否正常工作，留意变化。';},
 }))events.push(event);
 assert.equal(called,1);
 assert.ok(events.some(e=>e.type==='result'));
 return prompt[0]?.content??'';
};
const gapA=await promptOnly('水面附近的鱼比平时更频繁张嘴，现在还能吃东西，需要等检测吗？');
const gapB=await promptOnly('水草上突然长了一层东西，不太清楚是什么，能先观察吗？');
for(const [q,p] of [['A',gapA],['B',gapB]]){
 assert.ok(p.includes(AQUA_V2_SOURCE_GAP_DECISION_CONTRACT));
 assert.match(p,/第一句明确回答|不借助专业工具|用户现在不借助专业工具/u);
 assert.match(p,/不要求用户先购买测试工具|不因仍会进食/u);
 assert.doesNotMatch(p,/孔雀鱼|斑马鱼|水面张嘴.*缺氧的固定答案/u);
}
const neon=canonicalAquariumRetrievalIndex.find(x=>x.id==='species:sp_0431:socialBehavior');
assert.ok(neon);let hits=0;
const known=await promptOnly('红绿灯鱼需要多少条一起养？',()=>{hits++;return [{unit:neon,score:99,matchedTerms:['红绿灯鱼']}]},async()=>['S1']);
assert.equal(hits,1);
assert.ok(!known.includes(AQUA_V2_SOURCE_GAP_DECISION_CONTRACT),
 'reviewed and directly relevant candidate must keep prior source-answer strategy');
assert.match(known,/只有段落直接支持当前主张时才引用/u);
console.log('AQUA_V2_SOURCE_GAP_GENERAL_DECISION_CONTRACT_PASS',JSON.stringify({
 cases:3,noRelevantSource:2,reviewedSource:1,templateAnswers:0,actualModelCalls:0,scienceApproved:false,
}));
