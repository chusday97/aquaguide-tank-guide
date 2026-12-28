import assert from 'node:assert/strict';
import {classifyAquariumQaRisk} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {parseSourceGapScope} from './aqua-rag-m0-source-gap-scope';
import {routeTypedConversationTopic} from './aqua-rag-m0-typed-runner';
import {
 extractCurrentUserObservation,isContextualEquipmentReassessment,
 resolveOpenEvidenceNextFocus,renderOpenEvidenceGap,
}from './aqua-rag-m0-open-evidence-gap';

const q='它现在经常躲在角落里，游动比以前少了，这能说明什么？';
const wrong=JSON.stringify({mode:'unproved_observation',
 observationQuote:'它现在经常躲在角落里，游动比以前少了',
 conclusionQuote:'这能说明什么'});
assert.equal(parseSourceGapScope(wrong,q),null);
const validQ='水草叶片冒出气泡，这能说明水质一定没问题吗？';
assert.ok(parseSourceGapScope(JSON.stringify({mode:'unproved_observation',
 observationQuote:'水草叶片冒出气泡',conclusionQuote:'水质一定没问题'}),validQ));
for(const normal of ['鱼呼吸看起来正常，但昨天刚换了滤棉',
 '鱼呼吸似乎正常，只是游得慢']){
 assert.equal(classifyAquariumQaRisk(normal,'aquarium'),'low');
}
for(const emergency of ['鱼呼吸正常但另一条鱼浮头大口喘气',
 '鱼呼吸看起来正常，但突然出血']){
 assert.equal(classifyAquariumQaRisk(emergency,'aquarium'),'high');
}
const older=[{role:'user' as const,content:'我的鱼最近游得比以前慢，但还能吃，先看什么？'},{
 role:'assistant' as const,content:'先看游动。'}];
assert.equal(routeTypedConversationTopic('顺便问一下，我想买自行车',older).outOfScope,true);
assert.equal(routeTypedConversationTopic('那我买自行车呢？',older).outOfScope,true);
assert.equal(routeTypedConversationTopic('它现在大口喘气怎么办？',older).outOfScope,false);
const second={observationQuote:'它经常躲在角落，游动减少',observationFocus:'swimming' as const,
 followUp:'除了躲角落，你看到它呼吸时是否明显急促？'};
assert.equal(resolveOpenEvidenceNextFocus(second),'breathing');
assert.match(renderOpenEvidenceGap(second),/先看呼吸与浮头情况/);
const latest='还有，它呼吸看起来正常，但我昨天刚换过过滤棉，这会改变你的判断吗？';
const quoted=extractCurrentUserObservation(latest);
assert.equal(quoted,'它呼吸看起来正常，但我昨天刚换过过滤棉');
assert.equal(isContextualEquipmentReassessment(latest),true);
const response=renderOpenEvidenceGap({
 observationQuote:quoted,observationFocus:'water',followUp:null,
},{reassessment:true});
assert.match(response,/呼吸看起来正常，但我昨天刚换过过滤棉/);
assert.match(response,/先观察是否多条鱼同时反常、过滤水流是否明显改变/);
assert.doesNotMatch(response,/已确认是水质恶化|滤棉导致氨中毒/);
assert.equal(isContextualEquipmentReassessment('鱼躲在角落不怎么吃，这能说明什么？'),false);
console.log('AQUA_MULTITURN_PRODUCT_SEMANTIC_GATE_PASS',{
 openQuestionCannotBecomeFakeHypothesis:true,
 explicitPropositionStillAllowed:true,
 negatedEmergencySafe:true,
 positiveEmergencyPreserved:true,
 topicSwitchSeparated:true,
 realAnaphoraContinues:true,
 currentVerbatimFactsPreserved:true,
 newEquipmentContextPriorityIsReadOnly:true,
});
