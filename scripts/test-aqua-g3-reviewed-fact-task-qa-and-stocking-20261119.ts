import assert from 'node:assert/strict';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
import {retrieveAquaG3UnifiedReviewedFact as retrieve} from './aqua-rag-m0-unified-reviewed-retrieval';
import {evaluateAquaAnswerQuality} from './aqua-rag-m0-universal-answer-quality';
import {classifyRestrictedActionScope} from './aqua-rag-m0-safety-intent';

process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
const q='黑裙鱼适合的水温区间是多少？';
const verified=retrieve(q);
assert.ok(verified);
const source=verified.source;
const output=assistantAskOutputSchema.parse({
 answer:'结论：'+verified.statement+' [S1]',answerMode:'kb_answer',
 risk:'low',requiresClarification:false,mentionedSpeciesIds:[],
 suggestedActions:[],
 sources:source.sourceLinks?.map(s=>({
  id:s.sourceId,title:s.title,publisher:'approved registry',
  url:s.url,sourceOrigin:'canonical',tier:'reviewed'
 })),
 grounding:{canonicalUnitIds:[verified.id],externalEvidenceIds:[]}
});
const reviewedFactGate=evaluateAquaAnswerQuality({question:q,answer:output});
assert.equal(reviewedFactGate.status,'pass',JSON.stringify(reviewedFactGate));
assert.equal(reviewedFactGate.usefulNextStep,'pass');
const causeQ='黑裙鱼为什么总是突然游不动？';
const causeGate=evaluateAquaAnswerQuality({question:causeQ,answer:output});
assert.equal(causeGate.status,'fail','Causal complaint cannot inherit factual lookup PASS');
const wrongSource=assistantAskOutputSchema.parse({
 ...output,answerMode:'evidence_answer',
 sources:output.sources.map(x=>({...x,sourceOrigin:'external_ephemeral',tier:'trusted'})),
 grounding:{canonicalUnitIds:[],externalEvidenceIds:['outside-not-reviewed']}
});
assert.equal(evaluateAquaAnswerQuality({question:q,answer:wrongSource}).usefulNextStep,'fail');
const generalQ='鱼缸拥挤会不会增加鱼之间争斗的可能性？';
assert.equal(classifyRestrictedActionScope(generalQ),'none');
assert.ok(retrieve(generalQ)?.kind==='reviewed_care_cause');
for(const actual of ['我现在想加鱼','鱼缸计划新增三只鱼','再加几条鱼好不好','新鱼入缸可以吗']){
 assert.equal(classifyRestrictedActionScope(actual),'livestock_change',actual);
}
console.log('AQUA_G3_REVIEWED_FACT_QA_CAUSAL_NEGATIVE_AND_STOCKING_PASS');
