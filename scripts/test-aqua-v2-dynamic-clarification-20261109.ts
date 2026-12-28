import assert from 'node:assert/strict';
import express from 'express';
import {parseAquaClarification,shouldProbeAquaClarification,withAquaSelectedObservation}
 from '../src/modules/assistant/assistant.clarification';
import {mountAquaV2ClarificationPreview} from './aqua-v2-clarification-preview';

const prompt='你实际观察到的变化主要集中在哪方面？';
const options=[
 {label:'呼吸频率变快',value:'呼吸频率明显增加'},
 {label:'明显拒绝进食',value:'近期明显不吃东西'},
 {label:'身体外观出现变化',value:'体表或身体外观出现变化'},
];
assert.equal(shouldProbeAquaClarification('我的鱼状态不太正常，怎么办？'),true);
assert.equal(shouldProbeAquaClarification('我的孔雀鱼浮头喘气，怎么办？'),false);
assert.equal(shouldProbeAquaClarification('迷你鹦鹉鱼为什么不产卵？'),false);
assert.equal(parseAquaClarification('{not-json'),null);
assert.equal(parseAquaClarification(JSON.stringify({needed:false})),null);
assert.equal(parseAquaClarification(JSON.stringify({needed:true,prompt,options:[
 {label:'直接给药',value:'直接加药治疗'},
 {label:'已经生病',value:'确诊白点病'},
]})),null);
assert.equal(parseAquaClarification(JSON.stringify({needed:true,prompt,options})).needed,true);
assert.equal(parseAquaClarification(JSON.stringify({needed:true,prompt,options:[
 {label:'浮在水面或沉底不动',value:'不同层次位置'},
 {label:'体表出现白点',value:'体表有白色斑点'},
]})),null,'Mutually distinct phenomena cannot be forced into one observation choice');
const topical=parseAquaClarification({needed:true,prompt:'你最想了解哪些具体方面？',
 topicCodes:['breathing','movement','appearance']});
assert.ok(topical);
assert.deepEqual(topical.options?.map(x=>x.label),['呼吸表现','游动姿势','身体外观']);
assert.ok(topical.options?.every(x=>x.kind==='topic'));
assert.equal(withAquaSelectedObservation('我的鱼怎么了？',topical.options![0]!),
 '我的鱼怎么了？；用户希望优先检索的方面：呼吸表现（尚未报告此方面的具体异常）；咨询领域：鱼缸养护');
assert.equal(parseAquaClarification({needed:true,prompt:'你最想了解哪些具体方面？',
 topicCodes:['breathing','breathing']}),null,'duplicate model-selected facets must not masquerade as independent choices');
assert.equal(parseAquaClarification({needed:true,prompt:'你最想了解哪些具体方面？',
 topicCodes:['breathing','medication']}),null,'only bounded navigation topics are allowed');

assert.equal(withAquaSelectedObservation('我的鱼怎么了？',options[0]),
 '我的鱼怎么了？；用户选择的观察情况：呼吸频率变快；咨询领域：鱼缸养护');
let plannerCalls=0;const observed=[];
const app=express();
mountAquaV2ClarificationPreview(app,{enabled:true,
 plan:async input=>{
  plannerCalls++;observed.push(input);
  return JSON.stringify({needed:true,prompt,options});
 }});
const server=app.listen(0,'127.0.0.1');
await new Promise<void>(resolve=>server.once('listening',resolve));
const address=server.address();assert.ok(address&&typeof address!=='string');
const url='http://127.0.0.1:'+address.port+'/api/v1/aquarium-qa/clarify';
const ask=(question:string,origin?:string)=>fetch(url,{
 method:'POST',headers:{'content-type':'application/json',...(origin?{origin}:{})},
 body:JSON.stringify({question,history:[{role:'user',content:'我的鱼缸有鱼'},{role:'assistant',content:'你可继续描述'}],
  context:{aquariumSummary:'鱼缸大小暂不确定',selectedSpeciesIds:[]}}),
});
try{
 const vague=await ask('我的鱼状态不太正常，怎么办？');
 assert.equal(vague.status,200);
 const vagueResult=await vague.json() as {clarification:unknown};
 const parsed=parseAquaClarification(vagueResult.clarification);
 assert.ok(parsed);assert.equal(parsed.prompt,prompt);
 assert.deepEqual(parsed.options,options);
 assert.equal(observed[0]?.aquariumSummary,'鱼缸大小暂不确定');
 const clear=await ask('我的鱼浮头呼吸急促，怎么办？');
 assert.equal((await clear.json() as {clarification:unknown}).clarification,null);
 assert.equal(plannerCalls,1,'clear symptom must not call the model planner');
 const blocked=await ask('我的鱼怎么了？','https://untrusted.example');
 assert.equal(blocked.status,403);
 assert.equal(plannerCalls,1);
 const malformed=await fetch(url,{method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({question:15})});assert.equal(malformed.status,400);
 assert.equal(plannerCalls,1);
 console.log('AQUA_DYNAMIC_CLARIFICATION_LOCAL_ONLY_PASS',JSON.stringify({
  modelProposedChoices:parsed.options.length,oneDimension:true,plannerCalls,
  clearDirect:true,badOriginBlocked:true,schemaBlocked:true,
  noPreparedAnswer:true,originalQuestionPreserved:true,modelCalls:0,
 }));
}finally{server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));}
