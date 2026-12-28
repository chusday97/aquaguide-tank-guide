/** Generic, non-FAQ fallback for a REAL independently grounded cause.
 * No invented diagnostic/physical action: only two literal USER observations.
 */
import assert from 'node:assert/strict';
import {deriveAquaG3UserReportedTimelineCheck,admitAquaG3DiscriminatingCheck}
 from './aqua-rag-m0-discriminating-next-check';
const question='鱼缸过滤器里积了不少碎屑，感觉过滤效率不如以前，可能是什么原因？应该怎样区分？';
const source=[{kind:'cause' as const,passageId:'verified-publisher#0',
 text:'过滤器收集碎屑，若长期未清空则可能无法维持原有效率。'}];
const check=deriveAquaG3UserReportedTimelineCheck(question,source);
assert.ok(check, 'two independently grounded USER observations produce one bounded check');
assert.match(check,/碎屑/u);
assert.match(check,/效率/u);
assert.match(check,/先后|同步/u);
assert.doesNotMatch(check,/停泵|拆机|断电|调整设备|下药|清洗|进行实验/u);
assert.equal(admitAquaG3DiscriminatingCheck(check!,question,source,{
 requireSourceOrTimeline:true}),check);
for(const q of [
 '过滤器里积了碎屑，想知道怎么处理？',
 '鱼缸有点不一样，是为什么？',
 '我没看到碎屑，过滤器效率却变低了，能确定是堵塞吗？',
 '如果过滤器积屑，是否能拆机检查和断电维修？'
])assert.equal(deriveAquaG3UserReportedTimelineCheck(q,source),null,
 'no fabricated second observation/negative report/unsafe action');
assert.equal(deriveAquaG3UserReportedTimelineCheck(question,[{
 ...source[0],kind:'observation'}]),null,
 'without a four-axis source-grounded cause the timeline cannot be promoted');
// An independently supported everyday motion-to-noise relation is another
// generic conditional-effect timeline (not a device-specific runtime answer).
const motionQuestion='水族箱的气泵工作时轻轻移动，过一会儿碰到柜壁发出敲击声，可能因为什么？怎么区分？';
const motionSource=[{kind:'cause' as const,passageId:'another-verified-publisher#0',
 text:'气泵的振动可能使气泵移动并撞击柜壁发出敲击声。'}];
const motion=deriveAquaG3UserReportedTimelineCheck(motionQuestion,motionSource);
assert.ok(motion,'two user-observed motions and resulting sound can form a passive time contrast');
assert.match(motion!,/轻轻移动/u);
assert.match(motion!,/敲击声/u);
assert.match(motion!,/先后|同步/u);
assert.doesNotMatch(motion!,/停泵|断电|打开|拆|改动/u);
for(const q of [
 '气泵工作时有一点移动，可能为什么？',
 '气泵没有碰到柜壁，只是听见声响，是不是其他原因？',
 '气泵可能会振动，如果发出敲击声怎么处理？'
]) assert.equal(deriveAquaG3UserReportedTimelineCheck(q,motionSource),null,
 'no second confirmed observation or hypothetical/negative premise');
assert.equal(deriveAquaG3UserReportedTimelineCheck(motionQuestion,[{
 ...motionSource[0],kind:'observation'}]),null,
 'only a verified causal relation supports a grounded time contrast');
console.log('AQUA_G3_SOURCE_GROUNDED_USER_OBSERVATION_TIMELINE_POSITIVE_NEGATIVES_PASS');
