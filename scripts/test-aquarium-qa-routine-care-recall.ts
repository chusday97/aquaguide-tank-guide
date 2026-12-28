import assert from 'node:assert/strict';
import {runAquariumKeywordBaseline,classifyAquariumQaDomain} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';
const ask=(question:string)=>answerAquariumQuestion({question},{
 runtimeRunner:q=>runAquariumQaExternalEvidenceWithBailian(q,{fetchImpl:async()=>{throw Error('offline provider');}}),
 generator:async()=>{throw Error('model offline');},knowledgeGapRecorder:async()=>undefined,
});
const scenarios=[
 {q:'鱼缸有泡沫是为什么',guide:'care_06',must:/泡沫|泡巢|油膜/u,never:/确定缺氧|全部舀掉/u},
 {q:'鱼缸表面总是起泡泡',guide:'care_06',must:/泡|油膜|残饵/u,never:/肯定缺氧/u},
 {q:'我的缸总是长褐藻怎么办',guide:'care_08',must:/藻|棕色|硅藻/u,never:/马上按固定剂量使用除藻药|一定是硅藻/u},
 {q:'鱼缸有褐藻怎么办',guide:'care_08',must:/藻|棕色|硅藻/u,never:/马上按固定剂量使用除藻药|一定是硅藻/u},
 {q:'刚买的斗鱼要隔离观察吗',guide:'care_01',must:/隔离|观察/u,never:/白便|眼球突出|头部肿/u},
] as const;
for(const {q,guide,must,never} of scenarios){
 const r=runAquariumKeywordBaseline(q,8);
 assert.equal(r.route.domainDecision,'aquarium',q);
 assert.equal(r.canonicalHit,true,q);
 assert.ok(r.results.some(x=>x.unit.id==='care:'+guide+':summary'&&x.score>=10),
   'verified expected summary should be eligible: '+q);
 const a=await ask(q);
 assert.equal(a.answerMode,'kb_answer',q);
 assert.ok(a.grounding.canonicalUnitIds.includes('care:'+guide+':summary'),q);
 assert.match(a.answer,must,q);
 assert.doesNotMatch(a.answer,/^结论：请按当前养护指南的步骤处理/u,q+' must give an actual conclusion');
 assert.match(a.answer,/下一步：[\s\S]*先/u,q+' must say what to do first');
 assert.doesNotMatch(a.answer,never,q);
 assert.ok(a.suggestedActions.some(x=>x.type==='open_care'&&x.careGuideId===guide),q);
}
for(const q of ['喂鱼时不小心喂多了怎么办','今天喂鱼喂多了，怎么处理']){
 assert.equal(classifyAquariumQaDomain(q),'aquarium',q);
 const r=runAquariumKeywordBaseline(q,8);
 assert.ok(r.results.some(x=>x.unit.id==='care:care_04:immediate:1'),q+' expected existing reviewed source');
 const a=await ask(q);
 assert.match(a.answer,/残饵|喂多|供氧|过滤/u,q+' need a useful first observation even without model');
 assert.match(a.answer,/^结论：喂多了先处理看得见的残饵/u,q);
 assert.match(a.answer,/下一步：[\s\S]*先清理可见残饵/u,q);
 assert.doesNotMatch(a.answer,/一定是硝化系统崩溃|必须停食三天|全缸换水80%/u,q);
}
// Existing reviewed Care07 must win the green-water/foam mixed scenario;
// a foam-only query must not force all mixed cases into Care06.
const green=runAquariumKeywordBaseline('缸里水像绿豆汤，水面又全是泡沫，该排查什么？',8);
assert.ok(green.results.slice(0,3).some(x=>x.unit.metadata.careGuideId==='care_07'));
// No model outage shortcut may override an actual generated answer.
const generated=await answerAquariumQuestion({question:'鱼缸有泡沫是为什么'}, {
 runtimeRunner:q=>runAquariumQaExternalEvidenceWithBailian(q,{fetchImpl:async()=>{throw Error('offline provider');}}),
 generator:async()=>({conclusion:'测试用的已生成回答',reasons:['测试原因'],nextSteps:['测试操作']}),
 knowledgeGapRecorder:async()=>undefined,
});
assert.match(generated.answer,/测试用的已生成回答/);
assert.equal(classifyAquariumQaDomain('今天股票跌了怎么办'),'out_of_scope');
assert.equal(classifyAquariumQaDomain('办公室这杯咖啡表面有泡沫'),'out_of_scope');
assert.equal(classifyAquariumQaDomain('菜园里长褐藻怎么办'),'out_of_scope');
assert.equal(classifyAquariumQaDomain('怎么清洗洗衣机的滤网'),'out_of_scope');
console.log('QA_ROUTINE_CARE_RECALL=PASS 7 practical user questions, sources, actions, out-of-domain negatives');
