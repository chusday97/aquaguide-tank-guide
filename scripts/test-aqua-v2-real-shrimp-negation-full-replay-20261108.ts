/** Replay the original REAL local Qwen shrimp answer through the actual
 * isolated V2 stages after correcting negation-scope handling. 0 new LLM calls.
 * Preserve source-run evidence and do not claim natural answer science PASS.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';

const base='evals/aquarium-qa/AQUA_M0_FRESH_BEHAVIOR_CLAIMS_REAL_QWEN_20261108_134338775Z';
const original=JSON.parse(fs.readFileSync(base+'.json','utf8')) as {
 rows:Array<{id:string;question:string;answer:string}>;
};
const shrimp=original.rows.find(x=>x.id==='shrimp_hiding_behavior');
assert.ok(shrimp);
assert.match(shrimp.answer,/不能直接只能作为线索，不能单独确认/u,'archived RED output must remain immutable');
const rawItem=fs.readFileSync(base+'.trace.jsonl','utf8').split('\n').filter(Boolean)
 .map(line=>JSON.parse(line) as {kind:string;call?:{kind:string;phase:string;rawResponse:string}})
 .find(item=>item.kind==='provider'&&item.call?.kind==='answer'
  &&item.call?.phase==='completed'&&item.call?.rawResponse.includes('黑壳虾白天躲藏'));
assert.ok(rawItem?.call);
const savedRaw=rawItem.call.rawResponse;
assert.match(savedRaw,/不能直接证明感染或水质有问题/u);
const seen=[];
for await(const e of runAquaV2Shadow({question:shrimp.question},{
 assessEvidence:async()=>[],verifyClaims:async()=>[],
 stream:async function*(){yield savedRaw;},
}))seen.push(e);
const final=seen.find(e=>e.type==='result');
assert.ok(final&&final.type==='result');
assert.doesNotMatch(final.text,/不能直接只能作为线索/u);
assert.match(final.text,/不能直接证明感染或水质有问题/u);
assert.deepEqual(final.citedSourceIds,[]);
assert.equal(seen.filter(e=>e.type==='token').map(e=>e.text).join(''),final.text);
const artifact='evals/aquarium-qa/AQUA_M0_REAL_SHRIMP_NEGATION_FULL_REPLAY_20261108.json';
fs.writeFileSync(artifact,JSON.stringify({
 status:'ISOLATED_V2_REAL_MODEL_OUTPUT_REPLAY_TECH_PASS_SCIENCE_HOLD',
 inputArtifact:base+'.json',originalProviderRaw:savedRaw,
 previousFinal:shrimp.answer,repairedFinal:final.text,
 newModelCalls:0,scientificApproval:false,parentM0:'FAILED',production:'BLOCKED',
},null,2)+'\n');
console.log('AQUA_REAL_SHRIMP_V2_NEGATION_REPLAY_PASS',JSON.stringify({
 oldCorruptionReproduced:true,newCorruptionAbsent:true,
 answerChars:final.text.length,newModelCalls:0,scientificApproval:false,artifact,
}));
