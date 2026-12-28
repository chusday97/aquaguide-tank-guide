import assert from 'node:assert/strict';
import {retrievePublicClinicalSymptomPassages,renderPublicClinicalSymptomResult} from './aqua-rag-m0-public-clinical-symptom-retrieval';
import {evaluateSinglepassSourceGap} from './aqua-rag-m0-singlepass-source-gap';

// A first response must stand on its own. No symptom picker, second
// request, or professional tank metrics are prerequisites for useful help.
for(const question of ['鱼鳍边缘发红','鱼鳍边缘破损','鱼眼睛凸出来','鱼呼吸急促浮头']){
 const facts=retrievePublicClinicalSymptomPassages(question);
 assert.ok(facts.length>0,question);
 const result=renderPublicClinicalSymptomResult(question,facts);
 assert.ok(result,question);
 const firstLine=result!.answer.split('\n')[0];
 assert.match(firstLine,/^结论：/u);
 assert.ok(firstLine.includes(facts[0].statementZh),
  'first line must already surface the strongest source-supported information');
 assert.match(firstLine,/\[S1\]/u,'conclusion must have an actual source');
 assert.match(result!.answer,/可能性（公开资料的一般描述，非确诊）：/u);
 assert.match(result!.answer,/下一步：/u);
 assert.match(result!.answer,/需及时求助的情况：/u);
 assert.doesNotMatch(result!.answer,/请先(?:选择|补充|回答)|补充(?:后|了).{0,10}(?:再|才)(?:能|可以)(?:回答|判断)/u);
 assert.ok(result!.sources.length>0);
}
// Unknown-source generic model answers must provide a bounded result and
// a safe check independently of an optional follow-up.
const q='鱼缸水面冒出一些细小气泡是什么原因';
const draft=JSON.stringify({
 questionAnchor:'鱼缸水面冒出一些细小气泡',
 directAnswer:'细小气泡可能与水体流动时夹带空气有关，但仅凭一句描述还不能确认来源。',
 possibilities:[
  {situation:'细小气泡集中出现在出水口附近',possibility:'可能涉及水流夹带空气',
   whatToCheck:'观察气泡是否只集中在出水口附近'},
  {situation:'水面出现持续聚集的小泡且不易散去',possibility:'可能有不同的表面泡沫表现',
   whatToCheck:'记录水面泡沫是否长时间持续存在'},
 ],
 nextCheck:'观察气泡的位置和持续时间并记录变化',
 followUp:'气泡是集中在出水口还是整个水面？'
});
const result=evaluateSinglepassSourceGap(draft,q,{
 task:'cause',subjectQuote:q,target:'原因',searchTerms:['水面气泡']
});
assert.equal(result.accepted,true,result.reason);
assert.match(result.answer??'',/^结论：/u);
assert.match(result.answer??'',/可能性（模型一般假设，未获RAG来源核验）：/u);
assert.match(result.answer??'',/下一步：/u);
assert.doesNotMatch(result.answer??'',/请先(?:选择|补充|回答)/u);
// A real Qwen first answer on 2026-11-12 invented a source-free timing
// threshold ("数秒内"). Numeric guards must recognize Chinese approximate
// durations, while preserving the user's OWN observed duration.
const inventedTiming=JSON.stringify({
 ...JSON.parse(draft),
 nextCheck:'观察气泡是否在数秒内消散',
});
const boundedTiming=evaluateSinglepassSourceGap(inventedTiming,q,{
 task:'cause',subjectQuote:q,target:'原因',searchTerms:['水面气泡']
});
assert.equal(boundedTiming.accepted,true,'keep useful unquantified observations');
assert.doesNotMatch(boundedTiming.answer??'',/数秒内/u,
 'the model cannot invent an approximate time threshold without RAG evidence');
assert.match(boundedTiming.answer??'',/下一步：/u);
const userReportedTiming=evaluateSinglepassSourceGap(inventedTiming,q+'，我看见它数秒内消散',{
 task:'cause',subjectQuote:q,target:'原因',searchTerms:['水面气泡']
});
assert.equal(userReportedTiming.accepted,true);
assert.match(userReportedTiming.answer??'',/数秒内/u,
 'do not erase a duration actually reported by the user');

console.log('AQUA_FIRST_TURN_STANDALONE_ANSWER_CONTRACT_PASS');
