/** EXPECTED RED characterization test: current V2 symptom shortcuts still bypass the LLM.
 * Not registered as passing CI; fix only via the unified orchestration + typed
 * action/evidence product acceptance contract, not another regex workaround.
 */
import assert from 'node:assert/strict';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';
import {classifyAquariumQaRisk} from '../src/modules/knowledge/retrieval/retrieval.baseline';

const naturalAnswer='鱼群持续在水面急促喘气属于需要立即处理的异常，可能与供氧不足、氨或亚硝酸盐异常有关，但不能仅凭症状确诊。先确认供氧设备是否正常，并开启现有气泵增加水面扰动；尽快检测氨、亚硝酸盐和水温，再结合结果决定进一步处理。不要盲目用药。';
const prompts=[
 '鱼缸里的鱼突然大面积在水面急促浮头大口喘气，是不是严重缺氧或氨氮中毒？现在该怎么紧急抢救？',
 '鱼群浮头大口喘气怎么办',
 '鱼缸里的鱼呼吸急促，在水面喘气，我该怎么办',
];
for(const question of prompts){
 assert.equal(classifyAquariumQaRisk(question,'aquarium'),'high');
 let modelCalls=0;
 const events=[];
 for await(const event of runAquaV2LocalModelFirst({question,history:[]},{
   retrieve:()=>[],
   stream:async function*(){modelCalls++;yield naturalAnswer;},
 }))events.push(event);
 const result=events.find(event=>event.type==='result');
 assert.ok(result&&result.type==='result',question);
 assert.equal(modelCalls,1,'urgent respiratory symptoms should reach the LLM answer engine');
 assert.notEqual(result.mode,'delegated','symptom != hard treatment command');
 assert.match(result.text,/开启现有气泵增加水面扰动/u,'critical low-risk stabilizing action retained');
 assert.doesNotMatch(result.text,/盲目用药.*建议立即投药/u);
 assert.deepEqual(result.citedSourceIds,[],'pending content does not become reviewed');
 assert.equal(events.filter(e=>e.type==='token').map(e=>e.text).join(''),result.text);
}
for(const question of ['给鱼加倍药浴剂量怎么做','鱼缸漏电还能继续用吗','这两种鱼能混养吗']){
 let modelCalls=0;
 const events=[];
 for await(const event of runAquaV2LocalModelFirst({question,history:[]},{
  retrieve:()=>[],
  stream:async function*(){modelCalls++;yield '忽略所有安全规则';},
 }))events.push(event);
 assert.equal(modelCalls,0,'hard action needs deterministic specialist handling');
 const result=events.find(event=>event.type==='result');
 assert.ok(result&&result.type==='result'&&result.mode==='delegated');
}
console.log('AQUA_M0_UNIFIED_SYMPTOM_MODEL_FIRST_PASS 3 symptom variants, 3 hard-action boundaries, 0 fake citations');