/** First-party fish day/night rest evidence: atomic source relationship, not a species FAQ. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {CHECKED_GENERAL_FACTS,findCheckedGeneralEnvironmentalFacts,renderCheckedGeneralFactAnswer}
 from './aqua-rag-m0-checked-general-facts';
import {rankAquaSourceCauseCandidates,mapAquaApprovedCausalStatements}
 from './aqua-rag-m0-source-cause-ranker';
const q='宝莲灯鱼傍晚聚在水草背后，白天却分散游动，可能是什么原因？';
const intent={task:'cause' as const,subjectQuote:q,target:q,searchTerms:[]};
const facts=findCheckedGeneralEnvironmentalFacts(q,intent,Date.parse('2026-11-14T16:00:00+08:00'));
const rest=facts.filter(x=>x.topic==='fish_rest_behavior');
assert.equal(rest.length,2,'two original-source atomic facts, not prewritten species answers');
assert.ok(rest.every(x=>x.sourceUrl==='https://www.aqueon.com/articles/fish-sleeping-habits'));
assert.ok(rest.every(x=>x.factFacet!=='general_contributing_factor'||x.conditionalScopeIds?.length));
const visible=rest.find(x=>x.factFacet==='observable_classification')!;
const cause=rest.find(x=>x.factFacet==='general_contributing_factor')!;
assert.ok(visible);
assert.ok(cause);
const audited=rankAquaSourceCauseCandidates(q,rest);
assert.equal(audited.find(x=>x.id===cause.id)?.status,'quote_relation_mapped_pending_expert_review');
assert.ok(mapAquaApprovedCausalStatements(q,rest).has(cause.id));
const compiled=renderCheckedGeneralFactAnswer(rest,{
 ids:[visible.id,cause.id],
 check:'观察并记录：同一批鱼白天与黄昏的停留位置及游动情况。',
},q);
assert.match(compiled.text,/休息|入夜/u);
assert.match(compiled.text,/宝莲灯鱼傍晚聚在水草背后/u);
assert.equal((await import('./aqua-rag-m0-answer-focus')).assessAquaQuestionAnswerFocus(q,compiled.text).status,'pass',
 'Sourced explanation must actually address the USER situation, not merely cite fish in general');
assert.match(compiled.text,/\[S1\]/u);
assert.doesNotMatch(compiled.text,/必定|已经睡着|已经证明|电压|病原/u);
assert.equal(compiled.sourceIds.length,1);
const q2='蓝眼灯鱼黄昏聚在浮萍下面，白天却会分散游动，可能是什么原因？';
const r2=findCheckedGeneralEnvironmentalFacts(q2,{...intent,subjectQuote:q2,target:q2});
assert.ok(r2.some(x=>x.id===cause.id),'species-independent fish grouping should retrieve');
const negative=[
 '鱼缸气泵傍晚振动声音大，可能怎么回事？',
 '鱼缸的水草傍晚变暗了是什么原因？',
 '鱼缸樱花虾晚上躲到沉木下面，怎么理解？',
 '鱼翻肚无法翻正，呼吸急促，可能是怎么回事？',
 '鱼缸蓝灯鱼白天被追咬，游不稳且拒食，是什么原因？',
];
for(const bad of negative) {
 const group=findCheckedGeneralEnvironmentalFacts(bad,{...intent,subjectQuote:bad,target:bad});
 assert.equal(group.filter(x=>x.topic==='fish_rest_behavior').length,0,bad);
}
for(const mutation of [
 {...cause,sourceUrl:'https://example.com/changed'},
 {...cause,publisher:'Unknown'},
 {...cause,originalHtmlSha256:'0'.repeat(64)},
 {...cause,quote:cause.quote+' tampered'},
 {...cause,conditionalScopeIds:[]},
]) {
 assert.notEqual(rankAquaSourceCauseCandidates(q,[visible,mutation])[0]?.status,
  'quote_relation_mapped_pending_expert_review','source/quote/scope tamper must fail closed');
}
const originalPath='/tmp/aqua-g3-aqueon-fish-sleeping-20261114.html';
let data:Buffer|null=null;
try{data=readFileSync(originalPath)}catch{}
if(data){
 const sha=createHash('sha256').update(data).digest('hex');
 assert.equal(sha,cause.originalHtmlSha256);
 const html=data.toString('utf8');
 for(const f of rest)assert.ok(html.includes(f.quote),f.id+': original source excerpt must be present');
}
console.log('AQUA_G3_FIRSTPARTY_FISH_REST_ORIGINAL_CAUSAL_SCOPE_PASS');
