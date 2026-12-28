import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {careTopicsData} from '../src/data/careTopicsData';
import {getCareActionEvidence,careActionReviewRegistry} from '../src/data/careEvidence';
import {careGuideVersionManifest} from '../src/data/careGuideVersionManifest.generated';
import {runAquariumKeywordBaseline} from '../src/modules/knowledge/retrieval/retrieval.baseline';
const p=JSON.parse(readFileSync('evals/aquarium-qa/m0-care03-source-passages-candidate.v1.json','utf8'));
assert.equal(p.schemaVersion,1);assert.equal(p.caseId,'M0-01');assert.equal(p.guideId,'care_03');
assert.equal(p.evidenceState,'public_originals_checked_not_runtime_admitted');
const m=careGuideVersionManifest.care_03;
assert.equal(p.manifest.textSha256,m.textSha256,'Guide source text has changed');
assert.equal(p.manifest.actionEvidenceSha256,m.actionEvidenceSha256,'action evidence has changed');
assert.equal(m.reviewStatus,'unverified');assert.equal(m.sourceReviewedAt,null);
const t=careTopicsData.find(t=>t.id==='care_03');assert.ok(t);
const a=getCareActionEvidence(t);assert.equal(a.length,6);
assert.deepEqual(p.candidates.map((c:any)=>c.actionId).sort(),a.map(x=>x.id).sort());
for(const c of p.candidates){const item=a.find(x=>x.id===c.actionId);assert.ok(item);
 assert.equal(c.admission,'pending');assert.equal(item.reviewStatus,'draft');assert.equal(item.bindingStatus,'explicit_candidate');
 assert.equal(careActionReviewRegistry[c.actionId],undefined);
 assert.ok(c.publicSourceCandidates.length>0);
 for(const s of c.publicSourceCandidates){
  assert.ok(s.url.startsWith('https://')&&s.section&&s.scope);
  if(s.currentBinding)assert.ok(item.citations.some(x=>x.url===s.url),'false current binding '+c.actionId);
 }
}
const hit=runAquariumKeywordBaseline('新缸养水几天能放鱼？');
assert.ok(hit.results.slice(0,4).some(x=>x.unit.id==='care:care_03:summary'));
assert.ok(hit.results.filter(x=>x.unit.id.startsWith('care:care_03:')).every(x=>x.unit.metadata.reviewStatus==='pending'));
assert.ok(p.candidates.find((x:any)=>x.actionId==='care_03:immediate:2').publicSourceCandidates.some((x:any)=>x.url.includes('/aquatic-systems/environmental-diseases-of-aquatic-animals-in-aquatic-systems')&&!x.currentBinding));
console.log('M0_CARE03_CANDIDATE_GATE=PASS six current actions; SHA pinned; source candidate not admitted; no self-review');
