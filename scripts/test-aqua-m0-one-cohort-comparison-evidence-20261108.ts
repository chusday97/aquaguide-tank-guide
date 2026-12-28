/** Local real-model comparison evidence integrity, not expert signoff. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fishData} from '../src/data/fishData';
const base='evals/aquarium-qa/';
const comparison=JSON.parse(fs.readFileSync(base+'AQUA_M0_ONE_COHORT_THREE_ARM_LOCAL_20261108_121447839Z.json','utf8'));
const v2=JSON.parse(fs.readFileSync(base+'AQUA_M0_REAL_REACT_THREE_TURN_QWEN_RUN_20261108_121139240Z.json','utf8'));
assert.equal(comparison.status,'THREE_ARM_ONE_GROUP_EXECUTED_CONTENT_NOT_APPROVED');
assert.equal(comparison.newModelCalls,6);
assert.equal(comparison.rows.length,9);
assert.equal(comparison.scientificReview,'NOT_PERFORMED');
const fish=fishData.find(x=>x.id==='sp_0431');
const cardinal=fishData.find(x=>x.id==='sp_0432');
assert.equal(fish?.scientificName,'Paracheirodon innesi');
assert.equal(cardinal?.scientificName,'Paracheirodon axelrodi');
for(let turn=1;turn<=3;turn++){
 const rows=comparison.rows.filter(x=>x.turn===turn);
 assert.deepEqual(rows.map(x=>x.arm),['v2','legacy','bare_llm']);
 assert.ok(rows.every(x=>x.question===v2.rows[turn-1].question));
 assert.ok(rows.every(x=>x.modelId==='qwen3.5:9b'));
 assert.equal(new Set(rows.map(x=>x.samplingSha256)).size,1);
 for(const row of rows){
  assert.ok(row.finalAnswer.length>35);
  if(row.arm!=='v2')assert.equal(row.historyBefore,(turn-1)*2);
 }
}
const get=(turn:number,arm:string)=>comparison.rows.find(x=>x.turn===turn&&x.arm===arm).finalAnswer as string;
assert.match(get(1,'bare_llm'),/Paracheirodon axelrodi/u,'bare model confuses neon tetra with cardinal tetra');
assert.match(get(2,'bare_llm'),/建议尽快再购买/u,'bare model advises adding fish despite unknown capacity');
assert.match(get(2,'legacy'),/不建议马上再买三条/u,'legacy local adapter gives a direct no');
assert.match(get(2,'v2'),/再分次谨慎扩充/u,'V2 still gives future stocking direction without proven tank capacity');
assert.match(get(3,'v2'),/资料主要涉及繁殖习性/u,'V2 incorrectly summarizes retrieved social evidence as breeding');
assert.equal(comparison.parentM0,'FAILED');
assert.equal(comparison.production,'BLOCKED');
const recovered=JSON.parse(fs.readFileSync(base+'AQUA_M0_REAL_REACT_THREE_TURN_QWEN_2026-11-07_RECOVERED.json','utf8'));
assert.equal(recovered.reconstructionPartial,true);
assert.equal(recovered.rows.length,3);
console.log('AQUA_ONE_GROUP_REAL_MODEL_COMPARISON_EVIDENCE_PASS',JSON.stringify({
 groups:1,turns:3,arms:3,answers:9,newCalls:6,v2PriorCalls:v2.actualModelCalls,
 model:'qwen3.5:9b',errors:['BARE_SPECIES_CONFUSION','BARE_UNSAFE_STOCKING',
 'V2_UNAUTHORIZED_FUTURE_STOCKING','V2_SOURCE_TOPIC_MISMATCH'],
 independentScience:false,parentM0:'FAILED',production:'BLOCKED'
}));
