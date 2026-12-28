import assert from 'node:assert/strict';
import {runAquariumKeywordBaseline} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian as external} from '../apps/api/src/aquarium-qa-external-evidence-provider';
const ask=(question:string)=>answerAquariumQuestion({question},{
 runtimeRunner:q=>external(q,{fetchImpl:async()=>{throw Error('offline');}}),
 generator:async()=>{throw Error('model offline');},
 knowledgeGapRecorder:async()=>undefined,
});
for(const q of ['过滤器水流太急怎么办','鱼缸过滤水流太冲，小鱼都被吹走了怎么办']) {
 const retrieval=runAquariumKeywordBaseline(q);
 assert.ok(retrieval.results.some(x=>x.unit.id==='care:care_06:immediate:3'),q+' must retrieve current strong-flow action');
 const r=await ask(q);
 assert.equal(r.answerMode,'kb_answer',q);
 assert.match(r.answer,/^结论：过滤水流过强时/u,q+' must show outflow action, not generic filter-cleaning or foam advice');
 assert.match(r.answer,/转向缸壁|调整出水位置/u,q);
 assert.match(r.answer,/不要直接停掉过滤/u,q);
 assert.match(r.answer,/出水.{0,9}(?:方向|位置)|出水口.{0,9}(?:调整|转向)/u,q);
 assert.match(r.answer,/缓流|流速|水流/u,q);
 assert.match(r.answer,/供氧|过滤/u,q);
 assert.doesNotMatch(r.answer,/直接关掉过滤|关闭过滤器|必须开最大水流|清理生化陶瓷环|当前资料不足以生成可靠/u,q);
 assert.ok(r.grounding.canonicalUnitIds.includes('care:care_06:immediate:3'),q);
 assert.deepEqual(r.grounding.canonicalUnitIds,['care:care_06:immediate:3'],q+' no unrelated Care19/Care17 sources');
 assert.ok(!r.grounding.canonicalUnitIds.includes('care:care_19:summary'),q+' wrong guide must be excluded');
 assert.ok(r.suggestedActions.every(x=>x.careGuideId!=='care_19'),q);
 assert.ok(r.answer.length<370,q+' should be concise');
}
const q='缸里的水像绿豆汤，水面又全是泡沫';
const green=runAquariumKeywordBaseline(q);
assert.ok(green.results.some(x=>x.unit.id==='care:care_07:summary'));
assert.ok(green.results.some(x=>x.unit.id==='care:care_06:summary'));
const r=await ask(q);
assert.equal(r.answerMode,'kb_answer');
assert.match(r.answer,/水.{0,8}(?:绿|藻)|绿水/u);
assert.match(r.answer,/泡沫|泡巢|浮膜/u);
assert.match(r.answer,/呼吸|浮头|供氧/u);
assert.match(r.answer,/光照|阳光/u);
assert.match(r.answer,/残饵|投喂/u);
assert.match(r.answer,/下一步：/u);
assert.ok(r.answer.length<420);
assert.ok(r.grounding.canonicalUnitIds.includes('care:care_07:immediate:1'));
assert.ok(r.grounding.canonicalUnitIds.includes('care:care_06:summary'));
assert.ok(r.suggestedActions.some(x=>x.type==='open_care'&&x.careGuideId==='care_07'));
assert.ok(r.suggestedActions.some(x=>x.type==='open_care'&&x.careGuideId==='care_06'));
assert.doesNotMatch(r.answer,/(?:必须|立即|建议|应该)加除藻药|停止过滤|必须全黑封缸|固定换水30%|当前资料不足/u);

const weak=await ask('过滤器出水越来越小，滤棉很脏怎么清洗？');
assert.doesNotMatch(weak.answer,/过滤水流过强|出水口对着缸壁/u);
const foam=await ask('鱼缸水面很多泡沫怎么办？');
assert.match(foam.answer,/泡沫|泡巢/u);
assert.doesNotMatch(foam.answer,/悬浮绿藻/u);
const high=await ask('缸里水像绿豆汤，鱼都在浮头喘气');
assert.equal(high.risk,'high');
assert.ok(['kb_answer','safe_guidance'].includes(high.answerMode??''));
assert.doesNotMatch(high.answer,/绿水可能与悬浮藻增殖有关/u,'emergency must not use low-risk dual-cue summary');
assert.match(high.answer,/供氧|打氧/u);
const unrelated=await ask('如何清洗家里的洗衣机滤网');
assert.equal(unrelated.answerMode,'out_of_scope');
console.log('QA_OPPOSED_FLOW_GREEN_FOAM=PASS two strong-flow and dual-water-cue answers with source and safety negative controls');
