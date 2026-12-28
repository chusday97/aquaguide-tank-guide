import assert from 'node:assert/strict';
import {CHECKED_GENERAL_FACTS} from './aqua-rag-m0-checked-general-facts';
import {AQUA_CAUSAL_QUOTE_PROOFS,mapAquaSourceBoundVisibleStatements,
 resolveAquaRegisteredAtomicProof} from './aqua-rag-m0-source-cause-ranker';
import {parseAquaAtomicReview,splitAquaClaimClauses} from './aqua-rag-m0-atomic-entailment';
import type {DynamicEvidence} from './aqua-rag-m0-dynamic-grounded-writer';
const fromRegistry=(factId:string):DynamicEvidence=>{
 const fact=CHECKED_GENERAL_FACTS.find(f=>f.id===factId)!;
 assert.ok(fact,'authoritative fact must be in the published source registry');
 const cause=AQUA_CAUSAL_QUOTE_PROOFS.find(p=>p.factId===fact.id);
 const visible=mapAquaSourceBoundVisibleStatements([fact]).get(fact.id);
 const meaning=cause?.boundedStatementZh??visible;
 assert.ok(meaning,'only separately vetted original fact assertions may pass this pilot');
 return{id:fact.id,sourceId:fact.sourceId,sourceUrl:fact.sourceUrl,
  sourceTitle:fact.sourceTitle,publisher:fact.publisher,
  quote:fact.quote,originalHtmlSha256:fact.originalHtmlSha256,
  boundedZh:meaning!,visibleWhen:fact.observationWhen??'',
  facet:cause?.semanticRelation==='causal'?'cause':'observable',
  sourceRelationApproved:cause?.semanticRelation==='causal'};
};
const reviewed=(claim:string,fact:DynamicEvidence,kind:'cause'|'observation',
 span=fact.quote,withWitness=true)=>
 {const proof=AQUA_CAUSAL_QUOTE_PROOFS.find(x=>x.factId===fact.id);
 const witnesses=withWitness?(proof?.applicableObservationIds??[])
  .filter(id=>id!==fact.id).map(id=>CHECKED_GENERAL_FACTS.find(f=>f.id===id))
  .filter((f):f is NonNullable<typeof f>=>Boolean(f))
  .map(f=>({id:f.id,sourceId:f.sourceId,sourceUrl:f.sourceUrl,
   sourceTitle:f.sourceTitle,publisher:f.publisher,
   quote:f.quote,originalHtmlSha256:f.originalHtmlSha256,
   boundedZh:f.statementZh,visibleWhen:f.observationWhen??'',
   facet:'observable' as const,sourceRelationApproved:false})):[];
 const raw=JSON.stringify({claims:[{factId:fact.id,kind,text:claim}],
   nextCheck:'观察并记录是否仍然出现相同情况'});
 const decisions=splitAquaClaimClauses(raw)!.map(p=>({
  claimIndex:p.claimIndex,partIndex:p.partIndex,text:p.text,
  support:'source',quoteSpan:span,scopeSpan:fact.boundedZh
 }));
 return parseAquaAtomicReview(JSON.stringify({decisions}),raw,
  '我的鱼缸有这个现象，是什么原因？',[],[fact,...witnesses],
  {requireRegisteredAtom:true});};
const jbl=fromRegistry('public:jbl:airpump-external-vibration-cause');
assert.equal(resolveAquaRegisteredAtomicProof(jbl)?.relationKind,'causal');
assert.equal(reviewed('隔膜式气泵振动可能使泵体移动并碰到柜体或其他物体而产生噪声',
 jbl,'cause',jbl.quote,false)?.approvals.size,0,
 'a true pronoun-based cause quote without a same-publisher observation witness is not independently scoped');
assert.equal(reviewed('隔膜式气泵振动可能使泵体移动并碰到柜体或其他物体而产生噪声',jbl,'cause')?.approvals.size,1);
for(const tampered of [
 {...jbl,sourceId:'publisher:other'},
 {...jbl,quote:jbl.quote.replace('vibrations','temperature')},
 {...jbl,boundedZh:jbl.boundedZh+'，所以所有气泵安全'},
 {...jbl,originalHtmlSha256:'0'.repeat(64)},
 {...jbl,sourceRelationApproved:false},
]){
 assert.equal(resolveAquaRegisteredAtomicProof(tampered),null,'no substitute source identity or unregistered scope');
 assert.equal(reviewed('隔膜式气泵振动可能使泵体移动并碰到柜体或其他物体而产生噪声',
  tampered,'cause')?.approvals.size,0,'cannot launder other publisher or mutated source through reviewer');
}
assert.equal(reviewed('隔膜式气泵振动可能使泵体移动并碰到柜体或其他物体而产生噪声',
 jbl,'cause','their vibrations')?.approvals.size,0,'the causal original relation must be quoted, not the subject alone');

const mismatchedClaims=[
 '隔膜式气泵振动不会使泵体移动，也不会碰到柜体或其他物体',
 '气泵振动说明这台机器内部完全正常',
 '这台气泵已经确定会撞击柜体并发出噪声',
];
for(const text of mismatchedClaims){
 assert.equal(reviewed(text,jbl,'cause')?.approvals.size,0,
  'generic source-scope, direction or individual-fact error cannot pass even if another model declares source support: '+text);
}
const aqueous=fromRegistry('public:aqueon:fish-day-night-rest-cause');
assert.equal(aqueous.facet,'observable',
 'a temporal-pattern source is not a direct individual causal mechanism');
assert.equal(aqueous.sourceRelationApproved,false);
assert.ok(!/水草|沉木/u.test(aqueous.boundedZh.split(/[；;。]/u)[0]),
 'one original quote must not contain unrelated shelter observation from another source atom');
assert.equal(resolveAquaRegisteredAtomicProof(aqueous)?.sourceId,'public:aqueon:fish-sleeping-habits');
assert.equal(resolveAquaRegisteredAtomicProof(aqueous)?.relationKind,'temporal_pattern',
 'diurnal general pattern is not a verified individual causal mechanism');
assert.equal(reviewed('许多水族鱼白天活动夜间休息',aqueous,'observation')?.approvals.size,1);
assert.equal(reviewed('昼行性导致这些鱼必然躲进沉木睡觉',aqueous,'cause')?.approvals.size,0,
 'a temporal pattern must not upgrade into a specific proven causal explanation');
assert.equal(reviewed('所有这些鱼晚上一定都在睡觉',aqueous,'cause')?.approvals.size,0,
 'a source saying most fish rest at night cannot determine every specific fish is asleep');
const pfk=fromRegistry('public:pfk:shrimp-hiding-after-molt');
assert.equal(resolveAquaRegisteredAtomicProof(pfk)?.relationKind,'observation_only');
assert.equal(reviewed('淡水虾脱壳后身体暂时较柔软，有时会短时躲藏',pfk,'observation')?.approvals.size,1);
assert.equal(reviewed('这只虾已经完全健康',pfk,'observation')?.approvals.size,0);
assert.equal(reviewed('淡水虾脱壳后身体暂时较柔软，有时会短时躲藏',
 pfk,'cause')?.approvals.size,0,'observable quote cannot be cited as an approved causal relation');
const unknown:DynamicEvidence={...pfk,id:'unregistered:source'};
assert.equal(reviewed('淡水虾脱壳后身体暂时较柔软，有时会短时躲藏',
 unknown,'observation')?.approvals.size,0,'unregistered fact IDs must not acquire authority');
console.log('AQUA_G3_ATOM_SUBJECT_CONDITION_CAUSAL_SOURCE_IDENTITY_PASS');
