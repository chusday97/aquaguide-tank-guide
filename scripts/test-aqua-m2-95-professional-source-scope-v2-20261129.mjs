import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => JSON.parse(readFileSync(path, 'utf8'));
const report = read('evaluation/product/aqua-m2-95-professional-source-scope-v2-20261129.json');
const original = read('evaluation/product/aqua-m2-95-licensed-source-match-batch-20261129.json');
const csv = readFileSync('evaluation/product/aqua-m2-95-professional-source-scope-v2-20261129.csv','utf8');

function validate(data) {
  assert.equal(data.rows.length,95);
  assert.equal(data.summary.fieldGaps,95);
  assert.equal(data.summary.remainingUnreadyGapFields,95);
  assert.equal(data.summary.newCommercialHusbandrySourceMatchesVerifiedThisPass,0);
  assert.equal(data.summary.newlyFormalApprovedFields,0);
  assert.equal(data.summary.modelCalls,0);
  assert.equal(data.summary.cloudWrites,0);
  assert.equal(data.summary.pairRuleWrites,0);
  assert.equal(data.summary.speciesIdsWithGaps,39);
  assert.equal(data.summary.uniqueScientificNamesWithGaps,36);
  assert.equal(data.summary.duplicatedScientificNameGroups,3);
  assert.equal(data.summary.atRiskFieldSlotsIfJoinedByName,14);
  assert.deepEqual([...data.rows.map(r=>r.fieldKey)].sort(),[...original.rows.map(r=>r.fieldKey)].sort());
  assert.equal(new Set(data.rows.map(r=>r.fieldKey)).size,95);
  const count={nc:0,site:0,original:0,fieldsWithSources:0};
  for(const row of data.rows) {
    assert.equal(row.formalScienceApproval,false);
    assert.equal(row.recordRightsApproved,false);
    assert.equal(row.fieldAuthorityApproved,false);
    assert.equal(row.compatiblePairRuleAllowed,false);
    assert.equal(row.mayPassScienceReviewAsHusbandryMinimum,false);
    assert.equal(row.candidateValuesAreUnapproved,true);
    assert.equal(row.sourceCandidates.length,row.sourceCandidateCount);
    if(row.sourceCandidateCount)count.fieldsWithSources++;
    for(const c of row.sourceCandidates) {
      assert.equal(c.approved,false);
      assert.ok(c.exactSpeciesPage?.startsWith('https://'));
      assert.ok(typeof c.license==='string'&&c.license.length>4);
      assert.ok(c.route!=='READY_FOR_PRODUCTION');
      if(c.route==='NONCOMMERCIAL_HISTORICAL_SOURCE_ONLY') {
        count.nc++;
        assert.equal(c.originalValue,null);
        assert.ok(c.license.includes('NC'));
        assert.ok(c.sourceUnderlyingOriginal?.includes('hessen.de'));
      }
      if(c.route==='COMMERCIAL_CLAIM_UPSTREAM_RIGHTS_AND_SCIENTIFIC_SCOPE_PENDING')count.site++;
      if(c.route==='ORIGINAL_INDEPENDENT_REVIEWER_READY_SOURCE_OBSERVATION_ONLY')count.original++;
    }
    if(row.identityCrossRecordHold) {
      assert.ok(row.relatedSpeciesIds.length>=1);
      assert.equal(row.fieldAuthorityApproved,false);
    }
  }
  assert.deepEqual(count,{nc:7,site:2,original:1,fieldsWithSources:8});
  assert.equal(data.distinctNameMultiIdRisk.length,3);
  for(const g of data.distinctNameMultiIdRisk) {
    assert.equal(g.speciesIds.length,2);
    assert.equal(g.disposition,'DO_NOT_AUTO_JOIN_OR_CROSS_APPROVE_BY_SCIENTIFIC_NAME');
  }
  assert.ok(data.newProfessionalDataSourceScreen.every(s=>s.eligible95FieldClaims===0));
}
validate(report);
assert.equal(csv.split('\n').filter(Boolean).length,98); // header plus 97 candidate-expanded rows
for(const [name,mutate] of [
  ['FALSE_FIELD_AUTHORITY',d=>d.rows[0].fieldAuthorityApproved=true],
  ['FALSE_COMMERCIAL_REUSE',d=>d.rows.find(r=>r.sourceCandidates.some(c=>c.route==='NONCOMMERCIAL_HISTORICAL_SOURCE_ONLY')).sourceCandidates.find(c=>c.route==='NONCOMMERCIAL_HISTORICAL_SOURCE_ONLY').license='CC-BY-4.0'],
  ['IDENTITY_COLLISION_BYPASS',d=>d.distinctNameMultiIdRisk[0].disposition='AUTO_MERGE_BY_NAME'],
  ['FALSE_HUSBANDRY_PASS',d=>d.rows[0].mayPassScienceReviewAsHusbandryMinimum=true],
  ['DUPLICATE_FIELD_KEY',d=>d.rows[1].fieldKey=d.rows[0].fieldKey],
  ['SOURCE_COUNT_FRAUD',d=>d.summary.newCommercialHusbandrySourceMatchesVerifiedThisPass=5],
]) {
  const d=structuredClone(report);mutate(d);
  assert.throws(()=>validate(d),undefined,'must reject '+name);
  console.log('AQUA_M2_95_SCOPE_NEGATIVE_REJECT',name);
}
console.log('AQUA_M2_95_PROFESSIONAL_SOURCE_SCOPE_NEGATIVE_GATES_PASS',JSON.stringify({rows:95,expandedCsvRows:97,licenseRestrictedSourceClues:7,commercialUnapprovedSourceClues:2,originalReviewerObservationTasks:1,identityDuplicateGroups:3,mutationsRejected:6,formalApprovals:0,paidModelCalls:0}));
