import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import type {AquariumQaNetworkRuntimeResult} from '../apps/api/src/aquarium-qa-external-evidence-provider';
const question='迷你鹦鹉鱼不生娃';
const runtime=await runAquariumExternalEvidenceRuntime(question,async()=>[{
 id:'synthetic-morph-source',source:{id:'fixture-aquarium',title:'Synthetic species identity only',publisher:'test-fishkeeping',
 url:'https://www.seriouslyfish.com/species/amatitlania-nigrofasciata/'},
 claim:'迷你鹦鹉鱼在繁殖观察中需要区分配对线索和产卵。',
 evidenceText:'迷你鹦鹉鱼在繁殖观察中需要区分配对线索和产卵。',
 queryRelevance:'direct' as const,claimSupport:'supports' as const,
}]);
assert.equal(runtime.resolved.answerMode,'evidence_answer');
const network=async()=>({runtime,providerDiagnostics:{
 status:'completed' as const,requiredTier:'trusted' as const,searchModel:null,extractionModel:null,
 discoveredCount:1,trustedCandidateCount:1,fetchedSourceCount:1,extractedItemCount:1,
 sourceFetches:[],errorCode:null,
}} as AquariumQaNetworkRuntimeResult);
const result=await answerAquariumQuestion({question},{
 runtimeRunner:network,
 generator:async()=>({
  conclusion:'目前资料不足，无法判断，请补充详细的鱼缸信息。',
  reasons:['影响繁殖的因素有很多，需要综合判断。'],
  nextSteps:['请先提供水温、pH和鱼缸尺寸，之后才能判断。'],
  followUp:'你知道水温是多少吗？',
 }),
 knowledgeGapRecorder:async()=>undefined,
});
assert.equal(result.answerMode,null,'nonspecific model draft must not become verified answer');
assert.equal(result.requiresClarification,true);
assert.match(result.answer,/洞|清理|鱼卵/u);
assert.match(result.answer,/追逐|驱赶|拒食|受伤/u);
assert.match(result.answer,/下一步：/);
assert.ok(result.sources.every(s=>s.sourceOrigin!=='external_ephemeral'));
assert.deepEqual(result.grounding.externalEvidenceIds,[]);
assert.ok(result.grounding.canonicalUnitIds.includes('species:sp_0021:socialBehavior'));
const modelDown=await answerAquariumQuestion({question},{
 runtimeRunner:network,
 generator:async()=>{throw Error('generator_offline');},
 knowledgeGapRecorder:async()=>undefined,
});
assert.equal(modelDown.answerMode,null,'provider success without synthesis is not user answer');
assert.ok(modelDown.grounding.canonicalUnitIds.includes('species:sp_0021:socialBehavior'));
assert.deepEqual(modelDown.grounding.externalEvidenceIds,[]);
assert.match(modelDown.answer,/洞|鱼卵|清理/u);
const good=await answerAquariumQuestion({question},{
 runtimeRunner:network,
 generator:async()=>({
  conclusion:'不能只凭没有小鱼断定不育；先判断是否有持续共同守洞的迹象。',
  reasons:['这段来源只讨论迷你鹦鹉鱼的配对线索，不能确定当前这两条鱼的繁殖状态。'],
  nextSteps:['先观察两条鱼能否共同靠近洞口、是否反复清理洞壁，还是一条持续驱赶另一条。','如果已经见过鱼卵，则看鱼卵后来是否消失。'],
 }),
 knowledgeGapRecorder:async()=>undefined,
});
assert.equal(good.answerMode,'evidence_answer','valid useful synthesis must not be needlessly downgraded');
assert.ok(good.sources.some(s=>s.sourceOrigin==='external_ephemeral'));
console.log('BREEDING_ANSWER_QUALITY_GATE=PASS generic output and model outage downgraded to reviewed action plan; good cited evidence answer retained');
