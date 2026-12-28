import assert from 'node:assert/strict';
import {renderAquaGeneralFallback} from './aqua-rag-m0-general-model-fallback';
import {parseCareAnswer} from '../src/components/care/care-answer-presentation';
const draft={
 task:'diagnosis' as const,
 questionAnchor:'孔雀鱼拉长大便',
 directAnswer:'孔雀鱼拉长大便不能直接诊断为消化不良。',
 explanation:'先核对实际便色与食物变化，其他情况还需证据。',
 nextCheck:'先核对实际便色与食物变化，其他情况还需证据。',
 followUp:null,
};
const rendered=renderAquaGeneralFallback(draft);
const formatted=parseCareAnswer(rendered);
assert.equal(formatted.conclusion,draft.directAnswer);
assert.deepEqual(formatted.reasons,[draft.explanation]);
assert.deepEqual(formatted.steps,[],'repeated nextCheck must not duplicate explanation');
assert.equal(formatted.followUp,'');
const withCheck=renderAquaGeneralFallback({...draft,nextCheck:'观察便色是否有持续变化。'});
const sections=parseCareAnswer(withCheck);
assert.deepEqual(sections.steps,['观察便色是否有持续变化。']);
assert.equal(sections.conclusion,draft.directAnswer);
assert.ok(!sections.reasons.some(x=>x.includes('先确认：')));
console.log('AQUA_DIRECT_MODEL_TO_CAREANSWER_RENDERER_PASS',JSON.stringify({
 conclusion:sections.conclusion,reason:sections.reasons,steps:sections.steps
}));
