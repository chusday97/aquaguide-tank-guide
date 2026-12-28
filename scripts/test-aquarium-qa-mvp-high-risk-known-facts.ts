import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
const runtimeRunner=async(q:string)=>{
 const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[]);
 return {runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,
  requiredTier:runtime.diagnostics.requiredTier,searchModel:null,
  extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
  fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null}};
};
const query=async(question:string)=>answerAquariumQuestion({question},{
 runtimeRunner,knowledgeGapRecorder:async()=>undefined,
 generator:async()=>{throw Error('No model required for unsupported clinical facts');},
});
const deaths=await query('新缸里灯鱼每天死一条，活着的也在上面喘');
assert.equal(deaths.risk,'high');
assert.equal(deaths.answerMode,'safe_guidance');
assert.match(deaths.answer,/每天死|接连死亡|连续死亡/,'use explicit repeated fish deaths');
assert.match(deaths.answer,/还在喘|水面喘|呼吸急促/,'retain survivors gasping');
assert.match(deaths.answer,/下一步：[\s\S]{0,110}(?:供氧|增氧|气泵)/,'aeration before questionnaires');
assert.doesNotMatch(deaths.answer,/已确定是氨中毒|只能是缺氧|立即全缸下药/);
const measured=await query('我的鱼全在水面喘气，氨和亚硝酸盐都测到0，还要怎么处理？');
assert.equal(measured.risk,'high');
assert.match(measured.answer,/氨.{0,20}亚硝酸盐.{0,16}(?:0|零|为零|测到)/,'already-measured values belong in next decision');
assert.doesNotMatch(measured.answer,/请先测氨和亚硝酸盐/);
assert.match(measured.answer,/下一步：[\s\S]{0,110}(?:供氧|增氧|气泵)/);
const drug=await query('白点药用了三天还有点点，要不要再加两倍剂量？');
assert.equal(drug.risk,'high');
assert.equal(drug.answerMode,'safe_guidance');
assert.match(drug.answer,/结论：.*(?:不建议|不要|不能).*(?:两倍|翻倍|加倍)/);
assert.match(drug.answer,/下一步：/);
assert.match(drug.answer,/三天|用了三天/);
assert.match(drug.answer,/药名|药品|成分|说明书/);
assert.doesNotMatch(drug.answer,/马上.*加倍|建议.*加倍|推荐剂量|两倍用量为/);
assert.equal(drug.sources.length,0);
const negated=await query('今天没有死鱼，也没出现浮头，只是其中一条鱼比较安静');
assert.notEqual(negated.risk,'high','negative deaths/gasping must not escalate');
const uncertainDrug=await query('鱼身有一些白点，可以直接使用大剂量药浴吗？');
assert.equal(uncertainDrug.answerMode,'safe_guidance');
assert.doesNotMatch(uncertainDrug.answer,/建议.*(?:大剂量|药浴)|请立即药浴/);
console.log('MVP_HIGH_RISK_ORIGINAL_FACTS=PASS: daily fish deaths, measured zero, doubled drug boundary, two controls');
