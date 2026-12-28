import fs from 'node:fs';
import dotenv from 'dotenv';
import {
 runAquariumQaExternalEvidenceWithBailian,buildAquariumQaNetworkProviderConfig,
} from '../apps/api/src/aquarium-qa-external-evidence-provider';
dotenv.config({path:'.env.local',quiet:true});
const question='鼠鱼只在晚上关灯后上水面吸气，白天状态健康，这算正常行为吗？';
const config=buildAquariumQaNetworkProviderConfig(process.env);
const attempts=[{mode:'first_source_only',maxFetchedSources:1},
 {mode:'two_sources',maxFetchedSources:2},{mode:'first_source_only_second',maxFetchedSources:1}];
const rows=[];
for(const item of attempts) {
 const at=Date.now();
 const r=await runAquariumQaExternalEvidenceWithBailian(question,
  {config:{...config,maxFetchedSources:item.maxFetchedSources},maxExternalResults:3});
 const row={mode:item.mode,elapsedMs:Date.now()-at,
  status:r.providerDiagnostics.status,accepted:r.runtime.evidence.length,
  extractionAudit:r.providerDiagnostics.extractionAudit,
  sourceUrls:r.runtime.evidence.map(e=>e.source.url),
  fetchStatuses:r.providerDiagnostics.sourceFetches.map(e=>({status:e.status,host:e.finalUrl?new URL(e.finalUrl).hostname:null})),
 };
 rows.push(row);
 console.log('CORY_EXTRACTION_RELIABILITY',JSON.stringify(row));
}
fs.writeFileSync('evaluation/product/aquarium-qa-cory-extraction-20261031.json',
 JSON.stringify({type:'local_live_provider_evidence_only',sampleCount:rows.length,rows},null,2)+'\n');
