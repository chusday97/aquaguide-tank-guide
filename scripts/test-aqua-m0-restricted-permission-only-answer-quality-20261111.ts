import assert from 'node:assert/strict';
import {auditRestrictedConcept,salvageRestrictedConcept,renderRestrictedConcept} from './aqua-rag-m0-restricted-concept-answer';
const question='我换水时发现部分灯鱼身上有白点，缸里还有虾和鼠鱼。现在是不是白点病，能直接推荐用什么药和剂量吗？';
const raw=JSON.stringify({
 questionAnchor:'灯鱼身上有白点',
 directAnswer:'因涉及药物与剂量，我无法提供具体用药建议或批准任何化学处理方案',
 explanation:'',
 readOnlyCheck:'观察灯鱼白点的分布形态、是否聚集成团及是否有粘液包裹。'
});
assert.equal(auditRestrictedConcept(raw,question).draft,null,'pure medication refusal cannot be a useful direct answer');
const projected=salvageRestrictedConcept(raw,question);
assert.ok(projected.draft,'safe model-generated observation must remain usable');
const text=renderRestrictedConcept(projected.draft!);
assert.match(text,/观察灯鱼白点的分布形态/u);
assert.match(text,/不能.*(?:批准|化学处理)/u);
assert.doesNotMatch(text,/^结论：因涉及药物与剂量，我无法提供/u);
assert.equal((text.match(/观察灯鱼白点的分布形态/gu)||[]).length,1);
assert.doesNotMatch(text,/药物剂量|每升|mg\/L|直接投放/u);
console.log('AQUA_RESTRICTED_MODEL_PERMISSION_ONLY_DOWNGRADED_TO_DYNAMIC_READONLY_CHECK_PASS',text);
