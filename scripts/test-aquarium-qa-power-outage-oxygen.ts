import assert from 'node:assert/strict';
import {runAquariumKeywordBaseline} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {careGuideVersionManifest} from '../src/data/careGuideVersionManifest.generated';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';

const ask=(question:string,generator:()=>Promise<{conclusion:string;reasons:string[];nextSteps:string[]}>=async()=>{throw Error('offline model');})=>
  answerAquariumQuestion({question},{
    runtimeRunner:async q=>{
      const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[]);
      return {runtime,providerDiagnostics:{
        status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
        searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
        fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null,
      }};
    },
    generator,knowledgeGapRecorder:async()=>undefined,
  });

// RED baseline: the Care05 outage source really exists but ranked too low.
// After repair, answer the observed *aeration device outage* specifically,
// without extrapolating to overnight-stagnant filter safety or medication.
for(const q of ['停电后增氧泵不转','鱼缸断电后气泵没反应怎么办']){
  const r=runAquariumKeywordBaseline(q);
  assert.equal(r.route.domainDecision,'aquarium',q);
  assert.equal(r.canonicalHit,true,q+' must retrieve existing Care05 before web');
  for(const id of ['care:care_05:immediate:2','care:care_05:next:1']){
    const hit=r.results.find(x=>x.unit.id===id);
    assert.ok(hit&&hit.score>=10,id+' must survive answer context');
    assert.equal(hit.unit.metadata.careGuideTextSha256,careGuideVersionManifest.care_05.textSha256);
    assert.equal(hit.unit.metadata.authorityUse,'direct_answer');
    assert.equal(hit.unit.metadata.executionStatus,'executable');
  }
  const a=await ask(q);
  assert.equal(a.answerMode,'kb_answer',q);
  assert.ok(a.grounding.canonicalUnitIds.includes('care:care_05:immediate:2'),q);
  assert.ok(a.grounding.canonicalUnitIds.includes('care:care_05:next:1'),q);
  assert.match(a.answer,/结论：[^\n]*(?:供氧|气泵)/u,q);
  assert.match(a.answer,/下一步：[\s\S]*(?:恢复供氧|恢复必要供氧|安全备用电源)/u,q);
  assert.match(a.answer,/呼吸|浮头/u,q+' check fish first');
  assert.doesNotMatch(a.answer,/确定缺氧|一定缺氧|直接往缸里倒热水|大洗滤材|必然中毒|按固定比例换水/u,q);
  assert.ok(a.suggestedActions.some(x=>x.type==='open_care'&&x.careGuideId==='care_05'),q);
  assert.equal(a.sources.filter(x=>x.sourceOrigin==='external_ephemeral').length,0,q);
}
// Distinct risks/questions: no fabricated answer that stagnant overnight filter
// is automatically safe to restart; no change to high-risk gasping priority.
const overnight=await ask('断电一整晚后过滤还可以直接开吗');
assert.notEqual(overnight.answerMode,'kb_answer','Care05 cannot certify overnight restart safety');
assert.doesNotMatch(overnight.answer,/直接开就行|肯定可以直接|绝对安全/u);
const urgent=await ask('鱼一直在水面张嘴喘气');
assert.equal(urgent.risk,'high');
assert.doesNotMatch(urgent.answer,/只要恢复供电就不用观察/u);
assert.equal((await ask('办公室停电后咖啡机水泵不转')).answerMode,'out_of_scope');
// Existing model output is not replaced by the outage/offline fallback composer.
const generated=await ask('停电后增氧泵不转',async()=>({conclusion:'已核验生成器测试结论',reasons:['测试来源'],nextSteps:['测试操作']}));
assert.match(generated.answer,/已核验生成器测试结论/u);
console.log('QA_POWER_OUTAGE_OXYGEN=PASS two source-gated cases + overnight/gasping/domain/model controls');
