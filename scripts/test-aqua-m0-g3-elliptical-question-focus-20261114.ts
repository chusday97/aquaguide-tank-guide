import assert from 'node:assert/strict';
import {evaluateAquaAnswerQuality,extractQuestionObligations} from './aqua-rag-m0-universal-answer-quality';
import type {AssistantAskOutput} from '../src/modules/assistant/assistant.schema';
const question='灯鱼到了晚上常靠着水草停留，白天却各自游动，为什么会这样？';
const answerText=[
 '直接回答：你说的夜间靠水草停留、白天游动，可能与一些水族鱼白天活动、夜间休息的习性有关，暂时不能确定这群鱼是否在休息。[S1]',
 '观察依据：公开资料还提及部分鱼会在水草与沉木附近短暂停留，这与所见相符但不是个体诊断。[S1]',
 '下一步：观察夜间游动是否持续减少，是否出现异常呼吸。'
].join('\n');
const sample=(text:string):AssistantAskOutput=>({
 answer:text,answerMode:'evidence_answer',risk:'low',requiresClarification:false,
 mentionedSpeciesIds:[],suggestedActions:[],
 sources:[{id:'source',title:'Publisher',publisher:'Publisher',url:'https://example.com/source',sourceOrigin:'external_ephemeral',tier:'authoritative'}],
 grounding:{canonicalUnitIds:[],externalEvidenceIds:['source']}
});
const obligations=extractQuestionObligations(question);
assert.equal(obligations.length,2);
assert.equal(obligations[1].kind,'cause');
const result=evaluateAquaAnswerQuality({question,answer:sample(answerText),questionFocusPilot:true});
assert.ok(!result.issueCodes.includes('question_not_answered'),
 'the elliptical second clause refers to its own prior user observation, not a new standalone subject');
assert.equal(result.questionCoverage,'pass');
const wrong=evaluateAquaAnswerQuality({question,answer:sample(
 '直接回答：关于这个问题需要继续观察，不能凭当前描述确定原因。\n下一步：观察这段时间的变化。'),
 questionFocusPilot:true});
assert.equal(wrong.questionCoverage,'fail',
 'elliptical clause resolution must not make hollow answers pass');
const unrelated=evaluateAquaAnswerQuality({question,answer:sample(
 '直接回答：鱼缸过滤桶内部结构不同，可能因为电源电压波动产生噪声。\n下一步：观察电源接口。'),
 questionFocusPilot:true});
assert.equal(unrelated.questionCoverage,'fail','topic switch must still fail');
console.log('AQUA_G3_GENERIC_ELLIPTICAL_CAUSE_FOCUS_REGRESSION_PASS');
