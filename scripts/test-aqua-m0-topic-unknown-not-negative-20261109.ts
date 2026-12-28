/** Aqua M0: selecting a retrieval facet supplies no negative symptom evidence.
 * Frozen real Qwen answer + independent unseen semantic controls.
 * Guard changes only unsupported epistemic jumps, never fabricates facts.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gateAquaV2NavigationTopicSafety}
 from '../apps/api/src/aquarium-qa-v2-navigation-topic-safety';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';
const audit=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/AQUA_M0_REAL_QWEN_CLARIFY_LIVE_REACT_20261109_051417433Z.json','utf8'
)) as {actualRagRequest:{question:string};answerExcerpt:string};
const question=audit.actualRagRequest.question;
const realText=audit.answerExcerpt.split('Direct answer\n\n')[1]!.split('\n\nNo verifiable citations')[0]!
 .replace(/\n\nMore context\n\n/u,'\n\n');
assert.match(realText,/未报告明显异常|而非立即危及生命/u,'use frozen real model failure');
const out=gateAquaV2NavigationTopicSafety(realText,question,[]);
assert.ok(out.active,'selected facet must trigger review');
assert.ok(out.changedCount>=2,'both unsupported severity and fabricated absence must be reviewed');
assert.doesNotMatch(out.text,/未报告明显异常|而非立即危及生命的急症/u);
assert.match(out.text,/呼吸|过滤|观察/u,'retain useful model response');
assert.ok(out.text.length>70,'not a generic one-line canned answer');
const other='我的孔雀鱼怎么了？；用户希望优先检索的方面：身体外观（尚未报告此方面的具体异常）；咨询领域：鱼缸养护';
const cases=[
 ['既然用户没提到白点，所以这不是感染，暂时可以放心。','既然用户没提到白点|这不是感染'],
 ['未说明出现喘气，因此不像急症；先观察鱼的活动。','不像急症'],
 ['虽然不知道有没有浮头，但目前情况不严重。','目前情况不严重'],
 ['没有提供某症状的说明，意味着没有相关风险。','意味着没有相关风险'],
] as const;
for(const [input,bad] of cases){
 const result=gateAquaV2NavigationTopicSafety(input,other,[]);
 assert.doesNotMatch(result.text,new RegExp(bad),input);
 assert.ok(result.changedCount>0,input);
}
for(const text of [
 '目前无法因为用户没有报告症状就排除疾病。',
 '用户已明确说没有浮头，不过这不代表水质安全。',
 '如果出现浮头、呼吸明显加快或侧翻，需要重新判断风险。',
 '目前是否存在呼吸异常还不知道，先观察呼吸频率。',
 '孔雀鱼环境记录：水温 18–28°C [S1]；pH 7–8 [S1]。',
]){
 const res=gateAquaV2NavigationTopicSafety(text,question,['S1']);
 assert.equal(res.text,text,'never rewrite uncertainty, actual user observations or reviewed facts: '+text);
}
const noFacet=gateAquaV2NavigationTopicSafety(realText,'我的孔雀鱼浮头喘气，怎么办？',[]);
assert.equal(noFacet.text,realText);
assert.equal(noFacet.active,false);
// Actual V2 local runner path, archived real model draft, no live model calls.
const events=[];
for await(const e of runAquaV2LocalModelFirst({question,history:[]},{
 retrieve:()=>[],assessEvidence:async()=>[],verifyClaims:async()=>[],
 stream:async function*(){yield realText;},
}))events.push(e);
const result=events.find(x=>x.type==='result');
assert.ok(result&&result.type==='result');
assert.doesNotMatch(result.text,/未报告明显异常|而非立即危及生命的急症/u);
assert.ok(result.text.length>70,'real V2 should retain dynamic model guidance');
assert.equal(events.filter(x=>x.type==='token').map(x=>x.text).join(''),result.text,
 'never send unreviewed draft tokens before semantic safety gate');
console.log('AQUA_UNKNOWN_TOPIC_NOT_NEGATIVE_EVIDENCE_REAL_QWEN_REPLAY_PASS',JSON.stringify({
 archivedRealModel:true,offTopicNegativeCases:cases.length,safeNegatives:5,
 localFullV2Replay:true,modelCalls:0,scientificApproval:false,
}));
