import assert from 'node:assert/strict';
import { audit } from './audit-aqua-launch-gh-source-candidates-20261121';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { fishData } from '../src/data/fishData';
import { getPositiveCompatibilityProofGaps } from '../src/services/compatibility/compatibility-positive-proof-gate';

assert.equal(audit.schemaVersion,1);
assert.equal(audit.summary.launchEntries,30);
assert.equal(audit.summary.launchFish,26);
assert.equal(audit.summary.launchInvertebrates,4);
assert.equal(audit.entries.length,12);
assert.equal(audit.summary.missingGhFishCount,8);
assert.equal(audit.summary.missingGhInvertebrateCount,4);
assert.equal(audit.summary.exactTaxonNumericFishBaseCandidates,3);
assert.equal(audit.summary.otherResearchOnlyHolds,9);
assert.equal(audit.summary.reviewedFieldPromotions,0);
assert.equal(audit.summary.approvedPositiveRules,0);
assert.equal(audit.summary.entriesApprovedForRuntime,0);
assert.equal(audit.summary.entriesApprovedForPublication,0);
assert.deepEqual(audit.appliedSpeciesKnowledgePatches,[]);
assert.deepEqual(audit.positivePairRulePatches,[]);
assert(audit.entries.every(row => row.allowedInRuntimeKnowledge===false
  && row.approvedForPublicRepublishing===false
  && row.approvedAsPositiveCompatibilityProof===false
  && row.independentFieldReviewerStatus==='PENDING'));
for (const row of audit.entries) {
  const species=fishData.find(f=>f.id===row.catalogId);
  assert(species,'research candidate missing live catalog object');
  assert.equal(species.scientificName,row.catalogScientificName);
  const environment=getReviewedSpeciesKnowledgeForFish(species)?.environment;
  assert(!environment?.hardnessDgh,
    'source candidate accidentally inserted into approved runtime GH: '+row.catalogId);
  assert(row.candidate.sourceUrl.startsWith('https://'));
  assert(row.candidate.originalContentSha256===null,
    'do not fabricate source SHA for unavailable raw source');
  if(row.lifeType==='invertebrate')assert(row.reviewPriority.startsWith('HOLD_'));
}
const exact=audit.entries.filter(x=>x.reviewPriority.startsWith('P0_'));
assert.deepEqual(exact.map(x=>x.catalogId).sort(),['sp_0013','sp_0451','sp_0475']);
assert(exact.every(row=>row.candidate.sourceScope==='exact_species'
  && row.candidate.sourceLicence.includes('CC BY-NC 4.0')
  && row.candidate.sourceGH?.unit==='dH'
  && row.candidate.sourcePageFetchStatus.startsWith('publisher_mirror_http_200')));
const lead=(id:string)=>fishData.find(f=>f.id===id)!;
const gaps=getPositiveCompatibilityProofGaps([lead('sp_0013'),lead('sp_0475')]);
assert(gaps.some(g=>g.code==='positive_pair_direct_evidence_missing'),
  'new source lookup must never become an automatic positive PairRule');
console.log('AQUA_GH_SOURCE_RESEARCH_PERMISSION_AND_POSITIVE_GATE_PASS',
 JSON.stringify({subjects:audit.entries.length,fish:8,invertebrates:4,
 exactTaxonSourceLeads:3,approvedRuntimeGH:0,approvedPositivePairs:0}));
