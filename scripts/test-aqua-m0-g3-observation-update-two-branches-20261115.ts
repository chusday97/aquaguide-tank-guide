import assert from 'node:assert/strict';
import {assessAquaGroundedFollowupObservation,placeAquaGroundedFollowupDelta}
 from './aqua-rag-m0-followup-observation-delta';
import {parseCareAnswer} from '../src/components/care/care-answer-presentation';
const priorUser='过滤器积攒了一些杂质，最近过滤效率明显下降，可能是什么原因？';
const priorAssistant='直接回答：过滤器积累杂质可能降低过滤效率 [S1]。\n下一步：观察过滤器出水口的水流速度是否明显变弱\n来源：Aquarium Co-Op';
const approved=[{kind:'cause' as const,
 text:'过滤器像吸尘器一样收集碎屑，如果不清理，过滤效率可能下降。',
 passageId:'reviewed-original-from-current-turn'}];
const run=(currentUser:string,extra:typeof approved=approved,assistant=priorAssistant)=>assessAquaGroundedFollowupObservation({
 currentUser,previousUser:priorUser,previousAssistant:assistant,approved:extra
});
const yes=run('补充：出水口水流确实明显变弱了。这个结果支持积污原因吗？');
assert.equal(yes?.polarity,'observed');
assert.match(yes!.statement,/线索更明确/u);
assert.match(yes!.statement,/出水口水流确实明显变弱/u);
assert.match(yes!.statement,/不能证明/u);
const no=run('补充：出水口水流并没有明显变弱。这个结果会削弱积污原因吗？');
assert.equal(no?.polarity,'not_observed');
assert.match(no!.statement,/削弱的是/u);
assert.match(no!.statement,/出水口水流并没有明显变弱/u);
assert.match(no!.statement,/不直接排除/u);
const rendered=placeAquaGroundedFollowupDelta(
 '直接回答：过滤器积污可能降低效率 [S1]。\n下一步：记录观察时间\n来源：Aquarium Co-Op',no!);
const parsed=parseCareAnswer(rendered);
assert.ok(rendered.includes('补充说明：'));
assert.ok(parsed.reasons.join(' ').includes('不直接排除'));
assert.equal(run('补充：并没有发生。'),null,'no observable anchor => abstain');
assert.equal(run('补充：今晚帮我看股票行情好吗？'),null,'topic change => abstain');
assert.equal(run('补充：出水口水流明显变弱了。',[]),null,
 'no CURRENT independently reviewed source => no causal contextual update');
assert.equal(run('补充：出水口水流明显变弱了。',approved,
 '直接回答：我的鱼鳔已经损坏。\n下一步：拔掉电源检查设备内部电流'),null,
 'previous unreviewed or unsafe check never authorizes an update');
console.log('AQUA_G3_SOURCE_GATED_FOLLOWUP_OBSERVATION_YES_NO_AND_NO_CAUSAL_OVERCLAIM_PASS');
