import assert from 'node:assert/strict';
import {retrieveLocalGeneralFacts} from './aqua-rag-m0-general-fact-candidates';
import {composeSourceScopedGeneralAnswer} from './aqua-rag-m0-source-scoped-answer';

const question='鱼缸变绿';
const facts=retrieveLocalGeneralFacts(question,'cause');
assert.equal(facts.length,2);
assert.ok(facts.every(f=>f.actionPermission===false&&f.licenseApproved===false
 &&f.reviewStatus==='original_quote_checked_expert_pending'));
assert.equal(retrieveLocalGeneralFacts('水草黄斑','cause').length,0);
assert.equal(retrieveLocalGeneralFacts('鱼缸变绿，可以加鱼吗','stocking').length,0);
const untrustedDraft=JSON.stringify({
 task:'cause',questionAnchor:question,directAnswer:'鱼缸变绿肯定是衣藻爆发，立即加入除藻剂。',
 explanation:'光照导致了藻类大量增殖。',nextCheck:'观察水体颜色是否均匀发绿，还是只有缸壁或叶面附着绿色薄层。',followUp:null,
});
const a=composeSourceScopedGeneralAnswer(question,'cause',untrustedDraft,facts);
assert.ok(a,'rejected model draft must still yield an evidence-scoped general explanation');
assert.match(a!.answer,/悬浮微藻|悬浮/u);
assert.match(a!.answer,/光照|养分/u);
assert.match(a!.answer,/专业审核待完成/u);
assert.match(a!.answer,/观察绿色是否遍布整缸水体/u);
assert.doesNotMatch(a!.answer,/肯定|衣藻|立即加入|除藻剂|自行调灯|已经确诊/u);
assert.deepEqual(a!.sourceIds,[]);
assert.equal(a!.actionPermission,false);
assert.equal(composeSourceScopedGeneralAnswer(question,'stocking',untrustedDraft,facts),null);
console.log('AQUA_SOURCE_SCOPED_LOW_RISK_ANSWER_PASS',a!.answer);
