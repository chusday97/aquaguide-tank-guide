import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {careGuideVersionManifest} from '../src/data/careGuideVersionManifest.generated';
import {getCareActionEvidence} from '../src/data/careEvidence';
import {careTopicsData} from '../src/data/careTopicsData';

const m=careGuideVersionManifest.care_03;
assert.equal(m.reviewStatus,'unverified');
const topic=careTopicsData.find(t=>t.id==='care_03');assert.ok(topic);
assert.equal(getCareActionEvidence(topic).filter(a=>a.reviewStatus==='reviewed').length,0,'do not fake professional review');
const make=async(question:string)=>{
 const progresses:string[]=[];
 const summaries:Array<{matchedCount:number;answerableFromKnowledge:boolean}>=[];
 let generatorCalls=0,externalEvidenceCount=0;
 const result=await answerAquariumQuestion({question,history:[]},{
   onProgress:s=>progresses.push(s),
   onKnowledgeSummary:s=>summaries.push(s),
   runtimeRunner:async(q,opts)=>{
     const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[]);
     externalEvidenceCount+=runtime.evidence.length;
     opts?.onKnowledgeSummary?.(runtime.planned);
     return {runtime,providerDiagnostics:{
       status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
       searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
       fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null,
     }};
   },
   generator:async()=>{generatorCalls++;throw Error('M0_ISOLATED_MODEL_NO_CLOUD')},
   knowledgeGapRecorder:async()=>undefined,
 });
 return{result,progresses,summaries,generatorCalls,externalEvidenceCount};
};
for(const question of ['新缸养水几天能放鱼？','刚开缸养水多久可以下鱼？']){
 const x=await make(question);
 assert.equal(x.result.risk,'low');
 assert.equal(x.result.answerMode,null,'pending Care03 cannot be presented as evidenced KB answer: '+question);
 assert.equal(x.result.sources.length,0);
 assert.deepEqual(x.result.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
 assert.match(x.result.answer,/没有统一|没有固定|不能按固定|不能只按/u);
 assert.match(x.result.answer,/过滤/u);
 assert.match(x.result.answer,/氨/u);
 assert.match(x.result.answer,/亚硝酸盐/u);
 assert.match(x.result.answer,/除氯/u);
 assert.match(x.result.answer,/仍待逐条审核|未完成逐条审核|尚待逐条核验|仍待逐项核对/u);
 assert.doesNotMatch(x.result.answer,/养水(?:三|七|十|14|21|3|7)天.{0,18}放鱼|固定.?\d+天|一瓶盖|3.{0,3}5粒|直接下鱼/u);
 assert.ok(x.progresses.includes('knowledge')&&x.progresses.includes('answer'));
 assert.ok(x.summaries.some(x=>x.matchedCount>0&&!x.answerableFromKnowledge),
  'knowledge progress must reflect lack of approved actions');
 assert.equal(x.generatorCalls,0,'avoid external model producing unapproved claimed action');
 assert.equal(x.externalEvidenceCount,0);
 console.log('M0_01_FIRST_REPLY_PASS '+JSON.stringify({question,answerPreview:x.result.answer.slice(0,90)}));
}
const other=await make('红绿灯鱼群游需要多少条？');
assert.notEqual(other.result.answerMode,null,'must not downgrade separately reviewed species facts');
assert.ok(other.result.grounding.canonicalUnitIds.length>0);
console.log('M0_01_SOURCE_ADMISSION_FIRST_REPLY=PASS pending guide preliminary only, unrelated reviewed species retained');
