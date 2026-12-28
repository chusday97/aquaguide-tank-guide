import assert from 'node:assert/strict';
import fs from 'node:fs';
const e=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_CARE04_ATOMIC_SOURCE_LOCATORS_2026-11-03.json','utf8'));
const p=JSON.parse(fs.readFileSync(e.parentPacket,'utf8'));
const g=p.guides.find(x=>x.id===e.guideId);
assert.ok(g);assert.equal(g.guideTextSha256,e.guideTextSha256,'SHA drift requires independent reassessment');
assert.equal(e.authority,'CANDIDATE_NOT_REVIEWED');assert.equal(e.runtimeAdmitted,false);assert.equal(e.citationAllowed,false);assert.equal(e.expertSignoff,false);
assert.equal(p.approvedClaims,0);assert.equal(g.claims.length,3);
assert.ok(g.claims.every(c=>c.reviewStatus==='pending'&&c.reviewer==null));
assert.equal(e.atomicClaims.length,9);assert.equal(e.negativeControls.length,6);
const sources=new Set(e.sourceLocations.map(s=>s.id)),parents=new Set(g.claims.map(x=>x.id));
assert.equal(sources.size,e.sourceLocations.length);
for(const a of e.atomicClaims){assert.ok(parents.has(a.parentClaimId));assert.ok(['direct','conditional','not_established'].includes(a.candidateSupport));assert.ok(a.ceiling.length>10);if(a.candidateSupport==='not_established')assert.deepEqual(a.sourceIds,[]);else assert.ok(a.sourceIds.length>=1);for(const s of a.sourceIds)assert.ok(sources.has(s));}
assert.ok(e.atomicClaims.filter(x=>x.candidateSupport==='not_established').length>=1);
console.log('CARE04_SOURCE_LOCATORS_LOCAL_PASS 3 parent claims 9 atomic candidates 6 negative controls 0 citation promotions');
