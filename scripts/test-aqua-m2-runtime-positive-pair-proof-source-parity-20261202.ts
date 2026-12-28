/**
 * Aqua P0: deterministic, IN-MEMORY authority parity regression.
 * A hypothetical approved pair fixture uses example.invalid. This is NOT
 * an actual reviewed scientific relation or usage-rights approval.
 * All runtime registry mutations are reset on finally; no filesystem, remote
 * API, publication, stocking, or model requests are performed.
 */
import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getCompatibilityEvidenceAudit, getReviewedPairRule } from '../src/data/compatibilityEvidence';
import {
  applyReviewedCompatibilityBootstrap, getRuntimeReviewedPairRule,
  getRuntimeCompatibilityStatus, resetRuntimeCompatibilityEvidenceForTest,
  type CompatibilityBootstrapResponse,
} from '../src/data/runtimeCompatibilityRegistry';
import { getPositiveCompatibilityProofGaps } from '../src/services/compatibility/compatibility-positive-proof-gate';
import { evaluateTankCompatibility } from '../src/services/compatibility/compatibility.service';
import { evaluateCompatibilityDecision } from '../src/modules/knowledge/compatibilityKnowledge';
import type { Aquarium, Fish } from '../src/types';

const find=(id:string): Fish=>{
  const fish=fishData.find(x=>x.id===id);
  assert.ok(fish);
  return fish;
};
const pair=[find('sp_0468'),find('sp_0469')] as const;
const audit=getCompatibilityEvidenceAudit();
assert.equal(audit.reviewedPairRules.filter(r=>r.verdict==='compatible').length,0);
assert.equal(getReviewedPairRule(pair[0].id,pair[1].id),undefined);
const citation=(s: {id:string;title:string;publisher:string;url:string;sourceType:string}) => ({
  id:s.id,title:s.title,publisher:s.publisher,url:s.url,sourceType:s.sourceType as
    'government' | 'peer_reviewed' | 'university' | 'curated_husbandry',
  reviewStatus:'reviewed' as const,version:1,
});
const stages=(id:string)=>audit.reviewedStageRiskProfiles.filter(r=>r.speciesId===id).map(r=>({
  ruleKey:id+':'+r.riskType,
  youngerStages:[...r.youngerStages],olderStages:[...r.olderStages],
  verdict:r.verdict,riskType:r.riskType,reason:r.reason,mitigation:[...r.mitigation],
  basis:r.basis,confidence:r.confidence,reviewStatus:'reviewed' as const,
  citations:r.citations.map(citation),
}));
const profiles=audit.reviewedProfiles.map(p=>({
  catalogKey:p.speciesId,
  behaviorTraits:[...p.behaviorTraits],minimumGroupSize:p.minimumGroupSize,
  predationTargets:[...p.predationTargets],confidence:p.confidence,
  reviewStatus:'reviewed' as const,citations:p.citations.map(citation),
  requiredFacts:[...(p.requiredFacts||[])],
  ...(p.stockingGuidance?{stockingGuidance:{...p.stockingGuidance,
    constraints:[...p.stockingGuidance.constraints],evidenceIds:[...p.stockingGuidance.evidenceIds]}}:{}),
  stageRiskRules:stages(p.speciesId),version:1,
}));
const originalPairs=audit.reviewedPairRules.map(r=>({
  catalogKeys:[...r.speciesIds].sort() as [string,string],
  verdict:r.verdict,riskType:r.riskType,reason:r.reason,
  mitigation:[...r.mitigation],basis:r.basis,confidence:r.confidence,
  reviewStatus:'reviewed' as const,citations:r.citations.map(citation),version:1,
}));
const fake={
  catalogKeys:[...pair.map(f=>f.id)].sort() as [string,string],
  verdict:'compatible' as const,riskType:'hypothetical_test_only',
  reason:'ISOLATED QA MOCK. No real publisher scientific review or stocking permission granted.',
  mitigation:['This simulated authorisation MUST NOT appear in published fish data.'],
  basis:'pair_rule' as const,confidence:'high' as const,reviewStatus:'reviewed' as const,
  citations:[{
    id:'qa-fictional-reviewed-pair-not-science',
    title:'Isolated runtime-only fixture (NOT scientific evidence)',
    publisher:'Aqua local QA',
    url:'https://example.invalid/isolated-positive-proof',
    sourceType:'curated_husbandry' as const,
    reviewStatus:'reviewed' as const,
    version:1,
  }],version:1,
};
const tank:Aquarium={
  id:'qa-in-memory-not-real',name:'QA only',fishes:[],waterType:'Freshwater',
  targetTemperature:'25',ph:'6.5',dimensions:{length:'120',width:'50',height:'50'},
  equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'},
};
const existingSpecies=[{species:pair[0],record:{quantity:8,batches:[{
  id:'qa-life-stage',quantity:8,entryDate:'2026-12-01T00:00:00.000Z',
  lifeStage:'adult' as const,reproductiveState:'normal' as const,
  stateUpdatedAt:'2026-12-01T00:00:00.000Z',
}]}}];
const context={tank,existingSpecies,candidateSpecies:pair[1],candidateQuantity:8,
  candidateLifeStage:'adult' as const,intent:'planned_addition' as const};
const gapOf=(gaps:ReturnType<typeof getPositiveCompatibilityProofGaps>,code:string)=>
  gaps.filter(g=>g.code===code);
resetRuntimeCompatibilityEvidenceForTest();
try {
  const missingBefore=getPositiveCompatibilityProofGaps(pair,undefined,context);
  assert.equal(gapOf(missingBefore,'positive_pair_direct_evidence_missing').length,1);
  const originalVerdict=evaluateTankCompatibility(context);
  assert.equal(originalVerdict.status,'insufficient_data');
  assert.equal(gapOf(missingBefore,'positive_species_risk_fields_unverified').length,0);
  assert.equal(gapOf(missingBefore,'positive_tank_space_unverified').length,0);
  assert.equal(gapOf(missingBefore,'positive_tank_water_unverified').length,0);
  assert.equal(gapOf(missingBefore,'positive_life_stage_unverified').length,0);

  const payload:CompatibilityBootstrapResponse={
    authority:'reviewed-git',profiles, pairRules:[...originalPairs,fake],
    counts:{profiles:profiles.length,pairRules:originalPairs.length+1},
  };
  const rejected=applyReviewedCompatibilityBootstrap({
    ...payload,pairRules:[...originalPairs,{...fake,citations:[{...fake.citations[0],reviewStatus:'draft'}]}],
  } as CompatibilityBootstrapResponse);
  assert.equal(rejected.source,'static-fallback',
    'Unsigned or unreviewed citations must be rejected by existing runtime authority');

  const status=applyReviewedCompatibilityBootstrap(payload);
  assert.equal(status.source,'reviewed-git');
  assert.equal(status.pairRules,originalPairs.length+1);
  assert.equal(getRuntimeReviewedPairRule(pair[0].id,pair[1].id)?.verdict,'compatible');
  assert.equal(getReviewedPairRule(pair[0].id,pair[1].id),undefined,
    'Git source snapshot and static fallback must stay separately identifiable');

  const runtimeGaps=getPositiveCompatibilityProofGaps(pair,undefined,context);
  assert.equal(gapOf(runtimeGaps,'positive_pair_direct_evidence_missing').length,0,
    'Positive proof must consult the SAME reviewed runtime PairRules as the canonical Domain engine');
  assert.equal(runtimeGaps.length,0,'All scientific and user-input dimensions were explicitly provided in QA');
  const result=evaluateTankCompatibility(context);
  assert.equal(result.status,'compatible',
    'Fully reviewed synthetic fixture should reach green ONLY inside isolated test runtime');
  assert.equal(result.metadata.authorityVersion.includes('reviewed-git'),true);
  const plannedPair=evaluateCompatibilityDecision({tank,items:pair.map((species,i)=>({
    species,quantity:8,origin:'candidate' as const,candidateLifeStage:'adult' as const,
  }))});
  assert.equal(plannedPair.status,'compatible',
    'Both new fish are user-planned adults, not imaginary residents with missing recorded ages');
  assert.equal(plannedPair.missingData.some(x=>x.code==='positive_life_stage_unverified'),false);
  assert.equal(plannedPair.passedRules.some(x=>x.code==='pair_trait_inference'),false,
    'A runtime-approved direct PairRule must not be described as missing direct research');
  const oneUnknown=evaluateCompatibilityDecision({tank,items:[
    {species:pair[0],quantity:8,origin:'candidate',candidateLifeStage:'adult'},
    {species:pair[1],quantity:8,origin:'candidate',candidateLifeStage:'unknown'},
  ]});
  assert.equal(oneUnknown.status,'insufficient_data');
  assert.ok(oneUnknown.missingData.some(x=>x.code==='positive_life_stage_unverified'));
  const actualResidentUnknown=evaluateCompatibilityDecision({tank,items:[
    {species:pair[0],quantity:8,origin:'existing',existingBatches:[],candidateLifeStage:'adult'},
    {species:pair[1],quantity:8,origin:'candidate',candidateLifeStage:'adult'},
  ]});
  assert.equal(actualResidentUnknown.status,'insufficient_data');
  assert.ok(actualResidentUnknown.missingData.some(x=>x.code==='positive_life_stage_unverified'),
    'A true existing aquarium fish with unrecorded life stage must remain held');
  const thirdSpecies=find('sp_0434');
  const threePlanned=evaluateCompatibilityDecision({tank,items:[
    ...pair.map(species=>({species,quantity:8,origin:'candidate' as const,candidateLifeStage:'adult' as const})),
    {species:thirdSpecies,quantity:8,origin:'candidate' as const,candidateLifeStage:'adult' as const},
  ]});
  assert.notEqual(threePlanned.status,'compatible',
    'Approving only ONE of three required pairs must not authorise all three fish');
  assert.ok(threePlanned.missingData.some(x=>x.code==='positive_pair_direct_evidence_missing')
    || threePlanned.warningRules.length>0 || threePlanned.blockingRules.length>0,
    'Every unapproved third-fish relation or real risk must remain visible');
  console.log('AQUA_M2_RUNTIME_PAIR_PLANNED_TWO_FISH_LIFECYCLE_PASS',JSON.stringify({
    fullyPlannedTwoAdultStatus:plannedPair.status,
    onePlannedLifeStageUnknownStatus:oneUnknown.status,
    realResidentWithoutRecordedStageStatus:actualResidentUnknown.status,
    candidateStagesEntered:2,realStockingOrDatabaseWrites:0,
  }));
  console.log('AQUA_M2_RUNTIME_POSITIVE_PAIR_EVIDENCE_OWNER_PARITY_PASS',JSON.stringify({
    pair:pair.map(f=>f.id),hypotheticalOnly:true,
    initialStatus:originalVerdict.status,withIsolatedMock:result.status,
    runtimeSource:status.source,reviewedRuleCount:status.pairRules,
    rejectUnreviewedCitation:true,allUserFieldsSupplied:true,
    actualScienceApprovalCount:0,productionWrites:0,
  }));
}finally{
  resetRuntimeCompatibilityEvidenceForTest();
}
assert.equal(getRuntimeCompatibilityStatus().source,'static-fallback');
assert.equal(getRuntimeReviewedPairRule(pair[0].id,pair[1].id),undefined);
assert.equal(gapOf(getPositiveCompatibilityProofGaps(pair,undefined,context),
  'positive_pair_direct_evidence_missing').length,1);
console.log('AQUA_M2_RUNTIME_PAIR_QA_RESET_FAIL_CLOSED_PASS');
