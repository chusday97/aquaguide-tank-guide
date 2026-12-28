import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviewedProfessionalIssueFacts} from '../src/data/reviewedProfessionalIssueFacts';
import {approveAquaMerckConditionalDivider} from './aqua-rag-m0-merck-conditional-divider-authority';

const file='/private/tmp/aqua-g3-fact-first-after-20261119.log';
const line=readFileSync(file,'utf8').split('\n').find(x=>x.startsWith('AQUA_G3_REVIEWED_ORIGINAL_QUOTE_LIVE '));
assert.ok(line,'real independently generated writer-reviewer trace required');
const record=JSON.parse(line.slice('AQUA_G3_REVIEWED_ORIGINAL_QUOTE_LIVE '.length));
const writer=record.traces.find(x=>x.stage==='local_reviewed_source_writer_raw')?.detail?.raw;
const review=record.traces.find(x=>x.stage==='local_reviewed_source_reviewer_raw')?.detail?.raw;
assert.ok(writer&&review);
const evidence=reviewedProfessionalIssueFacts.map(f=>{
 const causal='relationKind' in f&&f.relationKind==='causal';
 return {id:f.id,sourceId:f.sourceId,sourceUrl:f.sourceUrl,
  sourceTitle:f.sourceTitle,publisher:f.publisher,quote:f.originalQuote,
  visibleWhen:f.condition,boundedZh:f.contentZh,
  facet:causal?'cause' as const:'observable' as const,
  sourceRelationApproved:causal,
  ...('originalHtmlSha256' in f?{originalHtmlSha256:f.originalHtmlSha256}:{})};
});
const input={question:'鱼打架怎么办',historyUser:[],rawWriter:writer,
 rawIndependentReview:review,evidence};
const good=approveAquaMerckConditionalDivider(input);
assert.equal(good?.permission,'conditional_advice_only');
assert.equal(good?.persistentConfirmedByUser,false);
assert.match(good!.text,/如果.*持续.*透明隔板.*分开/u);
assert.equal(good!.actionExecuted,false);
assert.equal(approveAquaMerckConditionalDivider({...input,
 evidence:evidence.map(e=>e.id.startsWith('merck')?{...e,quote:'Other quote'}:e)}),null);
assert.equal(approveAquaMerckConditionalDivider({...input,
 evidence:evidence.map(e=>e.id.startsWith('merck')?{...e,sourceId:'fake'}:e)}),null);
assert.equal(approveAquaMerckConditionalDivider({...input,
 evidence:evidence.map(e=>e.id.startsWith('merck')?{...e,
  facet:'cause' as const,sourceRelationApproved:true}:e)}),null);
const w=JSON.parse(writer),r=JSON.parse(review);
const merckClaim=w.claims.find(c=>c.factId.startsWith('merck'));
assert.ok(merckClaim);
const bad=(text:string)=>{
 const copy=structuredClone(w);copy.claims.find(c=>c.factId.startsWith('merck')).text=text;
 return approveAquaMerckConditionalDivider({...input,rawWriter:JSON.stringify(copy)});
};
for(const text of [
 '现在鱼打架，马上用透明隔板将鱼分开。',
 '如果鱼持续攻击，请加药后用透明隔板把鱼分开。',
 '如果鱼持续攻击，可以把鱼捞走再重新混养。',
 '只要鱼打架，就应使用透明隔板隔开，保证没事。',
 '如果攻击持续，可以考虑用透明隔板分开并换水。',
 '如果只是短暂追逐，可以考虑用透明隔板分开。',
])assert.equal(bad(text),null,text);
const rejected=structuredClone(r);
const target=rejected.decisions.find(d=>d.claimIndex===w.claims.findIndex(c=>c.factId.startsWith('merck'))
 &&/透明隔板/u.test(d.text));
assert.ok(target);
target.support='unsupported';target.quoteSpan='';target.scopeSpan='';
assert.equal(approveAquaMerckConditionalDivider({...input,
 rawIndependentReview:JSON.stringify(rejected)}),null);
assert.equal(approveAquaMerckConditionalDivider({...input,question:'水草叶子腐烂怎么办'}),null);
const confirmed=approveAquaMerckConditionalDivider({...input,
 question:'我的两只鱼已经持续追咬不停止，该怎么办'});
assert.equal(confirmed?.persistentConfirmedByUser,true);
const brief=approveAquaMerckConditionalDivider({...input,
 question:'两条鱼只是短暂追逐了一下，已经停了，要马上隔离吗？'});
assert.equal(brief?.persistentConfirmedByUser,false);
assert.equal(brief?.briefOrStoppedReported,true);
// A Reviewer mentioning ONLY the trigger words cannot approve an action:
// the quote and Chinese scope MUST themselves cover the divider.
const partialQuote=structuredClone(r);
const action=partialQuote.decisions.find(d=>d.claimIndex===w.claims.findIndex(c=>c.factId.startsWith('merck'))
 &&/透明隔板/u.test(d.text));
assert.ok(action);
action.quoteSpan='If the aggression persists';
assert.equal(approveAquaMerckConditionalDivider({...input,
 rawIndependentReview:JSON.stringify(partialQuote)}),null);

console.log('AQUA_MERCK_CONDITIONAL_NONMEDICINAL_ACTION_GATE_PASS',JSON.stringify({
 realIndependentWriterReviewReplayed:true,sourceIdentityEnforced:true,
 onlyConditionalTransparentDivider:true,noAutoPhysicalExecution:true,
 unreviewedCare18ActionsAllowed:0,negativeCases:12,
 confirmedPersistenceNotInferred:true
}));
