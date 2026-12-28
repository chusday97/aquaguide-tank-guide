import assert from 'node:assert/strict';
// Load existing local model config only; no real model call in this test.
import '../apps/api/src/aquarium-qa-answer-service';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const source=canonicalAquariumRetrievalIndex.find(unit=>unit.id==='species:sp_0431:socialBehavior');
assert.ok(source&&source.metadata.reviewStatus==='reviewed'&&source.metadata.evidenceSourceIds?.length);
const retrieve=()=>[{unit:source!,score:25,matchedTerms:['红绿灯']}];
const collect=async(stream:AsyncIterable<unknown>)=>{const steps=[];for await(const item of stream)steps.push(item);return steps};
const q='红绿灯鱼要怎么养才好？';
const result=await collect(runAquaV2Shadow({question:q},{
 retrieve,assessEvidence:async(_q,candidates)=>candidates.map(x=>x.id),
 stream:async function*(){
  yield '红绿灯鱼可以离水生活三十天 [S1]。';
  yield '先观察进食和游动状态。';
 },
 verifyClaims:async()=>[], // unverified claims may not be displayed as sourced
} as Parameters<typeof runAquaV2Shadow>[1]));
const final=result.find((item:any)=>item.type==='result') as any;
assert.ok(final);
assert.ok(!final.text.includes('离水生活三十天'),'unsupported claim must not survive the final answer');
assert.deepEqual(final.citedSourceIds,[]);
assert.ok(final.text.includes('先观察进食和游动状态'),'independent uncited guidance retained');
assert.ok(result.some((item:any)=>item.type==='stage'&&item.stage==='verifying_claims'));
assert.ok(result.filter((item:any)=>item.type==='token').every((item:any)=>!item.text.includes('离水生活三十天')),
 'unsupported *provisional streaming text* must not reach the UI before check');
console.log('AQUA_V2_CITED_CLAIM_GATE_RED_TO_GREEN=PASS');

import {AQUA_V2_CLAIM_VERIFIER_TIMEOUT_CAP_MS,checkAquaV2CitedDraft,makeAquaV2ClaimVerifier} from '../apps/api/src/aquarium-qa-v2-claim-verifier';
import {renderAquaV2StructuredAnswer} from '../apps/api/src/aquarium-qa-v2-structured-answer';
import {buildAquariumQaNetworkProviderConfig} from '../apps/api/src/aquarium-qa-external-evidence-provider';
const reviewedEvidence=[{ id:'S1',knowledgeId:source.id,topic:source.title,
 text:source.content,actualSourceIds:source.metadata.evidenceSourceIds!,reviewStatus:'reviewed',
}];
const protectedGood=await checkAquaV2CitedDraft(
 '红绿灯鱼至少需要 8 条一起活动 [S1]。先观察其他鱼的活动。',reviewedEvidence,
 async(claims)=>[{segmentIndex:claims[0].segmentIndex,sourceId:'S1',
  supported:true,quote:'minimumGroupSize 8'}]);
assert.ok(protectedGood.text.includes('至少需要 8 条'),'valid supported quantity should not be removed');
assert.deepEqual(protectedGood.citedSourceIds,['S1']);
const fakeQuote=await checkAquaV2CitedDraft(
 '红绿灯鱼可以离水存活 30 天 [S1]。先观察食欲。',reviewedEvidence,
 async(claims)=>[{segmentIndex:claims[0].segmentIndex,sourceId:'S1',
  supported:true,quote:'minimumGroupSize 8'}]);
assert.ok(!fakeQuote.text.includes('30 天'),'model saying supported alone cannot approve mismatched numeric claim');
assert.deepEqual(fakeQuote.citedSourceIds,[]);
const wrongSource=await checkAquaV2CitedDraft(
 '红绿灯鱼至少需要 8 条一起活动 [S99]。观察是否受惊。',reviewedEvidence,
 async(claims)=>[{segmentIndex:claims[0].segmentIndex,sourceId:'S99',
  supported:true,quote:'minimumGroupSize 8'}]);
assert.ok(!wrongSource.text.includes('至少需要'),'unrecognized citation never approved');
const noNetwork=await checkAquaV2CitedDraft(
 '红绿灯鱼至少需要 8 条一起活动 [S1]。观察是否受惊。',reviewedEvidence,
 async()=>{throw new Error('verifier offline')});
assert.ok(!noNetwork.text.includes('至少需要'),'verifier failure must not silently approve');
let verifierCalled=0;
const fakeFetcher:typeof fetch=async(_url,init)=>{
 verifierCalled++;
 const req=JSON.parse(String(init?.body));
 assert.equal(req.enable_thinking,false);
 assert.equal(req.max_tokens,300);
 const user=JSON.parse(req.messages[1].content);
 assert.ok(user.sources[0].text.includes('minimumGroupSize 8'));
 assert.equal(user.sources[0].topic,source.title);
 assert.deepEqual(user.sources[0].actualSourceIds,source.metadata.evidenceSourceIds);
 return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({
  checks:[{segmentIndex:0,sourceId:'S1',supported:true,quote:'minimumGroupSize 8'}]})}}]}),{
  status:200,headers:{'content-type':'application/json'}});
};const approved=await makeAquaV2ClaimVerifier(fakeFetcher)(
 [{segmentIndex:0,text:'红绿灯鱼至少需要8条',sourceId:'S1'}],reviewedEvidence);
assert.equal(verifierCalled,1);
assert.equal(approved[0]?.supported,true);
let requestedVerifierTimeoutMs=0;
const boundedVerifier=makeAquaV2ClaimVerifier(fakeFetcher,milliseconds=>{requestedVerifierTimeoutMs=milliseconds;return new AbortController().signal;});
await boundedVerifier([{segmentIndex:0,text:'红绿灯鱼至少需要8条',sourceId:'S1'}],reviewedEvidence);
assert.equal(requestedVerifierTimeoutMs,Math.min(AQUA_V2_CLAIM_VERIFIER_TIMEOUT_CAP_MS,buildAquariumQaNetworkProviderConfig().timeoutMs));
const localConfig=buildAquariumQaNetworkProviderConfig({AQUARIUM_QA_RESEARCH_AI_BASE_URL:'http://127.0.0.1:11434/v1',AQUARIUM_QA_RESEARCH_AI_MODEL:'qwen3.5:9b',AQUARIUM_QA_RESEARCH_AI_API_KEY:'local-only'});
const originalQuote='If you’re looking at the tank water in a white cup and it looks like diluted milk, you may be dealing with a bacterial bloom.';
const localSources=[{id:'S1',knowledgeId:'local-test',topic:'Cloudy aquarium water',text:originalQuote,actualSourceIds:['original'],reviewStatus:'external_verified'}];
const localDraft='白色杯中呈稀释牛奶状的缸水可能与细菌增殖有关 [S1]。';
const localReview=(quote:string)=>makeAquaV2ClaimVerifier(async(u,init)=>{
 assert.equal(String(u),'http://127.0.0.1:11434/api/chat');assert.equal(JSON.parse(String(init?.body)).think,false);
 return new Response(JSON.stringify({done:true,done_reason:'stop',message:{content:JSON.stringify({checks:[{segmentIndex:0,sourceId:'S1',supported:true,quote}]})}}));
},AbortSignal.timeout,{config:localConfig,question:'乳白色的缸水是什么原因？'});
assert.deepEqual((await checkAquaV2CitedDraft(localDraft,localSources,localReview(originalQuote.replace('’',"'")))).citedSourceIds,['S1']);
assert.deepEqual((await checkAquaV2CitedDraft(localDraft,localSources,localReview(originalQuote.replace('may','will')))).citedSourceIds,[]);
import {aquaExternalClaimScopeConsistent} from '../apps/api/src/aquarium-qa-v2-claim-verifier';
const probabilitySource='If you notice yellow or translucent leaves on a new addition plant in your aquarium, this is most likely a sign of melting, not nitrogen deficiency.';
const probSource=[{...localSources[0],text:probabilitySource}];
const verdict=(quote:string)=>async()=>[{segmentIndex:0,sourceId:'S1',supported:true,quote}];
assert.equal(aquaExternalClaimScopeConsistent(probabilitySource,'新水草黄叶是融叶而非缺氮'),false);
assert.equal(aquaExternalClaimScopeConsistent(probabilitySource,'新水草黄叶很可能是融叶而非缺氮'),true);
assert.deepEqual((await checkAquaV2CitedDraft('若新水草黄叶则这是融叶而非缺氮 [S1]。',probSource,verdict(probabilitySource))).citedSourceIds,[]);
assert.deepEqual((await checkAquaV2CitedDraft('若新水草黄叶则很可能是融叶而非缺氮 [S1]。',probSource,verdict(probabilitySource.split(', not')[0]))).citedSourceIds,[]);
assert.deepEqual((await checkAquaV2CitedDraft('若新水草黄叶则很可能是融叶而非缺氮 [S1]。',probSource,verdict(probabilitySource))).citedSourceIds,['S1']);
assert.equal(aquaExternalClaimScopeConsistent('Some fish may hide.','所有鱼很可能躲藏'),false);
assert.equal(aquaExternalClaimScopeConsistent('Some fish may hide.','部分鱼可能躲藏'),true);
assert.equal(aquaExternalClaimScopeConsistent('Most fish rest at night.','所有鱼夜间休息'),false);
assert.equal(aquaExternalClaimScopeConsistent('Most fish rest at night.','多数鱼夜间休息'),true);
assert.equal(aquaExternalClaimScopeConsistent('Fish may hide.','鱼很可能躲藏'),false);
console.log('EXTERNAL_MODALITY_AND_SCOPE_FALSE_APPROVAL_REJECTED');
const idReviewer=(checks:unknown[])=>makeAquaV2ClaimVerifier(async(_u,init)=>{
 const payload=JSON.parse(String(init?.body));
 assert.equal(JSON.parse(payload.messages[1].content).sources[0].passageId,'S1:P1');
 return new Response(JSON.stringify({done:true,done_reason:'stop',message:{content:JSON.stringify({checks})}}));
},AbortSignal.timeout,{config:localConfig,question:'水草融叶原因',originalPassageIds:true});
const selected={segmentIndex:0,sourceId:'S1',supported:true,passageId:'S1:P1'};
const goodProbability='若新水草黄叶则很可能是融叶而非缺氮 [S1]。';
assert.deepEqual((await checkAquaV2CitedDraft(goodProbability,probSource,idReviewer([selected]))).citedSourceIds,['S1']);
for(const bad of [[{...selected,passageId:'S2:P1'}],[{...selected,supported:false}],[selected,selected],[{...selected,quote:probabilitySource}]])assert.deepEqual((await checkAquaV2CitedDraft(goodProbability,probSource,idReviewer(bad))).citedSourceIds,[]);
assert.deepEqual((await checkAquaV2CitedDraft('新水草黄叶是融叶而非缺氮 [S1]。',probSource,idReviewer([selected]))).citedSourceIds,[]);
console.log('LOCAL_PASSAGE_ID_EXACT_ORIGINAL_REVIEW_PASS');
const compareSpan='The author has also mentioned that smaller the gas bubble, the larger interfacial area per unit volume and so bubbles of smaller size (e.g., less than 5 mm diameter) are desirable.';
const compareSource=[{...localSources[0],topic:'Air Stones',text:compareSpan+' These can be produced by sparging air through small holes, less than 3 mm diameter.'}];
const compareDraft='若气泡尺寸较小则单位体积的气液接触面积较大 [S1]。';
const compareConditions={S1:compareSpan};
import {aquaConditionalMechanismFactCue} from '../apps/api/src/aquarium-qa-v2-claim-verifier';
const factCue=aquaConditionalMechanismFactCue(compareSpan);
assert.ok(factCue?.adjacentRecommendation&&compareSpan.includes(factCue.fact)&&compareSpan.includes(factCue.adjacentRecommendation));
assert.ok(factCue.fact.endsWith('the larger interfacial area per unit volume'));
assert.ok(!factCue.fact.includes('5 mm')&&factCue.adjacentRecommendation.includes('5 mm'));
assert.equal(factCue.kind,'comparison');
assert.equal(factCue.conditionFragment,'smaller the gas bubble');
assert.equal(factCue.resultFragment,'the larger interfacial area per unit volume');
const transitionCueOriginal='these emersed-grown leaves will melt away to make room for new, submersed-grown (or underwater-grown) leaves that look smaller and healthier.';
const transitionCue=aquaConditionalMechanismFactCue(transitionCueOriginal);
assert.equal(transitionCue?.kind,'transition');
assert.equal(transitionCue?.fromState,'these emersed-grown leaves');
assert.equal(transitionCue?.toState,'new, submersed-grown (or underwater-grown) leaves');
assert.equal(transitionCue?.resultFragment,'new, submersed-grown (or underwater-grown) leaves that look smaller and healthier.');
for(const literal of [transitionCue?.fromState,transitionCue?.toState,transitionCue?.resultFragment])assert.ok(literal&&transitionCueOriginal.includes(literal));
assert.equal(aquaConditionalMechanismFactCue('Old leaves may melt away.'),undefined);
console.log('L2_STRUCTURED_COMPARISON_AND_TRANSITION_CUE_PASS');
assert.equal(aquaConditionalMechanismFactCue('Higher temperature and so lower oxygen may affect fish.'),undefined);
assert.equal(aquaConditionalMechanismFactCue('Small bubbles are desirable.'),undefined);
console.log('L2_VERBATIM_FACT_RECOMMENDATION_CUE_PASS');

const l2Verdict={segmentIndex:0,sourceId:'S1',passageId:'S1:P1',entails:true,scopeMatches:true,relationRelevant:true};
const l2Review=(checks:unknown[])=>makeAquaV2ClaimVerifier(async(_u,init)=>{
 const payload=JSON.parse(String(init?.body));
 assert.equal(payload.format.properties.checks.items.properties.entails.type,'boolean');
 assert.equal(JSON.parse(payload.messages[1].content).conditionalMechanismConditions.S1,compareSpan);
 assert.deepEqual(JSON.parse(payload.messages[1].content).factCues.S1,factCue);

 return new Response(JSON.stringify({done:true,done_reason:'stop',message:{content:JSON.stringify({checks})}}));
},AbortSignal.timeout,{config:localConfig,question:'气泡变大且数量减少会影响增氧吗？',originalPassageIds:true,conditionalMechanismConditions:compareConditions});
assert.deepEqual((await checkAquaV2CitedDraft(compareDraft,compareSource,l2Review([l2Verdict]),compareConditions)).citedSourceIds,['S1']);
for(const bad of [[{...l2Verdict,entails:false}],[{...l2Verdict,scopeMatches:false}],[{...l2Verdict,relationRelevant:false}],[l2Verdict,l2Verdict],[{...l2Verdict,passageId:'S2:P1'}],[{segmentIndex:0,sourceId:'S1',passageId:'S1:P1',supported:true}]])assert.deepEqual((await checkAquaV2CitedDraft(compareDraft,compareSource,l2Review(bad),compareConditions)).citedSourceIds,[]);
console.log('L2_INDEPENDENT_THREE_AXIS_REVIEW_CONTRACT_PASS');
assert.deepEqual((await checkAquaV2CitedDraft('若气泡尺寸小于 5 mm则单位体积的气液接触面积较大 [S1]。',compareSource,l2Review([l2Verdict]),compareConditions)).citedSourceIds,[]);
const transitionSpan='these emersed-grown leaves will melt away to make room for new, submersed-grown (or underwater-grown) leaves that look smaller and healthier.';
const transitionSource=[{...localSources[0],topic:'Aquatic plants',text:'Most plants were grown emersed or out of water, and '+transitionSpan}];
const transitionConditions={S1:transitionSpan};
const transitionProof=async()=>[{segmentIndex:0,sourceId:'S1',supported:true,quote:transitionSpan}];
assert.deepEqual((await checkAquaV2CitedDraft('若水草从水上栽培转为水下生长则新长出的水下叶片看起来更小 [S1]。',transitionSource,transitionProof,transitionConditions)).citedSourceIds,['S1']);
assert.deepEqual((await checkAquaV2CitedDraft('若水上生长的叶片则融化消失以让位于更小且更健康的水下生长叶片 [S1]。',transitionSource,transitionProof,transitionConditions)).citedSourceIds,[]);
console.log('L2_FINAL_GATE_EXAMPLE_AND_INCOMPLETE_CONDITION_REJECTION_PASS');

 // Frozen actual SSE false approval: a reported belief plus an unsupported
 // additional alternative. A positive verdict must not override boundaries.
 const beliefSpan='It is a firmly held belief in the aquarium hobby that this CO 2 combines with water to form &#8220;H 2 CO 3 &#8221; or &#8220;carbonic acid&#8221;.';
 const beliefParent='When the water in a aquarium is aerated this small amount of carbon dioxide dissolves into the water as the gas CO 2 . '+beliefSpan;
 const beliefSources=[{...localSources[0],topic:'Carbon Dioxide and pH',text:beliefParent}];
 const beliefConditions={S1:beliefSpan};
 const acceptedBelief=async()=>[{segmentIndex:0,sourceId:'S1',supported:true,quote:beliefSpan}];
 for(const draft of ['若二氧化碳溶解于水则形成碳酸或碳酸氢根离子 [S1]。','若二氧化碳溶解于水则形成碳酸 [S1]。']){
  assert.deepEqual((await checkAquaV2CitedDraft(draft,beliefSources,acceptedBelief,beliefConditions)).citedSourceIds,[]);
 }
 const exactAcid='This mild acid has the effect of lowering the pH of your aquarium water.';
 const acidParent='When dissolving CO 2 into water (H 2 O), a small amount of carbonic acid (H 2 CO 3 ) is formed. '+exactAcid;
 const acidSources=[{...localSources[0],topic:'CO2 in Planted Aquariums',text:acidParent}];
 const acidConditions={S1:exactAcid};
 const acceptedAcid=async()=>[{segmentIndex:0,sourceId:'S1',supported:true,quote:exactAcid}];
 assert.deepEqual((await checkAquaV2CitedDraft('若水中含有二氧化碳形成的碳酸则碳酸会降低水体pH [S1]。',acidSources,acceptedAcid,acidConditions)).citedSourceIds,['S1']);
 assert.deepEqual((await checkAquaV2CitedDraft('若水中含有二氧化碳形成的碳酸则水体pH降低或总硬度下降 [S1]。',acidSources,acceptedAcid,acidConditions)).citedSourceIds,[]);
 const otherSpan='When exposed to low light, plants may grow slowly.';
 const otherSource=[{...localSources[0],topic:'Plant growth',text:otherSpan}];
 const otherConditions={S1:otherSpan};
 const acceptedOther=async()=>[{segmentIndex:0,sourceId:'S1',supported:true,quote:otherSpan}];
 assert.deepEqual((await checkAquaV2CitedDraft('若水草处于低光环境则水草可能生长缓慢 [S1]。',otherSource,acceptedOther,otherConditions)).citedSourceIds,['S1']);
 assert.deepEqual((await checkAquaV2CitedDraft('若水草处于低光环境则水草可能生长缓慢或根系腐烂 [S1]。',otherSource,acceptedOther,otherConditions)).citedSourceIds,[]);
 const reportedSpan='It is commonly believed that low light causes leaf loss.';
 const reportedSources=[{...localSources[0],topic:'Plant growth',text:reportedSpan}];
 assert.deepEqual((await checkAquaV2CitedDraft('若水草光照较低则水草会脱落叶片 [S1]。',reportedSources,async()=>[{segmentIndex:0,sourceId:'S1',supported:true,quote:reportedSpan}],{S1:reportedSpan})).citedSourceIds,[]);
 console.log('L2_FALSE_APPROVAL_ADDED_ALTERNATIVE_AND_BELIEF_BLOCKED');


console.log('LOCAL_REVIEWER_TYPOGRAPHY_ORIGINAL_ONLY_PASS');
console.log('AQUA_V2_CLAIM_PROOF_POSITIVE_NEGATIVE_FAIL_CLOSED=PASS');

const renderedSourceFact=renderAquaV2StructuredAnswer({
 directAnswer:'是的，红绿灯鱼是温和的群游鱼，建议成群饲养。',
 sourceFacts:[{text:'红绿灯鱼为温和群游鱼，建议至少8–10条成群饲养，并避免与明显更大的捕食性鱼混养。',sourceIds:['S1']}],
 possibilities:[{explanation:'如果个体数量不足，可能会缺少同伴带来的安全感。',condition:'如果缸内只有一条或少量同种个体。',discriminator:'观察是否长期独处、躲藏或拒绝进食。'}],
 nextSteps:[{kind:'observe',text:'观察鱼群是否能自然聚拢活动。'}],
 followUp:'你目前缸里一共养了多少条红绿灯鱼？',
});let trailingCitationClaims: readonly any[] = [];
const trailingCitation=await checkAquaV2CitedDraft(renderedSourceFact,reviewedEvidence,async claims=>{
 trailingCitationClaims=claims;
 return [{segmentIndex:claims[0].segmentIndex,sourceId:'S1',supported:true,
  quote:'温和群游鱼，建议至少 8–10 条成群饲养'}];
});
assert.ok(trailingCitationClaims[0]?.text.includes('温和群游鱼'),
 'a citation after Chinese sentence punctuation must stay attached to its non-empty source claim');
assert.deepEqual(trailingCitation.citedSourceIds,['S1']);
assert.ok(trailingCitation.text.includes('[S1]'),'a supported trailing citation must survive rendering and claim review');
assert.ok(trailingCitation.text.includes('\n\n**已核实资料**\n-'),
 'claim verification must preserve the source-facts section boundary');
assert.ok(trailingCitation.text.includes('\n\n**可能性**\n'),
 'claim verification must preserve the possibilities section boundary');
assert.ok(trailingCitation.text.includes('\n\n**现在可以先做**\n'),
 'claim verification must preserve the next-steps section boundary');
assert.ok(trailingCitation.text.includes('\n\n你目前缸里一共养了多少条红绿灯鱼？'),
 'claim verification must preserve the final follow-up paragraph boundary');
console.log('AQUA_V2_CITED_ANSWER_PARAGRAPH_PRESERVATION=PASS');
console.log('AQUA_V2_CITATION_AFTER_PUNCTUATION=PASS');
