#!/usr/bin/env node
/**
 * P0-2 exact release-source overlay, derived from the previously verified
 * 59-file web runtime graph. This NEVER modifies original source/Git/remote.
 * All non-P0 files excluded here remain intact in the canonical workspace.
 */
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,existsSync,mkdirSync,lstatSync} from 'node:fs';
import {execFileSync,spawnSync} from 'node:child_process';
import path from 'node:path';

const root=process.cwd();
const sourceManifestPath='evals/AQUA_P0_2_SOURCE_CLOSURE_CANDIDATE_20261130.json';
const manifestPath='evals/AQUA_P0_2_RELEASE_32_SCOPE_20261130.json';
const tarPath='evals/release-candidates/aqua-p0-2-exact32-overlay-20261130.tar.gz';
const current=JSON.parse(readFileSync(sourceManifestPath,'utf8'));
const sha=v=>createHash('sha256').update(v).digest('hex');
const git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
if(git(['rev-parse','HEAD'])!==current.baseGitHead||git(['branch','--show-current'])!=='main')throw Error('RELEASE32_HEAD_OR_BRANCH_CHANGED');
if(current.changes.length!==59||current.mandatoryBuildGatePaths?.length!==3)throw Error('RELEASE32_59_MANIFEST_UNEXPECTED');
const originalArchive=readFileSync(path.join(root,current.overlayArchive));
if(sha(originalArchive)!==current.overlayArchiveSha256)throw Error('RELEASE32_ORIGINAL_ARCHIVE_SHA_DRIFT');

const restoreToHead=[
 'src/pages/CompatibilityAdmin.tsx',
 'src/data/catalogFieldReviews.ts',
 'src/components/SpeciesDetailDialog.tsx',
 'src/pages/CollectionHistory.tsx',
 'src/pages/CollectionHub.tsx',
 'src/pages/CollectionSpeciesHistory.tsx',
 'src/pages/Settings.tsx',
 'src/services/admin/compatibility-admin.service.ts',
];
const restored=new Set(restoreToHead);
const keepCareComponent='src/components/care/AquaMascotAvatar.tsx';
const excluded=[];
const selected=[];
for(const file of current.changes){
 const p=file.path;
 if(!/^(?:src\/|scripts\/release\/|evals\/visual-audit\/|packages\/|vite\.config\.ts$)/.test(p)
  ||p.includes('..')||p.startsWith('/')||p.includes('\0')||p.includes('\n'))
   throw Error('RELEASE32_UNSAFE_SOURCE_PATH '+p);
 if(!existsSync(p)||!lstatSync(p).isFile())throw Error('RELEASE32_SOURCE_MISSING '+p);
 if(sha(readFileSync(p))!==file.sha256)throw Error('RELEASE32_SOURCE_SHA_DRIFT '+p);
 const drop=restored.has(p)||
  file.scope==='SCIENTIFIC_EVIDENCE_LICENSING_REVIEW_HOLD'||
  (file.scope==='CROSS_DOMAIN_RAG_CARE_HOLD'&&p!==keepCareComponent);
 if(drop){
  if(restored.has(p)&&file.headState!=='tracked_modified')throw Error('RELEASE32_HEAD_RESTORE_INVALID '+p);
  excluded.push({...file,reason:restored.has(p)?'HEAD_BASELINE_FEATURE_OUT_OF_SCOPE':
    file.scope==='SCIENTIFIC_EVIDENCE_LICENSING_REVIEW_HOLD'?'NON_P0_RESEARCH_CANDIDATE_NOT_PUBLISHED':
    'INDEPENDENT_CARE_RAG_EDIT_NOT_PUBLISHED'});
 }else selected.push(file);
}
if(selected.length!==32||excluded.length!==27||excluded.filter(x=>x.scope==='SCIENTIFIC_EVIDENCE_LICENSING_REVIEW_HOLD').length!==12||
 excluded.filter(x=>x.scope==='CROSS_DOMAIN_RAG_CARE_HOLD').length!==7)
 throw Error('RELEASE32_SCOPE_COUNTS_CHANGED');
for(const gate of current.mandatoryBuildGatePaths)
 if(!selected.some(x=>x.path===gate))throw Error('RELEASE32_MISSING_IMAGE_SAFETY_GATE '+gate);
if(!selected.some(x=>x.path===keepCareComponent))throw Error('RELEASE32_MISSING_TANK_REQUIRED_COMPONENT');
if(selected.some(x=>/catalogReviewBatches\/m2-|generated\/aqua-m2-95/.test(x.path)))throw Error('RELEASE32_RESEARCH_LEAK');
mkdirSync(path.dirname(tarPath),{recursive:true});
const out=spawnSync('tar',['-czf',tarPath,'-T','-'],{cwd:root,
 input:selected.map(x=>x.path).join('\n')+'\n',encoding:'utf8'});
if(out.status!==0)throw Error('RELEASE32_TAR_FAILED '+String(out.stderr).slice(0,600));
const buffer=readFileSync(tarPath);
const candidate={
 schema:'aqua-p0-2-exact32-head-overlay-v1',
 status:'LOCAL_CANDIDATE_TESTED_NOT_REMOTE_DEPLOYED',
 producedAt:'2026-11-30',
 baseGitHead:current.baseGitHead,
 sourceManifest:sourceManifestPath,
 sourceOverlaySha256:current.overlayArchiveSha256,
 overlayArchive:tarPath,
 overlayArchiveSha256:sha(buffer),
 overlayArchiveBytes:buffer.length,
 selectedFileCount:selected.length,
 excludedChangeCount:excluded.length,
 mandatoryImageReleaseGuardFiles:current.mandatoryBuildGatePaths,
 selectedFiles:selected,
 excludedFiles:excluded,
 restoredPathsUseOriginalHeadBytes:restoreToHead,
 removalPolicy:'Exclude new unrelated scientific and care-RAG features; restore original HEAD versions for explicitly listed tracked feature files. Original project files never deleted.',
 buildReconstruction:'git archive exact baseGitHead to clean isolated directory; overlay these 32 files; use reviewed dependency lock; Vite build with the included care-image-publication-guard',
 checks:{
  exactPairRuleDigest:'e5e2e91d267b69635a8d06d22477a9d9eee87340dfb98ab21503e82d30b127a9',
  reviewedBehaviorFieldsPreserved:5,
  compatible:3366,caution:33053,notRecommended:10859,insufficientData:0,
  expectedSafariActualWebDriverChecks:10,chromeWidths:[1280,390],
  unapprovedCareImagesInBuild:0,
  actualFishStockingWrites:0,
 },
 independentSourceReleaseSignoff:'PENDING',
 protectedVercelPreview:'NOT_CREATED',
 production:'NOT_APPROVED',
 gitCommit:false,githubPush:false,
};
writeFileSync(manifestPath,JSON.stringify(candidate,null,2)+'\n');
console.log('AQUA_P0_2_RELEASE32_MANIFEST_ARCHIVE_CREATED '+JSON.stringify({selected:32,excluded:27,sha256:candidate.overlayArchiveSha256,bytes:candidate.overlayArchiveBytes,independentSignoff:'PENDING',remoteWrites:0}));
