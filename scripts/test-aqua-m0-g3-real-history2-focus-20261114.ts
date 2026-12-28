import assert from 'node:assert/strict';
import {findCheckedGeneralEnvironmentalFacts} from './aqua-rag-m0-checked-general-facts';
import {mapAquaSourceBoundVisibleStatements} from './aqua-rag-m0-source-cause-ranker';
import {projectAquaDynamicDraftForReview,auditDynamicGroundedDraft,
 admitAquaSourceBoundReadOnlyCheck} from './aqua-rag-m0-dynamic-grounded-writer';
const prev='鱼缸里一只米虾刚换壳后钻到沉木底下，偶尔会出来活动，怎么看这种表现？';
const q='补充：我在沉木下看见了一枚透明旧壳，虾已经重新出来活动，接下来主要观察什么？';
const fs=findCheckedGeneralEnvironmentalFacts(q,{task:'observation',subjectQuote:q,target:q,
 searchTerms:[]},Date.now(),[prev]);
const f=fs.find(x=>x.id==='public:pfk:shrimp-hiding-after-molt');
assert.ok(f);
const scope=mapAquaSourceBoundVisibleStatements([f]).get(f.id)!;
const e={id:f.id,sourceId:f.sourceId,sourceUrl:f.sourceUrl,
 sourceTitle:f.sourceTitle,publisher:f.publisher,originalHtmlSha256:f.originalHtmlSha256,
 quote:f.quote,visibleWhen:f.observationWhen??'',boundedZh:scope,
 facet:'observable' as const,sourceRelationApproved:false};
const raw=JSON.stringify({claims:[{factId:f.id,kind:'observation',
 text:'资料提到，淡水虾脱壳后身体暂时较柔软，有时会短时躲藏。'}],
 nextCheck:'继续观察该虾在接下来几小时内是否持续频繁躲藏或出现身体失衡迹象。'});
const projected=projectAquaDynamicDraftForReview(raw,q,[prev],[e]);
assert.ok(projected);
const modelClaim=JSON.parse(projected!).claims[0].text;
const approvals=new Map([[0,{factId:f.id,claim:modelClaim,
 originalQuoteSpan:f.quote,scopeSpan:scope}]]);
assert.equal(admitAquaSourceBoundReadOnlyCheck(JSON.parse(raw).nextCheck,q),
 '观察该虾是否持续频繁躲藏或出现身体失衡迹象。');
const answer=auditDynamicGroundedDraft(projected!,q,[prev],[e],approvals,true);
assert.ok(answer,'credible sourced fact + read-only nextCheck must not be lost just because the followup is elliptical');
assert.match(answer!.text,/淡水虾脱壳后身体暂时较柔软/u);
assert.match(answer!.text,/观察该虾是否持续频繁躲藏/u);
assert.doesNotMatch(answer!.text,/在内|几小时/u);
assert.match(answer!.text,/\[S1\]/u);
const concise=projectAquaDynamicDraftForReview(JSON.stringify({
 claims:[{factId:f.id,kind:'observation',
  text:'资料提到，淡水虾脱壳后身体较柔软，有时会短时躲藏并出现透明旧壳'}],
 nextCheck:'观察该虾是否重新出来活动。'
}),q,[prev],[e]);
assert.ok(concise,'short publisher-backed statement must not be blocked by arbitrary length before independent review');
assert.equal(JSON.parse(concise!).claims[0].text,'淡水虾脱壳后身体较柔软');
assert.doesNotMatch(concise!,/并出现透明旧壳/u,
 'the source does not grant this additional tank-specific observation');
console.log('AQUA_G3_REAL_HISTORY_FOCUS_INDEP_SOURCE_FACT_AND_SAFE_STEP_PASS');
