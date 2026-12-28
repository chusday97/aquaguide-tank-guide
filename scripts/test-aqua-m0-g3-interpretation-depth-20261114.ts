import assert from 'node:assert/strict';
import {evaluateAquaAnswerQuality,extractQuestionObligations} from './aqua-rag-m0-universal-answer-quality';
import type {AssistantAskOutput} from '../src/modules/assistant/assistant.schema';
const question='我的鱼缸里淡水虾刚蜕壳就藏进沉木缝隙，怎么看这种表现？';
const sample=(text:string):AssistantAskOutput=>({
 answer:text,answerMode:'evidence_answer',risk:'low',requiresClarification:false,
 mentionedSpeciesIds:[],suggestedActions:[],sources:[
 {id:'source',title:'Publisher',publisher:'Publisher',url:'https://example.com/facts',
  sourceOrigin:'external_ephemeral',tier:'authoritative'}
 ],grounding:{canonicalUnitIds:[],externalEvidenceIds:['source']}
});
const shallow='直接回答：资料提到淡水虾蜕壳后躲藏一会儿是常见现象。[S1]\n下一步：观察虾是否会出来觅食。\n来源：已核对原网页，不等于确定当前鱼缸安全。';
const supportedDepth='直接回答：你观察到的虾在蜕壳后进入沉木缝隙，可能与原文描述的“刚脱壳的虾身体较柔软，短时间会躲藏”相符，这是一种有资料支持的观察关联；但单凭躲藏无法判断这只虾是否健康。[S1]\n下一步：观察它短暂躲藏后是否重新出来觅食、活动是否恢复，并记录是否出现其他异常。';
const obligations=extractQuestionObligations(question);
assert.equal(obligations.length,2);
assert.equal(obligations[1].kind,'distinguish',
 'interpretation is not an empty encyclopedia fact request');
const weak=evaluateAquaAnswerQuality({question,answer:sample(shallow),questionFocusPilot:true});
assert.equal(weak.questionCoverage,'fail',
 'repeating a visible phenomenon without evidence conditions is not a complete explanation');
const good=evaluateAquaAnswerQuality({question,answer:sample(supportedDepth),questionFocusPilot:true});
assert.equal(good.questionCoverage,'pass','source-bounded body/condition + uncertainty + discriminator should count');
const compactGrounded=evaluateAquaAnswerQuality({question,answer:sample(
 '直接回答：资料提到淡水虾脱壳后身体暂时较柔软，有时会短时躲藏。[S1]\\n下一步：观察记录该虾躲藏后是否重新出来活动。'),
 questionFocusPilot:true});
assert.equal(compactGrounded.obligations[1].status,'covered',
 'a concise factual body-state/temporal distinction covers the interpretation obligation');
assert.notEqual(compactGrounded.questionCoverage,'fail',
 'a lexical paraphrase may still need semantic review, but is not empty just for being short');
assert.equal(compactGrounded.boundedExplanation,'pass',
 'bounded observations answer a HOW-TO-UNDERSTAND question without inventing a cause');
const offTopic=evaluateAquaAnswerQuality({question,answer:sample(
 '直接回答：过滤桶水流衰减可能与管路因素有关，但还需核对来源资料。\n下一步：观察出水口的变化。'),
 questionFocusPilot:true});
assert.equal(offTopic.questionCoverage,'fail');
console.log('AQUA_G3_GENERAL_INTERPRETATION_DEPTH_PASS');
