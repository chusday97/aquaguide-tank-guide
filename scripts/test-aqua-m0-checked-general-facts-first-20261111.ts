import assert from 'node:assert/strict';
import {CHECKED_GENERAL_FACTS,findCheckedGeneralEnvironmentalFacts,
 parseCheckedGeneralFactSelection,renderCheckedGeneralFactAnswer}
 from './aqua-rag-m0-checked-general-facts';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
// This legacy fixture intentionally tests the 2-call selector fallback.
// Production source-first fast path is tested independently.
process.env.AQUA_M0_SOURCE_OBSERVATION_FASTPATH='0';
const q='鱼缸变绿';
const intent={task:'cause' as const,subjectQuote:q,target:'水体发绿原因',
 searchTerms:['绿水','藻类爆发','光照过强']};
const facts=findCheckedGeneralEnvironmentalFacts(q,intent,Date.parse('2026-11-11T20:11:00+08:00'));
assert.equal(facts.length,3);
assert.ok(facts.every(f=>f.expertSigned===false&&f.actionPermission===false&&f.licenseReviewed===false));
assert.equal(new Set(facts.map(f=>f.sourceId)).size,2);
const noPermission={...intent,task:'stocking' as const};
assert.deepEqual(findCheckedGeneralEnvironmentalFacts(q,noPermission),[]);
assert.deepEqual(findCheckedGeneralEnvironmentalFacts('孔雀鱼尾巴变绿',intent),[]);
const followUp='那如果我看到的只是玻璃上的绿色薄膜，水还是清澈的呢？';
const followIntent={...intent,task:'fact' as const,target:'绿藻类型与生长原因'};
assert.equal(findCheckedGeneralEnvironmentalFacts(followUp,followIntent,Date.parse('2026-11-11T20:11:00+08:00'),['鱼缸变绿']).length,3,
 'elliptical follow-ups must retain the last USER topic without using assistant guesses');
assert.deepEqual(findCheckedGeneralEnvironmentalFacts(followUp,followIntent,Date.parse('2026-11-11T20:11:00+08:00')),[],
 'no previous user topic means no inherited aquarium knowledge');
assert.deepEqual(findCheckedGeneralEnvironmentalFacts('那如果想投资绿色股票呢？',followIntent,Date.parse('2026-11-11T20:11:00+08:00'),['鱼缸变绿']),[],
 'explicit topic switch may not inherit aquarium sources');

assert.deepEqual(findCheckedGeneralEnvironmentalFacts('鱼缸变绿想直接加除藻剂',intent),[]);
assert.deepEqual(findCheckedGeneralEnvironmentalFacts('鱼缸变绿',intent,Date.parse('2027-01-01T00:00:00+08:00')),[],
 'checked original quotes must expire before silently becoming evergreen references');

const selection={
 questionAnchor:q,selectedFactIds:facts.map(f=>f.id),
 readOnlyCheck:'观察是整缸水体发绿浑浊，还是仅玻璃表面附着绿色薄层。',
};
const accept=parseCheckedGeneralFactSelection(JSON.stringify(selection),q,facts);
assert.ok(accept);
const answer=renderCheckedGeneralFactAnswer(facts,accept!);
assert.match(answer.text,/悬浮.*绿水|绿水藻/u);
assert.match(answer.text,/玻璃.*附着/u);
assert.match(answer.text,/光照.*硝酸盐.*磷酸盐/u);
assert.match(answer.text,/专家审核.*待完成/u);
assert.equal(answer.sourceIds.length,2);
const reject=(changes:Record<string,unknown>)=>
 assert.equal(parseCheckedGeneralFactSelection(JSON.stringify({...selection,...changes}),q,facts),null);
reject({selectedFactIds:['public:made-up-evidence']});
reject({readOnlyCheck:'观察水体颜色后立即下药治疗。'});
reject({readOnlyCheck:'观察玻璃附着藻，所以马上减少光照并换水。'});
reject({readOnlyCheck:'查看光照时长和新肥料的历史记录。'});
reject({readOnlyCheck:'观察水体颜色，确定已经感染细菌。'});
reject({readOnlyCheck:'观察水体透明度，再加十毫克药物。'});
console.log('AQUA_PUBLIC_GENERAL_FACT_ADMISSION_AND_ACTION_DENIAL_PASS');

const old=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
try{
 let calls=0;const traces:any[]=[],events:any[]=[];
 const runner=createAquaM0TypedRunner({
  generate:async messages=>{
   calls++;
   if(calls===1)return JSON.stringify(intent);
   if(calls===2){
    const payload=JSON.parse(messages[1].content);
    assert.equal(payload.physicalActionPermission,false);
    assert.equal(payload.facts.length,3);
    assert.ok(payload.facts.every((f:any)=>f.expertSigned===false&&f.actionPermission===false));
    // Model may choose only observational facts; cause coverage is source-based.
    return JSON.stringify({...selection,selectedFactIds:selection.selectedFactIds.slice(0,2)});
   }
   throw Error('unexpected third Qwen call');
  },
  onTrace:row=>traces.push(row),
 });
 for await(const e of runner({question:q,history:[]}))events.push(e);
 const result=events.find(e=>e.type==='result');
 assert.ok(result,'verified general evidence should yield a final result');
 assert.equal(calls,2);
 assert.equal(result.citedSourceIds.length,2);
 assert.match(result.text,/悬浮.*绿水|绿水藻/u);
 assert.match(result.text,/玻璃.*附着/u);
 assert.match(result.text,/原因：.*光照.*硝酸盐.*磷酸盐/u);
 assert.equal(events.some(e=>e.type==='error'),false);
 assert.ok(traces.some(t=>t.stage==='checked_general_public_fact_selection'));
 const sources=events.find(e=>e.type==='sources');
 assert.ok(sources?.sources.every((s:any)=>s.reviewStatus!=='reviewed'),
  'human review must not be inferred from quote matching');
 console.log('AQUA_PUBLIC_GENERAL_FACT_REAL_RUNNER_SIMULATION_PASS',JSON.stringify({
  calls,answer:result.text,sourceCount:result.citedSourceIds.length,
 }));
}finally{
 if(old===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=old;
}
