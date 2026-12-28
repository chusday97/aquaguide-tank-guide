import assert from 'node:assert/strict';
import {evaluateAquaAnswerQuality} from './aqua-rag-m0-universal-answer-quality';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
const question='鱼缸中群游鱼傍晚聚到漂浮水草下，白天分散游动，可能是什么原因？';
const answer=assistantAskOutputSchema.parse({
 answer:'结论：针对你描述的群游鱼傍晚躲在水草下，目前只剩一个未经核验的可能方向「环境变化」。不能确认本缸成因。\n下一步：观察白天与傍晚鱼群的分布位置。\n来源：AI通用知识解释，暂无本题直接核验的RAG来源。',
 answerMode:null,risk:'low',requiresClarification:false,
 mentionedSpeciesIds:[],suggestedActions:[],sources:[],
 grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
});
const final=evaluateAquaAnswerQuality({
 question,answer,questionFocusPilot:true,sourceFreeProjectionAdmitted:true,
 sourceFreeCauseIncomplete:true,
} as any);
assert.notEqual(final.status,'pass',
 'Independent projector partial cause must never become a final QA success');
assert.ok(final.issueCodes.includes('partial_causal_answer_not_complete'),
 JSON.stringify(final));
assert.ok(final.boundedExplanation!=='pass');
const plantQuestion='鱼缸里的椒草老叶外缘慢慢变暗，新叶仍持续生长，可能有哪些原因？';
const plantAnswer=assistantAskOutputSchema.parse({
 answer:'结论：目前只有一个未经核验的可能方向：「老叶自然衰老」。不能据此确定本缸原因。\\n下一步：观察老叶变暗范围是否扩大。\\n来源：暂无直接核验的RAG资料。',
 answerMode:null,risk:'low',requiresClarification:false,
 mentionedSpeciesIds:[],suggestedActions:[],sources:[],
 grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
});
const plantQA=evaluateAquaAnswerQuality({
 question:plantQuestion,answer:plantAnswer,
 questionFocusPilot:true,sourceFreeProjectionAdmitted:true,
 sourceFreeCauseIncomplete:true,
});
assert.equal(plantQA.status,'fail',
 'Explicit user asks for CAUSES even if lexical question-intent classifier calls this FACT');
assert.ok(plantQA.issueCodes.includes('partial_causal_answer_not_complete'));
console.log('AQUA_G3_PARTIAL_CAUSAL_PROJECTION_NOT_FINAL_PASS_GREEN');
