import assert from 'node:assert/strict';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {deriveReviewedSpeciesGroupMinimum} from '../apps/api/src/aquarium-qa-v2-structured-fact-anchor';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';

const neon=canonicalAquariumRetrievalIndex.find(x=>x.id==='species:sp_0431:socialBehavior');
assert.ok(neon&&neon.metadata.reviewStatus==='reviewed');
const candidate={id:'S1',knowledgeId:neon.id,topic:neon.title,text:neon.content,
 actualSourceIds:neon.metadata.evidenceSourceIds!,reviewStatus:'reviewed'};
const fact=deriveReviewedSpeciesGroupMinimum('红绿灯鱼至少需要几条一起养？',[candidate]);
assert.ok(fact);
assert.equal(fact.minimum,8);
assert.ok(fact.text.includes('8 条')&&fact.text.includes('[S1]'));
assert.equal(deriveReviewedSpeciesGroupMinimum('红绿灯鱼为什么变红？',[candidate]),null);
assert.equal(deriveReviewedSpeciesGroupMinimum('金鱼至少要多少条？',[candidate]),null);
assert.equal(deriveReviewedSpeciesGroupMinimum('红绿灯鱼至少需要几条一起养？',[{...candidate,reviewStatus:'pending'}]),null);
assert.equal(deriveReviewedSpeciesGroupMinimum('红绿灯鱼至少需要几条一起养？',[{...candidate,actualSourceIds:[]}]),null);
assert.equal(deriveReviewedSpeciesGroupMinimum('红绿灯鱼至少需要几条一起养？',[{...candidate,text:'mode shoal minimumGroupSize unknown'}]),null);
// A local reviewed flag is not sufficient authority: the exact field text,
// identity, title and evidence sources must match the canonical reviewed row.
const forgedGroupCandidate={...candidate,text:candidate.text.replace('minimumGroupSize 8','minimumGroupSize 24')};
assert.notEqual(forgedGroupCandidate.text,candidate.text,'RED probe must alter the reviewed numeric field');
assert.equal(deriveReviewedSpeciesGroupMinimum('红绿灯鱼至少需要几条一起养？',[forgedGroupCandidate]),null,
 'tampering with the admitted field must not produce a cited numeric answer');
assert.equal(deriveReviewedSpeciesGroupMinimum('红绿灯鱼至少需要几条一起养？',[{
 ...candidate,actualSourceIds:['forged-publisher']
}]),null,'citation evidence source identifiers must match the canonical index');
assert.equal(deriveReviewedSpeciesGroupMinimum('红绿灯鱼至少需要几条一起养？',[{
 ...candidate,topic:'红绿灯｜伪造社交数据'
}]),null,'reviewed answer title must match the canonical identity');
assert.ok(deriveReviewedSpeciesGroupMinimum('红绿灯鱼至少需要几条一起养？',[{
 ...candidate,text:candidate.text.slice(0,660)
}]),'the actual retrieval projection must remain supported');
const other=canonicalAquariumRetrievalIndex.find(x=>x.metadata.corpus==='species_fact'
 &&x.id!==neon.id&&x.id.endsWith(':socialBehavior')&&/\bminimumGroupSize \d+\b/.test(x.content)
 &&x.metadata.reviewStatus==='reviewed'&&x.metadata.evidenceSourceIds?.length);
assert.ok(other,'must generalize to another reviewed species without coding fish-specific answer');
const second=deriveReviewedSpeciesGroupMinimum(
 other.title.split('｜')[0]+'最少需要几条？',
 [{id:'S2',knowledgeId:other.id,topic:other.title,text:other.content,
 actualSourceIds:other.metadata.evidenceSourceIds!,reviewStatus:'reviewed'}]);
assert.ok(second&&second.knowledgeId===other.id);
const events=[];
for await(const e of runAquaV2Shadow({question:'红绿灯鱼至少需要几条一起养？'},{
 retrieve:()=>[{unit:neon,score:55,matchedTerms:['红绿灯鱼']}],
 assessEvidence:async(_q,candidates)=>candidates.map(x=>x.id),
 stream:async function*(){yield '红绿灯鱼可以离开水活 30 天 [S1]。';},
 verifyClaims:async()=>[],
}))events.push(e);
const sourceNotice=events.find(x=>x.type==='sources');
assert.ok(sourceNotice&&sourceNotice.type==='sources'&&sourceNotice.sources.length===1);
assert.ok(sourceNotice.sources[0].sourceLinks.some(link=>link.sourceId==='seriouslyfish-paracheirodon-innesi'&&link.url.startsWith('https://www.seriouslyfish.com/')),'registered reviewed original source link is available to user');
const result=events.find(x=>x.type==='result');
assert.ok(result&&result.type==='result');
assert.ok(result.text.includes('至少')||result.text.includes('最低群体数'));
assert.ok(result.text.includes('8 条')&&result.citedSourceIds.includes('S1'));
assert.ok(!result.text.includes('30 天'));
assert.ok(!result.text.includes('这条具体结论尚未取得可核验的依据'),'reviewed field cannot be followed by a blanket no-evidence verdict');
assert.ok(events.filter(x=>x.type==='token').every(x=>x.type!=='token'||!x.text.includes('30 天')));
console.log('REVIEWED_SPECIES_FIELD_MINIMUM_GENERAL_2_SPECIES_RED_GREEN_PASS');
