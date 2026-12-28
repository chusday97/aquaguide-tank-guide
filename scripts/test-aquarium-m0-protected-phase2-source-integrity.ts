import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {getKnowledgeSource} from '../src/modules/knowledge/knowledgeSources';
import {getPhase2Authority} from '../src/modules/knowledge/phase2AuthorityRegistry';

// Release-scope source-integrity guard only. It does NOT certify the
// scientific truth of a publisher passage or approve its content for M0.
const m=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_RELEASE_SCOPE_MANIFEST_2026-11-02.json','utf8'));
type Input={path:string;sha256:string;reviewBoundary:string;gitStatus:string};
const byPath=new Map<string,Input>();
for(const key of ['api_bundle','web_entry','type_only_source']){
 for(const item of m.scopes[key].inputs as Input[])byPath.set(item.path,item);
}
const files=[...byPath.values()].filter(f=>/^src\/modules\/knowledge\/phase2Batch\d+Authority\.ts$/.test(f.path)
 && f.reviewBoundary==='FROZEN_SHARED_REVIEW'&&f.gitStatus!=='tracked_clean');
assert.equal(files.length,58,'risk-listed reviewed batch count changed; review scope');
let fields=0,supported=0,unknown=0,sources=0;
let numericIntervals=0;
for(const file of files){
 const match=file.path.match(/phase2Batch(\d+)Authority\.ts$/);
 assert.ok(match);
 const batchId=match[1];
 const digest=crypto.createHash('sha256').update(fs.readFileSync(file.path)).digest('hex');
 assert.equal(digest,file.sha256,'authority batch changed since protected-source inventory: '+file.path);
 const imported=await import('../src/modules/knowledge/phase2Batch'+batchId+'Authority');
 const batch=imported['phase2Batch'+batchId+'Authority'] as Record<string,Record<string,{
  status:string;citationIds:string[];factEvidence:string;waterChangeCycleDays?:number;
 }>>;
 assert.ok(batch,'batch not imported '+batchId);
 for(const [speciesId,record] of Object.entries(batch)){
  for(const [field,fact] of Object.entries(record)){
   fields++;
   assert.ok(['reviewed_supported','reviewed_unknown'].includes(fact.status));
   assert.ok(fact.factEvidence.trim().length>15,'evidence or limitation must be meaningful '+speciesId+'/'+field);
   assert.ok(fact.citationIds.length>0,'missing publisher source '+speciesId+'/'+field);
   if(fact.status==='reviewed_supported'){
    supported++;
    assert.equal(getPhase2Authority(speciesId)?.[field as 'feeding'|'care'|'environment']?.status,'reviewed_supported',
      'later batch silently revoked approved field: '+speciesId+'/'+field);
   }else{
    unknown++;
    assert.equal(fact.waterChangeCycleDays,undefined,
      'an unknown care field cannot authorize a numeric water-change interval '+speciesId+'/'+field);
   }
   for(const sourceId of fact.citationIds){
    sources++;
    const source=getKnowledgeSource(sourceId);
    assert.ok(source,'unregistered source '+sourceId);
    if(fact.status==='reviewed_supported')assert.equal(source.reviewStatus,'reviewed',
      'supported fact cited an unreviewed source '+sourceId);
   }
   if(fact.waterChangeCycleDays!==undefined){
    numericIntervals++;
    assert.equal(field,'care');
    assert.equal(fact.status,'reviewed_supported');
    assert.ok(Number.isFinite(fact.waterChangeCycleDays)&&fact.waterChangeCycleDays>0);
   }
  }
 }
}
assert.equal(fields,519);
assert.equal(supported,229);
assert.equal(unknown,290);
assert.equal(numericIntervals,2);
console.log(JSON.stringify({gate:'M0_58_PROTECTED_PHASE2_BATCH_SOURCE_INTEGRITY',result:'PASSED',files:58,
 fields,supported,explicitUnknown:unknown,citationReferencesChecked:sources,missingSources:0,
 supportedCitationsUnreviewed:0,unknownWithNumericMaintenanceIntervals:0,
 numericReviewedMaintenanceIntervals:numericIntervals,scientificClaimReview:'NOT_TESTED'}));
