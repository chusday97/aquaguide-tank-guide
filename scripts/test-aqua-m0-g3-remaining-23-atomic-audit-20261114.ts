import assert from 'node:assert/strict';
import {CHECKED_GENERAL_FACTS} from './aqua-rag-m0-checked-general-facts';
import {AQUA_CAUSAL_QUOTE_PROOFS,mapAquaSourceBoundVisibleStatements,
 resolveAquaRegisteredAtomicProof} from './aqua-rag-m0-source-cause-ranker';
import {parseAquaAtomicReview,splitAquaClaimClauses} from './aqua-rag-m0-atomic-entailment';
import {AQUA_G3_REVIEW_OF_REMAINING_23,
 evaluateRemainingAquaAtom,mapReviewedRemaining23AtomScopes,
 resolveRemainingLimitedAtom} from './aqua-rag-m0-remaining-23-atomic-audit';

const old=new Set(CHECKED_GENERAL_FACTS.filter(f=>
 AQUA_CAUSAL_QUOTE_PROOFS.some(x=>x.factId===f.id)
 ||mapAquaSourceBoundVisibleStatements([f]).has(f.id)).map(f=>f.id));
assert.equal(CHECKED_GENERAL_FACTS.length,31,'actual checked source pool must match');
assert.equal(old.size,8,'do not silently re-audit or republish existing eight proofs');
assert.equal(AQUA_G3_REVIEW_OF_REMAINING_23.length,23);
assert.equal(new Set(AQUA_G3_REVIEW_OF_REMAINING_23.map(x=>x.factId)).size,23);
assert.ok(AQUA_G3_REVIEW_OF_REMAINING_23.every(x=>!old.has(x.factId)));
assert.deepEqual(new Set([...old,...AQUA_G3_REVIEW_OF_REMAINING_23.map(x=>x.factId)]),
 new Set(CHECKED_GENERAL_FACTS.map(f=>f.id)),
 'every checked fact must be audited or previously registered');

let admitted=0,held=0;
const holdCases:string[]=[];
for(const item of AQUA_G3_REVIEW_OF_REMAINING_23){
 const f=CHECKED_GENERAL_FACTS.find(f=>f.id===item.factId);
 assert.ok(f,'no invented fact IDs');
 const evaluated=evaluateRemainingAquaAtom(f!,item);
 assert.ok(evaluated.sourceIdentityValid,
  'source publisher/URL/historic HTML SHA must match: '+item.factId);
 assert.ok(evaluated.originalQuoteValid,
  'publisher original quote must not be synthesized: '+item.factId);
 assert.equal(evaluated.status,item.status);
 if(item.status==='SUPPORTED_LIMITED'){
  admitted++;
  assert.equal(evaluated.code,'BOUNDED_FACT_VERIFIED',item.factId);
  assert.ok(evaluated.atom,'every accepted atom has a frozen scope');
  assert.equal(evaluated.atom!.individualConclusionAuthorized,false);
  assert.equal(evaluated.atom!.physicalActionPermission,false);
  assert.ok(evaluated.atom!.subject&&evaluated.atom!.condition);
  const proof={
   id:f!.id,sourceId:f!.sourceId,sourceUrl:f!.sourceUrl,publisher:f!.publisher,
   originalHtmlSha256:f!.originalHtmlSha256,quote:f!.quote,
   boundedZh:item.boundedZh!,facet:'observable' as const,
   sourceRelationApproved:false,
  };
  assert.equal(resolveRemainingLimitedAtom(proof)?.factId,item.factId,
   'a permitted atom must resolve only with identical real publisher evidence');
  assert.equal(resolveAquaRegisteredAtomicProof(proof)?.factId,item.factId,
   'limited bounded atom must be selectable by strict independent source registry');
  for(const mutant of [
   {...proof,sourceId:'other.publisher'},
   {...proof,sourceUrl:'https://example.com/fake'},
   {...proof,publisher:'Other publisher'},
   {...proof,originalHtmlSha256:'0'.repeat(64)},
   {...proof,quote:proof.quote.replace(/^./u,'X')},
   {...proof,boundedZh:proof.boundedZh+'，因此已确诊'},
   {...proof,sourceRelationApproved:true},
   {...proof,facet:'cause' as const},
  ]){
   assert.equal(resolveRemainingLimitedAtom(mutant),null,
    'tampered quote, source, bounded meaning, or causal authority must fail closed: '+item.factId);
  }
 }else{
  held++;holdCases.push(item.factId);
  assert.ok(item.holdReason&&item.holdReason.includes(':'));
  assert.equal(item.relation,null);
  assert.equal(item.boundedZh,null);
  assert.equal(evaluated.atom,null,
   'HOLD knowledge may be described in audit but never granted approval');
  assert.equal(resolveRemainingLimitedAtom({
   id:f!.id,sourceId:f!.sourceId,sourceUrl:f!.sourceUrl,
   publisher:f!.publisher,originalHtmlSha256:f!.originalHtmlSha256,
   quote:f!.quote,boundedZh:f!.statementZh,facet:'observable',
   sourceRelationApproved:false,
  }),null,'Qwen verdict cannot promote a HOLD evidence record');
  const claimed = {
    id: f!.id,
    sourceId: f!.sourceId,
    sourceUrl: f!.sourceUrl,
    sourceTitle: (f as any).title ?? f!.sourceId,
    visibleWhen: 'always',
    publisher: f!.publisher,
    originalHtmlSha256: f!.originalHtmlSha256,
    quote: f!.quote,
    boundedZh: f!.statementZh,
    facet: 'observable' as const,
    sourceRelationApproved: false,
  };
  assert.equal(resolveAquaRegisteredAtomicProof(claimed),null,
   'a HOLD atom must remain unregistered in strict G3');
  const raw=JSON.stringify({claims:[{factId:f!.id,kind:'observation',
   text:f!.statementZh.split(/[；;。]/u)[0]}],
   nextCheck:'观察并记录该情况是否仍然存在'});
  const parts=splitAquaClaimClauses(raw);
  if(parts){
   const forged={decisions:parts.map(c=>({
    claimIndex:c.claimIndex,partIndex:c.partIndex,text:c.text,
    support:'source',quoteSpan:f!.quote,scopeSpan:f!.statementZh
   }))};
   const result=parseAquaAtomicReview(JSON.stringify(forged),raw,
    '水族问题想了解这条知识',[],[claimed],{requireRegisteredAtom:true});
   assert.equal(result?.approvals.size??0,0,
    'a lying reviewer with TRUE original quote must not enable a HOLD record');
  }

 }
}
assert.equal(admitted,17);
assert.equal(held,6);
const scopes=mapReviewedRemaining23AtomScopes(CHECKED_GENERAL_FACTS);
assert.equal(scopes.size,17);
for(const holdId of holdCases)assert.equal(scopes.has(holdId),false);
assert.equal(scopes.get('public:seachem:plant-pinhole-yellowing')?.includes('缺钾'),false,
 'visible symptoms must not be upgraded into potassium cause');
assert.equal(scopes.get('public:oata:newfish-mild-hiding')?.includes('运输应激'),false,
 'new-fish hiding quote does not certify transport stress as the individual cause');
assert.equal(scopes.get('public:aquariumcoop:filter-flow-and-cloudiness')?.includes('同时'),false,
 'publisher uses OR, not mandatory simultaneity');
assert.equal(scopes.has('public:oata:newfish-skin-infection-clues'),false,
 'marine Pomacanthidae source must never serve freshwater new-fish clinical claims');
console.log('AQUA_G3_23_FACTS_EXHAUSTIVE_ATOMIC_AUDIT_PASS '+
 JSON.stringify({reviewed:23,limitedAtoms:admitted,hold:held,
  existingStrictAtoms:8,holdIds:holdCases}));
