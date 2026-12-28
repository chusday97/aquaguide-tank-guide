import assert from 'node:assert/strict';
import {findCheckedGeneralEnvironmentalFacts} from './aqua-rag-m0-checked-general-facts';
import {mapReviewedRemaining23AtomScopes} from './aqua-rag-m0-remaining-23-atomic-audit';
import {projectAquaDynamicDraftForReview,admitAquaSourceBoundReadOnlyCheck} from './aqua-rag-m0-dynamic-grounded-writer';
const q='鱼缸玻璃内侧出现很薄的绿色膜，但缸水仍然清澈，应该先怎么区分？';
const fs=findCheckedGeneralEnvironmentalFacts(q,{task:'observation',subjectQuote:q,target:q,searchTerms:[]});
const bounded=mapReviewedRemaining23AtomScopes(fs);
const f=fs.find(x=>x.id==='public:seachem:attached-green-film')!;
assert.ok(f&&bounded.has(f.id));
const evidence=[{id:f.id,sourceId:f.sourceId,sourceUrl:f.sourceUrl,
 sourceTitle:f.sourceTitle,publisher:f.publisher,originalHtmlSha256:f.originalHtmlSha256,
 quote:f.quote,boundedZh:bounded.get(f.id)!,visibleWhen:f.observationWhen??'',
 facet:'observable' as const,sourceRelationApproved:false}];
const draft=(text:string,nextCheck='观察是否只有玻璃表面有绿色附着。')=>JSON.stringify({
 claims:[{factId:f.id,kind:'observation',text}],nextCheck});
const mixed='资料提到有一种柔软的绿色藻类会附着并覆盖在玻璃或缸内表面，导致出现很薄的绿色膜。';
const selected=projectAquaDynamicDraftForReview(draft(mixed),q,[],evidence);
assert.ok(selected,'a publisher-backed complete observational clause should be independently reviewable');
const kept=JSON.parse(selected!);
assert.equal(kept.claims.length,1);
assert.equal(kept.claims[0].text,'资料提到有一种柔软的绿色藻类会附着并覆盖在玻璃或缸内表面');
assert.ok(mixed.includes(kept.claims[0].text),'projection may COPY a model text span, never invent a new reply');
assert.doesNotMatch(selected!,/导致出现/u,'source-free causal consequent must never be published');
assert.equal(projectAquaDynamicDraftForReview(draft('如果看到透明蜕壳，就说明这只动物一定健康'),q,[],evidence),null,
 'conditional premise plus unauthorized health guarantee must not be surfaced as an incomplete observation');
const follow='资料提到，这种柔软的绿色藻类通常表现为覆盖在玻璃表面形成薄层，而水体本身保持清澈。';
const followProjected=projectAquaDynamicDraftForReview(draft(follow),q,[],evidence);
assert.ok(followProjected,'a standalone source observation after a nonassertive attribution should survive');
assert.equal(JSON.parse(followProjected!).claims[0].text,
 '这种柔软的绿色藻类通常表现为覆盖在玻璃表面形成薄层');
assert.doesNotMatch(followProjected!,/水体本身保持清澈/u,
 'current tank observation must not be laundered under publisher citation');
const separateUserObservation='资料提到这种柔软的绿色藻类主要附着在玻璃或缸内表面，而水本身保持清澈。';
const separated=projectAquaDynamicDraftForReview(draft(separateUserObservation),q,[],evidence);
assert.ok(separated);
assert.equal(JSON.parse(separated!).claims[0].text,
 '资料提到这种柔软的绿色藻类主要附着在玻璃或缸内表面');
assert.doesNotMatch(separated!,/水本身保持清澈/u,
 'a fact reported by the user must not inherit a publisher citation');
const safe='资料提到一种柔软的绿色藻类可以附着覆盖玻璃。';
const passthrough=projectAquaDynamicDraftForReview(draft(safe,'观察并记录把气泵垫高、断电后是否不响。'),q,[],evidence);
assert.ok(passthrough);
assert.equal(JSON.parse(passthrough!).claims[0].text,safe,
 'an unsafe optional nextCheck must not invalidate a safe claim');
const followQuestion='补充：绿色只附着在前玻璃上，水本身还是透明的，下一步重点观察什么？';
assert.equal(admitAquaSourceBoundReadOnlyCheck('观察未来几天该绿色膜是否增厚、变色或开始剥落。',followQuestion),
 '观察该绿色膜是否增厚、变色或开始剥落。',
 'unsupported time horizon must be removed without losing an independently read-only observation');
assert.equal(admitAquaSourceBoundReadOnlyCheck('观察未来几天把气泵断电后是否不响。',followQuestion),null,
 'dropping an unsupported time horizon must never launder an actual electrical operation');
console.log('AQUA_G3_DYNAMIC_MODEL_SUBCLAUSE_PROJECTION_AND_ISOLATED_STEP_PASS');
