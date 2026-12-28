import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { validateCareImageReleaseManifest } from './release/care-image-publication-guard.ts';
const summary = { cases: [], approvedFiles:0 };
const check=(name,fn)=>{fn();summary.cases.push(name)};
const folder=mkdtempSync(join(tmpdir(),'aqua-care-approval-test-'));
const imageUrl='/care-guides-handdrawn/covers/test_cover.jpg';
const approved={path:imageUrl,reviewStatus:'approved',canRelease:true,
 sha256:'',approvedBy:'Independent Reviewer',reviewedAt:'2026-11-22T10:00:00Z',
 licenseEvidence:'user-original image with source provenance and explicit publication authorization'};
try{
 const image=Buffer.from('Aqua isolated synthetic approval asset, never shipped');
 const f=resolve(folder,'.'+imageUrl);
 const fs=await import('node:fs');
 fs.mkdirSync(resolve(f,'..'),{recursive:true});writeFileSync(f,image);
 approved.sha256=createHash('sha256').update(image).digest('hex');
 check('positive_isolated_approval_with_SHA_reviewer_license',()=>{
  const found=validateCareImageReleaseManifest(folder,{items:[approved]});
  assert.equal(found.length,1);assert.equal(found[0].path,imageUrl);
 });
 check('current_formal_manifest_zero_release',()=>{
  const formal=JSON.parse(readFileSync('evals/visual-audit/CARE_IMAGE_APPROVAL_MANIFEST_2026-11-03.json','utf8'));
  assert.equal(formal.summary.approved,0);
  assert.equal(validateCareImageReleaseManifest(resolve('public'),formal).length,0);
 });
 check('reject_missing_rights',()=>{
  assert.throws(()=>validateCareImageReleaseManifest(folder,{items:[{...approved,licenseEvidence:''}]}),/APPROVAL_INVALID/);
 });
 check('reject_missing_reviewer',()=>{
  assert.throws(()=>validateCareImageReleaseManifest(folder,{items:[{...approved,approvedBy:''}]}),/APPROVAL_INVALID/);
 });
 check('reject_stale_sha',()=>{
  assert.throws(()=>validateCareImageReleaseManifest(folder,{items:[{...approved,sha256:'a'.repeat(64)}]}),/SHA_MISMATCH/);
 });
 check('reject_mixed_status',()=>{
  assert.throws(()=>validateCareImageReleaseManifest(folder,{items:[{...approved,canRelease:false}]}),/APPROVAL_INVALID/);
 });
 check('reject_path_traversal',()=>{
  assert.throws(()=>validateCareImageReleaseManifest(folder,{items:[{...approved,path:'/care-guides-handdrawn/../secret.jpg'}]}),/APPROVAL_INVALID/);
 });
 check('reject_duplicate',()=>{
  assert.throws(()=>validateCareImageReleaseManifest(folder,{items:[approved,approved]}),/DUPLICATE/);
 });
 check('build_has_no_care_image_assets',()=>{
  assert.equal(existsSync('dist/care-guides-handdrawn'),false);
 });
 check('non_care_public_asset_preserved',()=>{
  assert.equal(existsSync('dist/favicon.svg'),true);
 });
 check('original_draft_asset_preserved',()=>{
  assert.equal(existsSync('public/care-guides-handdrawn/covers/04_cloudy_water_cover.jpg'),true);
 });
}finally{rmSync(folder,{recursive:true,force:true})}
console.log('AQUA_CARE_PUBLISH_BUILD_QA_PASS '+JSON.stringify({checks:summary.cases.length,checksPassed:summary.cases,productionFiles:0}));
