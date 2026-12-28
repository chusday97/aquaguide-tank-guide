import assert from 'node:assert/strict';
import {evaluateAquaAnswerQuality} from './aqua-rag-m0-universal-answer-quality';
import type {AssistantAskOutput} from '../src/modules/assistant/assistant.schema';
process.env.AQUA_G3_TASK_EFFECT_PROOF_CANARY='1'; // isolated test process only
const question='过滤器积攒了一些杂质，最近过滤效果明显不如以前，可能是什么原因？';
const answer=(next:string):AssistantAskOutput=>({
 answer:'直接回答：如果过滤器杂质累积，过滤效率就可能下降 [S1]。\n下一步：'+next+
  '\n来源：这里仅解释有据的可能性，不是设备故障确诊。',
 answerMode:'evidence_answer',risk:'low',requiresClarification:false,
 mentionedSpeciesIds:[],suggestedActions:[],
 sources:[{id:'S1',title:'Aquarium Co-Op',publisher:'Aquarium Co-Op',
 url:'https://www.aquariumcoop.com/blogs/aquarium/how-to-clean-aquarium-filter',
 sourceOrigin:'external_ephemeral',tier:'authoritative'}],
 grounding:{canonicalUnitIds:[],externalEvidenceIds:['S1']}
});
const repeated=evaluateAquaAnswerQuality({question,answer:answer(
 '观察最近过滤效果明显不如以前是否持续变化')});
assert.equal(repeated.usefulNextStep,'fail',
 'repeating the users exact phenomenon with observe-if-persistent is NOT an informative next step');
assert.ok(repeated.issueCodes.includes('next_step_echoes_user_observation'));
const specific=evaluateAquaAnswerQuality({question,answer:answer(
 '观察出水口流量是否也明显变弱，并记录出现的时间')});
assert.notEqual(specific.usefulNextStep,'fail',
 'a new specific observable variable is useful without granting any physical intervention');
console.log('AQUA_G3_NEXT_STEP_NOVEL_OBSERVABLE_NOT_ECHO_PASS');
