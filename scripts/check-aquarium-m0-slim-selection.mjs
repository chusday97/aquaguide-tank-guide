// M0 technical mini-release selection gate: reproducible, non-mutating and
// ALWAYS release-blocked. Tested functional subset != approved product release.
// No Git add/commit/push, no network, no deployment or source writes.
import {readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import path from 'node:path';

const manifest=JSON.parse(readFileSync('evals/aquarium-qa/M0_RELEASE_SCOPE_MANIFEST_2026-11-02.json','utf8'));
const api=manifest.scopes.qa_route.inputs,chat=manifest.scopes.chat_component_only.inputs;
const all=new Map();
for(const key of ['api_bundle','web_entry','type_only_source'])
 for(const file of manifest.scopes[key].inputs)all.set(file.path,file);
const integration=[
 'apps/api/src/routes/index.ts','src/App.tsx','src/pages/CareEncyclopedia.tsx',
];
const typeAndPage=[
 'src/pages/CollectionSpeciesHistory.tsx',
 'src/modules/diagnosis/diagnosis.types.ts',
 'src/modules/knowledge/knowledge.types.ts',
 'src/modules/knowledge/retrieval/retrieval.types.ts',
 'src/services/repository/aquaguide.repository.ts','src/types.ts',
];
const careAndRepos=[
 'src/services/care/care-activity.service.ts',
 'src/services/care/care-guide-template.service.ts',
 'src/services/diagnosis/diagnosis-follow-up.service.ts',
 'src/components/care/CareTankGuideMap.tsx',
 'src/services/repository/api-aquaguide.repository.ts',
 'src/services/repository/local-aquaguide.repository.ts',
];
const reviewedRules=[
 'packages/domain-rules/src/compatibility.ts',
 'src/lib/tankCompatibilityEngine.ts',
 'src/data/reviewedEnvironmentConflictResolutions.ts',
 'src/lib/compatibility/canonical-result.adapter.ts',
];
const selectedPaths=[...new Set([...api,...chat].map(x=>x.path).concat(
 integration,typeAndPage,careAndRepos,reviewedRules))].sort();
const selectedDirty=selectedPaths.filter(p=>all.get(p)?.gitStatus!=='tracked_clean');
const allDirty=[...all.values()].filter(x=>x.gitStatus!=='tracked_clean');
const excluded=allDirty.filter(x=>!selectedPaths.includes(x.path))
 .map(x=>({path:x.path,gitStatus:x.gitStatus,reviewBoundary:x.reviewBoundary,sha256:x.sha256}));
const criticalExcluded=[
 'apps/api/src/routes/admin-aquarium-qa.ts',
 'src/components/CompatibilityRiskCalculator.tsx',
 'src/pages/Compatibility.tsx',
 'src/pages/Aquarium.tsx',
 'src/pages/Search.tsx',
 'src/modules/knowledge/compatibilityKnowledge.ts',
 'src/styles/typography-system.css',
];
if(manifest.status!=='BLOCKED')throw Error('parent release unexpectedly unblocked');
if(selectedDirty.length!==138||allDirty.length!==181||excluded.length!==43)
 throw Error('M0 slim scope drift: re-review before use');
for(const critical of criticalExcluded)
 if(!excluded.some(x=>x.path===critical))throw Error('manual-review exclusion no longer matches: '+critical);
for(const file of selectedDirty){
 const entry=all.get(file);if(!entry)throw Error('missing source inventory '+file);
 const sha=createHash('sha256').update(readFileSync(file)).digest('hex');
 if(sha!==entry.sha256)throw Error('source SHA drift '+file);
}
const gitHead=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(gitHead!==manifest.head)throw Error('candidate Git HEAD changed');
const candidateArg=process.argv.find(x=>x.startsWith('--candidate='))?.slice(12);
if(candidateArg){
 const candidate=path.resolve(candidateArg);
 if(!/^\/tmp\/aqua-m0-slim\.[A-Za-z0-9]+$/.test(candidate))throw Error('only isolated /tmp candidate permitted');
 if(existsSync(path.join(candidate,'.git'))||existsSync(path.join(candidate,'.env.local')))
  throw Error('no Git metadata or secret env allowed in isolated candidate');
 const meta=JSON.parse(readFileSync(path.join(candidate,'M0_SLIM_METADATA.json'),'utf8'));
 if(meta.head!==manifest.head||meta.overlays!==138)throw Error('invalid slim candidate metadata');
 for(const file of selectedDirty){
  const sha=createHash('sha256').update(readFileSync(path.join(candidate,file))).digest('hex');
  if(sha!==all.get(file).sha256)throw Error('candidate source drift '+file);
 }
}
console.log(JSON.stringify({
 gate:'M0_SLIM_SOURCE_SELECTION',status:'BLOCKED_FOR_RELEASE',
 parentHEAD:manifest.head,fullChanged:allDirty.length,technicalCandidateChanged:selectedDirty.length,
 excludedChanged:excluded.length,reviewBoundaryRisk:excluded.filter(x=>x.reviewBoundary==='FROZEN_SHARED_REVIEW').length,
 requiresReview:criticalExcluded,excluded,candidateVerified:Boolean(candidateArg),
 note:'Only isolated technical QA passed. Omitted 43 files may contain approved UI, admin, search, content or Compatibility work; no release approval.'
},null,2));
// Intentionally exit BLOCKED for all branches until independent product+science+Git+Production signoff.
process.exitCode=2;
