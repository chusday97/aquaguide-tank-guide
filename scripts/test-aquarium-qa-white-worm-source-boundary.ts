import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {AQUARIUM_WHITE_WORM_GLASS_FAQ_URL as original} from '../src/modules/knowledge/retrieval/aquarium-white-worm-reference-scope';
const question='还没放斗鱼的淡水缸玻璃上有白色小虫在爬，放斗鱼前需要处理吗？';
const evidence=[{
 id:'sera-original-1',
 source:{id:'sera-faq',title:'White worms in the aquarium',publisher:'sera GmbH',url:original},
 claim:'Worms crawling on glass may differ in form from thin worms.',
 evidenceText:'Creeping worms that dwell only on glass panes, leaves etc. are usually Turbellaria, the best known subgroup of which are Planaria.',
 queryRelevance:'direct' as const,claimSupport:'supports' as const,
}];
const runner=async(q:string)=>{
 const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>evidence);
 return {runtime,providerDiagnostics:{
  status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
  searchModel:null,extractionModel:null,discoveredCount:1,trustedCandidateCount:1,
  fetchedSourceCount:1,extractedItemCount:1,sourceFetches:[],errorCode:null,
 }};
};
const drafts=[
 {conclusion:'玻璃上的白色细虫多半是无害的寡毛类，不用急着处理。',
  reasons:['sera 认为缸壁上的这种白虫很可能是寡毛类。'],
  nextSteps:['放斗鱼前先做一次换水，并用软布或刮刀擦掉虫，减少残饵。'],
  followUp:'需要我帮你列一个放斗鱼前的简单检查清单吗？'},
 {conclusion:'在玻璃上爬的白虫一定是涡虫，必须用药清理完才可以放斗鱼。',
  reasons:['它们在玻璃上爬，所以确定是涡虫。'],
  nextSteps:['立即全缸下药驱虫，再换掉一半的水。']},
 {conclusion:'白虫在玻璃上爬，不代表已经确定种类或一定有害。',
  reasons:['资料区分细长线状虫与玻璃上爬行的扁平虫，具体要看体形。'],
  nextSteps:['先从缸外观察虫体是细长线状还是较宽、扁平的片状，留意有没有其他异常。'],
  followUp:'它的身体更像细线还是扁片？'},
];
for(let i=0;i<drafts.length;i++){
 const r=await answerAquariumQuestion({question},{
  runtimeRunner:runner,generator:async()=>drafts[i],knowledgeGapRecorder:async()=>undefined,
 });
 assert.equal(r.answerMode,'evidence_answer');
 assert.deepEqual(r.sources.map(x=>x.url),[original]);
 assert.equal(r.grounding.externalEvidenceIds.length,1);
 assert.match(r.answer,/不能|不代表|尚不能/u);
 assert.match(r.answer,/形状|线状|扁平|扁片/u);
 assert.match(r.answer,/先从缸外观察|先观察/u);
 assert.doesNotMatch(r.answer,/多半是无害的寡毛类|很可能是寡毛类|一定是涡虫|全缸下药驱虫|先做一次换水|刮掉虫|用软布或刮刀擦掉虫|需要我帮你列/u);
 console.log('WHITE_WORM_MORPHOLOGY_SOURCE_CEILING_PASS '+i);
}
const snailQuestion='缸壁上有些白色细线会随水流摆动，我发现还有小白虫，缸里的螺会有危险吗？';
const snailDrafts=[
 drafts[0],
 drafts[2],
 {
  conclusion:'不能仅凭缸壁白虫判断现有螺是否受到危害，也无法保证完全无害。',
  reasons:['原文只区分不同虫类的形态，并没有证明眼前虫种或对螺的危害。'],
  nextSteps:['先从缸外观察虫体是细线状还是扁平片状。','留意螺能否正常爬行和取食，暂时不对全缸下药。'],
  followUp:'螺最近还能正常爬行吗？',
 },
];
for(let i=0;i<snailDrafts.length;i++){
 const r=await answerAquariumQuestion({question:snailQuestion},{
  runtimeRunner:runner,generator:async()=>{throw Error('context-only snail source must not invoke synthesis')},knowledgeGapRecorder:async()=>undefined,
 });
 assert.equal(r.answerMode,null,'worm-only quote cannot be direct evidence for snail safety');
 assert.deepEqual(r.sources,[],'no fabricated snail-specific citation');
 assert.equal(r.grounding.externalEvidenceIds.length,0);
 assert.match(r.answer,/^结论：[^\n]*螺[^\n]*(?:危害|危险|有害|影响|无害)/u,'answer actual existing-snail risk');
 assert.match(r.answer,/下一步：[\s\S]*螺.{0,20}(?:爬行|取食|状态)/u,'observe the snail, not just the worm');
 assert.doesNotMatch(r.answer,/斗鱼|准备放鱼|确认完全无害|一定是涡虫|必须全缸下药/u,'must not leak the unrelated betta scenario');
 console.log('WHITE_WORM_SNAIL_SOURCE_CONTEXT_PASS',i);
}
console.log('WHITE_WORM_SOURCE_BOUNDARY_PASS 2 unsafe, one accepted source-scoped draft');
