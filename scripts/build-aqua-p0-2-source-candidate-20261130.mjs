#!/usr/bin/env node
/**
 * Aqua P0-2 release source boundary (local read-only source access).
 * Reconstructible HEAD+overlay candidate, never a Git commit or publish grant.
 * No source mutation, secrets, .env, Git index, remote/network calls.
 */
import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
import {lstatSync,readFileSync,realpathSync,writeFileSync,statSync,mkdirSync} from 'node:fs';
import path from 'node:path';

const root=process.cwd();
const reportPath='evals/AQUA_P0_2_SOURCE_CLOSURE_CANDIDATE_20261130.json';
const archivePath='evals/release-candidates/aqua-p0-2-web-entry-overlay-20261130.tar.gz';
const git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'});
const sha=b=>createHash('sha256').update(b).digest('hex');
const currentHead=git(['rev-parse','HEAD']).trim();
const activeBranch=git(['branch','--show-current']).trim();
if(activeBranch!=='main'||currentHead!=='500e60f9f84b5a9591f9e24e3c7267028fd05f5a')throw Error('GIT_ANCHOR_CHANGED_FAIL_CLOSED');
const tracked=new Set(git(['ls-files','-z']).split('\0').filter(Boolean));
const trackedDirty=new Set(git(['diff','--name-only','-z','HEAD']).split('\0').filter(Boolean));
const name='src/main.tsx';
const options={entryPoints:[name],bundle:true,write:false,metafile:true,
 platform:'browser',format:'esm',target:'es2022',packages:'external',
 alias:{'@':root},
 loader:{'.png':'file','.jpg':'file','.jpeg':'file','.svg':'file','.webp':'file','.woff':'file','.woff2':'file','.gif':'file'},
 publicPath:'/',outfile:'/tmp/aqua-p0-2-source-closure.js',logLevel:'silent'};
const graph=await build(options);
const paths=Object.keys(graph.metafile.inputs)
 .filter(p=>!p.includes('node_modules/')).sort();
// Vite's runtime module graph alone misses build-time safety plugins.
// Include the existing exact image publication guard, never bypass it.
const buildGatePaths=['vite.config.ts','scripts/release/care-image-publication-guard.ts',
 'evals/visual-audit/CARE_IMAGE_APPROVAL_MANIFEST_2026-11-03.json'];
const changed=[...new Set([...paths.filter(p=>!tracked.has(p)||trackedDirty.has(p)),
 ...buildGatePaths])].sort();
for(const p of changed){
 if(p.includes('\0')||p.includes('\n')||p.startsWith('/')||p.includes('..'))throw Error('INVALID_MODULE_PATH');
 const full=path.resolve(root,p);
 if(!realpathSync(full).startsWith(root+path.sep))throw Error('OUTSIDE_ROOT');
 if(!lstatSync(full).isFile())throw Error('NO_REGULAR_FILE '+p);
 if(/(^|\/)(\.env|secrets?|\.vercel|private|\.git)(\/|$)/i.test(p))throw Error('SECRET_SCOPE '+p);
}
const changes=changed.map(p=>({
 path:p,headState:tracked.has(p)?'tracked_modified':'untracked',
 sha256:sha(readFileSync(path.join(root,p))),
 bytes:statSync(path.join(root,p)).size,
 scope:/^src\/(components\/CompatibilityRiskCalculator|pages\/(Compatibility|Encyclopedia|Aquarium)|services\/compatibility\/|services\/navigation\/)/.test(p)
  ?'P0_UI_OR_COMPAT_RUNTIME'
  :/(^src\/components\/care\/|^src\/modules\/assistant\/|^src\/pages\/CareEncyclopedia)/.test(p)
    ?'CROSS_DOMAIN_RAG_CARE_HOLD'
    :/(^src\/data\/catalogReview|^src\/data\/generated\/|^src\/data\/researchObservations)/.test(p)
      ?'SCIENTIFIC_EVIDENCE_LICENSING_REVIEW_HOLD'
      :/(IMAGE|careImage|\/visual-audit\/|^src\/index.css|^src\/styles\/)/i.test(p)
        ?'VISUAL_OR_STATIC_REVIEW_HOLD':'SHARED_RUNTIME_REVIEW'
}));
const group=changes.reduce((o,c)=>(o[c.scope]=(o[c.scope]??0)+1,o),{});
const candidate={
 schema:'aqua-p0-2-web-source-overlay-v1',
 status:'LOCAL_SOURCE_CANDIDATE_WITH_HOLDS__NOT_PUBLISHED',
 baseGitHead:currentHead,branch:activeBranch,
 generatedFrom:'single canonical root; esbuild web entry + explicit image release safety gate; remaining type-only/API/public asset release review remains separate',
 mandatoryBuildGatePaths:buildGatePaths,
 webEntry:name,allRuntimeModules:paths.length,
 dirtyRuntimeModules:changes.length,
 modifiedTracked:changes.filter(x=>x.headState==='tracked_modified').length,
 untracked:changes.filter(x=>x.headState==='untracked').length,
 scopeCounts:group,overlayArchive:archivePath,changes,
 buildConfigHolds:['package.json changed with M2-only scripts, excluded from overlay',
  'Current image release guard and current approvals manifest included and must PASS a real isolated build; no new visual approval granted',
  'Untracked public/care-guides-handdrawn may be referenced outside the module import graph',
  'Potential type-only and API dependencies omitted by esbuild browser entry: check independently',
  'Cross-domain RAG/care/scientific/visual sources must be reviewed before any remote Preview'],
 productionReleaseEligible:false,scientificApproved:false,
 gitCommit:false,githubPush:false,vercelDeployment:false
};
mkdirSync(path.dirname(reportPath),{recursive:true});
mkdirSync(path.dirname(archivePath),{recursive:true});
const output=spawnSync('tar',['-czf',archivePath,'-T','-'],
 {cwd:root,input:changed.join('\n')+'\n',encoding:'utf8',maxBuffer:2*1024*1024});
if(output.status!==0)throw Error('ARCHIVE_ERROR '+String(output.stderr).slice(0,1500));
candidate.overlayArchiveSha256=sha(readFileSync(archivePath));
candidate.overlayArchiveBytes=statSync(archivePath).size;
writeFileSync(reportPath,JSON.stringify(candidate,null,2)+'\n');
console.log('AQUA_P0_2_HEAD_OVERLAY_SOURCE_CANDIDATE_PASS '+JSON.stringify({
 baseGitHead:currentHead,allRuntimeModules:paths.length,changedInOverlay:changes.length,
 modifiedTracked:candidate.modifiedTracked,untracked:candidate.untracked,
 scopeCounts:group,archiveBytes:candidate.overlayArchiveBytes,
 status:candidate.status,remoteWrites:0
}));
