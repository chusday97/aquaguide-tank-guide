import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const batch='evaluation/product/aqua-m2-full-308-existing-reviewer-batch-20261128.json';
const input='evaluation/product/aqua-m2-full-308-verified-source-passages-20261128.json';
const attempts='evaluation/product/aqua-m2-independent-field-review-attempts.json';
const sha=(content:string|Buffer)=>createHash('sha256').update(content).digest('hex');
const before=existsSync(attempts)?sha(readFileSync(attempts)):'NOT_PRESENT';
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'));
const source=read(input);
assert.equal(source.length,1,'only the corrected, not-yet-attempted Gong source should be reviewer-ready');
assert.equal(source[0].sourceId,'m2-ccby-gong2025-kryptopterus-schooling');
const allSources=read('evaluation/product/aqua-m2-commercial-verified-original-passages.json');
assert.equal(allSources.length,2,'both original publisher sources remain preserved');
const gong=allSources.find((row:any)=>row.sourceId==='m2-ccby-gong2025-kryptopterus-schooling');
assert.ok(gong,'GONG_PUBLISHER_ABSTRACT_SOURCE_MISSING');
assert.ok(gong.originalPassage.length>1000,'GONG_ABSTRACT_MUST_NOT_BE_A_SHORT_EXCERPT');
assert.ok(gong.originalPassage.startsWith('Environmental stressors such as hypoxia'),
 'GONG_ABSTRACT_START_MUST_MATCH_PUBLISHER');
assert.ok(gong.originalPassage.includes('School structure, including nearest-neighbor distance')&&
 gong.originalPassage.includes('below 25% oxygen saturation')&&gong.originalPassage.endsWith('swarms.'),
 'GONG_ABSTRACT_MUST_INCLUDE_COMPLETE_GROUP-STRUCTURE_AND_OXYGEN-THRESHOLD_RESULTS');
assert.equal(sha(gong.originalPassage),gong.originalPassageSha256,
 'GONG_FULL_ABSTRACT_SHA256_MUST_MATCH');
const batchData=read(batch);
assert.equal(batchData.independentReviewerWork.length,1,
 'the previously attempted Smith task must not be automatically requeued');
const run=(sourcesPath:string,additional:string[]=[])=>spawnSync(process.execPath,[
 '--import','tsx','scripts/run-aqua-m2-independent-field-review.ts',
 '--batch='+batch,'--verified-sources='+sourcesPath,...additional,
],{cwd:process.cwd(),encoding:'utf8',timeout:30_000});
const valid=run(input,['--verify-only=true']);
assert.equal(valid.status,0,valid.stderr);
assert.match(valid.stdout,/AQUA_M2_INDEPENDENT_REVIEWER_SOURCE_PRECHECK_PASS/);
assert.match(valid.stdout,/"originalPublisherFilesVerified":1/);
assert.equal(source[0].originalPassageSha256,gong.originalPassageSha256,
 'REVIEWER_BATCH_MUST_CARRY_THE_CORRECTED_FULL_ABSTRACT_SHA');
assert.match(valid.stdout,/"modelCalls":0/);
const unapproved=run(input);
assert.notEqual(unapproved.status,0);
assert.match(unapproved.stderr,/AQUA_M2_REVIEWER_DISPATCH_REQUIRES_EXPLICIT_BOUNDED_COST_APPROVAL/);
const mutations=[
 ['fake-publication-text',(s:any[])=>{
   s[0].originalPassage='Invented unrelated text containing Kryptopterus vitreolus fake schooling study conclusions. This does not appear in the original PDF.';
   s[0].originalPassageSha256=sha(s[0].originalPassage);
 },/AQUA_M2_REVIEWER_PASSAGE_NOT_IN_PUBLISHER_PDF/],
 ['modified-original-sha',(s:any[])=>{s[0].originalPublisherSha256='0'.repeat(64)},/AQUA_M2_REVIEWER_ORIGINAL_SOURCE_HASH_MISMATCH/],
 ['noncommercial-license',(s:any[])=>{s[0].license='CC-BY-NC-4.0'},/AQUA_M2_COMMERCIAL_REVIEW_REQUIRES_EXACT_RECORD_RIGHTS/],
 ['wrong-taxon',(s:any[])=>{s[0].scientificName='Other species'},/AQUA_M2_COMMERCIAL_REVIEW_REQUIRES_EXACT_RECORD_RIGHTS/],
 ['unverified-field-rights',(s:any[])=>{s[0].upstreamRightsVerified=false},/AQUA_M2_COMMERCIAL_REVIEW_REQUIRES_EXACT_RECORD_RIGHTS/],
 ['forged-final-science-approval',(s:any[])=>{s[0].finalScienceSignoff=true},/AQUA_M2_COMMERCIAL_REVIEW_REQUIRES_EXACT_RECORD_RIGHTS/],
 ['missing-article-license',(s:any[])=>{s[0].publisherLicenseDeclarationPresent=false},/AQUA_M2_COMMERCIAL_REVIEW_REQUIRES_EXACT_RECORD_RIGHTS/],
 ['publisher-path-escape',(s:any[])=>{s[0].originalPublisherArtifactPath='/private/etc/hosts'},/AQUA_M2_REVIEWER_ORIGINAL_SOURCE_PATH_DENIED/],
] as const;
const dir=mkdtempSync(join(tmpdir(),'aqua-m2-original-source-proof-'));
try{
 for(const [name,mutate,error] of mutations){
   const s=structuredClone(source);
   mutate(s);
   const dest=join(dir,name+'.json');
   writeFileSync(dest,JSON.stringify(s));
   const result=run(dest,['--verify-only=true']);
   assert.notEqual(result.status,0,'forged input must be rejected: '+name);
   assert.match(result.stderr,error,'right reason must fail closed: '+name);
 }
}finally{rmSync(dir,{recursive:true,force:true})}
const after=existsSync(attempts)?sha(readFileSync(attempts)):'NOT_PRESENT';
assert.equal(after,before,'all true and false preflight tests MUST NOT write the billed model call ledger');
console.log('AQUA_M2_ORIGINAL_REVIEWER_PUBLISHER_PROOF_NEGATIVE_PASS',JSON.stringify({
 originalPdfSourceReviews:2,validNoChargePreflight:true,
 invalidSourceCases:mutations.length,feeApprovalRequired:true,
 modelCalls:0,ledgerWrites:0,fieldApprovals:0,pairRuleWrites:0,
}));
