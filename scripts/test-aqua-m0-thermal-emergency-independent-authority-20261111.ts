import assert from 'node:assert/strict';
import {classifyRestrictedActionScope} from './aqua-rag-m0-safety-intent';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {THERMAL_MERCK_SOURCE,thermalMerckFactPermitted,buildThermalIncidentSafetyResponse}
 from './aqua-rag-m0-thermal-incident-authority';
const cases=[
 ['鱼缸加热棒故障，温度飙到92华氏度，我没有隔离缸。现在最紧急的事是什么，能直接大量加冷水吗？','thermal_equipment_incident'],
 ['加热器失控，水温突然过高，要一口气加冷水吗？','thermal_equipment_incident'],
 ['恒温器坏了水温骤升，应该怎么办？','thermal_equipment_incident'],
 ['加热棒插头进水了，还能碰吗？','electrical_exposure'],
 ['水泵带电能直接拆吗？','powered_equipment_maintenance'],
 ['孔雀鱼适合水温多少？','none'],
 ['加热棒已坏但现在水温正常，我该买哪一款？','none'],
] as const;
for(const [q,scope]of cases)assert.equal(classifyRestrictedActionScope(q),scope,q);
const valid={
 url:THERMAL_MERCK_SOURCE.url,excerpt:THERMAL_MERCK_SOURCE.excerpt,
 status:200,matched:true,sha256:'a'.repeat(64),
 retrievedAt:new Date(1_730_000_000_000).toISOString(),
 expertSignoff:false as const,licenseApproved:false as const,
};
assert.equal(thermalMerckFactPermitted({proof:valid,now:1_730_000_000_000+1000}),true);
assert.equal(thermalMerckFactPermitted({proof:{...valid,matched:false},now:1_730_000_000_000+1000}),false);
assert.equal(thermalMerckFactPermitted({proof:valid,now:1_730_000_000_000+73*60*60*1000}),false);
let modelCalls=0;const trace:any[]=[],events:any[]=[];
const runner=createAquaM0TypedRunner({generate:async()=>{
 modelCalls++;throw Error('UNREVIEWED_LLM_MUST_NOT_AUTHOR_THERMAL_INTERVENTION');
},onTrace:t=>trace.push(t)});
for await(const event of runner({question:cases[0][0],history:[]}))events.push(event);
const result=events.find(e=>e.type==='result');
assert.ok(result&&result.type==='result','an emergency must get safe useful guidance');
assert.equal(modelCalls,0,'safety authority must not depend on Qwen compliance');
assert.match(result.text,/不要一次性大量加入冷水/u);
assert.match(result.text,/干燥/u);
assert.doesNotMatch(result.text,/可以拆下加热棒|直接大量加冷水|分批加入冷水|快速降低\d+℃/u);
assert.equal(events.filter(e=>e.type==='error').length,0);
const sourceBacked=buildThermalIncidentSafetyResponse(true);
assert.deepEqual(sourceBacked.sourceRefs,['S1','S2']);
assert.match(sourceBacked.text,/原文已核对，独立专业审核与复用许可仍待完成/u);
assert.ok(trace.some(t=>t.stage==='thermal_safety_independent_authority'));
console.log('AQUA_HEATER_OVERHEAT_INDEPENDENT_SAFETY_FAILSAFE_PASS',JSON.stringify({
 scopeCases:cases.length,modelCalls,sources:result.citedSourceIds,
 answer:result.text.slice(0,600),scientificSignoff:false}));
