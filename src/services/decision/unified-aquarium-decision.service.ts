import type { Aquarium, Fish } from '../../types';
import { SOURCE_BACKED_SPECIES_IDS } from '../../data/sourceBackedSpeciesIds.generated';
import { getCleanSpeciesProfile } from '../aquarium/clean-profile.service';
import { evaluateTankTemperatureState } from '../aquarium/tank-smart-care.service';
import { evaluateTankStockingLoad } from '../aquarium/tank-space-standard.service';
import { evaluateTankCompatibility } from '../compatibility/compatibility.service';
import type { CompatibilityDecision } from '../../modules/knowledge/knowledge.types';
import type {
  SpeciesEvidenceInfo,
  SpeciesEvidenceTier,
  UnifiedAquariumDecision,
  UnifiedDecisionDimension,
  UnifiedReasonItem,
} from './unified-aquarium-decision.types';

/**
 * Commercial trade-name records whose exact wild/base-species identity is
 * intentionally held until independent taxonomic review completes.
 */
export const TRADE_IDENTITY_HOLD_IDS = new Set<string>([
  'sp_0021',
  'sp_0002',
  'sp_0428',
]);

const isHardscapeCategory = (fish: Fish): boolean => {
  const cat = String(fish.category || '').toLowerCase();
  return cat.includes('硬景') || cat.includes('hardscape') || cat.includes('造景');
};

export function getSpeciesEvidenceInfo(fish: Fish): SpeciesEvidenceInfo {
  if (isHardscapeCategory(fish)) {
    return { tier: 'not_applicable' };
  }
  if (TRADE_IDENTITY_HOLD_IDS.has(fish.id)) {
    return {
      tier: 'trade_identity_hold',
      noteZh: '商业流通品系，底层原种身份尚在核验中，混养与阈值结论保留谨慎边界。',
      noteEn: 'Commercial trade-name strain with pending base-species identity review; compatibility thresholds remain conservative.',
    };
  }
  if (SOURCE_BACKED_SPECIES_IDS.has(fish.id)) {
    return { tier: 'source_backed' };
  }
  return {
    tier: 'baseline_unverified',
    noteZh: '基础养护参考 · 待机构文献核验',
    noteEn: 'Baseline care reference · pending institutional source verification',
  };
}

export function getSpeciesEvidenceTier(fish: Fish): SpeciesEvidenceTier {
  return getSpeciesEvidenceInfo(fish).tier;
}

const fmtTemp = (v: number): string => Number(v.toFixed(1)).toString();

export function buildTemperatureComparisonDetail(
  entries: ReadonlyArray<{ fish: Fish; tempMin: number; tempMax: number }>,
  currentTempC: number | null,
  overlapMin: number | null,
  overlapMax: number | null,
  isEn: boolean,
): string {
  if (entries.length === 0) return '';
  const parts = entries.map((e) => `${e.fish.name}（${fmtTemp(e.tempMin)}–${fmtTemp(e.tempMax)}°C）`);
  if (overlapMin === null || overlapMax === null) {
    return isEn
      ? `Species preferred ranges have no overlap: ${parts.join(', ')}. Separate into different tanks.`
      : `各物种适温区间无交集：${parts.join('、')}，长期同缸难以同时兼顾，建议按温区分缸。`;
  }
  const outOfRange = currentTempC !== null
    ? entries.filter((e) => currentTempC < e.tempMin || currentTempC > e.tempMax)
    : [];
  if (outOfRange.length > 0 && currentTempC !== null) {
    const outNames = outOfRange.map((e) => `${e.fish.name}（${fmtTemp(e.tempMin)}–${fmtTemp(e.tempMax)}°C）`).join('、');
    const inNames = entries
      .filter((e) => !outOfRange.includes(e))
      .map((e) => `${e.fish.name}（${fmtTemp(e.tempMin)}–${fmtTemp(e.tempMax)}°C）`)
      .join('、');
    return isEn
      ? `Current ${fmtTemp(currentTempC)}°C is outside ${outOfRange.map((e) => `${e.fish.name} (${fmtTemp(e.tempMin)}–${fmtTemp(e.tempMax)}°C)`).join(', ')}. Shared comfort range is ${fmtTemp(overlapMin)}–${fmtTemp(overlapMax)}°C.`
      : `当前水温 ${fmtTemp(currentTempC)}°C 超出 ${outNames} 适温区间；${inNames ? `${inNames}与` : ''}全缸共同适温为 ${fmtTemp(overlapMin)}–${fmtTemp(overlapMax)}°C，建议每天缓慢调整 1–2°C。`;
  }
  return isEn
    ? `Shared comfort range: ${fmtTemp(overlapMin)}–${fmtTemp(overlapMax)}°C (${parts.join(', ')}).`
    : `共同适温区间 ${fmtTemp(overlapMin)}–${fmtTemp(overlapMax)}°C（${parts.join('、')}）。`;
}

const mapRuleDimension = (code: string): UnifiedDecisionDimension => {
  if (/temp|temperature/i.test(code)) return 'temperature';
  if (/ph_|gh_|hardness|water_type|salinity/i.test(code)) return 'water_chemistry';
  if (/tank_length|tank_volume|bioload/i.test(code)) return 'space_bioload';
  if (/group|school/i.test(code)) return 'group_size';
  if (/_missing$|unreviewed|identity|unknown/i.test(code)) return 'evidence_gap';
  return 'behavior';
};

export const sanitizeUserFacingRuleText = (text: string): string =>
  String(text || '')
    .replace(/候选物种/g, '缸内物种')
    .replace(/已审核适宜范围/g, '适温参考区间')
    .replace(/\s+/g, ' ')
    .trim();

export function deriveUnifiedAquariumDecision({
  aquarium,
  speciesCatalog,
  previewTempC,
  existingDecision,
}: {
  aquarium: Aquarium;
  speciesCatalog: readonly Fish[];
  previewTempC?: number;
  existingDecision?: CompatibilityDecision | null;
}): UnifiedAquariumDecision {
  const speciesById = new Map(speciesCatalog.map((f) => [f.id, f]));
  const qtyById = new Map<string, number>();
  for (const item of aquarium.fishes || []) {
    qtyById.set(item.fishId, (qtyById.get(item.fishId) || 0) + Math.max(1, Number(item.quantity) || 1));
  }

  const entries: Array<{ fish: Fish; quantity: number; tempMin: number | null; tempMax: number | null }> = [];
  const speciesEvidence: Record<string, SpeciesEvidenceInfo> = {};

  qtyById.forEach((quantity, fishId) => {
    const fish = speciesById.get(fishId);
    if (!fish) return;
    speciesEvidence[fish.id] = getSpeciesEvidenceInfo(fish);
    const clean = getCleanSpeciesProfile(fish);
    entries.push({
      fish,
      quantity,
      tempMin: clean.tempRange ? clean.tempRange.min : null,
      tempMax: clean.tempRange ? clean.tempRange.max : null,
    });
  });

  // 1. Canonical temperature state
  const currentTempC =
    previewTempC !== undefined && Number.isFinite(previewTempC)
      ? previewTempC
      : Number.isFinite(Number(aquarium.targetTemperature)) && Number(aquarium.targetTemperature) > 0
        ? Number(aquarium.targetTemperature)
        : null;
  const tempEntries = entries.filter(
    (e): e is typeof e & { tempMin: number; tempMax: number } => e.tempMin !== null && e.tempMax !== null,
  );
  const tempEval = evaluateTankTemperatureState(
    tempEntries.map((e) => ({ min: e.tempMin, max: e.tempMax })),
    currentTempC,
  );
  const hasTempMismatch =
    tempEval.mode === 'no_overlap'
    || (currentTempC !== null && tempEntries.some((e) => currentTempC < e.tempMin || currentTempC > e.tempMax));

  // 2. Canonical compatibility evaluation (reuses caller decision if already computed)
  const blockingRules: Array<{ code: string; title: string; evidence: string; affectedSpeciesIds?: string[] }> = [];
  const warningRules: Array<{ code: string; title: string; evidence: string; affectedSpeciesIds?: string[] }> = [];
  const missingRules: Array<{ code: string; title: string; evidence: string; affectedSpeciesIds?: string[] }> = [];
  const seenCodes = new Set<string>();
  const pushUnique = (
    bucket: Array<{ code: string; title: string; evidence: string; affectedSpeciesIds?: string[] }>,
    rule: { code: string; title: string; evidence: string; affectedSpeciesIds?: string[] },
  ) => {
    if (!rule.code || seenCodes.has(rule.code)) return;
    seenCodes.add(rule.code);
    bucket.push(rule);
  };

  let engineStatus: UnifiedAquariumDecision['status'] = 'compatible';
  if (existingDecision) {
    engineStatus = existingDecision.status;
    for (const r of existingDecision.blockingRules) pushUnique(blockingRules, r);
    for (const r of existingDecision.warningRules) pushUnique(warningRules, r);
    for (const r of existingDecision.missingData) pushUnique(missingRules, r);
  } else if (entries.length >= 2) {
    const residents = entries.map((e) => ({ species: e.fish, record: { quantity: e.quantity } }));
    for (let i = 0; i < residents.length; i += 1) {
      const res = evaluateTankCompatibility({
        tank: aquarium,
        scope: 'tank',
        intent: 'record_existing',
        existingSpecies: residents.filter((_, idx) => idx !== i),
        candidateSpecies: residents[i].species,
        candidateQuantity: residents[i].record.quantity,
      });
      if (res.status === 'not_recommended') engineStatus = 'not_recommended';
      else if (res.status === 'caution' && engineStatus === 'compatible') engineStatus = 'caution';
      else if (res.status === 'insufficient_data' && engineStatus === 'compatible') engineStatus = 'insufficient_data';
      for (const r of res.blockingRules) pushUnique(blockingRules, r);
      for (const r of res.warningRules) pushUnique(warningRules, r);
      for (const r of res.missingData) pushUnique(missingRules, r);
    }
  }

  // 3. Build unified human-readable reasons
  const reasons: UnifiedReasonItem[] = [];
  const hasBehaviorBlocking = blockingRules.some((r) => mapRuleDimension(r.code) === 'behavior');
  const hasWaterChemBlocking = blockingRules.some((r) => mapRuleDimension(r.code) === 'water_chemistry');

  for (const r of blockingRules) {
    const dim = mapRuleDimension(r.code);
    const isTemp = dim === 'temperature';
    const whyZh = isTemp
      ? buildTemperatureComparisonDetail(tempEntries, currentTempC, tempEval.overlapMin, tempEval.overlapMax, false)
      : sanitizeUserFacingRuleText(r.evidence);
    const whyEn = isTemp
      ? buildTemperatureComparisonDetail(tempEntries, currentTempC, tempEval.overlapMin, tempEval.overlapMax, true)
      : sanitizeUserFacingRuleText(r.evidence);
    reasons.push({
      code: r.code,
      dimension: dim,
      severity: 'blocking',
      headlineZh: r.title,
      headlineEn: r.title,
      whyDetailZh: whyZh,
      whyDetailEn: whyEn,
      affectedSpeciesIds: r.affectedSpeciesIds || [],
    });
  }

  // Ensure temperature mismatch always has an explicit human-readable reason even if engine rules were omitted
  if (hasTempMismatch && !reasons.some((r) => r.dimension === 'temperature')) {
    reasons.push({
      code: tempEval.mode === 'no_overlap' ? 'temperature_range_conflict' : 'tank_temperature_conflict',
      dimension: 'temperature',
      severity: tempEval.mode === 'no_overlap' ? 'blocking' : 'warning',
      headlineZh: tempEval.mode === 'no_overlap' ? '缸内生物适温无交集' : '当前水温超出部分生物适温',
      headlineEn: tempEval.mode === 'no_overlap' ? 'Incompatible temperature needs' : 'Current temperature outside comfort range',
      whyDetailZh: buildTemperatureComparisonDetail(tempEntries, currentTempC, tempEval.overlapMin, tempEval.overlapMax, false),
      whyDetailEn: buildTemperatureComparisonDetail(tempEntries, currentTempC, tempEval.overlapMin, tempEval.overlapMax, true),
      affectedSpeciesIds: tempEntries.map((e) => e.fish.id),
    });
  }

  for (const r of warningRules) {
    const dim = mapRuleDimension(r.code);
    if (dim === 'temperature' && reasons.some((x) => x.dimension === 'temperature')) continue;
    reasons.push({
      code: r.code,
      dimension: dim,
      severity: 'warning',
      headlineZh: r.title,
      headlineEn: r.title,
      whyDetailZh: sanitizeUserFacingRuleText(r.evidence),
      whyDetailEn: sanitizeUserFacingRuleText(r.evidence),
      affectedSpeciesIds: r.affectedSpeciesIds || [],
    });
  }

  // Space & bioload summary check
  const spaceLoad = evaluateTankStockingLoad(aquarium, speciesCatalog);
  if (spaceLoad?.status === 'overloaded' && !reasons.some((r) => r.dimension === 'space_bioload')) {
    reasons.push({
      code: 'bioload_overloaded',
      dimension: 'space_bioload',
      severity: 'warning',
      headlineZh: '鱼缸生物负载偏高',
      headlineEn: 'Tank bioload is elevated',
      whyDetailZh: `当前参考负载约 ${Math.round(spaceLoad.loadPercent ?? 0)}%，建议控制喂食、加强过滤或分缸扩缸。`,
      whyDetailEn: `Estimated stocking load is ~${Math.round(spaceLoad.loadPercent ?? 0)}%. Keep feeding light, maintain strong filtration, or split/upgrade.`,
      affectedSpeciesIds: entries.map((e) => e.fish.id),
    });
  }

  // Surface evidence-tier holds or unverified living species honestly
  const heldEntries = entries.filter((e) => speciesEvidence[e.fish.id]?.tier === 'trade_identity_hold');
  const unverifiedEntries = entries.filter((e) => speciesEvidence[e.fish.id]?.tier === 'baseline_unverified');
  if (heldEntries.length > 0) {
    reasons.push({
      code: 'trade_identity_hold',
      dimension: 'evidence_gap',
      severity: 'info',
      headlineZh: '含待核验商业品系',
      headlineEn: 'Contains trade-name strain pending review',
      whyDetailZh: `${heldEntries.map((e) => e.fish.name).join('、')}属于商业流通品系，原种身份尚未完全锁定，混养判断保持谨慎。`,
      whyDetailEn: `${heldEntries.map((e) => e.fish.name).join(', ')} are commercial trade-name strains with pending identity verification.`,
      affectedSpeciesIds: heldEntries.map((e) => e.fish.id),
    });
  }
  if (unverifiedEntries.length > 0) {
    reasons.push({
      code: 'baseline_unverified_species',
      dimension: 'evidence_gap',
      severity: 'info',
      headlineZh: '含基础参考物种',
      headlineEn: 'Contains baseline-reference species',
      whyDetailZh: `${unverifiedEntries.map((e) => e.fish.name).join('、')}暂无机构文献来源核验，养护参数仅供参考。`,
      whyDetailEn: `${unverifiedEntries.map((e) => e.fish.name).join(', ')} do not yet have institutional care references; parameters are baseline guidance only.`,
      affectedSpeciesIds: unverifiedEntries.map((e) => e.fish.id),
    });
  }

  // 4. Unified final status & truthful relationship badge (NO "相处融洽" when temp/water conflicts exist!)
  const hasBehaviorConflict = hasBehaviorBlocking;
  let status: UnifiedAquariumDecision['status'] = engineStatus;
  if ((hasTempMismatch || hasWaterChemBlocking) && status === 'compatible') {
    status = tempEval.mode === 'no_overlap' || hasWaterChemBlocking ? 'not_recommended' : 'caution';
  }
  if (heldEntries.length > 0 && status === 'compatible') {
    status = 'insufficient_data';
  }

  let relationshipBadgeZh = '相处融洽';
  let relationshipBadgeEn = 'Harmonious';
  if (hasBehaviorConflict) {
    relationshipBadgeZh = '存在混养冲突';
    relationshipBadgeEn = 'Compatibility conflict';
  } else if (tempEval.mode === 'no_overlap' || hasWaterChemBlocking) {
    relationshipBadgeZh = '环境参数冲突';
    relationshipBadgeEn = 'Parameter conflict';
  } else if (hasTempMismatch) {
    relationshipBadgeZh = '习性温和 · 温区待调';
    relationshipBadgeEn = 'Peaceful · temp needs shift';
  } else if (status === 'insufficient_data' || missingRules.length > 0 && entries.length >= 2) {
    relationshipBadgeZh = '待补核实信息';
    relationshipBadgeEn = 'Needs verification';
  } else if (status === 'caution') {
    relationshipBadgeZh = '需留意细节';
    relationshipBadgeEn = 'Caution advised';
  }

  // 5. Build deterministic prompt anchor block for RAG
  const anchorLines: string[] = [
    `【系统确定性混养与环境判定（AI 严禁推翻或给出相反许可）】`,
    `- 整缸判定状态：${status}（${relationshipBadgeZh}）`,
  ];
  if (tempEval.overlapMin !== null && tempEval.overlapMax !== null) {
    anchorLines.push(`- 全缸共同适温区间：${fmtTemp(tempEval.overlapMin)}–${fmtTemp(tempEval.overlapMax)}°C${currentTempC !== null ? `；当前水温：${fmtTemp(currentTempC)}°C` : ''}`);
  } else if (tempEval.mode === 'no_overlap') {
    anchorLines.push(`- 适温冲突：缸内物种适温无交集，严禁说“水温没问题”。`);
  }
  for (const item of reasons.slice(0, 4)) {
    anchorLines.push(`- [${item.severity}] ${item.headlineZh}：${item.whyDetailZh}`);
  }

  return {
    status,
    relationshipBadgeZh,
    relationshipBadgeEn,
    hasBehaviorConflict,
    hasTemperatureIssue: hasTempMismatch,
    reasons,
    speciesEvidence,
    promptAnchorBlock: anchorLines.join('\n'),
  };
}
