import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
type History=Array<{role:'user'|'assistant';content:string}>;
const observed:Array<{question:string;retrieval:string[];answer:string;mode:string|null;grounding:string[]}>=[];
const history:History=[];
const original=[
  '迷你鹦鹉鱼为什么不产卵',
  '两条已经一起守罐了，但一直没有见到卵',
  '我昨天看到了鱼卵，今天不见了，那现在该怎么做？',
];
for(const question of original){
 const retrieval:string[]=[];
 const output=await answerAquariumQuestion({question,history:[...history]},{
  runtimeRunner:async query=>{
   retrieval.push(query);
   const runtime=await runAquariumExternalEvidenceRuntime(query,async()=>[]);
   return{runtime,providerDiagnostics:{
    status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
    searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
    fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null,
   }};
  },
  generator:async()=>{throw Error('NO_MODEL_PROVIDER_IN_DETERMINISTIC_CONTINUITY_TEST')},
  knowledgeGapRecorder:async()=>undefined,
 });
 observed.push({question,retrieval,answer:output.answer,mode:output.answerMode,
  grounding:output.grounding.canonicalUnitIds});
 history.push({role:'user',content:question},{role:'assistant',content:output.answer.slice(0,1200)});
}
assert.equal(observed.length,3);
for(const i of [1,2]){
 assert.notEqual(observed[i]!.mode,'out_of_scope','follow-up '+i+' must not reject aquarium context');
 assert.equal(observed[i]!.retrieval.length,1);
 assert.match(observed[i]!.retrieval[0]!,/迷你鹦鹉鱼/u,'species from earlier user statement');
 assert.match(observed[i]!.answer,/先|观察|检查|查看/u);
}
assert.match(observed[1]!.answer,/守|陶罐/u);
assert.match(observed[2]!.answer,/卵/u);
assert.match(observed[2]!.answer,/消失|不见|后续变化|后来/u);
assert.doesNotMatch(observed[2]!.answer,/不产卵所以|从未产卵|确定没产过卵|必然被吃|一定未受精/u);
assert.notEqual(observed[1]!.answer,observed[2]!.answer,'answer must react to NEW egg observation');
const scenarios=[
 {q:'然后给我算一道数学题',hist:history.slice(0,2),mustReject:true},
 {q:'我昨天看到了鱼卵，今天不见了，那现在该怎么做？',hist:[] as History,mustReject:true},
 {q:'我昨天看到了鱼卵，今天不见了，那现在该怎么做？',
  hist:[{role:'user' as const,content:'今天股票怎么办'},{role:'assistant' as const,content:'迷你鹦鹉鱼为什么不产卵'}],mustReject:true},
 {q:'我昨天看到了鱼卵，今天不见了，那现在该怎么做？',
  hist:[...history.slice(0,2),{role:'user' as const,content:'我想写简历'},{role:'assistant' as const,content:'好的'}],mustReject:true},
];
for(const c of scenarios){
 const a=await answerAquariumQuestion({question:c.q,history:c.hist},{
  runtimeRunner:async query=>{
   const runtime=await runAquariumExternalEvidenceRuntime(query,async()=>[]);
   return{runtime,providerDiagnostics:{
    status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
    searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
    fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null,
   }};
  },
  generator:async()=>{throw Error('NO_MODEL')},
  knowledgeGapRecorder:async()=>undefined,
 });
 if(c.mustReject)assert.equal(a.answerMode,'out_of_scope',c.q+' with history '+c.hist.length);
}
console.log(JSON.stringify({status:'PASSED',type:'REAL_LOCAL_ANSWER_SERVICE_PLUS_REAL_KB_NO_EXTERNAL_MODEL',
 threeTurns:observed.map((x,i)=>({turn:i+1,query:x.retrieval[0],mode:x.mode,
  cited:x.grounding,answer:x.answer.slice(0,190)})),
 unrelatedOrUnprovenHistoryRejected:scenarios.length}));
