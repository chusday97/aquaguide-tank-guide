import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const a=JSON.parse(readFileSync('evals/aquarium-qa/M0_CARE08_ATOMIC_SOURCE_LOCATORS_2026-11-03.json','utf8'));
const root=JSON.parse(readFileSync(a.parentPacket,'utf8'));const g=root.guides.find(x=>x.id===a.guideId);assert.ok(g);
assert.equal(g.guideTextSha256,a.guideTextSha256,'Guide drift; source review invalid');
assert.equal(g.claims.length,3);assert.ok(g.claims.every(x=>x.reviewStatus==='pending'&&x.verifiedSourcePassageLocator===null));
assert.deepEqual([a.authority,a.runtimeAdmitted,a.citationAllowed,a.expertSignoff,a.approvedClaims],['CANDIDATE_NOT_REVIEWED',false,false,false,0]);assert.equal(root.approvedClaims,0);
assert.equal(a.atomicClaims.length,10);assert.equal(a.negatives.length,6);
const sources=new Set(a.sources.map(x=>x.id));const parents=new Set(g.claims.map(x=>x.id));
for(const x of a.atomicClaims){assert.ok(parents.has(x.parent));assert.ok(['direct_candidate','conditional_candidate','not_established'].includes(x.support));assert.ok(x.ceiling.length>14);if(x.support==='not_established')assert.deepEqual(x.sourceIds,[]);else assert.ok(x.sourceIds.length>0);for(const sid of x.sourceIds)assert.ok(sources.has(sid));}
assert.ok(a.atomicClaims.find(x=>x.id==='C08-1c').support==='not_established');console.log('CARE08_CLAIM_CANDIDATE_SOURCE_INTEGRITY_PASS 3 pending parents, 10 atomic, 6 negatives, 0 citation promotion');
