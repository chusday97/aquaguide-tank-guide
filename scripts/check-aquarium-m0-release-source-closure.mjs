// M0 release-review source inventory. No Git index changes or deployments.
// Explicit --report=evals/aquarium-qa/<filename>.json writes a snapshot only.
import {build} from 'esbuild';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
const git=(args)=>execFileSync('git',args,{encoding:'utf8'});
const tracked=new Set(git(['ls-files','-z']).split('\0').filter(Boolean));
const changed=new Set(git(['diff','--name-only','-z','HEAD']).split('\0').filter(Boolean));
const buildPaths=async(entry,platform,id)=>{
 const r=await build({entryPoints:[entry],bundle:true,write:false,metafile:true,
  platform,format:'esm',packages:'external',target:platform==='node'?'node22':'es2022',
  ...(id==='web'?{alias:{'@':process.cwd()},
    loader:{'.png':'file','.jpg':'file','.jpeg':'file','.svg':'file','.webp':'file','.woff':'file','.woff2':'file','.gif':'file'},
    publicPath:'/'}:{}),
  outfile:'/tmp/aqua-m0-'+id+'.mjs',logLevel:'silent'});
 return Object.keys(r.metafile.inputs).filter(f=>!f.includes('node_modules/')).sort();
};
const boundary=f=>/(compatibility|catalog|speciesKnowledge|phase2|domain-rules|tankCompatibility|identity)/i.test(f)
 ?'FROZEN_SHARED_REVIEW':/aquarium-qa|\/retrieval\/|CareQaPanel|care-observation|assistant\.stream/i.test(f)
 ?'M0_DIRECT_REVIEW':'OTHER_SHARED_REVIEW';
const describe=f=>({path:f,gitStatus:!tracked.has(f)?'untracked':
 changed.has(f)?'tracked_modified':'tracked_clean',
 reviewBoundary:boundary(f),sha256:createHash('sha256').update(readFileSync(f)).digest('hex')});
const plan={schemaVersion:1,head:git(['rev-parse','HEAD']).trim(),
 branch:git(['branch','--show-current']).trim(),status:'BLOCKED',
 note:'Review-only: not a staging command, deployment, scientific validation or production authorization.',
 scopes:{},blockingGates:['Git source closure and unrelated shared-data review',
  'Qualified Care03 evidence review','Real Vercel model and 30s budget acceptance',
  'Explicit GitHub and Production authorization']};
for(const [name,entry,platform] of [
 ['api_bundle','apps/api/src/business-app.ts','node'],
 ['qa_route','apps/api/src/routes/aquarium-qa.ts','node'],
 ['chat_component_only','src/components/care/CareQaPanel.tsx','browser'],
 ['web_entry','src/main.tsx','browser']]){
 const files=await buildPaths(entry,platform,name);
 const inputs=files.map(describe);
 plan.scopes[name]={entry,allCount:inputs.length,
  untrackedCount:inputs.filter(x=>x.gitStatus==='untracked').length,
  modifiedCount:inputs.filter(x=>x.gitStatus==='tracked_modified').length,
  frozenSharedCount:inputs.filter(x=>x.reviewBoundary==='FROZEN_SHARED_REVIEW').length,
  frozenSharedChanged:inputs.filter(x=>x.reviewBoundary==='FROZEN_SHARED_REVIEW'&&x.gitStatus!=='tracked_clean').length,
  inputs};
}
const a=plan.scopes.api_bundle,q=plan.scopes.qa_route,u=plan.scopes.chat_component_only,w=plan.scopes.web_entry;
const apiPaths=new Set(a.inputs.map(x=>x.path)),qaPaths=new Set(q.inputs.map(x=>x.path));
const webPaths=new Set(w.inputs.map(x=>x.path));
const unionPaths=new Set([...apiPaths,...webPaths]);
// esbuild does not include `import type` edges, while `tsc --noEmit` does.
// Derive extra type-only dependencies from the SAME two actual release entries.
// No emit or source rewrite; this is an import/declaration inventory only.
const tsConfig=ts.readConfigFile('tsconfig.json',ts.sys.readFile);
if(tsConfig.error)throw new Error('Cannot read TypeScript config');
const parsed=ts.parseJsonConfigFileContent(tsConfig.config,ts.sys,process.cwd());
if(parsed.errors.length)throw new Error('Invalid TypeScript config');
const program=ts.createProgram({rootNames:['src/main.tsx','apps/api/src/business-app.ts'],options:parsed.options});
const typePaths=[...new Set(program.getSourceFiles().map(f=>path.relative(process.cwd(),f.fileName).split(path.sep).join('/'))
  .filter(f=>f&&f!=='.'&&!f.startsWith('../')&&!f.includes('node_modules/')))].sort();
const typeOnlyPaths=typePaths.filter(f=>!unionPaths.has(f));
const typeInputs=typeOnlyPaths.map(describe);
plan.scopes.type_only_source={entry:'typescript imports from src/main.tsx + apps/api/src/business-app.ts',
 allCount:typeInputs.length,
 untrackedCount:typeInputs.filter(x=>x.gitStatus==='untracked').length,
 modifiedCount:typeInputs.filter(x=>x.gitStatus==='tracked_modified').length,
 frozenSharedCount:typeInputs.filter(x=>x.reviewBoundary==='FROZEN_SHARED_REVIEW').length,
 frozenSharedChanged:typeInputs.filter(x=>x.reviewBoundary==='FROZEN_SHARED_REVIEW'&&x.gitStatus!=='tracked_clean').length,
 inputs:typeInputs};
const candidatePaths=new Set([...unionPaths,...typeOnlyPaths]);
plan.dependencyChecks={
 qaRouteIncludedInApi:q.inputs.every(x=>apiPaths.has(x.path)),
 m0EndpointIncluded:apiPaths.has('apps/api/src/routes/aquarium-qa.ts'),
 answerServiceIncluded:qaPaths.has('apps/api/src/aquarium-qa-answer-service.ts'),
 webChatIncluded:webPaths.has('src/components/care/CareQaPanel.tsx'),
 webCareGuideIncluded:webPaths.has('src/pages/CareEncyclopedia.tsx'),
 apiOutsideQaCount:a.allCount-q.allCount};
plan.deliveryScope={
  // Import graph is not an exhaustive Vite/HTML/public-assets/CI secret audit.
  coverage:'serverless API entry + actual frontend entry; HTML/static assets/build config need separate release review',
  unionSourceCount:unionPaths.size,
  unionUntrackedCount:[...unionPaths].filter(x=>!tracked.has(x)).length,
  unionModifiedTrackedCount:[...unionPaths].filter(x=>changed.has(x)).length,
  webEntryCount:w.allCount,webUntrackedCount:w.untrackedCount,
  webModifiedCount:w.modifiedCount,
  typeOnlyCount:typeInputs.length,
  typeOnlyUntrackedCount:plan.scopes.type_only_source.untrackedCount,
  typeOnlyModifiedCount:plan.scopes.type_only_source.modifiedCount,
  candidateSourceCount:candidatePaths.size,
  candidateUntrackedCount:[...candidatePaths].filter(x=>!tracked.has(x)).length,
  candidateModifiedTrackedCount:[...candidatePaths].filter(x=>changed.has(x)).length,
  candidateChangedCount:[...candidatePaths].filter(x=>!tracked.has(x)||changed.has(x)).length,
};
if(['qaRouteIncludedInApi','m0EndpointIncluded','answerServiceIncluded','webChatIncluded','webCareGuideIncluded']
  .some(key=>!plan.dependencyChecks[key])) plan.status='INVALID_DEPENDENCY_CLOSURE';
// Effective local release controls: a Git push does NOT imply Vercel deploy.
// This validates only the checked-in config shape; remote project settings
// and the exact production commit must be reviewed independently.
const vercel=JSON.parse(readFileSync('vercel.json','utf8'));
const packageInfo=JSON.parse(readFileSync('package.json','utf8'));
const gitDeploy=vercel.git?.deploymentEnabled;
plan.deploymentPolicy={
  source:'current working tree vercel.json/package.json (not live Vercel settings)',
  automaticGitDeploymentDisabled:Boolean(gitDeploy?.['*']===false&&gitDeploy?.main===false),
  gitDeploymentConfig:gitDeploy,
  ignoredBuildCommand:vercel.ignoreCommand??null,
  buildCommand:vercel.buildCommand??null,
  buildPipeline:packageInfo.scripts?.build??null,
  includesServerlessBuild:packageInfo.scripts?.build?.includes('build:business-api')??false,
  includesFrontendBuild:packageInfo.scripts?.build?.includes('build:web')??false,
  includesGeneratedSeoPages:packageInfo.scripts?.build?.includes('build:care-pages')??false,
  routeRewriteForApi:(vercel.rewrites??[]).some(x=>x.source==='/api/v1/:path*'&&x.destination==='/api/v1/router'),
  caution:'Do not edit deployment policy or infer auto-publish. Authorized release needs explicit remote deployment operation and full build reproducibility checks.'
};
if(!plan.deploymentPolicy.routeRewriteForApi||!plan.deploymentPolicy.includesServerlessBuild
 ||!plan.deploymentPolicy.includesFrontendBuild) plan.status='INVALID_BUILD_CONTRACT';
const report=process.argv.find(x=>x.startsWith('--report='))?.slice(9);
if(report){
 if(!/^evals\/aquarium-qa\/[\w.-]+\.json$/.test(report))throw Error('Report path not permitted');
 writeFileSync(report,JSON.stringify(plan,null,2)+'\n');
}
console.log(JSON.stringify({gate:'AQUA_M0_SERVERLESS_SOURCE_CLOSURE',status:plan.status,
 buildInputCount:a.allCount,untrackedBuildInputs:a.untrackedCount,modifiedBuildInputs:a.modifiedCount,
 qaRouteInputs:q.allCount,qaRouteUntracked:q.untrackedCount,
 qaRouteFrozenSharedChanged:q.frozenSharedChanged,
 chatInputCount:u.allCount,untrackedChatInputs:u.untrackedCount,
 webInputCount:w.allCount,webUntrackedInputs:w.untrackedCount,webModifiedInputs:w.modifiedCount,
 ...plan.deliveryScope,automaticGitDeploymentDisabled:plan.deploymentPolicy.automaticGitDeploymentDisabled,
 reportPath:report||null,
 note:plan.note}));
process.exitCode=2;

