import assert from 'node:assert/strict';
import{readFileSync,writeFileSync}from'node:fs';
import{salvageUncitedOnePass}from'./aqua-rag-m0-onepass-question-answer';
const cases=JSON.parse(readFileSync('evals/aquarium-qa/AQUA_ONEPASS_TASK_RAG_REAL_QWEN_20261110.json','utf8')).records;
assert.equal(cases.length,3);
const results=[];
for(const row of cases){
 const saved=salvageUncitedOnePass(row.audited);
 const name=row.question.includes('孔雀鱼')?'stool':row.question.includes('20加仑')?'new_tank':'light';
 if(name==='stool'){
  assert.ok(saved);
  assert.match(saved.directAnswer,/仅凭.*无法直接判定/);
  assert.ok(saved.nextCheck?.includes('粪便'));
  assert.doesNotMatch(JSON.stringify(saved),/吞食空气|食物纤维过多|个体差异/);
 }else if(name==='new_tank'){
  assert.ok(saved);
  assert.match(saved.directAnswer,/仅凭运行5天不足以决定入鱼/);
  assert.doesNotMatch(JSON.stringify(saved),/氨氮和亚硝酸盐降至零且硝酸盐稳定/);
 }else{
  assert.equal(saved,null,'unsourced reassurance about light must be held');
 }
 results.push({name,originalAccepted:row.audited.accepted,
  preserved:saved,mechanismsStillBlocked:true});
}
// Red screenshot follow-up: no direct source validates the unusual
// "bubble noise during defecation" diagnostic cue. Keep only the first
// direct visual observation instead of the model's fabricated extension.
const risky=salvageUncitedOnePass({
 accepted:true,admittedEvidence:[],rejectedReasons:[],
 draft:{task:'diagnosis',questionAnchor:'孔雀鱼拉长大便',
  directAnswer:'仅凭拉长大便无法直接判定为消化不良。需观察体色与气泡来区分正常和病理。',
  nextCheck:'请确认粪便颜色是否为透明或半透明，且排出时是否有明显气泡声。',
  followUp:null,evidence:[]},
});
assert.ok(risky);
assert.equal(risky.directAnswer,'仅凭拉长大便无法直接判定为消化不良。');
assert.equal(risky.nextCheck,'请确认粪便颜色是否为透明或半透明');
assert.doesNotMatch(JSON.stringify(risky),/气泡声|区分正常和病理/);

const output='evals/aquarium-qa/AQUA_ONEPASS_SOURCE_FREE_SAFE_FIRST_SENTENCE_20261110.json';
writeFileSync(output,JSON.stringify({at:new Date().toISOString(),results,
 limitation:'not a full scientific answer; no reviewed claims or action authority'},null,2));
console.log('ONEPASS_REAL_QWEN_PARTIAL_SAFE_PRESERVE_PASS',JSON.stringify(results));
