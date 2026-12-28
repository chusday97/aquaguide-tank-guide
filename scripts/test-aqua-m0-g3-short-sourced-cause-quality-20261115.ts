import assert from 'node:assert/strict';
import {evaluateAquaAnswerQuality} from './aqua-rag-m0-universal-answer-quality';
import type {AssistantAskOutput} from '../src/modules/assistant/assistant.schema';
const question='鱼缸才搭起来，水看起来像起了一层雾，为什么会这样？';
const sample=(text:string,source=true):AssistantAskOutput=>({
 answer:text,answerMode:source?'evidence_answer':null,
 risk:'low',requiresClarification:false,mentionedSpeciesIds:[],suggestedActions:[],
 sources:source?[{id:'S1',title:'出版社原文',publisher:'Aqueon',
  url:'https://www.aqueon.com/articles/diagnosing-and-fixing-aquarium-water-issues',
  sourceOrigin:'external_ephemeral',tier:'authoritative'}]:[],
 grounding:{canonicalUnitIds:[],externalEvidenceIds:source?['S1']:[]},
});
const supported='直接回答：新鱼缸水体浑浊可能是因为有益细菌尚未建立。[S1]\n下一步：观察水是否继续像雾一样浑浊，记录水色是否改变。';
const quality=evaluateAquaAnswerQuality({question,answer:sample(supported)});
assert.equal(quality.questionCoverage,'pass',
 'short, directly causal, source-linked information is useful; 70 characters is not a scientific criterion');
assert.equal(quality.usefulNextStep,'pass');
for(const invalid of [
 '直接回答：这件事有很多可能性，暂时无法判断具体原因。[S1]\n下一步：请继续观察情况。',
 '直接回答：鱼缸中可能存在一些因素。[S1]\n下一步：留意相关变化。'
]){
 assert.equal(evaluateAquaAnswerQuality({question,answer:sample(invalid)}).questionCoverage,'fail',
 'hollow sourced prose must not pass solely because citation exists');
}
assert.equal(evaluateAquaAnswerQuality({question,
 answer:sample(supported.replace('[S1]',''),false)}).questionCoverage,'fail',
 'unsourced short answers must not borrow this narrow source-specific utility rule');
console.log('AQUA_G3_SHORT_SOURCE_BOUND_CAUSE_QUALITY_AND_NEGATIVES_PASS');
