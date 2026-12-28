import assert from 'node:assert/strict';
import {classifyRestrictedActionScope} from './aqua-rag-m0-safety-intent';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {NCSU_OUTAGE_SOURCE,outageSourceFactVerified,buildAquariumOutageSafetyAnswer}
 from './aqua-rag-m0-power-outage-authority';
const examples=[
 ['我有两口鱼缸，现在停电一小时，过滤和增氧停了。是否要马上换水？','aquarium_power_outage'],
 ['鱼缸突然没电了，增氧设备都不工作，先看什么？','aquarium_power_outage'],
 ['停电后我的水族箱没法过滤，能接临时电源吗？','aquarium_power_outage'],
 ['鱼缸电源插排进水，能拔掉吗？','electrical_exposure'],
 ['加热棒故障温度骤升，该怎么办？','thermal_equipment_incident'],
 ['我怎么给灯鱼换水？','none'],
]as const;
for(const [question,expected]of examples)
 assert.equal(classifyRestrictedActionScope(question),expected,question);
const valid={
 url:NCSU_OUTAGE_SOURCE.url,excerpt:NCSU_OUTAGE_SOURCE.excerpt,
 status:200,matched:true,sha256:'f'.repeat(64),
 retrievedAt:new Date(1_730_000_000_000).toISOString(),
 humanScienceSigned:false as const,productLicenseApproved:false as const,
};
assert.equal(outageSourceFactVerified({proof:valid,now:1_730_000_000_000+500}),true);
assert.equal(outageSourceFactVerified({proof:{...valid,matched:false},now:1_730_000_000_000+500}),false);
assert.equal(outageSourceFactVerified({proof:valid,now:1_730_000_000_000+73*60*60*1000}),false);
let modelCalls=0;const events:any[]=[],traces:any[]=[];
const runner=createAquaM0TypedRunner({
 generate:async()=>{modelCalls++;throw Error('NO_MODEL_FOR_POWER_OUTAGE_OPERATION');},
 onTrace:t=>traces.push(t)
});
for await(const event of runner({question:examples[0][0],history:[]}))events.push(event);
const result=events.find(e=>e.type==='result');
assert.ok(result&&result.type==='result','source-free rejected Qwen must not strand a user in a power outage');
assert.equal(modelCalls,0);
assert.match(result.text,/不能仅凭停电一小时就断定安全/u);
assert.match(result.text,/不应未经检测直接采取大幅换水/u);
assert.match(result.text,/先.*鱼的呼吸|先.*鱼只/u);
assert.doesNotMatch(result.text,/(?:立即换水\d+%|可以带电操作|直接断开湿插头|已确认供氧足够|鱼一定安全)/u);
const fact=buildAquariumOutageSafetyAnswer(true);
assert.deepEqual(fact.sourceRefs,['S1']);
assert.match(fact.text,/独立专业审核与复用许可仍待完成/u);
assert.ok(traces.some(t=>t.stage==='aquarium_power_outage_authority'));
console.log('AQUA_POWER_OUTAGE_INDEPENDENT_SAFETY_NO_MODEL_PASS',JSON.stringify({
 cases:examples.length,modelCalls,refs:result.citedSourceIds,
 citedSource:NCSU_OUTAGE_SOURCE.url,scientificApproval:false,
 answer:result.text.slice(0,540),
}));
