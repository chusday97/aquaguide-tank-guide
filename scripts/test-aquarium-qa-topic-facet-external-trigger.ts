import assert from 'node:assert/strict';
import {planAquariumQaAnswerMode} from '../src/modules/knowledge/retrieval/answer-mode.runtime';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import type {AquariumQaNetworkRuntimeResult} from '../apps/api/src/aquarium-qa-external-evidence-provider';

const missing=[
 '迷你鹦鹉鱼不生娃',
 '迷你鹦鹉鱼为什么不繁殖',
 '迷你鹦鹉鱼不产卵怎么办',
 '两条迷你鹦鹉鱼共同守罐但没卵',
 '迷你鹦鹉鱼守洞一直没下蛋',
 '迷你鹦鹉鱼为什么没有蛋',
] as const;
for(const q of missing){
 const p=planAquariumQaAnswerMode(q);
 assert.equal(p.canonicalHit,false,q);
 assert.equal(p.status,'external_retrieval_required',q);
 assert.equal(p.answerMode,null,q);
 assert.equal(p.externalRetrievalPolicy,'trusted',q);
 assert.equal(p.shouldRecordKnowledgeGap,true,q);
 assert.ok(p.retrievalResults.some(x=>x.unit.id==='species:sp_0021:socialBehavior'),q);
}
for(const q of ['红绿灯鱼怎么繁殖','孔雀鱼怎么繁殖']){
 const p=planAquariumQaAnswerMode(q);
 assert.equal(p.answerMode,'kb_answer',q);
 assert.equal(p.externalRetrievalPolicy,'none',q);
}
for(const q of ['迷你鹦鹉鱼和金鱼可以混养吗','迷你鹦鹉鱼受伤出血不生娃','帮我写一封离职邮件']){
 const p=planAquariumQaAnswerMode(q);
 assert.notEqual(p.externalRetrievalPolicy,'trusted','no new internet permission for unrelated/urgent/deterministic: '+q);
}
const q='迷你鹦鹉鱼不生娃';
let providerCalls=0;
const runtime = await runAquariumExternalEvidenceRuntime(q,async request=>{
 providerCalls++;
 assert.equal(request.requiredTier,'trusted');
 return [{
  id:'test-reviewed-provenance-only',
  source:{id:'test-src',title:'Synthetic verified page for offline integration test',
   publisher:'Synthetic test fixture',url:'https://www.seriouslyfish.com/species/amatitlania-nigrofasciata/'},
  claim:'A verified source has directly relevant breeding information for the stated exact fish identity.',
  evidenceText:'迷你鹦鹉鱼的繁殖观察应先区分是否出现过鱼卵。这只是离线合成测试原文，不代表已审核的自然界事实。',
  queryRelevance:'direct' as const,claimSupport:'supports' as const,
 }];
});
assert.equal(providerCalls,1);
assert.equal(runtime.resolved.answerMode,'evidence_answer');
assert.equal(runtime.evidence[0]?.authorityUse,'citation_only');
assert.equal(runtime.evidence[0]?.reviewStatus,'unknown');
const typed=(value:typeof runtime)=>({runtime:value,providerDiagnostics:{
 status:'completed' as const,requiredTier:'trusted' as const,searchModel:null,extractionModel:null,
 discoveredCount:1,trustedCandidateCount:1,fetchedSourceCount:1,extractedItemCount:1,
 sourceFetches:[],errorCode:null,
}} as AquariumQaNetworkRuntimeResult);
const result=await answerAquariumQuestion({question:q},{
 runtimeRunner:async()=>typed(runtime),
 generator:async()=>({conclusion:'外部材料有相关线索，但本人工品系的适用性仍需核实。',
 reasons:['检索到可引用的临时外部证据。'],nextSteps:['先观察是否产卵，不要猜测催产操作。']}),
 knowledgeGapRecorder:async()=>undefined,
});
assert.equal(result.answerMode,'evidence_answer');
assert.ok(result.sources.some(x=>x.sourceOrigin==='external_ephemeral'));
assert.ok(result.grounding.externalEvidenceIds.includes('test-reviewed-provenance-only'));
assert.doesNotMatch(result.answer,/一定不育|必须加药/u);

let called=0,gaps=0;
const failedRuntime=await runAquariumExternalEvidenceRuntime(q,async()=>{called++;return []});
assert.equal(called,1);assert.equal(failedRuntime.resolved.answerMode,null);
assert.equal(failedRuntime.resolved.shouldRecordKnowledgeGap,true);
const partial=await answerAquariumQuestion({question:q},{
 runtimeRunner:async()=>typed(failedRuntime),generator:async()=>{throw Error('must not generate without evidence');},
 knowledgeGapRecorder:async()=>{gaps++;},
});
assert.equal(gaps,1);
assert.equal(partial.answerMode,null);
assert.equal(partial.requiresClarification,true);
assert.match(partial.answer,/迷你鹦鹉鱼/u);
assert.match(partial.answer,/追问：/u);
assert.ok(partial.grounding.canonicalUnitIds.includes('species:sp_0021:socialBehavior'));
assert.equal(partial.grounding.externalEvidenceIds.length,0);
assert.doesNotMatch(partial.answer,/来源已证实繁殖原因|一定不育/u);
console.log('QA_FACET_EXTERNAL_TRIGGER=PASS 3 gaps, 2 KB-hit controls, 3 safety controls, one cited evidence success and evidence-insufficient fallback');
