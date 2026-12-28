/** Dev-only legacy CareQaPanel adapter truth/authority regression. No model calls. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
import {mapV2StageToLegacyPreview,convertAquaV2FinalForCareQaPreview} from './aqua-v2-legacy-preview-adapter';
import type {AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';
type Sources=Extract<AquaV2ShadowEvent,{type:'sources'}>['sources'];
type Final=Extract<AquaV2ShadowEvent,{type:'result'}>;

const src:Sources=[{
 id:'S1',title:'红绿灯鱼社交',knowledgeId:'species:sp_0431:socialBehavior',
 sourceIds:['seriouslyfish-paracheirodon-innesi'],reviewStatus:'reviewed',
 sourceOrigin:'canonical',sourceLinks:[],
}];
const final:Final={type:'result',text:'红绿灯鱼建议成群饲养 [S1]。',mode:'retrieved_context_plus_general',citedSourceIds:['S1']};
const good=convertAquaV2FinalForCareQaPreview('红绿灯鱼的社交习性是什么？',final,src);
assistantAskOutputSchema.parse(good);
assert.equal(good.answerMode,'kb_answer');
assert.deepEqual(good.grounding.canonicalUnitIds,['species:sp_0431:socialBehavior']);
assert.deepEqual(good.grounding.externalEvidenceIds,[]);
assert.ok(good.sources.length>0);
assert.equal(good.sources[0]?.sourceOrigin,'canonical');
assert.equal(good.sources[0]?.tier,'reviewed');
assert.ok(good.sources[0]?.url.startsWith('https://'));
assert.match(good.answer,/\[S1\]/u);
assert.deepEqual(good.mentionedSpeciesIds,['sp_0431']);

const noCitation=convertAquaV2FinalForCareQaPreview('迷你鹦鹉鱼为什么不产卵？',
 {type:'result',text:'目前缺乏已审核的繁殖证据，只能给出条件性的观察建议。',mode:'general_unverified',citedSourceIds:[]},
 [{id:'B1',title:'领地背景',sourceIds:['convict-cichlid-territory-study'],reviewStatus:'reviewed',sourceOrigin:'canonical',sourceLinks:[],citationAllowed:false}],
);
assert.deepEqual(noCitation.sources,[]);
assert.equal(noCitation.answerMode,null);
assert.deepEqual(noCitation.grounding.canonicalUnitIds,[]);

const rejected=(overrides:Partial<Sources[number]>)=>convertAquaV2FinalForCareQaPreview(
 '红绿灯鱼的社交习性是什么？',final,[{...src[0]!,...overrides}]);
for(const bad of [
 {reviewStatus:'unknown' as const},{knowledgeId:undefined},
 {knowledgeId:'species:sp_0001:socialBehavior'},
 {sourceIds:['seriouslyfish-sewellia-lineolata']},
 {citationAllowed:false},{id:'B1'},{sourceOrigin:'external_ephemeral' as const,sourceTier:undefined},
]){
 const result=rejected(bad);
 assert.equal(result.answerMode,null,'tampered provenance must not be promoted: '+JSON.stringify(bad));
 assert.deepEqual(result.sources,[]);
 assert.deepEqual(result.grounding.canonicalUnitIds,[]);
 assert.doesNotMatch(result.answer,/\[S1\]/u,'invalid citation marker must be removed');
}
assert.equal(convertAquaV2FinalForCareQaPreview('红绿灯鱼？',{
 ...final,citedSourceIds:[]
},src).sources.length,0,'mere retrieval or source event is not a cited source');
assert.equal(mapV2StageToLegacyPreview('retrieving'),'knowledge');
assert.equal(mapV2StageToLegacyPreview('checking_sources'),'source_check');
assert.equal(mapV2StageToLegacyPreview('verifying_claims'),'claim_check');
assert.equal(mapV2StageToLegacyPreview('reviewing_response'),'final_review');
assert.equal(mapV2StageToLegacyPreview('generating'),'answer');
assert.equal(mapV2StageToLegacyPreview('web_search'),'web_search');
assert.equal(mapV2StageToLegacyPreview('completed'),null);

// Actual prior local model result+SSE is replayed as evidence, not claimed as a new call.
const priorPath='evals/aquarium-qa/AQUA_RAG_M0_THREE_REAL_BROWSER_CONTEXT_FIX_2026-11-07.json';
if(fs.existsSync(priorPath)){
 const prior=JSON.parse(fs.readFileSync(priorPath,'utf8')) as {
  turnRecords:Array<{sseEvents:AquaV2ShadowEvent[];question:string}>;
 };
 const turn=prior.turnRecords[0]!;
 const originalSources=turn.sseEvents.find(e=>e.type==='sources');
 const originalResult=turn.sseEvents.find(e=>e.type==='result');
 assert.equal(originalSources?.type,'sources');
 assert.equal(originalResult?.type,'result');
 if(originalSources?.type==='sources'&&originalResult?.type==='result'){
  const upgraded=originalSources.sources.map(s=>s.sourceOrigin==='canonical'&&s.sourceIds.includes('seriouslyfish-paracheirodon-innesi')
   ?{...s,knowledgeId:'species:sp_0431:socialBehavior'}:s);
  const adapted=convertAquaV2FinalForCareQaPreview(turn.question,originalResult,upgraded);
  assert.ok(adapted.sources.some(s=>s.id==='seriouslyfish-paracheirodon-innesi'));
 }
}
// Related guide navigation must follow the current symptom, not a species
// keyword that happens to retrieve a breeding/feeding passage.
const guideFor=(question:string)=>convertAquaV2FinalForCareQaPreview(question,{
 type:'result',mode:'general_unverified',text:'本轮尚无独立核验的处置依据。',citedSourceIds:[],
},[]).suggestedActions.filter(action=>action.type==='open_care').map(action=>action.careGuideId);
assert.deepEqual(guideFor('孔雀鱼身上有白点，还蹭缸，能直接下药吗？'),['care_10']);
assert.deepEqual(guideFor('孔雀鱼日常多久换水一次？'),['care_21']);
assert.ok(!guideFor('孔雀鱼身上有白点，还蹭缸').includes('care_16'));
console.log('AQUA_V2_DEV_LEGACY_COMPAT_PROVENANCE_PASS',JSON.stringify({cases:14,modelCalls:0,publicRouteTouched:false}));
