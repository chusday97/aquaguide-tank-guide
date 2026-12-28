import assert from 'node:assert/strict';
import {CHECKED_GENERAL_FACTS} from './aqua-rag-m0-checked-general-facts';
import {mapAquaApprovedCausalStatements,mapAquaSourceBoundVisibleStatements}
 from './aqua-rag-m0-source-cause-ranker';
import {parseAquaAtomicReview,projectAquaVerifiedQwenPrefixes,splitAquaClaimClauses}
 from './aqua-rag-m0-atomic-entailment';
import {auditDynamicGroundedDraft,type DynamicEvidence} from './aqua-rag-m0-dynamic-grounded-writer';
const question='过滤桶出水比以前明显减弱，但缸水还很清澈，可能有哪些原因？';
const f=CHECKED_GENERAL_FACTS.filter(f=>['public:aquariumcoop:filter-efficiency-debris',
'public:aquariumcoop:filter-flow-observation',
'public:aquariumcoop:filter-flow-and-cloudiness'].includes(f.id));
const causes=mapAquaApprovedCausalStatements(question,f);
const visibles=mapAquaSourceBoundVisibleStatements(f);
const evidence:DynamicEvidence[]=f.map(x=>({id:x.id,sourceId:x.sourceId,
 sourceUrl:x.sourceUrl,sourceTitle:x.sourceTitle,publisher:x.publisher,
 originalHtmlSha256:x.originalHtmlSha256,quote:x.quote,visibleWhen:x.observationWhen??'',
 boundedZh:causes.get(x.id)??visibles.get(x.id)??x.statementZh,
 facet:causes.has(x.id)?'cause':'observable',
 sourceRelationApproved:causes.has(x.id)}));
const evidenceMap=new Map(evidence.map(e=>[e.id,e]));
const cause=evidence.find(e=>e.facet==='cause')!;
const text='你描述的过滤桶出水变慢，可能与过滤器内部积累了杂质导致效率降低有关。';
const raw=JSON.stringify({claims:[{factId:cause.id,kind:'cause',text}],
 nextCheck:'观察出水是否继续变慢以及是否有可见杂质'});
const parts=splitAquaClaimClauses(raw)!;assert.equal(parts.length,2);
const rawReview=JSON.stringify({decisions:parts.map((p,i)=>({
 claimIndex:p.claimIndex,partIndex:p.partIndex,text:p.text,
 support:i===0?'user_only':'source',
 quoteSpan:i===1?cause.quote:'',scopeSpan:i===1?cause.boundedZh.split(/[；;。]/u)[0]:'',
}))});
const decision=parseAquaAtomicReview(rawReview,raw,question,[],evidence,
 {requireRegisteredAtom:true})!;
assert.equal(decision.verifiedParts[0].valid,false);
assert.equal(decision.verifiedParts[1].valid,true);
assert.equal(decision.verifiedParts[1].sourceProven,true);
const projected=projectAquaVerifiedQwenPrefixes(raw,decision,question,[]);
assert.ok(projected,
 'independently supported causal clause must survive unproven, nonessential user preface');
assert.equal(projected.retainedClaims,1);
assert.equal(projected.userObservations.length,0);
assert.equal(JSON.parse(projected.raw).claims[0].kind,'cause');
assert.equal(JSON.parse(projected.raw).claims[0].text,
 '可能与过滤器内部积累了杂质导致效率降低有关。');
const userVisible=auditDynamicGroundedDraft(projected.raw,question,[],
 evidence,projected.approvals,true,projected.userObservations);
assert.ok(userVisible,'independently approved Qwen original source claim must reach answer');
assert.match(userVisible.text,/杂质导致效率降低/u);
assert.match(userVisible.text,/\[S1\]/u);
assert.doesNotMatch(userVisible.text,/你描述的过滤桶出水变慢/u);
for(const unsoundIntro of [
 '如果这台设备已经损坏',
 '这台设备肯定坏了',
 '但这不是事实',
 '你已经确诊过滤桶故障',
 '你观察到鱼已经死亡'
]){
 const unsafe=JSON.stringify({claims:[{factId:cause.id,kind:'cause',
 text:unsoundIntro+'，可能与过滤器内部积累了杂质导致效率降低有关。'}],
 nextCheck:'观察过滤桶水流'});
 const unsafeParts=splitAquaClaimClauses(unsafe)!;
 const forged=JSON.stringify({decisions:unsafeParts.map((p,i)=>({
  claimIndex:p.claimIndex,partIndex:p.partIndex,text:p.text,
  support:i===0?'unsupported':'source',
  quoteSpan:i===0?'':cause.quote,
  scopeSpan:i===0?'':cause.boundedZh.split(/[；;。]/u)[0]
 }))});
 const verdict=parseAquaAtomicReview(forged,unsafe,question,[],evidence,
  {requireRegisteredAtom:true})!;
 assert.equal(projectAquaVerifiedQwenPrefixes(unsafe,verdict,question,[])?.retainedClaims??0,0,
  'cannot silently remove a causal precondition, negation or individual diagnosis');
}
console.log('AQUA_G3_INDEPENDENTLY_CITED_CAUSAL_CLAUSE_AFTER_REJECTED_USER_PREFACE_PASS');
