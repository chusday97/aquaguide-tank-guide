import assert from 'node:assert/strict';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
import {formatAquaV2SafeAnswer} from '../apps/api/src/aquarium-qa-v2-answer-editor';

const history=[
 {role:'user' as const,content:'迷你鹦鹉鱼肚子发红，不产卵'},
 {role:'assistant' as const,content:'可能是正常发色，建议测水质和换水。'},
 {role:'user' as const,content:'你认真的吗'},
 {role:'assistant' as const,content:'是的，我是认真的。先测水质。'},
];
const nextQuestion='但是她之前已经生过了';
let messagesSeen:Array<{role:string;content:string}>=[];
const events=[];
for await(const step of runAquaV2Shadow({question:nextQuestion,history},{
 retrieve:()=>[],assessEvidence:async()=>[],
 stream:async function*(messages){
  messagesSeen=messages;
  yield '**结论**\n之前产过卵是新信息，需要更新判断。\n\n**理由**\n既往产卵说明曾经成功繁殖，但不能直接推出这次红肚就是憋卵。\n\n**先做**\n- 换掉20%–30%的水。\n- 观察红区是否为局部、鱼是否正常吃食和呼吸。';
 },
}))events.push(step);
assert.equal(messagesSeen.filter(x=>x.role==='user').length,3);
assert.ok(messagesSeen[0]?.content.includes('补充新事实')||messagesSeen[0]?.content.includes('纠错'),'must explicitly prioritize user corrections');
const result=events.find(e=>e.type==='result');
assert.ok(result&&result.type==='result');
assert.ok(result.text.includes('之前产过卵'),'new fact preserved');
assert.ok(!result.text.includes('20%–30%'),'unverified partial-water-change figure blocked');
assert.ok(result.text.includes('观察红区'),'safe observation preserved');
assert.ok(events.filter(x=>x.type==='token').every(x=>x.type!=='token'||!x.text.includes('20%–30%')),'never show invalid fraction before final');
const badActions=[
 '现在先换20%-30%的水，并停食一天。',
 '先关闭出水口，看鱼是否还浮头。',
 '新缸放入少量敏感指示生物看看能否活。',
 '直接加倍用药，再升温到32℃。',
];
for(const sentence of badActions){
 const check=formatAquaV2SafeAnswer('**结论**\n先别凭一个变化下诊断。\n\n**先做**\n- '+sentence+'\n- 观察呼吸和进食。');
 assert.ok(!check.text.includes(sentence),'unsupported action not retained '+sentence);
 assert.ok(check.text.includes('观察呼吸和进食'),'safe actions survive');
 assert.ok(check.removedUnsafeActions>0);
}
const contradictory='先断电拆检滤棉和叶轮；处理期间保持过滤和供氧运行。';
const screened=formatAquaV2SafeAnswer('**建议**\n- '+contradictory+'\n- 先确认鱼的呼吸是否平稳。');
assert.ok(!screened.text.includes(contradictory),'contradictory power-off and operation must be blocked');
assert.ok(screened.text.includes('确认鱼的呼吸'),'safe observation survives');
assert.ok(formatAquaV2SafeAnswer('断电检查过滤器，检查结束并重新装好后再启动。').text.includes('再启动'),'legitimate sequential restart must survive');
assert.ok(formatAquaV2SafeAnswer('**结论**\n目前不能把变红等同于发情。\n\n**先做**\n- 观察红区和进食。').text.includes('变红'));
console.log('V2_ACTION_EDITOR_CONTEXT_UPDATE_AND_SAFE_OUTPUT_PASS');
