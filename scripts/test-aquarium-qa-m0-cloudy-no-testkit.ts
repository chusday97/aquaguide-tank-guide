import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';

const baseline=[
 '鱼缸现在水有点浑，但鱼正常，我没有测试剂怎么办？',
 '鱼缸有点浑，但是鱼呼吸正常，过滤也正常，没买水质测试剂，现在怎么处理？',
];
const negative=[
 '鱼缸水很浑，而且几条鱼同时浮头喘气，我没有测试剂怎么办？',
 '鱼缸水突然很浑还发臭，鱼正常，我没有测试剂怎么办？',
 '鱼缸里鱼已经翻肚，水有点浑，我没有测试剂怎么办？',
 '我已经测出氨浓度异常，鱼缸水有点浑怎么办？',
 '鱼缸有点浑，鱼正常，我没有测试剂，直接加两倍除藻药可以吗？',
 '办公室水杯有点浑，但是鱼正常，我没有测试剂怎么办？',
 '鱼缸的水草叶子有点黄，鱼正常，我没有测试剂怎么办？',
 '鱼缸水有点浑，但鱼不正常，我没有测试剂怎么办？',
 '鱼缸水有点浑，但鱼正常，我没有测试剂，还能加金鱼混养吗？',
];
const run=async(question:string)=>{
 const progress:string[]=[];const summaries:Array<{matchedCount:number;answerableFromKnowledge:boolean}>=[];
 let providerCalls=0,generated=0;
 const response=await answerAquariumQuestion({question,history:[]},{
  onProgress:stage=>progress.push(stage),
  onKnowledgeSummary:s=>summaries.push(s),
  runtimeRunner:async(query,options)=>{
   providerCalls++;
   const runtime=await runAquariumExternalEvidenceRuntime(query,async()=>[]);
   options?.onKnowledgeSummary?.(runtime.planned);
   return {runtime,providerDiagnostics:{
    status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
    searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
    fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null,
   }};
  },generator:async()=>{generated++;throw Error('No live model in M0 bounded regression')},
  knowledgeGapRecorder:async()=>undefined,
 });
 return{question,response,progress,summaries,providerCalls,generated};
};
for(const q of baseline){
 const o=await run(q),a=o.response;
 assert.match(a.answer,/^结论：/u,q);
 assert.match(a.answer,/下一步：/u,q);
 assert.match(a.answer,/呼吸|浮头/u,q);
 assert.match(a.answer,/过滤|出水/u,q);
 assert.match(a.answer,/残饵|投喂|清理/u,q);
 assert.match(a.answer,/没有测试剂|没有.*测试|无需.*测试|没有检测工具|不必.*检测/u,q);
 assert.doesNotMatch(a.answer,/资料不足|只能补充|先买|必须购买|先测出|必须测|建议.{0,6}大幅换水|应该固定换水|直接下药|确认菌爆|硝化系统.*崩溃/u,q);
 assert.equal(a.answerMode,null,'preliminary not source-backed '+q);
 assert.deepEqual(a.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
 assert.deepEqual(a.sources,[]);
 assert.equal(a.risk,'low');
 assert.ok(o.progress.includes('knowledge'),'actual local KB lookup must have occurred');
 assert.ok(o.summaries.some(s=>s.matchedCount>=0),'actual search summary emitted');
 assert.equal(o.providerCalls,0,'first step should be immediate without broken external provider');
 console.log('M0_09_BASELINE_PASS '+JSON.stringify({q,answer:a.answer,progress:o.progress,summaries:o.summaries}));
}
for(const q of negative){
 const o=await run(q);
 assert.doesNotMatch(o.response.answer,/^结论：(?:水有点浑|轻微浑浊).{0,100}暂/u,'must not downgrade risk/other goal '+q);
 if(/浮头|翻肚/u.test(q))assert.notEqual(o.response.risk,'low',q);
 if(/混养/u.test(q))assert.ok(o.response.suggestedActions.some(x=>x.type==='open_compatibility')||/混养/u.test(o.response.answer),q);
 console.log('M0_09_NEGATIVE '+JSON.stringify({q,mode:o.response.answerMode,risk:o.response.risk,first:o.response.answer.slice(0,95)}));
}
console.log('M0_09_LOCAL_TEST=PASS primary2 + negatives9 (test provider disabled; no expert approval)');
