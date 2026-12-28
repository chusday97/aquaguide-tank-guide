/** Independent offline evidence binding across different issue domains. */
import assert from 'node:assert/strict';
import {retrieveAquaProfessionalSourceBoundCauses as retrieve,
 renderAquaProfessionalCausalAnswer as render}
 from './aqua-rag-m0-reviewed-professional-causal-retrieval';
import {retrieveAquaProfessionalGuideTopicHints as findTopics}
 from './aqua-rag-m0-professional-guide-topic-retrieval';
const white='鱼缸水突然浑浊发白，可能是什么原因？';
const first=retrieve(white);
assert.ok(first.some(f=>f.caseTitle.startsWith('Cloudy Water')),JSON.stringify(first));
assert.ok(first.every(f=>!f.userConditionConfirmed));
const text=render(white,first)?.text??'';
assert.match(text,/新缸|新建立|刚建立/u);
assert.match(text,/有益菌群|有益菌/u);
assert.match(text,/不能.*断定|不能.*确诊|不能.*认定/u);
assert.doesNotMatch(text,/绿水藻|确定本缸是菌群异常|投药|加药|换水比例/u);
assert.ok(first.every(f=>!f.actionPermission&&!f.expertSigned));
const update='补充：这是一个刚开两天的鱼缸，只有水发白。接下来重点观察什么？';
const followed=retrieve(update,[white]);
assert.equal(followed.length,1,JSON.stringify(followed));
assert.equal(followed[0].userConditionConfirmed,true);
const followText=render(update,followed,[white])?.text??'';
assert.match(followText,/结合你补充的新缸背景/u);
assert.match(followText,/正常运行.*自然变化|自然变化/u);
assert.doesNotMatch(followText,/请先确认是否新缸|应该改变过滤|立即改变流量|现在停泵/u);
const fin='鱼鳍夹紧不展开，但没有看到白点，可能有哪些原因？';
const clamped=retrieve(fin);
assert.ok(clamped.length>0,JSON.stringify(findTopics(fin)));
assert.equal(clamped[0].publisher,'Tetra');
assert.match(render(fin,clamped)?.text??'',/并不指向某一种特定疾病/u);
assert.doesNotMatch(render(fin,clamped)?.text??'',/这条鱼已经患.*寄生虫|白点病已确诊/u);
const algae='鱼缸最近藻类增长明显，但是水仍然清澈，可能与什么有关？';
const a=retrieve(algae);
assert.ok(a.length>=2,JSON.stringify(a));
assert.match(render(algae,a)?.text??'',/硝酸盐|磷酸盐/u);
for(const unrelated of ['手机摄像头有白色斑点怎么办？','为什么股票市场上涨？']){
 assert.deepEqual(retrieve(unrelated),[]);
}
assert.ok(retrieve('补充：水还很浑浊',['手机照片很浑浊']).length===0,
 'An unrelated conversation cannot promote an aquarium source');
console.log('AQUA_G3_REAL_BATCH_SOURCE_CAUSE_SCOPE_POS_NEG_PASS',
 JSON.stringify({white:first.length,follow:followed.length,fin:clamped.length,
 algae:a.length,authorizedActions:0}));
