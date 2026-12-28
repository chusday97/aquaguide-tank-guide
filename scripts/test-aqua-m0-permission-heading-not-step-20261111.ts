import assert from 'node:assert/strict';
import {parseCareAnswer} from '../src/components/care/care-answer-presentation';
const input=[
 '结论：当前不能批准化学处理，请先区分可见藻体形态。',
 '下一步：观察藻体的附着位置与形态。',
 '操作限制：未取得药物、化学处理剂或剂量的独立审批，本轮解释不构成投放许可。',
 '来源：AI一般解释，专业审核待完成。',
].join('\n');
const parsed=parseCareAnswer(input);
assert.equal(parsed.steps.length,1,
 'permission restrictions must never appear as a numbered physical step');
assert.equal(parsed.steps[0],'观察藻体的附着位置与形态。');
assert.equal(parsed.permissionNote,
 '未取得药物、化学处理剂或剂量的独立审批，本轮解释不构成投放许可。');
assert.doesNotMatch(parsed.steps.join(' '),/操作限制|投放许可/u);
assert.match(parsed.sourceNote,/AI一般解释/u);
console.log('AQUA_PERMISSION_HEADER_SEPARATE_FROM_STEPS_PASS');
