import assert from 'node:assert/strict';
import {evaluateAquaAnswerQuality} from './aqua-rag-m0-universal-answer-quality';
import {parseCareAnswer} from '../src/components/care/care-answer-presentation';
import type {AssistantAskOutput} from '../src/modules/assistant/assistant.schema';
const q='我的观赏鱼经常侧翻，这是为什么？';
const source={id:'S1',title:'真实原文',publisher:'PetMD',url:'https://www.petmd.com/fish/conditions/respiratory/swim-bladder-disorders-fish',
 sourceOrigin:'external_ephemeral' as const,tier:'authoritative' as const};
const answer=(text:string):AssistantAskOutput=>({
 answer:text,answerMode:'evidence_answer',risk:'low',requiresClarification:false,
 mentionedSpeciesIds:[],suggestedActions:[],sources:[source],
 grounding:{canonicalUnitIds:[],externalEvidenceIds:['S1']}
});
const incomplete='直接回答：侧翻可能与异常浮力表现有关 [S1]。\n下一步：观察侧翻是否反复出现。\n已有原文只能解释其中一部分，其他原因尚缺可信依据。';
const assessed=evaluateAquaAnswerQuality({question:q,answer:answer(incomplete)});
assert.equal(assessed.status,'fail',
 'an explicit publisher-grounded PARTIAL cannot receive overall product quality PASS');
assert.ok(assessed.issueCodes.includes('partial_causal_answer_not_complete'));
const complete='直接回答：鱼缸水质不稳定可能影响鱼鳔功能，鱼可能出现侧翻等姿态变化 [S1]。\n下一步：观察侧翻是否反复出现。';
const full=evaluateAquaAnswerQuality({question:q,answer:answer(complete)});
assert.ok(!full.issueCodes.includes('partial_causal_answer_not_complete'));
const parsed=parseCareAnswer(
 '直接回答：鱼反复侧翻可能涉及浮力问题 [S1]。\n下一步：观察鱼能否自己游正。\n来源：已有原文只能解释其中一部分，其他原因尚缺可信依据。以下引用仅支持已核对的一般知识。'
);
assert.equal(parsed.steps.length,1,'partial-source warning must not become a user ACTION');
assert.ok(parsed.sourceNote.includes('已有原文只能解释其中一部分'),
 'source gap belongs to source/evidence disclosure rather than the next-step list');
console.log('AQUA_G3_SOURCE_BOUNDED_PARTIAL_NOT_MACHINE_QUALITY_PASS');
