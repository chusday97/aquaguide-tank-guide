import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {runAquariumQaExternalEvidenceWithBailian,buildAquariumQaNetworkProviderConfig} from '../apps/api/src/aquarium-qa-external-evidence-provider';
// Bounded read-only actual provider smoke. NO knowledge gap persistence,
// no production write or release; actual answer generator is NOT mocked.
const qs=['迷你鹦鹉鱼为什么不产卵','两条已经一起守罐了，但一直没有见到卵','我昨天看到了鱼卵，今天不见了，那现在该怎么做？'];
const base=buildAquariumQaNetworkProviderConfig();
const config={...base,fallbackModels:[],timeoutMs:12000,searchTimeoutMs:12000,fetchTimeoutMs:6500,maxSearchCandidates:2,maxFetchedSources:1,maxSourceChars:3900};
const history:Array<{role:'user'|'assistant';content:string}>=[];
for(let i=0;i<qs.length;i++){
 const question=qs[i]!,progress:string[]=[],t=Date.now();
 let providerStatus='not_called';
 try{
  const output=await answerAquariumQuestion({question,history:[...history]},{
   onProgress:stage=>progress.push(stage),
   knowledgeGapRecorder:async()=>undefined,
   ...(i===0?{
    // The first turn is a stable seed with real current KB (no network),
    // so only the two target turns consume actual model/network budget.
    runtimeRunner:async(query:string)=>{
     const runtime=await runAquariumExternalEvidenceRuntime(query,async()=>[]);
     return{runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null}};
    },
    generator:async()=>{throw Error('INITIAL_TURN_DETERMINISTIC_SEED');},
   }:{
    runtimeRunner:async(query:string,opts:Parameters<typeof runAquariumQaExternalEvidenceWithBailian>[1])=>{
     const result=await runAquariumQaExternalEvidenceWithBailian(query,{...opts,config,maxExternalResults:1});
     providerStatus=result.providerDiagnostics.status;
     return result;
    },
   }),
  });
  history.push({role:'user',content:question},{role:'assistant',content:output.answer.slice(0,1200)});
  console.log(JSON.stringify({index:i+1,question,kind:i===0?'canonical_seed_no_remote':'real_current_model_and_provider',
    elapsedMs:Date.now()-t,answerMode:output.answerMode,risk:output.risk,
    providerStatus,progress,grounding:output.grounding,
    sourceHosts:output.sources.map(s=>s.url?new URL(s.url).hostname:'none'),
    answer:output.answer.slice(0,750)}));
 }catch(error){
  console.log(JSON.stringify({index:i+1,question,kind:i===0?'canonical_seed_no_remote':'real_current_model_and_provider',
   elapsedMs:Date.now()-t,providerStatus,error:error instanceof Error?error.name+':'+error.message.slice(0,200):String(error)}));
  break;
 }
}
console.log('M0_LIVE_BREEDING_BOUNDED finished; interpret each turn independently; not proof of Production or expert review');
