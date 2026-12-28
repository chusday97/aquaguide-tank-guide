import assert from 'node:assert/strict';
import {auditAquaSourceFirstNaturalDraft} from './aqua-rag-m0-source-first-natural-writer';
const question='迷你鹦鹉鱼一直不产卵，我应该先观察哪些繁殖迹象？';
const facts=[
 {id:'fishbase-egg',sourceId:'fishbase',quote:'Parents incubate eggs and guard young.',
  statement:'该类群存在护卵及护幼行为；只有在看到卵或幼鱼时，才可以把附近的守护行为作为进一步核对的线索。'},
 {id:'study-pair',sourceId:'study',quote:'Males and females may individually establish a breeding site.',
  statement:'大学收录的研究表明，该类群可先形成配对再选择巢位，或先占据繁殖场所再配对；单独追逐不能证明已完成配对或即将产卵。'},
];
const baseline='结论：'+facts.map(f=>f.statement+' [S]').join('；')+
 '\n下一步：观察并对照两条鱼是否同游或是否守在石块上。'+ ' 来源：未获专家签核'.repeat(5);
const accepted=JSON.stringify({answers:[{
 index:0,answer:'单独追逐不能证明已完成配对或即将产卵。只有在看到卵或幼鱼时，才可以把附近的守护行为作为进一步核对的线索。',
 factIds:['study-pair','fishbase-egg'],
}],readOnlyNext:''});
const good=auditAquaSourceFirstNaturalDraft(accepted,question,facts,['fishbase','study'],baseline);
assert.ok(good, 'existing verified sourced phrases should remain usable');
assert.match(good!.text,/单独追逐不能证明已完成配对或即将产卵/);
assert.match(good!.text,/\[S1\]/);
assert.match(good!.text,/\[S2\]/);
assert.equal(good!.usedSourceIds.length,2);
for(const [bad,label] of [
 [JSON.stringify({answers:[{index:0,answer:'单独追逐不能证明已完成配对或即将产卵。已经感染细菌必须马上治疗。',factIds:['study-pair']}],readOnlyNext:''}),'unreferenced clinical conclusion'],
 [JSON.stringify({answers:[{index:0,answer:'单独追逐不能证明已完成配对或即将产卵。投药后一定能够产卵。',factIds:['study-pair']}],readOnlyNext:''}),'medicine action'],
 [JSON.stringify({answers:[{index:0,answer:'单独追逐不能证明已完成配对或即将产卵。',factIds:['fake-id']}],readOnlyNext:''}),'invented reference'],
 [JSON.stringify({answers:[{index:0,answer:'个别鱼缸是否已产卵仍需看到实际卵。',factIds:['fishbase-egg']}],readOnlyNext:''}),'wrong quoted support'],
 [JSON.stringify({answers:[{index:0,answer:'单独追逐不能证明已完成配对或即将产卵。',factIds:['study-pair']}],readOnlyNext:'立刻换水处理'}),'unapproved next action'],
 ] as const)assert.equal(auditAquaSourceFirstNaturalDraft(bad,question,facts,['fishbase','study'],baseline),null,label);
const twoAnswers=JSON.stringify({answers:[
 {index:0,answer:'单独追逐不能证明已完成配对或即将产卵。',factIds:['study-pair']},
 {index:1,answer:'只有在看到卵或幼鱼时，才可以把附近的守护行为作为进一步核对的线索。',factIds:['fishbase-egg']},
],readOnlyNext:''});
const twoGood=auditAquaSourceFirstNaturalDraft(twoAnswers,question,facts,['fishbase','study'],baseline);
assert.ok(twoGood,'multiple claims from one question must be independently source-checked');
assert.match(twoGood!.text,/\[S1\]/);
assert.match(twoGood!.text,/\[S2\]/);
const twoBad=JSON.stringify({answers:[
 {index:0,answer:'单独追逐不能证明已完成配对或即将产卵。',factIds:['study-pair']},
 {index:1,answer:'鱼已经感染疾病，必须立刻用药治疗。',factIds:['fishbase-egg']},
],readOnlyNext:''});
assert.equal(auditAquaSourceFirstNaturalDraft(twoBad,question,facts,['fishbase','study'],baseline),null,
 'second model claim must not inherit first claim source authority');
const speciesExtrapolation=JSON.stringify({answers:[{
 index:0,answer:'迷你鹦鹉鱼会先形成配对再选择巢位，单独追逐不能证明已完成配对或即将产卵。',
 factIds:['study-pair'],
}],readOnlyNext:''});
assert.equal(auditAquaSourceFirstNaturalDraft(speciesExtrapolation,question,facts,['fishbase','study'],baseline),null,
 'source referring only to a broad group cannot license a specific named variety');
const alternateQuestion='孔雀鱼为什么不产卵？';
const otherTaxonExtrapolation=JSON.stringify({answers:[{
 index:0,answer:'孔雀鱼会先形成配对再选择巢位，单独追逐不能证明已完成配对或即将产卵。',
 factIds:['study-pair'],
}],readOnlyNext:''});
assert.equal(auditAquaSourceFirstNaturalDraft(otherTaxonExtrapolation,alternateQuestion,facts,['fishbase','study'],baseline),null,
 'the guard must generalize across named species; not be per-species special-casing');
const scopedFacts=facts.map(f=>({...f,sourceSpeciesName:'迷你鹦鹉鱼'}));
const projected=auditAquaSourceFirstNaturalDraft(speciesExtrapolation,question,scopedFacts,
 ['fishbase','study'],baseline);
assert.ok(projected,'when source scope is explicitly bound, model overclaim may be safely replaced by a verbatim group-level fact');
assert.equal(projected!.filteredClauses,1);
assert.match(projected!.text,/单独追逐不能证明已完成配对或即将产卵/);
assert.doesNotMatch(projected!.text,/迷你鹦鹉鱼会先形成配对/u,
 'specific variety traits not supported by exact source must not survive');
console.log('AQUA_GROUNDED_NATURAL_WRITER_ATOMIC_SOURCE_POSITIVE_NEGATIVE_PASS');
