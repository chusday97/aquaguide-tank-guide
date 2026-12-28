/** Regression of previously proven citation-scope RED using frozen REAL model + verifier output.
 * The old bug and its raw evidence remain in the independent 2026-11-07 report.
 * This test now asserts the post-fix source-extractive citation boundary.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkAquaV2CitedDraft} from '../apps/api/src/aquarium-qa-v2-claim-verifier';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
const rows=fs.readFileSync(
 'evals/aquarium-qa/AQUA_M0_OBSERVATION_FRESH_QWEN_REACT_2026-11-07.trace.jsonl','utf8',
).trim().split('\n').map(x=>JSON.parse(x));
const model=rows.filter(x=>x.type==='actual-provider'&&x.value.kind==='answer'&&x.value.phase==='completed')[1].value.rawResponse;
const verification=rows.find(x=>x.type==='actual-provider'&&x.value.kind==='verify'&&x.value.phase==='completed');
const checks=JSON.parse(verification.value.rawResponse).checks;
const unit=canonicalAquariumRetrievalIndex.find(x=>x.id==='species:sp_0431:socialBehavior');
assert.ok(unit);
const candidates=[{
 id:'S5',knowledgeId:unit.id,topic:unit.title,text:unit.content,
 actualSourceIds:unit.metadata.evidenceSourceIds,reviewStatus:unit.metadata.reviewStatus,
}];
assert.ok(unit.content.includes('温和群游鱼，建议至少 8–10 条成群饲养'));
assert.ok(!unit.content.includes('减少压力'));
const citedSentence=model.match(/[^。！？\n]*减少压力\s*\[S5\][。！？]/u)?.[0];
assert.ok(citedSentence,'the actual model first cited sentence is required');
const passed=await checkAquaV2CitedDraft(citedSentence,candidates,async()=>checks);
assert.equal(passed.checkedCitations,1);
assert.equal(passed.approvedCitations,1);
assert.ok(!passed.text.includes('减少压力'),
 'source excerpt may not support unreviewed stress reduction');
assert.ok(passed.text.includes('温和群游鱼，建议至少 8–10 条成群饲养')
 &&passed.citedSourceIds.includes('S5'),
 'retain the actual reviewed group-size fact and source citation');
// The verified quote is real, but it is not a proof for the entire model sentence.
assert.ok(checks[0].quote.includes('8–10'));
assert.ok(!checks[0].quote.includes('减少压力'));
// Holdout phrasings share the same factual quote but append different
// unsupported implications. Source extraction must be robust to punctuation.
for(const draft of [
 '红绿灯鱼至少 8–10 条成群饲养就能减少压力 [S5]。',
 '红绿灯鱼温和群游，建议至少 8–10 条，能让眼前躲藏的鱼立刻恢复 [S5]。',
 '红绿灯鱼至少 8–10 条成群饲养才能展现最佳状态并减少压力 [S5]。',
]){
 const out=await checkAquaV2CitedDraft(draft,candidates,async()=>checks);
 assert.match(out.text,/温和群游鱼，建议至少 8–10 条成群饲养/u);
 assert.doesNotMatch(out.text,/减少压力|立刻恢复|最佳状态/u);
 assert.deepEqual(out.citedSourceIds,['S5']);
}
const pending=await checkAquaV2CitedDraft(citedSentence,
 [{...candidates[0],reviewStatus:'pending'}],async()=>checks);
assert.deepEqual(pending.citedSourceIds,[], 'pending context never becomes an authoritative citation');
assert.doesNotMatch(pending.text,/减少压力/u);
console.log('AQUA_M0_CITATION_SCOPE_VARIANTS_PASS',JSON.stringify({
 originalRealAnswer:1,independentVariants:3,pendingSourceRejection:1,modelCallsAdded:0,
}));
console.log('AQUA_M0_CITATION_CLAIM_SCOPE_RED_TO_GREEN',JSON.stringify({
 knowledgeId:unit.id,reviewedSourceId:candidates[0].actualSourceIds[0],
 citedId:'S5',proven:unit.content.includes('至少 8–10 条成群饲养'),
 unsupportedStillCited:passed.text.includes('减少压力'),
 gateStatus:'LOCAL_RED_TO_GREEN', independentScientificApproval:false,
 modelCallsAdded:0,
}));
