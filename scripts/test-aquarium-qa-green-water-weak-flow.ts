import assert from 'node:assert/strict';
import {runAquariumKeywordBaseline,classifyAquariumQaDomain} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian as external} from '../apps/api/src/aquarium-qa-external-evidence-provider';
const ask=(question:string)=>answerAquariumQuestion({question},{
 runtimeRunner:q=>external(q,{fetchImpl:async()=>{throw Error('offline external');}}),
 generator:async()=>{throw Error('offline generator');},
 knowledgeGapRecorder:async()=>undefined,
});
for(const q of ['鱼缸绿水怎么办','水都变绿了，鱼还活蹦乱跳，要怎么办','缸里的水像绿豆汤，但没有泡沫']){
 const search=runAquariumKeywordBaseline(q);
 assert.equal(search.route.domainDecision,'aquarium',q);
 assert.equal(search.canonicalHit,true,q+' must route to current Guide instead of unavailable online answer');
 assert.ok(search.results.some(x=>x.unit.id==='care:care_07:summary'),q);
 const a=await ask(q);
 assert.equal(a.answerMode,'kb_answer',q);
 assert.match(a.answer,/绿水|悬浮藻/u,q);
 assert.match(a.answer,/呼吸|浮头|供氧/u,q);
 assert.match(a.answer,/光照|阳光/u,q);
 assert.match(a.answer,/残饵|投喂/u,q);
 assert.doesNotMatch(a.answer,/资料不足|补充.{0,6}鱼种|请提供.{0,10}参数|斗鱼.{0,5}泡巢|一定.*藻|必须封缸|(?:应该|必须|建议|立即)加?除藻药/u,q);
 assert.ok(a.answer.length<330,q+' concise source-grounded reply');
 assert.ok(a.grounding.canonicalUnitIds.includes('care:care_07:summary'),q);
 assert.ok(a.grounding.canonicalUnitIds.includes('care:care_07:immediate:1'),q);
 assert.ok(a.suggestedActions.some(x=>x.type==='open_care'&&x.careGuideId==='care_07'),q);
 assert.ok(a.suggestedActions.every(x=>x.careGuideId!=='care_06'),q+' no foam source without foam');
}
for(const q of ['过滤器水流太小，过滤不动怎么办','过滤器出水越来越弱怎么处理','过滤器水流变慢，滤棉很脏怎么清洗']){
 const search=runAquariumKeywordBaseline(q);
 assert.ok(search.results.some(x=>x.unit.id==='care:care_19:summary'),q);
 const a=await ask(q);
 assert.equal(a.answerMode,'kb_answer',q);
 assert.match(a.answer,/滤材|滤棉|过滤器/u,q);
 assert.match(a.answer,/断电|拔掉电源/u,q);
 assert.match(a.answer,/检查|确认/u,q);
 assert.match(a.answer,/过滤.*(?:恢复|运行)|出水.*恢复/u,q);
 assert.doesNotMatch(a.answer,/当前资料不足|^结论：立即开启大流量打氧|强流冲击|转向缸壁|所有滤材.{0,6}自来水/u,q);
 assert.ok(a.grounding.canonicalUnitIds.includes('care:care_19:summary'),q);
 assert.ok(a.grounding.canonicalUnitIds.includes('care:care_19:immediate:1'),q);
 assert.ok(a.suggestedActions.some(x=>x.type==='open_care'&&x.careGuideId==='care_19'),q);
 assert.ok(a.answer.length<350,q);
}
const high=await ask('过滤器不出水，鱼群也浮头大口喘气');
assert.equal(high.risk,'high');
assert.match(high.answer,/供氧|打氧/u);
assert.doesNotMatch(high.answer,/先把过滤器拔掉电源.*再清洗/u,'urgent aeration must precede routine cleaning');
const opposite=await ask('过滤器水流太急怎么办');
assert.match(opposite.answer,/出水方向|缓流/u);
assert.doesNotMatch(opposite.answer,/拔掉电源.*滤棉/u);
const foam=await ask('鱼缸表面很多泡沫怎么办');
assert.doesNotMatch(foam.answer,/水体发绿|悬浮绿藻/u);
assert.equal(classifyAquariumQaDomain('今天股票跌了怎么办'),'out_of_scope');
assert.equal(classifyAquariumQaDomain('厨房的水变绿了怎么办'),'out_of_scope');
assert.equal(classifyAquariumQaDomain('池塘的水变绿了怎么办'),'out_of_scope');
console.log('QA_GREEN_WATER_WEAK_FLOW=PASS three green-water + three low-flow questions, emergency and negative routes');
