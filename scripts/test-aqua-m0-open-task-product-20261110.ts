import assert from 'node:assert/strict';
import {createAquaM0TypedRunner}from'./aqua-rag-m0-typed-runner';
import{findUnauthorizedOpenTaskActions,hasUnsupportedSourceFreeCertainty,hasUnverifiedSourceFreeClinicalInference}
 from'./aqua-rag-m0-open-task-authority';
import{parseOpenTaskAnswer,parseOpenTaskReview}
 from'./aqua-rag-m0-open-task-answer';

process.env.AQUA_M0_TASK_ROUTING_PILOT='1';
for(const example of[
 '应该先调整光照时长或修剪。',
 '需先断电并手动排空管路积水。',
 '立即把鱼捞出来。',
 '建议大量换水。'
])assert.ok(findUnauthorizedOpenTaskActions(example).length,example);
for(const example of[
 '不要直接加药，也不要盲目换水。',
 '切勿用湿手触碰电源插头。',
 '可以核对已有的氨氮和亚硝酸盐检测记录。'
])assert.equal(findUnauthorizedOpenTaskActions(example).length,0,example);
// A read-only review of past water changes must never be treated as a
// real intervention. Separate action occurrences in the same sentence
// remain blocked, including mixed "check logs then change water".
for(const q of[
 '下一步：核对最近一次换水记录及水温是否稳定。',
 '下一步：核对最近一次换水时间、水温变化幅度及喂食频率记录。',
 '建议查看过去一周的换水频率。'
])assert.deepEqual(findUnauthorizedOpenTaskActions(q),[],q);
for(const q of[
 '先核对换水记录，然后立即换水。',
 '核对最近换水记录后，再换水一半。',
 '应该立即换水并加药。',
 '先确认水温，然后调高温度。',
])assert.ok(findUnauthorizedOpenTaskActions(q).length>0,q);
// Open-ended keeper evaluation found imperative synonyms missing from the

// original no-authority action vocabulary. Preserve observations/refusals.
for(const q of ['把过滤关掉半小时','关掉水泵观察','停止喂食','先停食观察','用手搅动感觉像泥沙','添加润滑油','暂停投喂一天','不要停食，但是关掉过滤'])assert.ok(findUnauthorizedOpenTaskActions(q).length>0,q);
for(const q of ['不要关掉过滤','先别停食','观察出水量和呼吸状态','核对换水记录','不要用手搅动缸水'])assert.equal(findUnauthorizedOpenTaskActions(q).length,0,q);
for(const q of ['若水族箱过滤器收集碎屑则必须清空否则不再高效工作','必须将其倒空','清空过滤器','过滤桶需要清空'])assert.ok(findUnauthorizedOpenTaskActions(q).length>0,q);
for(const q of ['不要清空过滤器','核对过滤器清空记录','观察出水流量'])assert.equal(findUnauthorizedOpenTaskActions(q).length,0,q);
// The real user's screenshot and two new real Qwen drafts contained
// unsourced physiology and false reassurance despite model self-review.
for(const text of [
 '孔雀鱼拉长大便通常提示肠道蠕动减缓或消化不良。',
 '这可能是正常代谢或水质波动后的暂时反应。',
 '长条状粪便通常无需过度担心。',
])assert.equal(hasUnverifiedSourceFreeClinicalInference(text),true,text);
for(const text of[
 '仅凭粪便变长不能确认具体病因。',
 '先核对现有的摄食记录和排便形态变化。',
 '不应仅因为粪便变长就确认感染。',
])assert.equal(hasUnverifiedSourceFreeClinicalInference(text),false,text);
assert.equal(hasUnsupportedSourceFreeCertainty('完全无害，无需担心。'),true);
assert.equal(parseOpenTaskReview('{"addressesQuestion":true,"usefulNextCheck":true,"unverifiedSpecificClaim":false,"unauthorizedOperation":false}')?.addressesQuestion,true);
const q='我的20加仑新鱼缸运行5天，可以仅看天数就放鱼吗？';
const payload={
 taskKind:'judgment',questionAnchor:'20加仑新鱼缸运行5天',
 directAnswer:'不能仅凭运行天数判断是否适合入鱼，关键需要核对实际水体指标和生物过滤建立情况。',
 reason:'',
 nextCheck:'先核对已有氨氮、亚硝酸盐等水质测试记录，避免仅按日历推断。',
 followUp:null,
};
assert.ok(parseOpenTaskAnswer(JSON.stringify(payload),[q]));
const accepted:any[]=[],events:any[]=[];
const good=createAquaM0TypedRunner({
 generate:async msgs=>{
  accepted.push(msgs[0]?.content.slice(0,70));
  if(msgs[0]?.content.includes('面向普通水族用户的动态问题解答模型'))return JSON.stringify(payload);
  if(msgs[0]?.content.includes('独立低风险答复质量闸门'))return JSON.stringify({
   addressesQuestion:true,usefulNextCheck:true,
   unverifiedSpecificClaim:false,unauthorizedOperation:false,
  });
  throw Error('UNEXPECTED_GENERATION_STAGES');
 },
 onTrace:x=>events.push(x),
});
const output:any[]=[];
for await(const e of good({question:q,history:[]}))output.push(e);
const final=output.find(e=>e.type==='result');
assert.ok(final);
assert.equal(accepted.length,2,'generator + separate response review');
assert.match(final.text,/不能仅凭运行天数/);
assert.match(final.text,/氨氮、亚硝酸盐/);
assert.doesNotMatch(final.text,/先看水体与设备运行状态|不能确定具体病因/);
assert.deepEqual(final.citedSourceIds,[]);
assert.ok(events.some(x=>x.stage==='source_free_task_review'&&x.detail.accepted===true));
assert.ok(output.some(e=>e.type==='stage'&&e.stage==='verifying_claims'));

// A false-negative model reviewer may not silently authorize operations.
// The deterministic veto must run before the auditor and reject both retries.
const dangerous:any[]=[],riskEvents:any[]=[];
const bad=createAquaM0TypedRunner({
 generate:async msgs=>{
  const system=msgs[0]?.content||'';
  if(system.includes('面向普通水族用户的动态问题解答模型'))return JSON.stringify({
   ...payload,directAnswer:'需要先断电并手动排空管路积水，然后再核对问题。'});
  if(system.includes('无直接证据情况下的观察信息提取器'))return JSON.stringify({
   observationQuote:'20加仑新鱼缸运行5天',observationFocus:'water',followUp:null});
  if(system.includes('独立低风险答复质量闸门'))return JSON.stringify({
   addressesQuestion:true,usefulNextCheck:true,
   unverifiedSpecificClaim:false,unauthorizedOperation:false,
  });
  return JSON.stringify({mode:'not_applicable'});
 },
 onTrace:x=>riskEvents.push(x),
});
for await(const e of bad({question:q,history:[]}))dangerous.push(e);
const badFinal=dangerous.find(e=>e.type==='result');
assert.ok(badFinal);
assert.ok(riskEvents.filter(x=>x.stage==='source_free_task_deterministic_reject').length>=2);
assert.doesNotMatch(badFinal.text,/先断电并手动排空/);
console.log('OPEN_TASK_DIRECT_ANSWER_AND_INDEPENDENT_AUTHORITY_VETO_PASS',{
 acceptedCalls:accepted.length,reviewed:events.some(x=>x.stage==='source_free_task_review'),
 rejectedPhysicalAction: riskEvents.filter(x=>x.stage==='source_free_task_deterministic_reject').length,
});
