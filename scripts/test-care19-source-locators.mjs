import assert from 'node:assert/strict';
import fs from 'node:fs';
const e=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_CARE19_ATOMIC_SOURCE_LOCATORS_2026-11-03.json','utf8'));
const p=JSON.parse(fs.readFileSync(e.parentPacket,'utf8'));
const g=p.guides.find(x=>x.id===e.guideId);
assert.ok(g);
assert.equal(g.guideTextSha256,e.guideTextSha256,'canonical guide source SHA drift');
assert.equal(e.authority,'CANDIDATE_NOT_REVIEWED');
assert.equal(e.runtimeAdmitted,false);
assert.equal(e.citationAllowed,false);
assert.equal(e.expertSignoff,false);
assert.equal(p.approvedClaims,0);
const claims=new Set(g.claims.map(x=>x.id)), sources=new Set(e.sourceLocations.map(x=>x.id));
assert.equal(claims.size,3);
assert.equal(e.atomicClaims.length,8);
for(const c of e.atomicClaims){assert.ok(claims.has(c.parentClaimId));assert.ok(['direct','conditional','not_established'].includes(c.candidateSupport));assert.ok(c.caveat.length>10);for(const s of c.sourceIds)assert.ok(sources.has(s));if(c.candidateSupport==='not_established')assert.equal(c.sourceIds.length,0);}
assert.equal(e.atomicClaims.filter(x=>x.candidateSupport==='not_established').length,1);
console.log('PASS Care19: 3 parent claims / 8 atomic propositions / 1 unsupported limit / 0 authority promotion');
