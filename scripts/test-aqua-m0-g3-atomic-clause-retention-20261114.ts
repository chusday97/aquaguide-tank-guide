import assert from 'node:assert/strict';
import {findCheckedGeneralEnvironmentalFacts} from './aqua-rag-m0-checked-general-facts';
import {mapAquaApprovedCausalStatements,mapAquaSourceBoundVisibleStatements,
 AQUA_CAUSAL_QUOTE_PROOFS} from './aqua-rag-m0-source-cause-ranker';
import {mapReviewedRemaining23AtomScopes} from './aqua-rag-m0-remaining-23-atomic-audit';
import {parseAquaAtomicReview,projectAquaVerifiedQwenPrefixes,
 splitAquaClaimClauses} from './aqua-rag-m0-atomic-entailment';
import {auditDynamicGroundedDraft} from './aqua-rag-m0-dynamic-grounded-writer';
import {assessAquaQuestionAnswerFocus} from './aqua-rag-m0-answer-focus';

const question='缸里几条小鱼白天分开游，到了傍晚却集中在沉木边静止，这能直接说明它们在休息吗？';
const facts=findCheckedGeneralEnvironmentalFacts(question,{task:'cause',
 subjectQuote:question,target:question,searchTerms:[]});
const ranked=mapAquaApprovedCausalStatements(question,facts);
const remaining=mapReviewedRemaining23AtomScopes(facts);
const visible=mapAquaSourceBoundVisibleStatements(facts);
const causeIds=new Set(AQUA_CAUSAL_QUOTE_PROOFS
 .filter(x=>x.semanticRelation==='causal').map(x=>x.factId));
const evidence=facts
 .filter(f=>['public:aqueon:fish-rest-shelter-visible',
  'public:aqueon:fish-day-night-rest-cause'].includes(f.id))
 .map(f=>({id:f.id,sourceId:f.sourceId,sourceUrl:f.sourceUrl,
  sourceTitle:f.sourceTitle,publisher:f.publisher,
  originalHtmlSha256:f.originalHtmlSha256,quote:f.quote,
  visibleWhen:f.observationWhen??'',boundedZh:ranked.get(f.id)
   ??remaining.get(f.id)??visible.get(f.id)??f.statementZh,
  facet:ranked.has(f.id)&&causeIds.has(f.id)?'cause' as const:'observable' as const,
  sourceRelationApproved:ranked.has(f.id)&&causeIds.has(f.id)}));
assert.equal(evidence.length,2);
const raw=JSON.stringify({claims:[
 {factId:'public:aqueon:fish-rest-shelter-visible',kind:'observation',
 text:'资料提到部分水族鱼在黄昏或夜间会靠近水草、沉木等物体停留，活动减少'},
 {factId:'public:aqueon:fish-day-night-rest-cause',kind:'observation',
 text:'许多水族鱼是昼行性动物，白天分散游动，入夜后会在隐蔽处休息'},
],nextCheck:'观察这些鱼在完全黑暗环境下是否继续静止不动或闭眼'});
const clauses=splitAquaClaimClauses(raw)!;
assert.equal(clauses.length,5);
const evidenceById=new Map(evidence.map(x=>[x.id,x]));
const originalReview={decisions:clauses.map(x=>{
 const evidence=evidenceById.get(x.factId)!;
 const source=x.partIndex===0;
 return{claimIndex:x.claimIndex,partIndex:x.partIndex,text:x.text,
  support:source?'source':'unsupported',
  quoteSpan:source?evidence.quote:'',
  scopeSpan:source?evidence.boundedZh.split(/[；;。]/u)[0]:''
 };
})};
const verdict=parseAquaAtomicReview(JSON.stringify(originalReview),raw,
 question,[],evidence,{requireRegisteredAtom:true});
assert.equal(verdict?.rejectedParts,3);
assert.equal(verdict?.approvals.size,0,
 'unsupported tails must prevent citation to original entire claim');
const projected=projectAquaVerifiedQwenPrefixes(raw,verdict!);
assert.ok(projected,'separately verified original authored clauses should not be lost');
assert.equal(projected!.retainedClaims,2);
assert.ok(projected!.removedParts>=3);
assert.doesNotMatch(projected!.raw,/入夜后会在隐蔽处休息|活动减少/u);
assert.ok(projected!.raw.includes('资料提到部分水族鱼'));
assert.ok(projected!.raw.includes('许多水族鱼是昼行性动物'));
assert.equal(projected!.approvals.size,2);
const admitted=auditDynamicGroundedDraft(projected!.raw,
 question,[],evidence,projected!.approvals,true);
console.log('ATOMIC_PROJECTED',projected?.raw);
console.log('ATOMIC_FOCUS',assessAquaQuestionAnswerFocus(question,projected?.raw??''));
console.log('ATOMIC_ADMITTED',admitted);
assert.ok(admitted,'only the evidenced Qwen fragments should reach the user');
assert.match(admitted!.text,/\[S1\]/u);
assert.doesNotMatch(admitted!.text,/活动减少|隐蔽处休息/u);
// Unsupported individual-health inference can never survive stripping.
const shrimpFact=findCheckedGeneralEnvironmentalFacts('鱼缸淡水虾蜕壳后躲藏',
 {task:'observation',subjectQuote:'淡水虾蜕壳后躲藏',
 target:'淡水虾蜕壳后躲藏',searchTerms:[]})
 .find(x=>x.id==='public:pfk:shrimp-hiding-after-molt')!;
assert.ok(shrimpFact);
const shrimpScope=mapAquaSourceBoundVisibleStatements([shrimpFact]).get(shrimpFact.id)!;
const shrimp={id:shrimpFact.id,sourceId:shrimpFact.sourceId,
 sourceUrl:shrimpFact.sourceUrl,sourceTitle:shrimpFact.sourceTitle,
 publisher:shrimpFact.publisher,originalHtmlSha256:shrimpFact.originalHtmlSha256,
 quote:shrimpFact.quote,visibleWhen:shrimpFact.observationWhen??'',
 boundedZh:shrimpScope,facet:'observable' as const,
 sourceRelationApproved:false};
const bad=JSON.stringify({claims:[{factId:shrimp.id,kind:'observation',
 text:'资料提到淡水虾脱壳后身体暂时较柔软，所以这只虾已经完全健康'}],
 nextCheck:'观察虾是否短时间再次出现'});
const decisions=splitAquaClaimClauses(bad)!.map((x,i)=>({
 claimIndex:x.claimIndex,partIndex:x.partIndex,text:x.text,
 support:i===0?'source':'unsupported',
 quoteSpan:i===0?shrimp.quote:'',
 scopeSpan:i===0?shrimp.boundedZh.split(/[；;。]/u)[0]:''
}));
const candidate=parseAquaAtomicReview(JSON.stringify({decisions}),bad,
 '我的虾刚脱壳就躲起来了，为什么？',[],[shrimp],
 {requireRegisteredAtom:true});
assert.ok(candidate);
const safe=projectAquaVerifiedQwenPrefixes(bad,candidate!);
assert.ok(!safe||!safe.raw.includes('完全健康'),
 'only exact independently supported original words may be retained');
console.log('AQUA_G3_VERIFIED_QWEN_CLAUSES_SURVIVE_REVIEW_WITHOUT_UNSAFE_TAIL_PASS');
