/** General G3: a source-reviewed direct cause + two VERBATIM USER signs
 * supports only a bounded compatibility update, not a diagnosis.
 * This regression contains test observations, NOT runtime FAQ answers.
 */
import assert from 'node:assert/strict';
import {deriveAquaG3UserReportedTimelineCheck,
 deriveAquaG3ReviewedOutcomeContrast}
 from './aqua-rag-m0-discriminating-next-check';
const cases=[
 {q:'我的鱼缸气泵在运转时会轻轻移动，有时碰到柜壁发出敲击声。这可能是什么原因？怎样区分是碰撞声还是另一个来源？',
  cause:'气泵振动可能使其在柜内轻微移动，并撞击柜壁或其他物体发出敲击声'},
 {q:'鱼缸过滤器积了不少碎屑，感觉过滤效率比之前低。这可能是什么原因？怎么区分？',
  cause:'当过滤器像吸尘器一样收集碎屑，如果最终没有清空或清理，其工作效率可能无法保持'}
];
for(const c of cases){
 const approved=[{passageId:'publisher-reviewed-cause#0',
  kind:'cause' as const,text:c.cause}];
 const check=deriveAquaG3UserReportedTimelineCheck(c.q,approved);
 assert.ok(check,'source-reviewed, two actually reported observations');
 const result=deriveAquaG3ReviewedOutcomeContrast(c.q,check!,approved);
 assert.ok(result,'source-directed check gives both future outcomes');
 assert.ok(result.supports.includes('更符合'));
 assert.ok(result.weakens.includes('减弱'));
 assert.ok(result.supports.includes('不能'));
 assert.ok(result.weakens.includes('不能'));
 assert.equal(result.sourceClaimPassageId,approved[0].passageId);
 const match=check!.match(/记录「(.+?)」与「(.+?)」两种/u);
 assert.ok(match&&c.q.includes(match[1])&&c.q.includes(match[2]));
 const briefQuotes=[...result.supports.matchAll(/「([^」]+)」/gu)].map(m=>m[1]);
 assert.equal(briefQuotes.length,2);
 assert.ok(match[1].includes(briefQuotes[0])&&match[2].includes(briefQuotes[1]));
 assert.ok(result.weakens.includes(briefQuotes[0])&&result.weakens.includes(briefQuotes[1]));
 assert.doesNotMatch(result.supports+result.weakens,/停泵|断电|拆开|开机测试|换水|下药/u);
 assert.equal(deriveAquaG3ReviewedOutcomeContrast(c.q,'随便记录一下',approved),null,
  'generic check without literal USER source not certified');
 assert.equal(deriveAquaG3ReviewedOutcomeContrast(c.q,check!,[
  {...approved[0],kind:'observation'}]),null,
  'an indicative sign is not a source-reviewed cause');
 const swapped=c.q.replace(match[1]+'，'+match[2],match[2]+'，'+match[1]);
 const swapCheck=deriveAquaG3UserReportedTimelineCheck(swapped,approved);
 if(swapCheck)assert.equal(
  deriveAquaG3ReviewedOutcomeContrast(swapped,swapCheck,approved),null,
  'reversed source-cause direction must not be inferred from word overlap');
}
const invented='我的鱼缸气泵会突然敲击，但不知道是否移动，是什么原因？';
const source=[{passageId:'reviewed#0',kind:'cause' as const,
 text:'振动可能使泵体移动并敲击柜壁。'}];
const vague=deriveAquaG3UserReportedTimelineCheck(invented,source);
assert.equal(vague,null);
assert.equal(deriveAquaG3ReviewedOutcomeContrast(invented,'记录是否同步',source),null);
// Generic Chinese comparative expressions require the *same* reviewed
// cause, same effect dimension AND polarity, not just a shared object.
const naturallyParaphrasedCause=[
 {passageId:'another-existing-sha-review',kind:'cause' as const,
 text:'当过滤器收集碎屑并积累到一定程度时，如果未清理，过滤器可能无法像之前那样高效工作'}
];
const compare=(effect:string)=>{
 const q='鱼缸过滤器积了不少碎屑，感觉'+effect+'。这可能是什么原因？怎么区分？';
 const check=deriveAquaG3UserReportedTimelineCheck(q,naturallyParaphrasedCause);
 return check?deriveAquaG3ReviewedOutcomeContrast(q,check,naturallyParaphrasedCause):null;
};
const decline=compare('过滤效率比之前低');
assert.ok(decline,'reviewed lower efficiency must remain a possible effect');
assert.match(decline!.supports,/过滤效率比之前低/u);
assert.match(decline!.weakens,/支持会减弱/u);
for(const contrary of [
 '过滤效率比之前高','过滤器声音比之前大','过滤器速度比之前快',
 '过滤器颜色比之前深'
])assert.equal(compare(contrary),null,
 'no unsupported metric or reverse polarity may become a causal interpretation');
assert.equal(deriveAquaG3ReviewedOutcomeContrast(
 '鱼缸过滤器积了不少碎屑，感觉过滤效率比之前低。这可能是什么原因？怎么区分？',
 '记录是否同步',naturallyParaphrasedCause),null,
 'even a plausible source cause cannot authorize an unaudited generic check');
console.log('AQUA_G3_TWO_OUTCOME_SOURCE_BOUND_MEANING_AND_NEGATIVE_GATES_PASS');
