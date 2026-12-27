/**
 * Positive compatibility proof is NOT the absence of known danger.
 * Only the central compatible verdict is subject to this additional
 * evidence gate; existing caution and negative risks remain intact.
 * Never promote catalog prose, a generic "no conflict", or an AI reply
 * into a positive stocking authorization.
 */
import type { Aquarium, Fish } from '../../types';
import type {
  CompatibilityEvidenceProvider,
  EvaluateTankCompatibilityInput,
  TankCompatibilityResult,
  TankCompatibilityRule,
} from './compatibility.service';
import { GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS } from '../../../packages/contracts/src';
import { getCatalogIdentityBoundary } from '../../data/catalogIdentityBoundaries';
import { getRuntimeReviewedPairRule } from '../../data/runtimeCompatibilityRegistry';
import { getCompatibilityCoreFieldCoverageRow } from './compatibility-field-coverage.service';

const hasNumber = (value: unknown) => value !== null && value !== undefined
  && String(value).trim() !== '' && Number.isFinite(Number(value)) && Number(value) > 0;

const unresolvedRule = (
  code: string,
  title: string,
  evidence: string,
  affectedSpeciesIds: string[],
  basis: TankCompatibilityRule['basis'] = 'rule_inference',
): TankCompatibilityRule => ({
  code, title, evidence, severity: 'medium', basis,
  confidence: 'unknown', reviewStatus: 'draft',
  affectedSpeciesIds, citations: [],
});

export const getPositiveCompatibilityProofGaps = (
  species: readonly Fish[],
  provider?: CompatibilityEvidenceProvider,
  context?: Pick<EvaluateTankCompatibilityInput,
    'tank' | 'scope' | 'existingSpecies' | 'candidateSpecies' | 'candidateLifeStage' | 'candidateContext' | 'plannedPeerLifeStages'>,
): TankCompatibilityRule[] => {
  const unique = Array.from(new Map(species.filter(f => Boolean(f?.id))
    .map(f => [f.id, f])).values()).sort((a, b) => a.id.localeCompare(b.id));
  const gaps: TankCompatibilityRule[] = [];
  if (unique.length < 2) {
    gaps.push(unresolvedRule('positive_pair_not_selected', '尚未形成真实配对',
      '至少需要两种已确认物种才能讨论混养，不能把单物种适养当成两鱼兼容。',
      unique.map(f => f.id), 'pair_rule'));
    return gaps;
  }

  // A species-only result is a preliminary attribute/risk screen. It is not
  // a stocking authorization, so it must not require a direct affirmative
  // PairRule, a real tank, or an individually recorded life stage.
  // Planned additions (scope=tank) continue through every proof below.
  if (context?.scope === 'species_only') return gaps;

  for (const fish of unique) {
    const identityHold = getCatalogIdentityBoundary(fish.id);
    if (identityHold) {
      gaps.push(unresolvedRule('positive_species_identity_unverified', '物种或品系身份未核实',
        fish.name + ' 的物种或品系身份尚未审核，不允许继承相似物种的正向许可。',
        [fish.id], 'species_trait'));
      continue;
    }
    const coverage = getCompatibilityCoreFieldCoverageRow(fish);
    const missing = GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS.filter(field => {
      const cell = coverage.fields[field];
      return !(['reviewed_supported', 'reviewed_neutral_or_negative'].includes(cell?.status))
        || !(cell?.evidenceIds?.length);
    });
    if (!coverage.genericOnboardingReady || missing.length > 0) {
      gaps.push(unresolvedRule('positive_species_risk_fields_unverified', '物种混养风险资料未齐',
        fish.name + ' 缺少已审且可追溯来源的字段：'
          + (missing.length ? missing.join('、') : '身份或授权范围') + '；不能以未发现风险推断没有风险。',
        [fish.id], 'species_trait'));
    }
  }

  // Direct positive evidence must come from the SAME runtime-reviewed PairRule
  // owner as the Domain engine (Git/DB bootstrap, static fallback included).
  // Reading the static module here would falsely reject an independently
  // reviewed positive pair newly accepted into the runtime Authority.
  // A reviewed compatible verdict and actual reviewed citations are still
  // mandatory; no trait inference or absent risk can authorise stocking.
  for (let i = 0; i < unique.length; i++) {
    for (let j = i + 1; j < unique.length; j++) {
      const left = unique[i], right = unique[j];
      const direct = provider
        ? provider.getPairRule(left.id, right.id)
        : getRuntimeReviewedPairRule(left.id, right.id);
      if (!direct || direct.verdict !== 'compatible'
        || direct.reviewStatus !== 'reviewed'
        || !(direct.citations?.length)
        || !direct.citations.every(c => c.reviewStatus === 'reviewed')) {
        gaps.push(unresolvedRule('positive_pair_direct_evidence_missing',
          '缺少直接兼容证据',
          left.name + '与' + right.name
            + ' 尚无针对该两鱼组合、确已审核且具有来源引用的正向配对结论；各自资料齐全或没有冲突记录都不等于兼容。',
          [left.id, right.id], 'pair_rule'));
      }
    }
  }

  // A species-only preview can describe checked risks, but cannot issue a
  // green, tank-specific stocking decision without actual habitat context.
  const tank: Aquarium | null = context?.tank ?? null;
  if (!tank) {
    gaps.push(unresolvedRule('positive_tank_context_unverified', '尚未核对目标鱼缸',
      '未提供目标鱼缸的实际空间和水质条件；物种环境需求存在交集不等于当前鱼缸已适配。',
      unique.map(f => f.id), 'tank_condition'));
  } else {
    if (!hasNumber(tank.dimensions?.length)
      || !hasNumber(tank.dimensions?.width)
      || !hasNumber(tank.dimensions?.height)) {
      gaps.push(unresolvedRule('positive_tank_space_unverified', '鱼缸空间尚未确认',
        '鱼缸长宽高未完整记录，不能核对每个物种已审核的最低空间条件。',
        unique.map(f => f.id), 'tank_condition'));
    }
    if (!tank.waterType || !hasNumber(tank.targetTemperature)
      || !hasNumber(tank.ph)) {
      gaps.push(unresolvedRule('positive_tank_water_unverified', '实际水质未完全核实',
        '需核对鱼缸水体类型、目标水温和实际 pH 与各物种已审核水质交集；缺一项都不能签发正向入缸结论。',
        unique.map(f => f.id), 'tank_condition'));
    }
  }

  // Neither a catalog date nor fish size may stand in for individual stage.
  // For current-tank additions, every existing batch and the planned
  // candidate must have explicit non-unknown stage before a positive claim.
  // Species-only screens already returned above. Only real planned additions
  // reach this point; their individual life-stage evidence remains mandatory.
  const candidateStage = context?.candidateContext?.lifeStage ?? context?.candidateLifeStage;
  const existing = context?.existingSpecies ?? [];
  const unknownResident = existing.some(item => {
    const batches = 'record' in item ? item.record?.batches : undefined;
    const speciesId = 'id' in item ? item.id : item.species?.id;
    // A peer temporarily placed in the comparison's existing slot may
    // actually be another PLANNED species. Its user-selected stage counts,
    // but a true resident's empty/unknown batches must never be bypassed.
    const plannedStage = speciesId && batches === undefined
      ? context?.plannedPeerLifeStages?.[speciesId] : undefined;
    if (plannedStage) return plannedStage === 'unknown';
    return !batches?.length || batches.some(batch => batch.lifeStage === 'unknown');
  });
  if (!candidateStage || candidateStage === 'unknown' || unknownResident) {
    gaps.push(unresolvedRule('positive_life_stage_unverified', '生命周期组合尚未核实',
      '候选或原住鱼的生命阶段没有完整可靠记录；成鱼关系不能自动覆盖鱼苗、幼鱼及繁殖护域情境。',
      unique.map(f => f.id), 'species_trait'));
  }  return gaps;
};

export const enforcePositiveCompatibilityProof = (
  result: TankCompatibilityResult,
  species: readonly Fish[],
  evidenceProvider?: CompatibilityEvidenceProvider,
  context?: Pick<EvaluateTankCompatibilityInput,
    'tank' | 'scope' | 'existingSpecies' | 'candidateSpecies' | 'candidateLifeStage' | 'candidateContext' | 'plannedPeerLifeStages'>,
): TankCompatibilityResult => {
  if (result.status !== 'compatible') return result;
  const gaps = getPositiveCompatibilityProofGaps(species, evidenceProvider, context);
  if (!gaps.length) return result;
  const merged = new Map([...result.missingData, ...gaps]
    .map(rule => [rule.code + '|' + [...rule.affectedSpeciesIds].sort().join(','), rule]));
  return {
    ...result,
    status: 'insufficient_data',
    riskLevel: 'unknown',
    summary: '已核对部分混养风险，但' + gaps[0].evidence + ' 尚不足以确认可以混养。',
    passedRules: result.passedRules.filter(rule => rule.code !== 'compatibility_clear'),
    missingData: [...merged.values()],
    suggestions: [
      '先保留该混养方案。鱼缸实际信息由用户补充；缺失的配对及专业风险证据由 Aqua 继续核验，不能视为已批准入缸。',
      ...result.suggestions.filter(s => !/可加入|兼容安全|少量加入|适合加入/u.test(s)),
    ].slice(0, 5),
    metadata: {
      ...result.metadata,
      domainStatus: 'insufficient_data',
      decisionReadiness: 'unknown',
      domainRuleCodes: [...new Set([...result.metadata.domainRuleCodes,
        ...gaps.map(gap => gap.code)])],
    },
  };
};
