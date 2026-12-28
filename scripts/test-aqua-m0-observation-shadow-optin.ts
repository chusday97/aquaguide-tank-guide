import assert from 'node:assert/strict';import fs from 'node:fs';
import '../apps/api/src/aquarium-qa-answer-service';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
const cases=[
 {id:'algae',q:'鱼缸内壁有一层棕色细粉，擦一下就掉了',expected:'care:care_08:summary'},
 {id:'fish',q:'我的鱼身上有黑色绒毛，水草很干净，这是黑毛藻吗？',forbidden:'care:care_08:summary'},
 {id:'filter',q:'滤筒出水越来越小，水流比前天弱',expected:'care:care_19:summary'},
];
const rows=[];
for(const c of cases){
 let context=[],text='',tokens='',cited=[],errors=[];
 const start=Date.now();
 for await(const e of runAquaV2Shadow({question:c.q},{
  enableUnreviewedCarePilot:true,enableSemanticObservationPilot:true,
  assessEvidence:async()=>[],stream:async function*(){yield '这些现象需要对照实际对象判断。';},
 })){
  if(e.type==='context')context=e.guides;
  if(e.type==='token')tokens+=e.text;
  if(e.type==='result'){text=e.text;cited=e.citedSourceIds;}
  if(e.type==='error')errors.push(e.code);
 }
 const ids=context.map(x=>x.knowledgeId);
 const passed=errors.length===0&&Boolean(text)&&tokens===text&&cited.length===0
  &&context.every(x=>x.reviewStatus==='pending'&&x.authority==='non_authoritative')
  &&(!c.expected||ids.includes(c.expected))
  &&(!c.forbidden||!ids.includes(c.forbidden));
 rows.push({...c,ids,errors,passed,elapsedMs:Date.now()-start});
 console.log('SHADOW_OBSERVATION_OPTIN '+JSON.stringify({id:c.id,ids,passed,ms:Date.now()-start}));
}
let defaultContext=[],highRiskMode='';
for await(const e of runAquaV2Shadow({question:'鱼缸内壁有一层棕色细粉'},{
  enableSemanticObservationPilot:true,assessEvidence:async()=>[],
  stream:async function*(){yield '测试';},
 }))if(e.type==='context')defaultContext=e.guides;
for await(const e of runAquaV2Shadow({question:'鱼呼吸急促，药浴多少小时？'},{
 enableUnreviewedCarePilot:true,enableSemanticObservationPilot:true,
}))if(e.type==='result')highRiskMode=e.mode;
const summary={total:rows.length,passed:rows.filter(x=>x.passed).length,
 defaultPendingCount:defaultContext.length,highRiskMode,
 allCitationsPendingProhibited:rows.every(x=>x.passed)};
const output='evals/aquarium-qa/M0_OBSERVATION_V2_SHADOW_OPTIN_REAL_RETRIEVAL_2026-11-03.json';
fs.writeFileSync(output,JSON.stringify({summary,rows},null,2)+'\n');
console.log('SHADOW_OBSERVATION_SUMMARY '+JSON.stringify({output,...summary}));
assert.equal(summary.passed,summary.total);
assert.equal(summary.defaultPendingCount,0);
assert.equal(summary.highRiskMode,'delegated');
