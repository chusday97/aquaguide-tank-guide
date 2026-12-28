import assert from 'node:assert/strict';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {AQUARIUM_WHITE_WORM_GLASS_FAQ_URL as sourceUrl} from '../src/modules/knowledge/retrieval/aquarium-white-worm-reference-scope';

// Actual live 2026-11-01 discrepancy: the SAME original Sera page was
// sometimes promoted to a direct answer to "will my snails be harmed",
// although the extracted sentence described a class of worms, not snails.
const snailQuestion='缸壁上有些白色细线会随水流摆动，我发现还有小白虫，缸里的螺会有危险吗？';
const bettaQuestion='还没放斗鱼的淡水缸玻璃上有白色小虫在爬，放斗鱼前需要处理吗？';
const item=(quote:string,claim:string)=>({
  id:'original-sera-quote',
  source:{id:'sera-faq',title:'White worms in the aquarium',publisher:'sera',url:sourceUrl},
  claim,evidenceText:quote,queryRelevance:'direct' as const,claimSupport:'supports' as const,
});
const variants=[
  item('These worms are completely harmless, trying to combat them would cause more harm than benefit.',
       'These white worms are completely harmless for existing aquarium snails.'),
  item('Creeping worms that dwell only on glass panes, leaves etc. are usually Turbellaria, the best known subgroup of which are Planaria.',
       'The organisms on glass have different shapes.'),
];
for(let i=0;i<variants.length;i++){
 const fake=variants[i];
 const runtime=await runAquariumExternalEvidenceRuntime(snailQuestion,async()=>[fake]);
 assert.equal(runtime.planned.externalRetrievalPolicy,'trusted');
 assert.equal(runtime.candidates.length,1,'keep the inspected source as reviewable context');
 assert.equal(runtime.candidates[0].queryRelevance,'partial','snail safety is not established by worm-only quote');
 assert.equal(runtime.candidates[0].claimSupport,'context_only');
 assert.equal(runtime.diagnostics.contextOnlyCount,1);
 assert.equal(runtime.evidence.length,0,'an unrelated harmlessness sentence is not an individual snail safety citation');
 assert.equal(runtime.resolved.answerMode,null);
 const reply=await answerAquariumQuestion({question:snailQuestion},{
  runtimeRunner:async()=>({runtime,providerDiagnostics:{
   status:'completed',requiredTier:'trusted',searchModel:null,extractionModel:null,
   discoveredCount:1,trustedCandidateCount:1,fetchedSourceCount:1,extractedItemCount:1,
   sourceFetches:[],errorCode:null,
  }}),
  generator:async()=>{throw Error('no unsupported source synthesis allowed')},
  knowledgeGapRecorder:async()=>undefined,
 });
 assert.equal(reply.answerMode,null);
 assert.deepEqual(reply.sources,[]);
 assert.match(reply.answer,/^结论：[^\n]*螺[^\n]*(?:影响|危害|危险|无害)/u);
 assert.match(reply.answer,/下一步：[\s\S]*螺[^\n]*(?:爬行|取食)/u);
 assert.doesNotMatch(reply.answer,/准备放斗鱼|(?:肯定安全|确认无害|一定无害|必须全缸下药)/u);
 console.log('QA_SNAIL_SOURCE_CONTEXT_ONLY_PASS',i);
}
const ordinary=await runAquariumExternalEvidenceRuntime(bettaQuestion,async()=>[
 variants[1]
]);
assert.equal(ordinary.evidence.length,1,'a glass-worm morphology question may still use the exact original source');
assert.equal(ordinary.resolved.answerMode,'evidence_answer');
console.log('QA_SNAIL_CITATION_GATE_PASS two original quote variants, useful no-citation answer, normal morphology control');
