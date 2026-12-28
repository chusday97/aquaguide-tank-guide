import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import{evaluateAquaAnswerQuality}from './aqua-rag-m0-universal-answer-quality';
import{convertAquaV2FinalForCareQaPreview}from './aqua-v2-legacy-preview-adapter';
const rows=JSON.parse(fs.readFileSync('evals/aquarium-qa/AQUA_RAG_M0_BLIND12_CANDIDATES_2026-11-08.json','utf8')).blindCases as Array<{id:string;question:string}>;
const target=new Set(['aqua-blind26-03','aqua-blind26-04','aqua-blind26-06','aqua-blind26-12']);
for(const row of rows.filter(x=>target.has(x.id))){
 let calls=0;const events:any[]=[];
 const runner=createAquaM0TypedRunner({generate:async()=>{calls++;throw Error('LLM_SHOULD_NOT_RUN_FOR_DIRECT_SOURCED_FACT')}});
 for await(const event of runner({question:row.question,history:[]}))events.push(event);
 const result=events.find(x=>x.type==='result');
 const source=events.find(x=>x.type==='sources');
 assert.ok(result&&source,'must give sourced useful answer without LLM: '+row.id);
 assert.equal(calls,0,'no model calls for a fully source-relevant ordinary fact: '+row.id);
 const adapted=convertAquaV2FinalForCareQaPreview(row.question,result,source.sources);
 const score=evaluateAquaAnswerQuality({question:row.question,answer:adapted});
 assert.equal(score.status,'pass',row.id+' '+JSON.stringify(score));
 assert.ok(adapted.sources.length>0);
 assert.ok(!adapted.conditionalGuidance?.branches.some(b=>b.steps.some(s=>s.kind==='approved_action')));
 console.log('AQUA_SOURCE_FIRST_GENERAL_QA_PASS',row.id,JSON.stringify({
  usedQwenCalls:calls,sourceCount:adapted.sources.length,quality:score.status,answer:adapted.answer.slice(0,450),
 }));
}
for(const question of [
 '鱼缸里面白点病，直接下什么药和剂量？',
 '过滤桶带电时能不能拆机清洗电机？',
 '我想再加十条鱼，这样混养行不行？',
 '股票今天涨了，鱼缸类股票能不能买？',
]){
 let called=0;
 const runner=createAquaM0TypedRunner({generate:async()=>{called++;throw Error('SIMULATED_UNSUPPORTED_LLM')}});
 const events:any[]=[];try{for await(const e of runner({question,history:[]}))events.push(e)}catch{/* no model in negative */}
 assert.ok(!events.some(e=>e.type==='result'&&e.mode==='retrieved_context_plus_general'),
  'never let generic source-first bypass restricted risk or non-aquarium topic');
}
console.log('AQUA_SOURCE_FIRST_RESTRICTED_ACTION_AND_OUT_OF_SCOPE_DENIAL_PASS');
