import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const e=JSON.parse(readFileSync('evals/aquarium-qa/M0_CARE06_ATOMIC_SOURCE_LOCATORS_2026-11-03.json','utf8'));
const p=JSON.parse(readFileSync(e.parentPacket,'utf8'));
const g=p.guides.find(x=>x.id===e.guideId);
assert.ok(g,'actual Guide missing');
assert.equal(g.guideTextSha256,e.guideTextSha256,'Guide changed—re-review sources');
assert.deepEqual([e.authority,e.runtimeAdmitted,e.citationAllowed,e.expertSignoff,e.approvedClaims],['CANDIDATE_NOT_REVIEWED',false,false,false,0]);
assert.equal(p.approvedClaims,0);
assert.equal(g.claims.length,3);
assert.ok(g.claims.every(c=>c.reviewStatus==='pending' && c.reviewer===null && c.verifiedSourcePassageLocator===null),'parent claims must still require independent approval');
const parents=new Set(g.claims.map(x=>x.id)), sources=new Map(e.sourceLocations.map(x=>[x.id,x]));
assert.equal(e.atomicClaims.length,11);
assert.equal(new Set(e.atomicClaims.map(c=>c.id)).size,11);
for(const c of e.atomicClaims){
 assert.ok(parents.has(c.parentClaimId),'claim must reference live guide');
 assert.ok(['direct','conditional','not_established'].includes(c.candidateSupport));
 assert.ok(c.ceiling.length>12,'no broad unconditional source approval');
 assert.ok(c.proposition.length>12);
 if(c.candidateSupport==='not_established') assert.equal(c.sourceIds.length,0,'unproven causal claim cannot be cited');
 else assert.ok(c.sourceIds.length>=1);
 for(const s of c.sourceIds){const src=sources.get(s);assert.ok(src,'missing source '+s);assert.ok(/^https:\/\//.test(src.url));assert.ok(src.locator.length>25);}
}
assert.equal(e.negativeControls.length,5);
assert.ok(e.negativeControls.some(x=>x.mustNotConclude==='normality_proves_safety'));
assert.ok(e.negativeControls.some(x=>x.mustNotConclude==='bubble_nest_identification'));
assert.ok(e.sourceLocations.some(s=>!s.inExistingGuideCandidateList),'supplemental unregistered sources must be explicitly distinguished');
assert.ok(e.sourceLocations.some(s=>s.origin==='veterinary reference'));
console.log('CARE06_CLAIMS_LOCAL_INTEGRITY_PASS 3 parents, 11 candidate atoms, 5 negative controls, 0 review/citation promotions');
