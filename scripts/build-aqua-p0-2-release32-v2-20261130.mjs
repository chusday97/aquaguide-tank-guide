#!/usr/bin/env node
/**
 * P0-2 v2 release overlay. The only allowed changes from the already verified
 * exact-32 candidate are the image-manifest privacy fix in two files.
 * Never mutate Git, deploy, or include broader uncommitted files.
 */
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,existsSync,mkdirSync,lstatSync} from 'node:fs';
import {execFileSync,spawnSync} from 'node:child_process';
import path from 'node:path';
const root=process.cwd();
const oldPath='evals/AQUA_P0_2_RELEASE_32_SCOPE_20261130.json';
const nextPath='evals/AQUA_P0_2_RELEASE_32_V2_SCOPE_20261130.json';
const tarPath='evals/release-candidates/aqua-p0-2-exact32-safe-assets-v2-20261130.tar.gz';
const sha=data=>createHash('sha256').update(data).digest('hex');
const git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const previous=JSON.parse(readFileSync(oldPath,'utf8'));
if(git(['rev-parse','HEAD'])!==previous.baseGitHead||
 git(['branch','--show-current'])!=='main')throw Error('V2_HEAD_CHANGED');
if(previous.selectedFileCount!==32||previous.excludedChangeCount!==27)
 throw Error('V2_BASE_SCOPE_CHANGED');
if(sha(readFileSync(previous.overlayArchive))!==previous.overlayArchiveSha256)
 throw Error('V2_BASE_ARTIFACT_DRIFT');
const approvedMutations=new Set(['vite.config.ts','src/data/careImagePublication.ts']);
const touched=[];
const selected=previous.selectedFiles.map(file=>{
 const name=file.path;
 if(name.startsWith('/')||name.includes('..')||name.includes('\0')||name.includes('\n'))
  throw Error('V2_INVALID_PATH:'+name);
 if(!existsSync(name)||!lstatSync(name).isFile())throw Error('V2_MISSING_PATH:'+name);
 const foundSha=sha(readFileSync(name));
 if(foundSha!==file.sha256){
  if(!approvedMutations.has(name))throw Error('V2_UNAPPROVED_CHANGE:'+name);
  touched.push(name);
 }
 return {...file,sha256:foundSha};
});
if(touched.length!==2||selected.length!==32||touched.some(p=>!approvedMutations.has(p)))
 throw Error('V2_EXPECTED_TWO_CHANGES_ONLY');
for(const path of previous.mandatoryImageReleaseGuardFiles)
 if(!selected.some(f=>f.path===path))throw Error('V2_REQUIRED_IMAGE_GUARD_MISSING');
if(previous.excludedFiles.some(f=>selected.some(s=>s.path===f.path)))
 throw Error('V2_EXCLUDED_CANDIDATE_LEAK');
mkdirSync(path.dirname(tarPath),{recursive:true});
const r=spawnSync('tar',['-czf',tarPath,'-T','-'],{cwd:root,
 input:selected.map(f=>f.path).join('\n')+'\n',encoding:'utf8'});
if(r.status!==0)throw Error('V2_ARCHIVE_FAILED '+String(r.stderr).slice(0,700));
const buf=readFileSync(tarPath);
const report={
 schema:'aqua-p0-2-exact32-safe-assets-v2',
 date:'2026-11-30',
 status:'LOCAL_CANDIDATE_QA_PENDING__NO_REMOTE_DEPLOYMENT',
 baseGitHead:previous.baseGitHead,
 replacesScopeForNextQA:oldPath,
 previousArtifactSha256:previous.overlayArchiveSha256,
 changedSincePreviousRelease32:touched,
 selectedFileCount:32,
 excludedChangeCount:27,
 imageReleaseGuardFiles:previous.mandatoryImageReleaseGuardFiles,
 approvedCareImagePathsInjectedAtBuild:true,
 rawPrivateReviewManifestInBrowserBundle:false,
 overlayArchive:tarPath,
 overlayArchiveSha256:sha(buf),
 overlayArchiveBytes:buf.length,
 selectedFiles:selected,
 excludedFiles:previous.excludedFiles,
 originalGitHeadFilesRequired:true,
 reconstruction:'Extract base HEAD in new temporary dir; apply this exact 32-file tar; install reviewed dependencies and build full Vercel-equivalent npm run build; never commit all local Dirty.',
 scientificParityFingerprint:previous.checks.exactPairRuleDigest,
 previewReleaseApproval:'PENDING',
 productionReleaseApproval:'NOT_GRANTED',
 githubCommitAndPush:false,
};
writeFileSync(nextPath,JSON.stringify(report,null,2)+'\n');
console.log('AQUA_P0_2_EXACT32_V2_MANIFEST_CREATED '+JSON.stringify({
 sha256:report.overlayArchiveSha256,selected:32,changedOnlyTwo:touched,
 bytes:buf.length,previewWrites:0,
}));
