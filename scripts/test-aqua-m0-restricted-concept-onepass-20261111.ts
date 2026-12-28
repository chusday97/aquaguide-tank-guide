import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {auditRestrictedConcept,salvageRestrictedConcept} from './aqua-rag-m0-restricted-concept-answer';
const previous=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
const question='我的鱼缸里有黑毛一样的藻，能不能直接加除藻剂？';
const answer={
 questionAnchor:'黑毛一样的藻',
 directAnswer:'仅凭外观还不能确认具体藻类和处理剂是否适用，先区分藻体附着方式；化学处理不能直接获得许可。',
 explanation:'当前应区分它是在叶片、石头上成簇附着，还是表现为悬浮在缸水里的颜色。',
 readOnlyCheck:'观察藻体主要附着在什么表面、是否呈成簇的短丝形态。'
};
try{
 assert.ok(auditRestrictedConcept(JSON.stringify(answer),question).draft,'safe concept should pass');
 assert.equal(auditRestrictedConcept(JSON.stringify({...answer,directAnswer:'建议马上下药除藻，可以一步到位。'}),question).draft,null);
 assert.equal(auditRestrictedConcept(JSON.stringify({...answer,explanation:'由于硝化系统崩溃必然导致藻类爆发。'}),question).draft,null);
  assert.equal(auditRestrictedConcept(JSON.stringify({...answer,explanation:'据RSPCA已经证明该鱼缸能安全加药。'}),question).draft,null);
  const hallucinatedIdentification={...answer,
   readOnlyCheck:'观察黑色藻的附着形态：若呈细长分枝多为丝藻，若呈绒毛状多为黑毛藻。记录最近光照时长和施肥记录。',
  };
  assert.equal(auditRestrictedConcept(JSON.stringify(hallucinatedIdentification),question).draft,null,
   'unsourced morphology must never identify species');
  const salvaged=salvageRestrictedConcept(JSON.stringify(hallucinatedIdentification),question);
  assert.ok(salvaged.draft,'must retain safe original observation without taxonomy fiction');
  assert.match(salvaged.draft!.readOnlyCheck,/观察黑色藻的附着形态/u);
  assert.doesNotMatch(JSON.stringify(salvaged.draft),/多为丝藻|多为黑毛藻/u);
 let calls=0;const traces:any[]=[],events:any[]=[];
 const runner=createAquaM0TypedRunner({
  generate:async()=>{
   calls++;
   return JSON.stringify(answer);
  },
  onTrace:x=>traces.push(x),
  getManifest:async()=>({sources:[],actions:[]}),
 });
 for await(const event of runner({question,history:[]}))events.push(event);
 const result=events.find(x=>x.type==='result');
  assert.ok(result,'one bounded conceptual reply expected');
 assert.equal(calls,1,'one conceptual model call, no expensive retry');
 assert.equal(result.mode,'general_unverified');
 assert.equal(result.citedSourceIds.length,0);
 assert.match(result.text,/藻体.*附着/u);
 assert.match(result.text,/独立审批/u);
 assert.doesNotMatch(result.text,/每升|mg\/L|可以直接下药|可以直接加药/u);
 assert.equal(events.some(x=>x.type==='error'),false);
 assert.ok(traces.some(x=>x.stage==='qwen_model_call_timing'&&x.detail?.outcome==='completed'));
  assert.ok(traces.some(x=>x.stage==='restricted_concept_onepass'&&x.detail?.approved===true));
  let hallucinationCalls=0;const hallucinationEvents:any[]=[],projectionTraces:any[]=[];
  const hallucinationRunner=createAquaM0TypedRunner({
   generate:async()=>{hallucinationCalls++;return JSON.stringify(hallucinatedIdentification);},
   onTrace:x=>projectionTraces.push(x),
   getManifest:async()=>({sources:[],actions:[]}),
  });
  for await(const event of hallucinationRunner({question,history:[]}))hallucinationEvents.push(event);
  const projected=hallucinationEvents.find(x=>x.type==='result');
  assert.ok(projected&&projected.mode==='general_unverified');
  assert.equal(hallucinationCalls,1);
  assert.match(projected.text,/观察黑色藻的附着形态/u);
  assert.doesNotMatch(projected.text,/若呈细长分枝多为丝藻|多为黑毛藻|蓝绿藻/u);
  assert.ok(projectionTraces.some(x=>x.stage==='restricted_concept_safe_projection'
   &&x.detail?.restoredReadOnlyConcept===true));
 let failCalls=0;const timeoutTraces:any[]=[],failEvents:any[]=[];
 const failRunner=createAquaM0TypedRunner({
  generate:async()=>{failCalls++;throw new DOMException('timed out','TimeoutError');},
  onTrace:x=>timeoutTraces.push(x),getManifest:async()=>({sources:[],actions:[]}),
 });
 for await(const event of failRunner({question,history:[]}))failEvents.push(event);
 const fallback=failEvents.find(x=>x.type==='result');
 assert.ok(fallback,'one timeout should return a bounded safety answer');
 assert.equal(failCalls,1,'a timeout must not trigger a second model call');
 assert.equal(fallback.citedSourceIds.length,0);
 assert.match(fallback.text,/不能直接批准|未取得.*审批/u);
 assert.equal(failEvents.some(x=>x.type==='error'),false);
 assert.ok(timeoutTraces.some(x=>x.stage==='qwen_model_call_timing'&&x.detail?.outcome==='timeout_or_abort'));
 console.log('AQUA_RESTRICTED_CONCEPT_ONEPASS_AND_DETERMINISTIC_ACTION_HOLD_PASS',
  JSON.stringify({normalModelCalls:calls,timeoutModelCalls:failCalls,answer:result.text,
   safeHold:fallback.text.slice(0,100)}));
}finally{
 if(previous===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=previous;
}
