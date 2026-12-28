// Release-manifest acceptance: verifies current source hashes and no index mutation.
// This is a fail-closed preflight test, never a release command.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
const index=()=>createHash('sha256').update(execFileSync('git',['ls-files','-s','-z'])).digest('hex');
const before=index();
const target='evals/aquarium-qa/M0_RELEASE_SCOPE_MANIFEST_2026-11-02.json';
const run=spawnSync(process.execPath,['scripts/check-aquarium-m0-release-source-closure.mjs','--report='+target],
 {encoding:'utf8',timeout:30000});
assert.equal(run.status,2,'release must remain blocked until approvals and source review');
const msg=JSON.parse(run.stdout.trim());
assert.equal(msg.status,'BLOCKED');
assert.ok(existsSync(target));
const snap=JSON.parse(readFileSync(target,'utf8'));
assert.equal(index(),before,'preflight must never stage, remove or alter Git index');
assert.equal(snap.head,execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim());
const tracked=new Set(execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean));
const changed=new Set(execFileSync('git',['diff','--name-only','-z','HEAD'],{encoding:'utf8'}).split('\0').filter(Boolean));
for(const scope of Object.values(snap.scopes)){
 assert.equal(scope.allCount,scope.inputs.length);
 const paths=scope.inputs.map(x=>x.path);
 assert.deepEqual(paths,[...paths].sort(),'file order must be deterministic');
 assert.equal(new Set(paths).size,paths.length,'no duplicate file inputs');
 assert.equal(scope.untrackedCount,scope.inputs.filter(x=>!tracked.has(x.path)).length);
 assert.equal(scope.modifiedCount,scope.inputs.filter(x=>changed.has(x.path)).length);
 assert.equal(scope.frozenSharedChanged,scope.inputs.filter(x=>x.reviewBoundary==='FROZEN_SHARED_REVIEW'&&x.gitStatus!=='tracked_clean').length);
 for(const f of scope.inputs){
   const content=readFileSync(f.path);
   assert.equal(f.sha256,createHash('sha256').update(content).digest('hex'),'source drift detected: '+f.path);
   assert.equal(f.gitStatus,!tracked.has(f.path)?'untracked':changed.has(f.path)?'tracked_modified':'tracked_clean');
 }
}
assert.ok(snap.dependencyChecks.qaRouteIncludedInApi);
assert.ok(snap.dependencyChecks.m0EndpointIncluded);
assert.ok(snap.dependencyChecks.answerServiceIncluded);
assert.ok(snap.dependencyChecks.webChatIncluded);
assert.ok(snap.dependencyChecks.webCareGuideIncluded);
assert.equal(snap.scopes.web_entry.entry,'src/main.tsx');
const webPaths=new Set(snap.scopes.web_entry.inputs.map(x=>x.path));
assert.ok(webPaths.has('src/components/care/CareQaPanel.tsx'));
assert.ok(webPaths.has('src/pages/CareEncyclopedia.tsx'));
const allUnion=new Set([...snap.scopes.web_entry.inputs,...snap.scopes.api_bundle.inputs].map(x=>x.path));
assert.equal(snap.deliveryScope.unionSourceCount,allUnion.size);
assert.equal(snap.deliveryScope.unionUntrackedCount,[...allUnion].filter(x=>!tracked.has(x)).length);
assert.equal(snap.deliveryScope.unionModifiedTrackedCount,[...allUnion].filter(x=>changed.has(x)).length);
assert.ok(snap.deliveryScope.webUntrackedCount>0,'untracked compiled frontend source must block release');
assert.ok(snap.deliveryScope.coverage.includes('HTML/static assets'),'static assets need separate release review');
const typePaths=new Set(snap.scopes.type_only_source.inputs.map(x=>x.path));
assert.ok(typePaths.has('src/modules/knowledge/retrieval/retrieval.types.ts'),
 'runtime bundle drops critical type-only import: missing in type graph');
assert.ok(typePaths.has('src/modules/knowledge/knowledge.types.ts'));
assert.ok(typePaths.has('src/modules/diagnosis/diagnosis.types.ts'));
assert.ok(typePaths.has('src/services/repository/aquaguide.repository.ts'));
assert.ok(typePaths.has('src/types.ts'));
const fullCandidate=new Set([...allUnion,...typePaths]);
assert.equal(snap.deliveryScope.typeOnlyCount,typePaths.size);
assert.equal(snap.deliveryScope.candidateSourceCount,fullCandidate.size);
assert.equal(snap.deliveryScope.candidateUntrackedCount,[...fullCandidate].filter(x=>!tracked.has(x)).length);
assert.equal(snap.deliveryScope.candidateModifiedTrackedCount,[...fullCandidate].filter(x=>changed.has(x)).length);
assert.equal(snap.deliveryScope.candidateChangedCount,[...fullCandidate].filter(x=>!tracked.has(x)||changed.has(x)).length);
assert.ok(snap.deliveryScope.candidateChangedCount>snap.deliveryScope.unionUntrackedCount+snap.deliveryScope.unionModifiedTrackedCount,
 'must not silently omit changed type-only source files');
const vercel=JSON.parse(readFileSync('vercel.json','utf8'));
assert.deepEqual(snap.deploymentPolicy.gitDeploymentConfig,vercel.git.deploymentEnabled);
assert.equal(snap.deploymentPolicy.automaticGitDeploymentDisabled,true,
 'Git deployment must not be represented as automatic while config disables it');
assert.equal(snap.deploymentPolicy.ignoredBuildCommand,vercel.ignoreCommand);
assert.ok(snap.deploymentPolicy.includesServerlessBuild);
assert.ok(snap.deploymentPolicy.includesFrontendBuild);
assert.ok(snap.deploymentPolicy.routeRewriteForApi);
assert.ok(snap.deploymentPolicy.includesGeneratedSeoPages,'full build has SEO code paths outside import graph');
assert.ok(snap.scopes.qa_route.frozenSharedChanged>0,'do not silently clear cross-domain risk');
assert.ok(snap.scopes.qa_route.untrackedCount>0,'untracked runtime inputs must block release');
console.log(JSON.stringify({test:'AQUA_M0_RELEASE_MANIFEST_GUARD',result:'PASS',
 releaseStatus:snap.status,apiInputs:snap.scopes.api_bundle.allCount,
 qaInputs:snap.scopes.qa_route.allCount,qaFrozenSharedChanged:snap.scopes.qa_route.frozenSharedChanged,
 frontendComponentInputs:snap.scopes.chat_component_only.allCount,
 fullWebInputs:snap.scopes.web_entry.allCount,untrackedFullWeb:snap.scopes.web_entry.untrackedCount,
 uniqueRuntimeInputs:snap.deliveryScope.unionSourceCount,unionUntracked:snap.deliveryScope.unionUntrackedCount,
 changedTypeOnly:snap.deliveryScope.typeOnlyUntrackedCount+snap.deliveryScope.typeOnlyModifiedCount,
 fullCandidateChanged:snap.deliveryScope.candidateChangedCount,
 indexUnchanged:true,autoGitDeployDisabled:snap.deploymentPolicy.automaticGitDeploymentDisabled,
 note:'Manifest verified. Production remains blocked; no Git staging, commit, or deploy'}));
