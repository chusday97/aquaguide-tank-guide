import assert from 'node:assert/strict';
import {createAquaM0TypedRunner,routeTypedConversationTopic} from './aqua-rag-m0-typed-runner';
import {projectAquaReviewedAggressionCondition} from './aqua-rag-m0-reviewed-condition-runtime';
import {reviewedProfessionalIssueFacts} from '../src/data/reviewedProfessionalIssueFacts';

process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
const first='两只鱼一直追咬不停止';
const modelHistory:Array<{role:'user'|'assistant';content:string}>=[];
const trace:Array<{stage:string;detail?:unknown}>=[];
const ask=async(question:string,history:typeof modelHistory)=>{
 const events=[];
 for await(const e of createAquaM0TypedRunner({onTrace:t=>trace.push(t)})({question,history})){
  if(e.type==='result'||e.type==='error'){events.push(e);break;}
  if(e.type==='sources')events.push(e);
 }
 return events;
};
const noHistory=routeTypedConversationTopic('现在停了',[]);
assert.equal(noHistory.outOfScope,true);
const flaggedHistory=[{role:'user' as const,content:first},
 {role:'assistant' as const,content:'请观察并核对原文条件'}];
assert.equal(routeTypedConversationTopic('现在停了',flaggedHistory).outOfScope,false);
assert.equal(routeTypedConversationTopic('股票现在停了',flaggedHistory).outOfScope,true);
assert.equal(routeTypedConversationTopic('现在停了',[{role:'assistant',content:first}]).outOfScope,true);
const evidence=reviewedProfessionalIssueFacts.map(f=>({
 id:f.id,sourceId:f.sourceId,sourceUrl:f.sourceUrl,
 sourceTitle:f.sourceTitle,publisher:f.publisher,quote:f.originalQuote,
 visibleWhen:f.condition,boundedZh:f.contentZh,facet:'observable' as const,
 sourceRelationApproved:false,
 ...('originalHtmlSha256' in f?{originalHtmlSha256:f.originalHtmlSha256}:{})
}));
const projected=projectAquaReviewedAggressionCondition({
 question:'现在停了',historyUser:[first],evidence});
assert.equal(projected?.state,'brief_or_stopped');
assert.equal(projected?.actionPermission,'none');
assert.equal(projectAquaReviewedAggressionCondition({
 question:'水草叶子发黄',historyUser:[first],evidence}),null);

const firstEvents=await ask(first,[]);
const firstResult=firstEvents.find(e=>e.type==='result');
assert.ok(firstResult,'initial real model/reviewer answer required: '+JSON.stringify(firstEvents));
const history=[{role:'user' as const,content:first},
 {role:'assistant' as const,content:firstResult.text}];
const followupEvents=await ask('现在停了',history);
const result=followupEvents.find(e=>e.type==='result');
const linked=followupEvents.flatMap(e=>e.type==='sources'?e.sources:[])
 .flatMap(e=>e.sourceLinks);
const reviews=trace.filter(x=>x.stage==='merck_reviewed_condition_final_admission');
const lastReview=reviews.at(-1)?.detail as
 {state?:string;independentReviewerPass?:boolean;
 productAnswerQualityPass?:boolean;physicalActionExecuted?:boolean}|undefined;
assert.ok(result,'elliptical answer missing: '+JSON.stringify(followupEvents));
assert.equal(lastReview?.state,'brief_or_stopped');
assert.equal(lastReview.independentReviewerPass,true);
assert.equal(lastReview.productAnswerQualityPass,true);
assert.equal(lastReview.physicalActionExecuted,false);
assert.ok(linked.some(x=>x.url.includes('merckvetmanual.com')));
assert.match(result.text,/不能仅凭这次追逐认定必须立即分隔/u);
assert.ok(!/必须立即隔离|加药|换水|捞鱼/u.test(result.text));
console.log('AQUA_ELLIPTICAL_REAL_HISTORY_REVIEWER_PASS',JSON.stringify({
 firstResult:true,followupState:lastReview.state,merckLinked:true,
 independentReviewerPass:true,physicalActionExecuted:false,
 status:result.type,historyTurns:history.length
}));
