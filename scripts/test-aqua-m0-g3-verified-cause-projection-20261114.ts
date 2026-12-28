import assert from 'node:assert/strict';
import {findCheckedGeneralEnvironmentalFacts} from './aqua-rag-m0-checked-general-facts';
import {mapAquaApprovedCausalStatements,mapAquaSourceBoundVisibleStatements}
 from './aqua-rag-m0-source-cause-ranker';
import {projectAquaDynamicDraftForReview,eligibleAquaAtomicReview}
 from './aqua-rag-m0-dynamic-grounded-writer';
import type {DynamicEvidence} from './aqua-rag-m0-dynamic-grounded-writer';

const question='水族箱增氧的空气泵间歇嗡鸣，靠近柜板时似乎更明显，但气泡量没变，会是什么原因？';
const facts=findCheckedGeneralEnvironmentalFacts(question,{task:'cause',
 subjectQuote:question,target:question,searchTerms:[]});
const causes=mapAquaApprovedCausalStatements(question,facts);
const observations=mapAquaSourceBoundVisibleStatements(facts);
const evidence:DynamicEvidence[]=facts
 .filter(f=>['public:jbl:airpump-external-vibration-cause',
  'public:jbl:airpump-noise-observation'].includes(f.id))
 .map(f=>({
  id:f.id,sourceId:f.sourceId,sourceUrl:f.sourceUrl,
  sourceTitle:f.sourceTitle,publisher:f.publisher,
  originalHtmlSha256:f.originalHtmlSha256,quote:f.quote,
  boundedZh:causes.get(f.id)??observations.get(f.id)??f.statementZh,
  visibleWhen:f.observationWhen??'',
  facet:causes.has(f.id)?'cause':'observable',
  sourceRelationApproved:causes.has(f.id)
 }));
assert.equal(evidence.length,2);
const raw=JSON.stringify({claims:[
 {factId:'public:jbl:airpump-external-vibration-cause',kind:'cause',
  text:'你描述的靠近柜板时噪音变大，可能是因为气泵振动导致泵体移动并撞击到了柜壁。'},
 {factId:'public:jbl:airpump-noise-observation',kind:'observation',
  text:'资料提到隔膜式空气泵本身有时就会产生明显的噪声。'}
],nextCheck:'观察气泵在运行中是否发生位移或接触柜体'});
const projected=projectAquaDynamicDraftForReview(raw,question,[],evidence);
assert.ok(projected,'at least part of the original user answer should be reviewable');
const filtered=JSON.parse(projected!);
assert.ok(filtered.claims.some((c:any)=>c.kind==='cause'
 &&c.factId==='public:jbl:airpump-external-vibration-cause'),
 'do not silently delete the Qwen-written, publisher-registered cause BEFORE independent audit');
assert.equal(filtered.claims.length,2,'retain both publisher-eligible facts for full proposition audit');
assert.equal(eligibleAquaAtomicReview(projected!,question,[],evidence),true);
const disallowed=evidence.map(e=>e.id==='public:jbl:airpump-external-vibration-cause'
 ?{...e,sourceRelationApproved:false}:e);
const withoutCause=projectAquaDynamicDraftForReview(raw,question,[],disallowed);
assert.ok(!withoutCause||!JSON.parse(withoutCause).claims.some((c:any)=>c.kind==='cause'),
 'a mere cause claim without independent registered original authority remains blocked');
console.log('AQUA_G3_VERIFIED_CAUSAL_EXPLANATION_REACHES_INDEPENDENT_AUDIT_PASS');
