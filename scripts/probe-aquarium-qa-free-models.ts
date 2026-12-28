import fs from 'node:fs';
import dotenv from 'dotenv';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
dotenv.config({path:'.env.local',override:false,quiet:true});

const codes=[
 'deepseek-v4.1-flash-1017',
 'glm-5.3',
 'deepseek-v4-pro-0813',
 'qwen3.8-2.4t-a95b',
];
const sourceFetch=globalThis.fetch;
const rows=[];
const question='孔雀鱼适合单养还是群养？';
for(const code of codes) {
 process.env.AQUARIUM_QA_RESEARCH_AI_MODEL=code;
 process.env.AQUARIUM_QA_RESEARCH_AI_FALLBACK_MODELS=code;
 let requests=0;let status:number|null=null;let providerCode:string|null=null;
 let parseable=false;let generatedText=false;
 globalThis.fetch=(async(input:RequestInfo|URL,init?:RequestInit)=>{
   if(!String(input).endsWith('/chat/completions'))throw Error('PROBE_MODEL_ONLY');
   requests++;
   const response=await sourceFetch(input,init);
   status=response.status;
   try{
     const body=await response.clone().json() as any;
     const ec=body?.error?.code??body?.code;
     providerCode=typeof ec==='string'?ec:null;
     const raw=body?.choices?.[0]?.message?.content;
     generatedText=typeof raw==='string'&&raw.trim().length>0;
     if(generatedText){
       try{
         const parsed=JSON.parse(raw.replace(/^\\s*```(?:json)?\\s*/i,'').replace(/\\s*```\\s*$/,''));
         parseable=typeof parsed?.conclusion==='string'&&Array.isArray(parsed?.nextSteps);
       }catch{}
     }
   }catch{}
   return response;
 }) as typeof fetch;
 const t=Date.now();
 try{
   const answer=await answerAquariumQuestion({question},{
     runtimeRunner:async(q)=>{
       const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[]);
       return {runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,
         requiredTier:runtime.diagnostics.requiredTier,searchModel:null,extractionModel:null,
         discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,
         extractedItemCount:0,sourceFetches:[],errorCode:null}};
     },
     knowledgeGapRecorder:async()=>undefined,
   });
   rows.push({code,status,providerCode,requests,parseable,generatedText,
     ms:Date.now()-t,answerMode:answer.answerMode,firstAction:answer.answer.includes('下一步：')});
 }catch(e){rows.push({code,status,providerCode,requests,parseable,generatedText,ms:Date.now()-t,error:'route_exception'});}
 finally{globalThis.fetch=sourceFetch;}
 console.log('FREE_MODEL_PROBE',JSON.stringify(rows.at(-1)));
 if(parseable && !process.argv.includes('--all'))break;
}
const report={date:'2026-10-31',probe:'four screenshot model codes on existing local API key; model-only, no web/DB',rows};
fs.writeFileSync('evaluation/product/aquarium-qa-free-model-connectivity-local.json',JSON.stringify(report,null,2)+'\n');
