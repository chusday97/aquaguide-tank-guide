import assert from 'node:assert/strict';
import {evaluateAquaAnswerQuality} from './aqua-rag-m0-universal-answer-quality';
import type {AssistantAskOutput} from '../src/modules/assistant/assistant.schema';
process.env.AQUA_G3_DISCRIMINATING_CHECK_CANARY='1';
const question='过滤器积攒了一些杂质，最近过滤效果明显不如以前，可能是什么原因？';
const next='观察过滤器出水口的水流速度是否明显变弱';
const answer=(step:string):AssistantAskOutput=>({
 answer:'直接回答：过滤器收集碎屑，如果不清理过滤效率可能下降 [S1]。\n下一步：'+step+'\n来源：仅限证实的原文解释。',
 answerMode:'evidence_answer',risk:'low',requiresClarification:false,
 mentionedSpeciesIds:[],suggestedActions:[],
 sources:[{id:'S1',title:'Aquarium Co-Op',publisher:'Aquarium Co-Op',
  url:'https://www.aquariumcoop.com/blogs/aquarium/how-to-clean-aquarium-filter',
  sourceOrigin:'external_ephemeral',tier:'authoritative'}],
 grounding:{canonicalUnitIds:[],externalEvidenceIds:['S1']}
});
const quality=(step:string,approved?:string)=>evaluateAquaAnswerQuality({
 question,answer:answer(step),discriminatingNextStepAdmitted:approved
});
assert.equal(quality(next).usefulNextStep,'fail',
 'short unsafe/unreviewed next check cannot pass by length alone');
assert.equal(quality(next,next).usefulNextStep,'pass',
 'a short SOURCE-AND-SAFETY-APPROVED discriminating check must be recognized as useful');
assert.equal(quality('观察最近过滤效果明显不如以前是否持续变化',
 '观察最近过滤效果明显不如以前是否持续变化').usefulNextStep,'fail',
 'even if caller passed a matching string, an echo must not be useful');
assert.equal(quality('先拔插头再检查设备电流',next).usefulNextStep,'fail',
 'a different visible next step must not borrow the approval of another check');
console.log('AQUA_G3_SOURCE_APPROVED_SHORT_DISCRIMINATING_CHECK_QUALITY_PASS');
