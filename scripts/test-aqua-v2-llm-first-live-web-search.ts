import fs from 'node:fs';
import '../apps/api/src/aquarium-qa-answer-service';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
import {runAquariumQaExternalEvidenceWithBailian,buildAquariumQaNetworkProviderConfig} from '../apps/api/src/aquarium-qa-external-evidence-provider';

const question='鱼晚上睡觉吗？它们会闭眼吗？';
const config=buildAquariumQaNetworkProviderConfig();
const events:unknown[]=[];
let providerDiagnostics:unknown=null;
const start=Date.now();
for await(const event of runAquaV2Shadow({question},{
 enableExternalSearch:true,
 externalSearch:async(q,onProgress)=>{
  const result=await runAquariumQaExternalEvidenceWithBailian(q,{
   forceExternalRetrieval:true,onProgress,
  });
  providerDiagnostics=result.providerDiagnostics;
  return result;
 },
})){
 if(event.type==='token')continue;
 events.push(event);
 if(event.type==='stage')console.log('AQUA_LLM_FIRST_LIVE_STAGE '+event.stage+' '+(event.detail||''));
 if(event.type==='sources')console.log('AQUA_LLM_FIRST_LIVE_SOURCES '+JSON.stringify(event.sources.map(s=>({
  id:s.id,title:s.title,origin:s.sourceOrigin,tier:s.sourceTier,reviewStatus:s.reviewStatus,links:s.sourceLinks,
 }))));
 if(event.type==='result')console.log('AQUA_LLM_FIRST_LIVE_ANSWER '+JSON.stringify({mode:event.mode,citations:event.citedSourceIds,text:event.text}));
 if(event.type==='error')console.log('AQUA_LLM_FIRST_LIVE_ERROR '+event.code);
}
const result={
 question,model:config.model,providerHost:new URL(config.baseUrl).hostname,
 providerDiagnostics,events:events.map(e=>{
  if(!e||typeof e!=='object')return e;
  const x=e as Record<string,unknown>;
  if(x.type==='result')return {...x,text:String(x.text||'')};
  return x;
 }),elapsedMs:Date.now()-start,
};
const path='evals/aquarium-qa/M0_LLM_FIRST_REAL_EXTERNAL_SEARCH_2026-11-03.json';
fs.writeFileSync(path,JSON.stringify(result,null,2)+'\n');
console.log('AQUA_LLM_FIRST_LIVE_SUMMARY '+JSON.stringify({
 path,model:config.model,providerStatus:(providerDiagnostics as any)?.status,
 discovered:(providerDiagnostics as any)?.discoveredCount,
 fetched:(providerDiagnostics as any)?.fetchedSourceCount,
 extracted:(providerDiagnostics as any)?.extractedItemCount,
 elapsedMs:result.elapsedMs,
}));
