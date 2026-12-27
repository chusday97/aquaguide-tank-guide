import type { Aquarium, Fish, AquariumSpeciesBatch, CompatibilityLifeStage } from '../../types';
import { evaluateTankCompatibility, type CompatibilityEvidenceProvider, type TankCompatibilityResult, type TankCompatibilityRule, type TankCompatibilityStatus } from '../../services/compatibility/compatibility.service';
import type { CompatibilityDecisionReadiness } from '../../../packages/domain-rules/src';
import { getReviewedCompatibilityProfileForFish } from '../../data/compatibilityEvidence';
import { getRuntimeReviewedPairRule } from '../../data/runtimeCompatibilityRegistry';
import { consolidateCompatibilityRules } from '../../lib/compatibility/rule-semantics';
import type { CompatibilityDecision, CompatibilityRelationship, CompatibilityRiskType, PairCompatibilityResult } from './knowledge.types';
export type CompatibilityItem = {
  species: Fish;
  quantity?: number;
  origin?: 'candidate' | 'existing';
  /** Only genuinely recorded tank stages; never infer ages from species data. */
  existingBatches?: AquariumSpeciesBatch[];
  /** Explicit candidate stage selected for this evaluation; not persisted. */
  candidateLifeStage?: CompatibilityLifeStage;
};

export type EvaluateCompatibilityDecisionInput = {
  tank?: Aquarium | null;
  items: CompatibilityItem[];
  evidenceProvider?: CompatibilityEvidenceProvider;
};

const getQuantity = (value?: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : 1;
};

const normalizeCompatibilityItems = (items: CompatibilityItem[]) => {
  const bySpeciesId = new Map<string, CompatibilityItem>();
  items.forEach(item => {
    const speciesId = item.species?.id;
    if (!speciesId) return;
    const current = bySpeciesId.get(speciesId);
    if (!current) {
      bySpeciesId.set(speciesId, { ...item, quantity: getQuantity(item.quantity) });
      return;
    }
    bySpeciesId.set(speciesId, {
      ...current,
      quantity: getQuantity(current.quantity) + getQuantity(item.quantity),
      existingBatches: current.existingBatches !== undefined || item.existingBatches !== undefined
        ? [...(current.existingBatches ?? []), ...(item.existingBatches ?? [])] : undefined,
      candidateLifeStage: item.candidateLifeStage ?? current.candidateLifeStage,
      origin: current.origin === 'candidate' || item.origin === 'candidate'
        ? 'candidate'
        : current.origin || item.origin,
    });
  });
  return Array.from(bySpeciesId.values())
    .sort((left, right) => left.species.id.localeCompare(right.species.id, 'en'));
};

const uniqueRules = (rules: TankCompatibilityRule[]) => {
  const seen = new Set<string>();
  return rules.filter(rule => {
    const key = `${rule.code}::${rule.title}::${rule.evidence}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const statusRank: Record<TankCompatibilityStatus, number> = {
  compatible: 0,
  caution: 1,
  insufficient_data: 2,
  not_recommended: 3,
};

const readinessOf = (results: TankCompatibilityResult[]): CompatibilityDecisionReadiness => (
  results.length > 0 && results.every(result => result.metadata.decisionReadiness === 'reviewed')
    ? 'reviewed'
    : results.some(result => result.metadata.decisionReadiness === 'partial')
      ? 'partial'
      : 'unknown'
);

const riskPriority: CompatibilityRiskType[] = [
  'water_type',
  'predation',
  'aggression',
  'territory',
  'equipment',
  'space',
  'temperature',
  'ph',
  'group_size',
  'bioload',
  'unknown',
];

const inferRiskType = (rule: TankCompatibilityRule): CompatibilityRiskType => {
  const code = rule.code.toLowerCase();
  if (code.includes('bioload')) return 'bioload';
  // Structured rule codes are stronger authority than free-text evidence.
  // Citation wording must not relabel a fin-nipping rule as predation.
  if (code.includes('fin_nipping') || code.includes('attack') || code.includes('aggression')) return 'aggression';
  if (code.includes('predation') || code.includes('prey')) return 'predation';
  const text = `${rule.code} ${rule.title} ${rule.evidence}`;
  if (/water|水体|海水|淡水/.test(text)) return 'water_type';
  if (/attack|攻击|追咬|追鳍|fin_nipping|性情/.test(text)) return 'aggression';
  if (/predation|捕食|吞食|体型/.test(text)) return 'predation';
  if (/territor|领地|单养/.test(text)) return 'territory';
  if (/equipment|过滤|加热|设备/.test(text)) return 'equipment';
  if (/space|volume|tank|容量|空间|躲避|缸/.test(text)) return 'space';
  if (/temperature|温度|水温/.test(text)) return 'temperature';
  if (/ph|pH/.test(text)) return 'ph';
  if (/school|群游|数量/.test(text)) return 'group_size';
  if (/bioload|负荷|负载/.test(text)) return 'bioload';
  return 'unknown';
};

const severityRank = (relationship: CompatibilityRelationship) => {
  const relationScore = relationship.relationship === 'not_recommended' ? 100 : relationship.relationship === 'conditional' ? 60 : relationship.relationship === 'unknown' ? 40 : 0;
  const severityScore = relationship.severity === 'high' ? 30 : relationship.severity === 'medium' ? 20 : relationship.severity === 'low' ? 10 : 0;
  const priorityScore = riskPriority.length - riskPriority.indexOf(relationship.riskType);
  return relationScore + severityScore + priorityScore;
};

const toRelationship = (
  rule: TankCompatibilityRule,
  relationship: CompatibilityRelationship['relationship'],
  suggestions: string[],
): CompatibilityRelationship => ({
  relationship,
  riskType: inferRiskType(rule),
  title: rule.title,
  evidence: rule.evidence || rule.title,
  severity: rule.severity === 'info' ? 'none' : rule.severity,
  conditions: relationship === 'conditional' || relationship === 'unknown' ? suggestions.slice(0, 2) : [],
  mitigation: relationship === 'not_recommended' ? suggestions.slice(0, 3) : suggestions.slice(0, 2),
  sourceRule: rule,
});

const mergeDirectionalResults = (results: TankCompatibilityResult[]): TankCompatibilityResult => {
  const speciesOnly = results.length > 0 && results.every(result => result.metadata.scope === 'species_only');
  const effectiveStatusRank: Record<TankCompatibilityStatus, number> = speciesOnly
    ? { compatible: 0, insufficient_data: 1, caution: 2, not_recommended: 3 }
    : statusRank;
  const status = results.reduce<TankCompatibilityStatus>((current, result) => (
    effectiveStatusRank[result.status] > effectiveStatusRank[current] ? result.status : current
  ), 'compatible');
  const blockingRules = consolidateCompatibilityRules(results.flatMap(result => result.blockingRules));
  const warningRules = consolidateCompatibilityRules(results.flatMap(result => result.warningRules));
  const missingData = uniqueRules(results.flatMap(result => result.missingData));
  const passedRules = uniqueRules(results.flatMap(result => result.passedRules));
  const summary = results.find(result => result.status === status)?.summary || results[0]?.summary || '暂时无法判断。';
  return {
    status,
    riskLevel: status === 'not_recommended'
      ? 'high'
      : status === 'insufficient_data'
        ? 'unknown'
        : status === 'caution'
          ? 'medium'
          : 'none',
    summary,
    passedRules,
    warningRules,
    blockingRules,
    missingData,
    suggestions: Array.from(new Set(results.flatMap(result => result.suggestions))).slice(0, 5),
    metadata: {
      ruleVersion: results[0]?.metadata.ruleVersion || 'tank-compatibility-v1',
      speciesDataVersion: results[0]?.metadata.speciesDataVersion || 'local-fish-data-v1',
      calculatedAt: new Date().toISOString(),
      scope: results[0]?.metadata.scope || 'tank',
      intent: results[0]?.metadata.intent || 'planned_addition',
      catalogVersion: results[0]?.metadata.catalogVersion || 'unknown',
      domainRuleCodes: Array.from(new Set(results.flatMap(result => result.metadata.domainRuleCodes || []))),
      domainStatus: status,
      decisionReadiness: readinessOf(results),
      authorityVersion: results[0]?.metadata.authorityVersion || 'unknown-authority',
    },
    stockingGuidance: results.find(result => result.stockingGuidance)?.stockingGuidance,
    observedStatus: results.find(result => result.observedStatus)?.observedStatus,
    evidenceIds: Array.from(new Set(results.flatMap(result => result.evidenceIds || []))),
  };
};

const annotatePairInference = (
  result: TankCompatibilityResult,
  itemA: CompatibilityItem,
  itemB: CompatibilityItem,
  evidenceProvider?: CompatibilityEvidenceProvider,
): TankCompatibilityResult => {
  // A reviewed direct PairRule loaded from Git/DB already supports the pair.
  // The old static-only lookup incorrectly added 'no direct research' even
  // after the runtime Authority had formally accepted a positive rule.
  const pairRule = evidenceProvider
    ? evidenceProvider.getPairRule(itemA.species.id, itemB.species.id)
    : getRuntimeReviewedPairRule(itemA.species.id, itemB.species.id);
  if (result.status === 'not_recommended' || pairRule) return result;

  const profileA = evidenceProvider?.getProfile(itemA.species.id) || getReviewedCompatibilityProfileForFish(itemA.species);
  const profileB = evidenceProvider?.getProfile(itemB.species.id) || getReviewedCompatibilityProfileForFish(itemB.species);
  if (!profileA || !profileB) return result;

  const pairInferenceRule: TankCompatibilityRule = {
    code: 'pair_trait_inference',
    title: '基于审核物种特征推断',
    evidence: `${itemA.species.name} 与 ${itemB.species.name} 暂无专门配对研究；当前结论由双方已审核的水体、温度、空间、群体和行为特征通过通用规则推断，后续若有直接配对证据则以直接证据优先。`,
    severity: 'info',
    basis: 'rule_inference',
    confidence: 'medium',
    reviewStatus: 'reviewed',
    affectedSpeciesIds: [itemA.species.id, itemB.species.id],
    citations: [...profileA.citations, ...profileB.citations],
  };

  return {
    ...result,
    passedRules: uniqueRules([...result.passedRules, pairInferenceRule]),
  };
};

// Pair/whole-tank evaluation rotates each species into the candidate slot.
// A recorded resident keeps its actual batch contexts during that rotation;
// evaluate every recorded stage rather than choosing or guessing one.
const evaluateItemAsCandidate = (
  tank: Aquarium | null | undefined,
  candidate: CompatibilityItem,
  peers: CompatibilityItem[],
  evidenceProvider?: CompatibilityEvidenceProvider,
): TankCompatibilityResult => {
  const residentBatches = tank && candidate.origin === 'existing' && !candidate.candidateLifeStage
    ? candidate.existingBatches?.filter(batch => batch.quantity > 0) : undefined;
  const contexts = residentBatches?.length
    ? residentBatches.map(batch => ({ lifeStage: batch.lifeStage, reproductiveState: batch.reproductiveState }))
    : [{ lifeStage: candidate.candidateLifeStage ?? 'unknown' as const, reproductiveState: 'unknown' as const }];
  return mergeDirectionalResults(contexts.map(candidateContext => evaluateTankCompatibility({
    scope: tank ? 'tank' : 'species_only',
    intent: tank ? 'planned_addition' : 'record_existing',
    tank,
    existingSpecies: peers.map(item => ({
      species: item.species,
      record: { quantity: getQuantity(item.quantity), batches: item.existingBatches },
    })),
    candidateSpecies: candidate.species,
    candidateQuantity: getQuantity(candidate.quantity),
    candidateLifeStage: candidateContext.lifeStage,
    candidateContext,
    plannedPeerLifeStages: Object.fromEntries(peers
      .filter(item => item.origin !== 'existing' && item.existingBatches === undefined
        && item.candidateLifeStage && item.candidateLifeStage !== 'unknown')
      .map(item => [item.species.id, item.candidateLifeStage!])),
    evidenceProvider,
  })));
};

const buildPairResult = (
  tank: Aquarium | null | undefined,
  itemA: CompatibilityItem,
  itemB: CompatibilityItem,
  evidenceProvider?: CompatibilityEvidenceProvider,
): PairCompatibilityResult => {
  const quantityA = getQuantity(itemA.quantity);
  const quantityB = getQuantity(itemB.quantity);
  const forwardResult = evaluateItemAsCandidate(tank, itemB, [itemA], evidenceProvider);
  const reverseResult = evaluateItemAsCandidate(tank, itemA, [itemB], evidenceProvider);
  const rawResult = annotatePairInference(
    mergeDirectionalResults([forwardResult, reverseResult]),
    itemA,itemB,evidenceProvider,
  );

  const blocking = rawResult.blockingRules.map(rule => toRelationship(rule, 'not_recommended', rawResult.suggestions));
  const warnings = rawResult.warningRules.map(rule => toRelationship(rule, 'conditional', rawResult.suggestions));
  const missing = rawResult.missingData.map(rule => toRelationship(rule, 'unknown', rawResult.suggestions));
  const passed = rawResult.passedRules.map(rule => toRelationship(rule, 'compatible', rawResult.suggestions));
  const riskReasons = [...blocking, ...warnings, ...missing].sort((a, b) => severityRank(b) - severityRank(a));

  return {
    pairId: `${itemA.species.id}__${itemB.species.id}`,
    speciesA: itemA.species,
    speciesB: itemB.species,
    quantityA,
    quantityB,
    status: rawResult.status,
    primaryReason: riskReasons[0],
    secondaryReasons: riskReasons.slice(1),
    passedRelationships: passed,
    rawResult,
    adjustable: rawResult.status === 'caution' || rawResult.status === 'insufficient_data',
    actions: rawResult.suggestions,
  };
};

const buildWholeTankResult = (
  tank: Aquarium | null | undefined,
  items: CompatibilityItem[],
  evidenceProvider?: CompatibilityEvidenceProvider,
): TankCompatibilityResult | undefined => {
  if (items.length < 3) return undefined;

  const results = items.map((candidate, candidateIndex) => evaluateItemAsCandidate(
    tank, candidate, items.filter((_, index) => index !== candidateIndex), evidenceProvider,
  ));

  return mergeDirectionalResults(results);
};

const buildAggregateResult = (
  pairResults: PairCompatibilityResult[],
  tankAggregateResult?: TankCompatibilityResult,
): TankCompatibilityResult => {
  const pairAggregate = mergeDirectionalResults(pairResults.map(pair => pair.rawResult));
  const merged = mergeDirectionalResults([
    ...pairResults.map(pair => pair.rawResult),
    ...(tankAggregateResult ? [tankAggregateResult] : []),
  ]);
  const pairBlockingCodes = new Set(pairAggregate.blockingRules.map(rule => rule.code));
  const pairWarningCodes = new Set(pairAggregate.warningRules.map(rule => rule.code));
  const pairMissingCodes = new Set(pairAggregate.missingData.map(rule => rule.code));
  const wholeTankOnlyBlocking = tankAggregateResult?.blockingRules.find(rule => !pairBlockingCodes.has(rule.code));
  const wholeTankOnlyWarning = tankAggregateResult?.warningRules.find(rule => !pairWarningCodes.has(rule.code));
  const wholeTankOnlyMissing = tankAggregateResult?.missingData.find(rule => !pairMissingCodes.has(rule.code));
  const summary = merged.status === 'not_recommended'
    ? wholeTankOnlyBlocking?.evidence || merged.blockingRules[0]?.evidence || '当前组合存在阻断风险。'
    : merged.status === 'caution'
      ? wholeTankOnlyWarning?.evidence || merged.warningRules[0]?.evidence || '当前组合可以尝试，但需要谨慎观察。'
      : merged.status === 'insufficient_data'
        // One previously green pair may lack positive evidence while another
        // pair has a REAL reviewed caution. Preserve that warning in the
        // user-visible verdict; do not turn the unknown pair into permission.
        ? (merged.missingData.some(rule => rule.code === 'positive_pair_direct_evidence_missing')
          && merged.warningRules.length > 0
          ? '已有谨慎风险：' + (merged.warningRules[0]?.evidence || merged.warningRules[0]?.title)
            + '；其他配对的直接兼容证据仍不足，暂不能批准加入。'
          : wholeTankOnlyMissing?.evidence || merged.missingData[0]?.evidence || '当前组合缺少关键资料。')
        : '当前组合未发现明确阻断风险。';

  return {
    ...merged,
    summary,
  };
};

/** Additional same-species batch check: ordinary pair evaluation deduplicates IDs,
 * so recorded adult guppies vs planned fry must be evaluated separately.
 * The candidate stage must be explicitly selected and resident batches must
 * contain a genuinely recorded non-unknown life stage.
 */
const buildRecordedLifeStageResults = (
  tank: Aquarium | null | undefined,
  items: CompatibilityItem[],
  evidenceProvider?: CompatibilityEvidenceProvider,
): TankCompatibilityResult[] => items.flatMap(item => {
  const stage = item.candidateLifeStage;
  // Undefined means no recorded resident of this species. An empty or
  // unknown-stage array means there IS a resident but its age is not known.
  if (!stage || stage === 'unknown' || item.existingBatches === undefined) return [];
  const batches = item.existingBatches.filter(batch =>
    batch.quantity > 0 && batch.lifeStage !== 'unknown',
  );
  if (!batches.length) {
    const baseline = evaluateTankCompatibility({
      tank,
      existingSpecies: [{ species: item.species, record: {
        quantity: getQuantity(item.quantity), batches: item.existingBatches,
      }}],
      candidateSpecies: item.species,
      candidateQuantity: 1,
      candidateLifeStage: stage,
      evidenceProvider,
    });
    const missingStage: TankCompatibilityRule = {
      code: 'recorded_life_stage_missing',
      title: '原住生物生命阶段尚未记录',
      evidence: `鱼缸中已有 ${item.species.name}，但没有确认其生命阶段；本次拟加入阶段已选择，不能推断原住鱼一定是成鱼或鱼苗。`,
      severity: 'medium', basis: 'tank_condition', confidence: 'unknown',
      reviewStatus: 'draft', affectedSpeciesIds: [item.species.id], citations: [],
    };
    const status: TankCompatibilityStatus = baseline.status === 'not_recommended'
      ? 'not_recommended' : 'insufficient_data';
    return [{
      ...baseline,
      status,
      riskLevel: status === 'not_recommended' ? 'high' : 'unknown',
      missingData: [...baseline.missingData, missingStage],
      summary: status === 'not_recommended' ? baseline.summary : missingStage.evidence,
      metadata: { ...baseline.metadata, domainStatus: status, decisionReadiness: 'unknown' },
    }];
  }
  return [evaluateTankCompatibility({
    tank,
    existingSpecies: [{ species: item.species, record: {
      quantity: batches.reduce((total, batch) => total + batch.quantity, 0),
      batches,
    } }],
    candidateSpecies: item.species,
    candidateQuantity: 1,
    candidateLifeStage: stage,
    evidenceProvider,
  })];
});

export const evaluateCompatibilityDecision = ({
  tank,
  items,
  evidenceProvider,
}: EvaluateCompatibilityDecisionInput): CompatibilityDecision => {
  const normalized = normalizeCompatibilityItems(items);
  const pairResults: PairCompatibilityResult[] = [];

  for (let indexA = 0; indexA < normalized.length; indexA += 1) {
    for (let indexB = indexA + 1; indexB < normalized.length; indexB += 1) {
      pairResults.push(buildPairResult(tank, normalized[indexA], normalized[indexB], evidenceProvider));
    }
  }

  const tankAggregateResult = buildWholeTankResult(tank, normalized, evidenceProvider);
  // Individual life-stage and recorded-resident checks belong to a real tank.
  // A species-only comparison must not fail because no individual fish age was entered.
  const stageResults = tank ? buildRecordedLifeStageResults(tank, normalized, evidenceProvider) : [];
  const aggregateResult = pairResults.length > 0
    ? (() => {
      const pairs = buildAggregateResult(pairResults, tankAggregateResult);
      // A same-species stage check cannot prove a cross-species pair by itself.
      // When real pair results already exist, retain its actual risks/gaps but
      // do not let an otherwise clear auxiliary check demand a second species.
      const relevantStageResults = stageResults.filter(result => result.blockingRules.length > 0
        || result.warningRules.length > 0
        || result.missingData.some(rule => rule.code !== 'positive_pair_not_selected'));
      return relevantStageResults.length ? mergeDirectionalResults([pairs, ...relevantStageResults]) : pairs;
    })()
    : stageResults.length
      ? mergeDirectionalResults(stageResults)
      : evaluateTankCompatibility({
        scope: tank ? 'tank' : 'species_only',
        intent: tank ? 'planned_addition' : 'record_existing',
        tank,
        candidateSpecies: normalized[0]?.species || null,
        candidateQuantity: normalized[0]?.quantity,
        evidenceProvider,
      });
  const primaryConflict = pairResults
    .filter(pair => pair.primaryReason)
    .sort((a, b) => severityRank(b.primaryReason!) - severityRank(a.primaryReason!))[0];
  const blockedReasons = aggregateResult.blockingRules
    .map(rule => toRelationship(rule, 'not_recommended', aggregateResult.suggestions));
  const adjustableReasons = aggregateResult.warningRules
    .map(rule => toRelationship(rule, 'conditional', aggregateResult.suggestions));
  const missingInformation = aggregateResult.missingData
    .map(rule => toRelationship(rule, 'unknown', aggregateResult.suggestions));

  return {
    status: aggregateResult.status,
    assessmentItems: normalized.map(item => ({
      speciesId: item.species.id,
      name: item.species.name,
      quantity: getQuantity(item.quantity),
      origin: item.origin || 'unknown',
    })),
    riskLevel: aggregateResult.riskLevel,
    summary: aggregateResult.summary,
    pairResults,
    tankAggregateResult,
    primaryConflict,
    blockedReasons,
    adjustableReasons,
    missingInformation,
    passedRules: aggregateResult.passedRules,
    warningRules: aggregateResult.warningRules,
    blockingRules: aggregateResult.blockingRules,
    missingData: aggregateResult.missingData,
    suggestions: aggregateResult.suggestions,
    aggregateResult,
    metadata: aggregateResult.metadata,
    stockingGuidance: aggregateResult.stockingGuidance,
    observedStatus: aggregateResult.observedStatus,
    evidenceIds: aggregateResult.evidenceIds,
  };
};
