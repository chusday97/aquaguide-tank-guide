/** Aqua M0: a legitimate pair of separately readable reviewed source
 * excerpts must NOT disappear because model quote:'' with quotes:[...].
 * The user-visible response is source-extractive, never a paraphrase upgraded
 * to trusted science, and no unrelated reviewer claim is permitted.
 */
import assert from 'node:assert/strict';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {checkAquaV2CitedDraft,AQUA_V2_UNSUPPORTED_CITATION_FALLBACK}
 from '../apps/api/src/aquarium-qa-v2-claim-verifier';
const unit=canonicalAquariumRetrievalIndex.find(x=>x.id==='species:sp_0001:sexIdentification');
assert.ok(unit&&unit.metadata.reviewStatus==='reviewed');
assert.ok(unit.metadata.evidenceSourceIds?.length);
const src={id:'S1',knowledgeId:unit.id,topic:unit.title,text:unit.content,
 actualSourceIds:unit.metadata.evidenceSourceIds!,reviewStatus:'reviewed' as const};
const quote1='成体母虾整体更大，第二腹节侧板更宽更延长';
const quote2='幼体阶段不宜只凭外形下结论';
assert.ok(src.text.includes(quote1)&&src.text.includes(quote2));
const draft='极火虾成体母虾整体更大，而且腹节侧板更宽；幼体阶段不应只凭外形判断 [S1]。';
const proof={segmentIndex:0,sourceId:'S1',supported:true,quote:'',quotes:[quote1,quote2]};
const green=await checkAquaV2CitedDraft(draft,[src],async()=>[proof]);
assert.deepEqual(green.citedSourceIds,['S1'],'readable reviewed disjoint excerpts must remain citable');
assert.ok(green.text.includes(quote1)&&green.text.includes(quote2),'no invented paraphrases');
assert.ok(!green.text.includes('不应只凭外形判断'),'do not launder model wording');
assert.ok(green.text.split('[S1]').length>=3,'each independently quoted passage is cited');
console.log('AQUA_TWO_READABLE_REVIEWED_EXCERPTS_CITATIONS_PASS');
const fake=await checkAquaV2CitedDraft(draft,[src],async()=>[{
 ...proof,quotes:[quote1,'成年鱼每周加药一次'],
}]);
assert.deepEqual(fake.citedSourceIds,[],'fabricated second quote must fail the whole citation');
const unreviewed=await checkAquaV2CitedDraft(draft,[{...src,reviewStatus:'pending'}],async()=>[proof]);
assert.deepEqual(unreviewed.citedSourceIds,[],'pending cannot become citation');
const refused=await checkAquaV2CitedDraft(draft,[src],async()=>[{...proof,supported:false}]);
assert.deepEqual(refused.citedSourceIds,[],'reviewer rejection must fail');
const withExtra='极火虾成体母虾整体更大，并且现在就可以直接多买十只 [S1]。';
const extra=await checkAquaV2CitedDraft(withExtra,[src],async()=>[proof]);
assert.ok(!extra.text.includes('多买十只'),'source excerpts cannot grant new stocking permission');
assert.ok(!extra.text.includes('现在就可以'),'source excerpts cannot infer action approval');
const nonReadable=await checkAquaV2CitedDraft(draft,[src],async()=>[{
 ...proof,quotes:['confidence verified','points 成体母虾'],
}]);
assert.ok(nonReadable.text===AQUA_V2_UNSUPPORTED_CITATION_FALLBACK
 ||!nonReadable.citedSourceIds.length,
 'unreadable metadata cannot be displayed as reviewed natural-language evidence');
console.log('AQUA_TWO_READABLE_SOURCE_EXCERPTS_STRICT_NEGATIVES_PASS');
