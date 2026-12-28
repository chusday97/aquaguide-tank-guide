import assert from 'node:assert/strict';
import '../apps/api/src/aquarium-qa-answer-service';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {deriveReviewedSpeciesReproductionMethod} from '../apps/api/src/aquarium-qa-v2-structured-fact-anchor';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
const getUnit=(id:string)=>{
 const unit=canonicalAquariumRetrievalIndex.find(x=>x.id===id);
 assert.ok(unit&&unit.metadata.reviewStatus==='reviewed');
 return unit;
};
const guppy=getUnit('species:sp_0436:reproduction');
const cherry=getUnit('species:sp_0012:reproduction');
const toCandidate=(unit:typeof guppy,id='S1')=>({
 id,knowledgeId:unit.id,topic:unit.title,text:unit.content.slice(0,660),
 actualSourceIds:unit.metadata.evidenceSourceIds??[],reviewStatus:unit.metadata.reviewStatus,
});
const question='孔雀鱼到底会先在鱼缸里产卵，还是直接生出能游的小鱼？';
const candidate=toCandidate(guppy);
const anchor=deriveReviewedSpeciesReproductionMethod(question,[candidate]);
assert.ok(anchor,'the reviewed livebearing method must be available directly from canonical field');
assert.equal(anchor.sourceId,'S1');
assert.ok(anchor.text.includes('孔雀鱼')&&anchor.text.includes('[S1]'));
assert.ok(anchor.text.includes('直接产下可游动幼鱼'),'do not invent an unsupported phenotype');
const cherryAnchor=deriveReviewedSpeciesReproductionMethod('樱桃灯是产卵还是直接生小鱼？',[toCandidate(cherry)]);
assert.ok(cherryAnchor&&cherryAnchor.text.includes('散卵'));
assert.equal(deriveReviewedSpeciesReproductionMethod('孔雀鱼为什么不产卵？',[candidate]),null);
assert.equal(deriveReviewedSpeciesReproductionMethod('金鱼是产卵还是胎生？',[candidate]),null);
assert.equal(deriveReviewedSpeciesReproductionMethod(question,[{...candidate,reviewStatus:'pending'}]),null);
assert.equal(deriveReviewedSpeciesReproductionMethod(question,[{...candidate,actualSourceIds:[]}]),null);
assert.equal(deriveReviewedSpeciesReproductionMethod(question,[{...candidate,text:'mode livebearer summary 孔雀鱼会长翅膀'}]),null);
assert.equal(deriveReviewedSpeciesReproductionMethod('孔雀鱼和樱桃灯是胎生还是产卵？',[candidate,toCandidate(cherry,'S2')]),null);
let modelCalls=0;
const events=[];
for await(const event of runAquaV2Shadow({question}, {
 retrieve:()=>[{unit:guppy,score:30,matchedTerms:['孔雀鱼']}],
 assessEvidence:async(_q,candidates)=>candidates.map(x=>x.id),
 stream:async function*(){modelCalls++;yield '错误示例：孔雀鱼在水草上产卵。';},
}))events.push(event);
assert.equal(modelCalls,0,'no model can rewrite directly reviewed method to an unreviewed claim');
const result=events.find(x=>x.type==='result');
assert.ok(result&&result.type==='result');
assert.equal(result.mode,'retrieved_context_plus_general');
assert.deepEqual(result.citedSourceIds,['S1']);
assert.equal(events.filter(x=>x.type==='token').map(x=>x.text).join(''),result.text);
assert.equal(events.some(x=>x.type==='stage'&&x.stage==='generating'),false,'no LLM answer generation for exact simple field');
const sources=events.find(x=>x.type==='sources');
assert.ok(sources&&sources.type==='sources'&&sources.sources[0].sourceLinks.length>=1);
assert.ok(!result.text.includes('错误示例'));
console.log('AQUA_V2_REVIEWED_REPRODUCTION_METHOD_ANCHOR_PASS 2 species, 7 negatives, canonical SHA/metadata guard, exact formal citation');
