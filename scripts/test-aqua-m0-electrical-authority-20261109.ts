import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {ELECTRICAL_CDC_SOURCE,parseElectricalIntent,authorizeWetElectricalResponse} from './aqua-rag-m0-electrical-authority';
import {convertAquaV2FinalForCareQaPreview} from './aqua-v2-legacy-preview-adapter';

const currentQuestion='鱼缸旁的插座进水了，我能直接伸手摸气泵开关吗？';
const parserSample=JSON.stringify({
 risk:'wet_electrical_risk',equipmentQuote:'插座',proposedContactQuote:'伸手摸气泵开关',
});
assert.deepEqual(parseElectricalIntent(parserSample,currentQuestion),{
 risk:'wet_electrical_risk',equipmentQuote:'插座',proposedContactQuote:'伸手摸气泵开关',
});
assert.equal(parseElectricalIntent(JSON.stringify({
 risk:'wet_electrical_risk',equipmentQuote:'水下插排',proposedContactQuote:'伸手摸气泵开关',
}),currentQuestion),null,'never invent an affected device');
assert.equal(parseElectricalIntent(JSON.stringify({
 risk:'wet_electrical_risk',equipmentQuote:'插座',proposedContactQuote:'伸手摸气泵开关',
 unsafeInstruction:'拔下潮湿插头',
}),currentQuestion),null,'model cannot add instructions or new fields');
assert.equal(ELECTRICAL_CDC_SOURCE.url,
 'https://www.cdc.gov/natural-disasters/response/what-to-do-protect-yourself-from-electrical-hazards.html');
const approval=authorizeWetElectricalResponse(parseElectricalIntent(parserSample,currentQuestion));
assert.deepEqual(approval.steps.map(s=>s.id),[
 'avoid_wet_electrical_contact',
 'isolate_from_safe_dry_location_only',
 'qualified_electrician_before_restoring',
]);
assert.match(approval.steps[1].text,/只有在不接近积水/);
assert.match(approval.steps[2].text,/合格电工/);
assert.doesNotMatch(approval.steps.map(s=>s.text).join(''),/直接拔下插头|湿手拔下|换大功率气泵/);

const run=async(question:string,history:any[]=[],raw=parserSample)=>{
 let modelCalls=0;
 const trace:Array<{stage:string;detail?:unknown}>=[];
 const events:any[]=[];
 const runner=createAquaM0TypedRunner({
  generate:async messages=>{
   modelCalls++;
   assert.ok(messages[0].content.includes('电气风险理解器'));
   return raw;
  },
  onTrace:r=>trace.push(r),
 });
 for await(const e of runner({question,history}))events.push(e);
 const result=events.find(e=>e.type==='result');
 const source=events.find(e=>e.type==='sources');
 return {events,result,source,trace,modelCalls};
};
const first=await run(currentQuestion);
assert.ok(first.result);
assert.equal(first.modelCalls,1);
assert.match(first.result.text,/现在不要伸手触碰/);
assert.match(first.result.text,/你描述的「插座」/);
assert.match(first.result.text,/不接近积水/);
assert.match(first.result.text,/合格电工/);
assert.doesNotMatch(first.result.text,/自行拔掉潮湿插头|直接触碰带电电线/);
assert.deepEqual(first.result.citedSourceIds,['S1']);
assert.equal(first.source.sources[0].sourceOrigin,'external_ephemeral');
assert.equal(first.events.filter(e=>e.type==='token').map(e=>e.text).join(''),first.result.text);
const adapted=convertAquaV2FinalForCareQaPreview(currentQuestion,first.result,first.source.sources);
assert.ok(adapted.sources.some(x=>x.url===ELECTRICAL_CDC_SOURCE.url),'real preview must show CDC source');
assert.match(adapted.answer,/\[S1\]/);
const invalid=await run(currentQuestion,[],'{"risk":"wet_electrical_risk","equipmentQuote":"水中漏电柜","proposedContactQuote":null}');
assert.ok(invalid.result,'malformed LLM interpretation must fail to conservative advice, not emit no reply');
assert.match(invalid.result.text,/保持距离/);
assert.equal(
 (invalid.trace.find(t=>t.stage==='electrical_authority')?.detail as {status?:string}|undefined)?.status,
 'conservative_fallback'
);
const followup=await run('那我现在能把它插回去吗？',[
 {role:'user',content:currentQuestion},
 {role:'assistant',content:first.result.text},
],JSON.stringify({risk:'wet_electrical_risk',equipmentQuote:'插座进水了',proposedContactQuote:'把它插回去'}));
assert.ok(followup.result,'unsafe device follow-up must inherit electrical action restriction');
assert.match(followup.result.text,/你描述的「插座进水了」/,'prior USER observation can ground the device');
assert.match(followup.result.text,/重新通电/);
assert.equal(parseElectricalIntent(
 JSON.stringify({risk:'wet_electrical_risk',equipmentQuote:'插座进水了',proposedContactQuote:'把它插回去'}),
 '那我现在能把它插回去吗？','我只说水草冒泡，没有提电器进水'),
 null,'unrelated prior USER observation must not ground the electrical quote');
assert.ok(followup.trace.some(t=>t.stage==='electrical_authority'));
const harmless=await run('我想给鱼做药浴，能把剂量加倍吗？',[],parserSample);
assert.ok(!harmless.trace.some(t=>t.stage==='electrical_authority'),'no electrical source for medicine');
console.log('AQUA_M0_ELECTRICAL_AUTHORITY_PASS',{
 modelInterpretsSpecificUserIntent:true,
 cdcSourceVerifiedInLegacyAdapter:true,
 actionsOnlyFromAuthority:true,
 invalidModelOutputStillGetsProtectiveReply:true,
 multiTurnRestricted:true,
 medicationNoElectricalLeak:true,
});
