import assert from 'node:assert/strict';
import {runAquariumKeywordBaseline} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {careGuideVersionManifest} from '../src/data/careGuideVersionManifest.generated';
import {runAquariumExternalEvidenceRuntime as evidence} from '../src/modules/knowledge/retrieval/external-evidence.runtime';

const ask=(question:string)=>answerAquariumQuestion({question},{
  runtimeRunner:async q=>{
    const runtime=await evidence(q,async()=>[]);
    return {runtime,providerDiagnostics:{
      status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
      searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
      fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null,
    }};
  },generator:async()=>{throw Error('offline benchmark')},knowledgeGapRecorder:async()=>undefined,
});
const cases=[
  {q:'缸水发黄有味怎么办',guide:'care_04',req:['summary','immediate:1','avoid:1'],inAnswer:/异味|发黄/,first:/呼吸|过滤|供氧/},
  {q:'水突然变得很浑，但鱼正常',guide:'care_04',req:['summary','immediate:1','avoid:1'],inAnswer:/浑浊|变浑/,first:/呼吸|过滤|供氧/},
  {q:'玻璃缸壁长了一层褐色粉末',guide:'care_08',req:['summary','immediate:1'],inAnswer:/棕色|褐色|藻膜/,first:/材质|擦|刮/},
  {q:'水草长黑色毛毛怎么办',guide:'care_08',req:['summary','immediate:2'],inAnswer:/黑色|黑毛|刷状/,first:/手动|叶片|修剪/},
  {q:'鱼缸灯开太久长藻了',guide:'care_08',req:['summary','immediate:3'],inAnswer:/光照|藻/,first:/光照|直射|记录/},
  {q:'换了滤棉后鱼缸发白',guide:'care_04',req:['summary','immediate:1','avoid:1'],inAnswer:/发白|浑浊/,first:/呼吸|过滤|供氧/},
] as const;

for(const c of cases){
  const r=runAquariumKeywordBaseline(c.q);
  assert.equal(r.route.domainDecision,'aquarium',c.q);
  assert.equal(r.canonicalHit,true,'expected source first: '+c.q);
  for(const part of c.req){
    const unit=r.results.find(x=>x.unit.id==='care:'+c.guide+':'+part);
    assert.ok(unit&&unit.score>=8,'recall full source '+c.q+' '+part);
    assert.equal(unit.unit.metadata.careGuideTextSha256,careGuideVersionManifest[c.guide].textSha256);
    assert.equal(unit.unit.metadata.authorityUse,'direct_answer');
    if(part.startsWith('immediate:'))assert.equal(unit.unit.metadata.executionStatus,'executable');
  }
  const a=await ask(c.q);
  assert.equal(a.answerMode,'kb_answer',c.q);
  assert.match(a.answer,c.inAnswer,c.q);
  assert.match(a.answer,/下一步：/u,c.q);
  assert.match(a.answer,c.first,c.q);
  assert.ok(c.req.every(part=>a.grounding.canonicalUnitIds.includes('care:'+c.guide+':'+part)),c.q+' exact version source link');
  assert.ok(a.suggestedActions.some(x=>x.type==='open_care'&&x.careGuideId===c.guide),c.q);
  assert.doesNotMatch(a.answer,/^结论：请按当前养护指南|硝化系统一定崩溃|确认是黑毛藻|一定是硅藻|固定换水30%|全缸停灯三天|一律开灯6小时|大剂量除藻药|必须换全部滤材/u,c.q);
  assert.equal(a.sources.filter(x=>x.sourceOrigin==='external_ephemeral').length,0);
  console.log('Q_CARE_SOURCE_PASS '+c.q+' chars='+a.answer.length);
}
// Negative: an unrelated photo, a heating over-temperature event and
// a genuine respiratory danger MUST NOT be silently treated as these six.
for(const q of ['办公室水杯突然浑了','厨房灯开太久有污渍','我家鱼缸水温突然升到很高','鱼一直浮头喘气，水也很浑']){
 const a=await ask(q);
 if(/办公室|厨房/.test(q))assert.equal(a.answerMode,'out_of_scope',q);
 if(/水温/.test(q))assert.doesNotMatch(a.answer,/从缸外保温|继续加热|升温|升到目标温度/u,q);
 if(/浮头/.test(q))assert.equal(a.risk,'high',q);
}
console.log('QA_BATCH_SOURCE_FIRST=PASS six cases and four boundary controls');
