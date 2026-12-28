import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumKeywordBaseline as search} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';
import snapshot from '../src/data/careGuidesMaster34.snapshot.json' with {type:'json'};

const question='新手清洗生化滤材，直接在水龙头下冲几秒可以吗';
const result=search(question);
const retrievedIds=result.results.map(item=>item.unit.id);
assert.ok(retrievedIds.slice(0,6).includes('care:care_19:summary'),'current corrected summary must still be retrieved inside the six unit context');
assert.ok(retrievedIds.indexOf('care:care_19:immediate:2')>=6,'the necessary action is still pushed outside the six unit context');
const currentGuide=latestCareGuides.find(item=>item.id==='care_19');
const recoveryGuide=snapshot.guides.find(item=>item.id==='care_19');
assert.ok(currentGuide && recoveryGuide,'care_19 must exist in current and recovery catalogs');
assert.equal(currentGuide.title,recoveryGuide.title);
assert.equal(currentGuide.condition,recoveryGuide.condition);
assert.equal(currentGuide.steps[0].why,recoveryGuide.steps[0].why,'explanatory step rationale must stay aligned with recovery copy');
assert.match(currentGuide.steps[0].why,/除氯/);
assert.match(currentGuide.steps[0].whyEn,/dechlorinated/i);
assert.doesNotMatch(currentGuide.steps[0].why+/ | /+currentGuide.steps[0].whyEn,/必须.*完全等温等质|must only.*identical/i);
assert.match(currentGuide.title,/清洗过滤器/);
assert.match(currentGuide.condition,/未经除氯|除氯水/u);
assert.match(currentGuide.condition,/可能/u);
assert.doesNotMatch(currentGuide.title+' '+currentGuide.titleEn,/崩溃|Collapse/i);
assert.doesNotMatch(currentGuide.condition+' '+currentGuide.conditionEn,/全军覆没|暴毙倒缸|slaughtering|wiping out/i);
assert.ok(result.results.slice(0,6).some(x=>x.unit.id.startsWith('care:care_20:')),
 'unrelated holiday maintenance consumes top-six context capacity');
let networkCalls=0;
const originalFetch=globalThis.fetch;
globalThis.fetch=(...args)=>{networkCalls++;throw Error('no additional model/external network necessary '+String(args[0]));};
try{
 const output=await answerAquariumQuestion({question},{
  runtimeRunner:async q=>{const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[]);
   return {runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
    searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
    fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null}};
  },
  knowledgeGapRecorder:async()=>undefined,
 });
 assert.equal(output.answerMode,'kb_answer');
 assert.equal(networkCalls,0,'must answer from the reviewed current Guide instead of another model call');
 assert.ok(output.grounding.canonicalUnitIds.includes('care:care_19:summary'));
 assert.ok(output.grounding.canonicalUnitIds.includes('care:care_19:immediate:2'),
  'current reviewed action must be available after unrelated holiday results overflow the context window');
 assert.ok(output.grounding.canonicalUnitIds.includes('care:care_19:avoid:1'));
 assert.ok(output.grounding.canonicalUnitIds.every(x=>x.startsWith('care:care_19:')),
  'do not cite a holiday guide for the filter-cleaning decision');
 assert.match(output.answer,/^结论：[^\n]*(?:生化|陶瓷环|滤材)/u);
 assert.match(output.answer,/原缸|旧水/u);
 assert.match(output.answer,/下一步：/u);
 assert.doesNotMatch(output.answer,/益生菌全军覆没|暴毙倒缸|整缸崩溃|菌群大量损失|即使只冲几秒也不行|绝对不可以/u);
 console.log('CARE19_TOP_SIX_ACTION_COMPLETENESS_PASS',JSON.stringify({mode:output.answerMode,ids:output.grounding.canonicalUnitIds,answer:output.answer}));
}finally{globalThis.fetch=originalFetch;}
