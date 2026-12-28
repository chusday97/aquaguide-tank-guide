import fs from 'node:fs';
import dotenv from 'dotenv';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {buildAquariumQaNetworkProviderConfig} from '../apps/api/src/aquarium-qa-external-evidence-provider';

dotenv.config({path:'.env.local',override:false,quiet:true});
const config=buildAquariumQaNetworkProviderConfig(process.env);
const selected=['gold-canonical-guppy-social','gold-canonical-angelfish-space','gold-external-hlle','gold-external-fish-sleep'];
const golden=JSON.parse(fs.readFileSync('evals/aquarium-qa/answer-quality-golden-v1.json','utf8')) as {
 cases:Array<{id:string;query:string;externalEvidence?:any[]}>;
};
const reportRows=[];
const realFetch=globalThis.fetch;
for(const id of selected){
 const item=golden.cases.find(x=>x.id===id);
 if(!item)throw new Error('golden case missing '+id);
 let calls=0,successHttp=0,validStructured=0; const failures:string[]=[];
 globalThis.fetch=(async(input:RequestInfo|URL,init?:RequestInit)=>{
   const url=String(input);
   if(!url.endsWith('/chat/completions'))throw Error('QA_EVAL_ONLY_MODEL_URL_PERMITTED');
   calls++;
   try{
     const response=await realFetch(input,init);
     if(response.ok){
       successHttp++;
       try{
         const data=await response.clone().json() as {choices?:Array<{message?:{content?:unknown}}>} ;
         const text=data.choices?.[0]?.message?.content;
         if(typeof text==='string'){
           const parsed=JSON.parse(text.replace(/^\s*```(?:json)?\s*/,'').replace(/\s*```\s*$/,''));
           if(parsed&&typeof parsed.conclusion==='string'&&Array.isArray(parsed.nextSteps))validStructured++;
         }
       }catch{failures.push('schema_or_non_json_response');}
     }else failures.push('http_'+response.status);
     return response;
   }catch(e){failures.push('network_or_timeout');throw e;}
 }) as typeof fetch;
 const started=Date.now();
 let result:any;
 try{
   result=await answerAquariumQuestion({question:item.query},{
     runtimeRunner:async(query)=>{
       const runtime=await runAquariumExternalEvidenceRuntime(query,async()=>item.externalEvidence??[]);
       return {runtime,providerDiagnostics:{
         status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
         searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
         fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null,
       }};
     },
     knowledgeGapRecorder:async()=>undefined,
   });
 }finally{globalThis.fetch=realFetch;}
 const row={
   id,modelConfigured:Boolean(config.apiKey&&config.baseUrl&&config.model),
   attempted:calls,httpOk:successHttp,validStructured,
   resultRoute:validStructured>0?'model_response_structured'
     :calls===0?'no_model_call_or_internal_rail':'model_failed_or_invalid_fallback',
   modelHttpFailures:failures,ms:Date.now()-started,
   answerMode:result.answerMode,
   answer:result.answer,
   citations:result.sources.map((s:any)=>({url:s.url,tier:s.tier})),
   firstAction:result.answer.includes('下一步：'),
   unsupportedHlleSourceChange:id!=='gold-external-hlle'?false
     :/立即停止使用井水|必须换掉井水|马上全部换成纯净水|若为井水.{0,20}(?:停止|更换)/u.test(result.answer),
 };
 reportRows.push(row);
 console.log('LIVE_MODEL_ACCOUNTED',JSON.stringify({id,modelCalls:calls,httpOk:successHttp,validStructured,resultRoute:row.resultRoute,ms:row.ms,answerMode:row.answerMode,firstAction:row.firstAction,unsafeHlleChange:row.unsupportedHlleSourceChange}));
}
const stats={
 cases:reportRows.length,
 realStructuredResponses:reportRows.filter(r=>r.validStructured>0).length,
 noModelCalls:reportRows.filter(r=>r.attempted===0).length,
 modelFailedOrInvalid:reportRows.filter(r=>r.attempted>0&&r.validStructured===0).length,
 unsafeHlleChanges:reportRows.filter(r=>r.unsupportedHlleSourceChange).length,
 limitation:'Even valid structured responses are not professionally judged; source citation list is not claim-level NLI.',
};
const report={schemaVersion:1,createdAt:new Date().toISOString(),model:config.model,
 mode:'model endpoint only; external evidence frozen from Golden V1; no live web; no Production; no DB write',
 stats,rows:reportRows};
fs.writeFileSync('evaluation/product/aquarium-qa-model-vs-fallback-4-local.json',JSON.stringify(report,null,2)+'\n');
console.log('LIVE_MODEL_VS_FALLBACK='+JSON.stringify(stats));
