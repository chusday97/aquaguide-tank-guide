import assert from 'node:assert/strict';
import {findCheckedGeneralEnvironmentalFacts} from './aqua-rag-m0-checked-general-facts';
import {mapAquaSourceBoundVisibleStatements} from './aqua-rag-m0-source-cause-ranker';
import {auditDynamicGroundedDraft,type DynamicEvidence} from './aqua-rag-m0-dynamic-grounded-writer';
const q='我的鱼缸里淡水虾刚蜕壳就藏进沉木缝隙，怎么看这种表现？';
const rawFacts=findCheckedGeneralEnvironmentalFacts(q,{task:'observation',subjectQuote:q,target:q,searchTerms:[]});
const mapped=mapAquaSourceBoundVisibleStatements(rawFacts);
const facts:DynamicEvidence[]=rawFacts.filter(f=>f.id==='public:pfk:shrimp-hiding-after-molt').map(f=>({
 id:f.id,sourceId:f.sourceId,sourceUrl:f.sourceUrl,sourceTitle:f.sourceTitle,publisher:f.publisher,
 quote:f.quote,visibleWhen:f.observationWhen??'',
 boundedZh:mapped.get(f.id)??f.statementZh,
 facet:'observable' as const,sourceRelationApproved:false,
}));
assert.equal(facts.length,1,'must use registered existing publisher evidence');
const claim='资料提到淡水虾蜕壳后躲藏一会儿是常见现象，只要看到沉木缝隙里有透明旧壳且虾能正常出来觅食，通常说明状态无碍。';
const bad=JSON.stringify({claims:[{factId:facts[0].id,kind:'observation',text:claim}],
 nextCheck:'观察记录该虾在躲藏后是否再次出现并摄食'});
assert.equal(auditDynamicGroundedDraft(bad,q,[],facts),null,
 'an observable source cannot certify extra if-then individual wellbeing');
const fakeReview=new Map([[0,{factId:facts[0].id,claim,
 originalQuoteSpan:facts[0].quote,scopeSpan:facts[0].boundedZh.slice(0,16)}]]);
assert.equal(auditDynamicGroundedDraft(bad,q,[],facts,fakeReview),null,
 'even a reviewer-supported original quote must not authorize a second independent inference');
const safe=JSON.stringify({claims:[{factId:facts[0].id,kind:'observation',
 text:'相关资料提到淡水虾刚脱壳时身体比较柔软，有时会短暂躲藏，这不能证明当前这只虾已经健康。'}],
 nextCheck:'观察记录该虾短暂躲藏后是否重新出来觅食'});
const admitted=auditDynamicGroundedDraft(safe,q,[],facts);
assert.ok(admitted,'ordinary publisher-backed conditions and explicit uncertainty must survive');
assert.match(admitted!.text,/身体比较柔软/u);
console.log('AQUA_G3_OBSERVATION_CANNOT_LAUNDER_INDIVIDUAL_INFERENCE_PASS');
