import assert from 'node:assert/strict';
import {answerAquariumQuestion as answer} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumKeywordBaseline as search} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {runAquariumExternalEvidenceRuntime as runtime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
const ask=(question:string)=>answer({question},{
 runtimeRunner:async q=>{const r=await runtime(q,async()=>[]);return{runtime:r,providerDiagnostics:{status:r.diagnostics.providerStatus,requiredTier:r.diagnostics.requiredTier,searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null}}},
 generator:async()=>{throw Error('offline')},
 knowledgeGapRecorder:async()=>undefined,
});
const cotton='换水后过滤棉需要清洗吗';
assert.ok(search(cotton).results.some(x=>x.unit.id==='care:care_19:immediate:2'));
const c=await ask(cotton);
assert.equal(c.answerMode,'kb_answer');
assert.match(c.answer,/不必|不用|不需要/u);
assert.match(c.answer,/堵|脏|出水/u);
assert.match(c.answer,/原缸旧水|滤材/u);
assert.doesNotMatch(c.answer,/换水的频率和比例应结合|(?:建议|需要|应该|必须)全换|固定.{0,4}%|换水量/u);
assert.ok(c.grounding.canonicalUnitIds.includes('care:care_19:immediate:2'));
assert.ok(c.grounding.canonicalUnitIds.every(x=>x.startsWith('care:care_19:')));
assert.ok(c.suggestedActions.some(x=>x.careGuideId==='care_19'));
const stress='今天换水后鱼都很紧张';
const s=await ask(stress);
assert.equal(s.answerMode,'kb_answer');
assert.match(s.answer,/换水/u);
assert.match(s.answer,/除氯|氯胺/u);
assert.match(s.answer,/水温/u);
assert.match(s.answer,/过滤|供氧/u);
assert.match(s.answer,/呼吸|游姿|浮头/u);
assert.doesNotMatch(s.answer,/肯定是氯中毒|立即再换掉一半|固定换水比例/u);
assert.ok(s.grounding.canonicalUnitIds.includes('care:care_21:summary'));
assert.ok(s.grounding.canonicalUnitIds.every(x=>x.startsWith('care:care_21:')));
assert.ok(s.answer.length<385);
const severe=await ask('换水后鱼都浮头大口喘气');
assert.equal(severe.risk,'high');
assert.match(severe.answer,/供氧|打氧/u);
assert.doesNotMatch(severe.answer,/先检查换水后状态/u);
console.log('QA_CHANGE_WATER_ANSWER_FOCUS=PASS filter-cleaning question and post-change fish stress source paths, emergency unchanged');