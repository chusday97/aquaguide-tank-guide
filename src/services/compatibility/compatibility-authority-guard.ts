/** Central safety boundary shared by calculator, quick preview and
 * actual stocking service.
 *
 * A species-only result is a preliminary screen, not a stocking permit.
 * Preserve explicit risks first; only return a preliminary compatible result
 * when the four catalog screening fields are present and no risk rule fired.
 * Planned additions remain fail-closed below.
 */
import type { Fish } from '../../types';
import { fishData } from '../../data/fishData';
import { isSaltwaterSpecies } from '../../modules/species/species.service';
import type { CompatibilityEvidenceProvider, TankCompatibilityResult, TankCompatibilityRule } from './compatibility.service';
import { getCatalogIdentityBoundary } from '../../data/catalogIdentityBoundaries';
import { getReviewedCompatibilityProfileForFish } from '../../data/compatibilityEvidence';
import { getReviewedSpeciesKnowledgeForFish } from '../../modules/knowledge/speciesKnowledge';
import { getPublicApprovedCatalogFieldReviews } from '../../data/catalogReviewedPublicProjection';
import { getKnowledgeSource } from '../../modules/knowledge/knowledgeSources';
import { getCompatibilityCoreFieldCoverageRow } from './compatibility-field-coverage.service';
import { hasDecisionAuthority } from '../../../packages/domain-rules/src';
import { getRuntimeReviewedFieldAuthority } from '../../data/runtimeCompatibilityRegistry';

export type BasicCompatibilityScreeningField = 'waterTemperature' | 'phLevel' | 'size' | 'temperament';

const hasNumericRange = (value: unknown): boolean => {
 const numbers = String(value ?? '').match(/\d+(?:\.\d+)?/gu)?.map(Number) ?? [];
 return numbers.length >= 2 && numbers.every(Number.isFinite) && numbers[0] <= numbers[1];
};

const hasKnownCatalogValue = (value: unknown): boolean => {
 const normalized = String(value ?? '').trim();
 return Boolean(normalized) && !/^(unknown|未提供|未知|不详)$/iu.test(normalized);
};

export const getBasicCompatibilityScreeningGaps = (fish: Fish): BasicCompatibilityScreeningField[] => {
 const gaps: BasicCompatibilityScreeningField[] = [];
 if (!hasNumericRange(fish.waterTemperature)) gaps.push('waterTemperature');
 if (!hasNumericRange(fish.phLevel)) gaps.push('phLevel');
 if (!hasKnownCatalogValue(fish.size)) gaps.push('size');
 if (!hasKnownCatalogValue(fish.temperament)) gaps.push('temperament');
 return gaps;
};

const catalogFishById = new Map(fishData.map(fish => [fish.id, fish]));
const parseScreeningRange = (value: unknown): [number, number] | null => {
 const values = String(value ?? '').match(/\d+(?:\.\d+)?/gu)?.map(Number) ?? [];
 return values.length >= 2 && values.every(Number.isFinite) && values[1] >= values[0]
  ? [values[0], values[1]] : null;
};

export const hasBasicCompatibilityScreeningFacts = (fish: Fish): boolean => (
 getBasicCompatibilityScreeningGaps(fish).length === 0
);

const BASIC_FIELD_LABELS: Record<BasicCompatibilityScreeningField, string> = {
 waterTemperature: '适宜水温范围',
 phLevel: '适宜 pH 范围',
 size: '成体体型',
 temperament: '性情',
};

const missingScreeningRule = (fish: Fish, field: BasicCompatibilityScreeningField): TankCompatibilityRule => ({
 code: `screening_${field}_missing`,
 title: `缺少${BASIC_FIELD_LABELS[field]}`,
 evidence: `${fish.name} 缺少可用于初筛的${BASIC_FIELD_LABELS[field]}，暂时不能可靠比较。`,
 severity: 'medium',
 basis: 'species_trait',
 confidence: 'unknown',
 reviewStatus: 'draft',
 affectedSpeciesIds: [fish.id],
 citations: [],
});

const withStatus = (
 result: TankCompatibilityResult,
 status: TankCompatibilityResult['status'],
 summary: string,
 additions: {
  warningRules?: TankCompatibilityRule[];
  missingData?: TankCompatibilityRule[];
  suggestions?: string[];
  ruleCodes?: string[];
  decisionReadiness?: TankCompatibilityResult['metadata']['decisionReadiness'];
 } = {},
): TankCompatibilityResult => ({
 ...result,
 status,
 riskLevel: status === 'not_recommended' ? 'high'
  : status === 'caution' ? 'medium'
   : status === 'compatible' ? 'low' : 'unknown',
 summary,
 warningRules: additions.warningRules ?? result.warningRules,
 missingData: additions.missingData ?? result.missingData,
 suggestions: Array.from(new Set([...result.suggestions, ...(additions.suggestions ?? [])])).slice(0, 8),
 metadata: {
  ...result.metadata,
  domainStatus: status,
  decisionReadiness: additions.decisionReadiness ?? result.metadata.decisionReadiness,
  domainRuleCodes: [...new Set([
   ...(result.metadata.domainRuleCodes ?? []),
   ...(additions.ruleCodes ?? []),
  ])],
 },
});

export const enforceReviewedSpeciesBoundary = (
 result: TankCompatibilityResult,
 species: readonly Fish[],
 evidenceProvider?: CompatibilityEvidenceProvider,
): TankCompatibilityResult => {
 const unique = [...new Map(species.filter(fish => Boolean(fish?.id)).map(fish => [fish.id, fish])).values()];
 const speciesOnly = result.metadata.scope === 'species_only';

 // A concrete hard stop always wins, even if another field is missing.
 if (result.status === 'not_recommended') return result;
 if (result.blockingRules.length > 0) {
  return withStatus(result, 'not_recommended',
   result.blockingRules[0]?.evidence || '已发现明确阻断风险，不建议混养。');
 }

 // A real warning must not be erased by an identity/profile completeness gate.
 // For species-only screening, a concrete warning is the useful four-tier
 // result even when other professional evidence is still pending.
 const explicitRiskIds = new Set([
  ...result.blockingRules,
  ...result.warningRules,
 ].flatMap(rule => rule.affectedSpeciesIds ?? []));
 // Catalog labels describe a species, not an observed interaction between
 // these particular fish. Prefer already-reviewed behaviour fields; never
 // translate an unqualified "Territorial"/"Aggressive" tag into pair proof.
 const catalogTemperamentWarnings: TankCompatibilityRule[] = speciesOnly
  ? unique.flatMap(fish => {
    const temperament = String(fish.temperament ?? '').trim();
    if (!hasKnownCatalogValue(temperament) || /^peaceful$/iu.test(temperament)
     || explicitRiskIds.has(fish.id)) return [];
    const social = getReviewedSpeciesKnowledgeForFish(fish)?.socialBehavior;
    const hasReviewedSocial = social?.evidence?.reviewStatus === 'reviewed';
    const riskLevel = (value: string | undefined) => ['medium','high'].includes(value ?? '');
    const lowRisk = (value: string | undefined) => ['none','low'].includes(value ?? '');
    const reviewedAllLow = hasReviewedSocial
     && lowRisk(social.territoriality) && lowRisk(social.finNipping)
     && lowRisk(social.predationRisk);
    // The precise reviewed territory field overrides a coarse "Territorial"
    // label when there is no reviewed positive fin-nipping/predation signal.
    // Unknown secondary fields remain explicitly unverified in the green
    // preliminary-screen disclaimer and cannot authorize real stocking.
    const reviewedTerritoryNotElevated = temperament === 'Territorial'
     && hasReviewedSocial && lowRisk(social.territoriality)
     && !riskLevel(social.finNipping) && !riskLevel(social.predationRisk);
    // Original Field Authority may already hold an exact approved territoriality
    // or prey-stage observation that the narrower SpeciesKnowledge projection
    // has not mapped into its broad low/medium/high risk enum. Reuse the
    // *approved original field*, never draft/source-only candidate records.
    const approvedFields = getPublicApprovedCatalogFieldReviews(fish.id);
    const approvedTraits = approvedFields.find(f => f.field === 'territoriality')?.proposedValue;
    const approvedTargets = approvedFields.find(f => f.field === 'predation')?.proposedValue;
    const traits = approvedTraits && typeof approvedTraits === 'object'
     && 'traits' in approvedTraits && Array.isArray(approvedTraits.traits)
      ? approvedTraits.traits.filter((v:unknown):v is string => typeof v === 'string' && v.trim().length>0)
      : [];
    const prey = approvedTargets && typeof approvedTargets === 'object'
     && 'targets' in approvedTargets && Array.isArray(approvedTargets.targets)
      ? approvedTargets.targets.filter((v:unknown):v is string => typeof v === 'string' && v.trim().length>0)
      : [];
    if ((reviewedAllLow || reviewedTerritoryNotElevated) && !traits.length && !prey.length) return [];
    const reviewedCatalogContext = prey.length > 0
      ? {kind:'predation',title:'已审核的摄食对象情境',
        explanation:prey.includes('fish_fry') ? '可能捕食鱼苗的行为范围'
         :prey.includes('small_fish') ? '以小型鱼为潜在摄食对象的行为范围'
          :'特定猎物对象的摄食观察'}
      : traits.length > 0
       ? {kind:'territoriality',title:'已审核的领地行为情境',
         explanation:traits.some(t=>/breeding|繁殖/u.test(t)) ? '繁殖期的领地／攻击行为'
          :traits.some(t=>/male|雄鱼|intraspecific/u.test(t)) ? '雄鱼或同种个体之间的领地／争斗行为'
           :'特定情境下的领地行为'}
       : null;
    const observedRisk = hasReviewedSocial
     ? (riskLevel(social.predationRisk) ? {kind:'predation',description:'捕食风险'}
      : riskLevel(social.finNipping) ? {kind:'fin_nipping',description:'追鳍风险'}
       : riskLevel(social.territoriality) ? {kind:'territoriality',description:'领地风险'} : null)
     : null;
    const code = observedRisk ? 'reviewed_behavior_'+observedRisk.kind+'_context'
     : reviewedCatalogContext ? 'reviewed_catalog_'+reviewedCatalogContext.kind+'_context'
      : temperament === 'Aggressive' ? 'catalog_aggression_unverified'
       : 'catalog_territoriality_unverified';
    const title = observedRisk ? '已审核的'+observedRisk.description+'提示'
     : reviewedCatalogContext ? reviewedCatalogContext.title
      : temperament === 'Aggressive' ? '目录攻击性待核验' : '目录领地性待核验';
    const evidence = observedRisk
     ? fish.name+' 的已审核物种行为字段记录'+observedRisk.description+'；具体对手、空间和阶段尚未形成本组合的直接配对批准。'
     : reviewedCatalogContext
      ? fish.name+' 的正式字段审核已记录'+reviewedCatalogContext.explanation+'；这不证明该鱼一定攻击本组合中的另一种鱼，也不授权直接入缸。'
      : fish.name+' 的目录性情标记为“'+temperament+'”；尚未核实对本组合的追咬或领地影响，不能把目录标签当作已证实的攻击行为，也不能据此直接放养。';
    const approvedCitationIds = !observedRisk && reviewedCatalogContext
     ? approvedFields.find(field=>field.field===reviewedCatalogContext.kind)?.citationIds??[]
     : [];
    const approvedCitations = approvedCitationIds.map(id=>getKnowledgeSource(id))
     .filter((source):source is NonNullable<typeof source>=>Boolean(source
       &&source.reviewStatus==='reviewed'&&/^https:\/\//u.test(source.url)));
    return [{
     code, title, evidence, severity:'medium' as const,
     basis:'species_trait' as const, confidence:'low' as const,
     // A reviewed species field is not a reviewed *pair* rule.
     reviewStatus:'draft' as const, affectedSpeciesIds:[fish.id], citations:approvedCitations,
    }];
   })
  : [];
 const warnings = [...result.warningRules, ...catalogTemperamentWarnings];

 if (speciesOnly && warnings.length > 0) {
  return withStatus(result, 'caution',
   warnings[0]?.evidence || '已发现需要谨慎处理的混养风险。',
   {
    warningRules: warnings,
    suggestions: ['这是物种层面的风险初筛；仍需核对实际鱼缸、水质、数量和生命阶段，不能直接视为入缸许可。'],
    ruleCodes: catalogTemperamentWarnings.map(rule => rule.code),
    decisionReadiness: catalogTemperamentWarnings.length > 0 ? 'partial' : result.metadata.decisionReadiness,
   });
 }

 // Preserve a genuine caution verdict for tank-scoped evaluation too.
 if (result.status === 'caution') return result;
 if (!speciesOnly && result.warningRules.length > 0 && result.status === 'compatible') {
  return withStatus(result, 'caution',
   result.warningRules[0]?.evidence || '已发现需要谨慎处理的混养风险。');
 }

 if (speciesOnly) {
  if (unique.length < 2) return result;
  const gaps = unique.flatMap(fish => getBasicCompatibilityScreeningGaps(fish)
   .map(field => missingScreeningRule(fish, field)));
  if (gaps.length === 0) {
   // Catalog display strings are enough for a preliminary comparison, not for
   // asserting that unreviewed predation/territory/identity facts are safe.
   // Surface unresolved scientific coverage as an explicit conditional screen
   // while leaving existing hard stops and all real-tank stocking gates intact.
    const sciencePending = unique.filter(fish => Boolean(getCatalogIdentityBoundary(fish.id))
     || !getCompatibilityCoreFieldCoverageRow(fish).decisionReady);
    if (sciencePending.length > 0) {
     const trustedIdentity = unique.every(fish => {
      const catalog = catalogFishById.get(fish.id);
      return catalog?.scientificName === fish.scientificName
       && catalog.name === fish.name && !getCatalogIdentityBoundary(fish.id);
     });
     // A review queue is evidence readiness, not evidence of a hazardous pair.
     // Never infer a positive pair rule or an actual stocking permit from this.
     const sharedRange = (field: 'waterTemperature' | 'phLevel') => {
      const ranges = unique.map(fish => parseScreeningRange(fish[field]));
      return ranges.every((range): range is [number, number] => Boolean(range))
       && Math.min(...ranges.map(range => range![1]))
          > Math.max(...ranges.map(range => range![0]));
     };
     if (trustedIdentity
       && new Set(unique.map(isSaltwaterSpecies)).size === 1
       && sharedRange('waterTemperature') && sharedRange('phLevel')) {
      return withStatus(result, 'compatible',
       `${unique.map(fish => fish.name).join('、')} 的基础条件理论初筛未发现明确冲突；关键专业风险仍待核验，不能据此入缸。`, {
        suggestions: [
         '当前绿色仅为目录基础属性初筛，不代表已经排除捕食、领地、繁殖期或个体攻击风险。',
         '实际入缸仍须单独核对已审水温、pH、GH、空间、数量、生命阶段和直接配对证据。',
        ],
        ruleCodes: ['screening_science_review_pending', 'species_only_basic_screening'],
        decisionReadiness: 'partial',
       });
     }
     // The non-green remainder has a *specific* obstacle, not a generic
     // "scientific review pending" warning. Keep it yellow without inventing
     // a verified biological risk or sending the user to read papers.
     const unresolvedIdentity = !trustedIdentity;
     const waterTypeMismatch = new Set(unique.map(isSaltwaterSpecies)).size > 1;
     const temperatureMismatch = !sharedRange('waterTemperature');
     const phMismatch = !sharedRange('phLevel');
     const code = unresolvedIdentity ? 'screening_identity_unresolved'
      : waterTypeMismatch ? 'screening_catalog_water_type_mismatch'
       : temperatureMismatch ? 'screening_catalog_temperature_overlap_missing'
        : 'screening_catalog_ph_overlap_missing';
     const title = unresolvedIdentity ? '物种或品系身份尚待确认'
      : waterTypeMismatch ? '目录水体类型不匹配'
       : temperatureMismatch ? '目录温度参考范围无稳定交集'
        : '目录 pH 参考范围无稳定交集';
     const reviewWarning: TankCompatibilityRule = {
      code, title,
      evidence: unresolvedIdentity
       ? '本组合中存在未确认的目录物种或品系身份；不可把别的物种适养结论直接套用。'
       : `已记录的${title}，仅能标记为待复核的基础条件冲突，不能据此声称已通过专业配对审核。`,
      severity: 'medium',
      basis: 'species_trait',
      confidence: 'unknown',
      reviewStatus: 'draft',
      affectedSpeciesIds: unique.map(fish => fish.id),
      citations: [],
     };
     return withStatus(result, 'caution',
      reviewWarning.evidence, {
       warningRules: [...result.warningRules, reviewWarning],
       suggestions: [
        unresolvedIdentity
         ? '先确认实际物种或品系身份，再计算对应的养护范围。'
         : '不要通过折中设置强行混养；优先核对完整物种环境数据并考虑分缸。',
        '未审专业行为风险仍单独标为待核验，实际入缸必须经过原安全门禁。',
       ],
       ruleCodes: [code, 'screening_science_review_pending'],
       decisionReadiness: 'partial',
      });
    }
   return withStatus(result, 'compatible',
    `${unique.map(fish => fish.name).join('、')} 的基础属性初筛未发现明确冲突；这不是当前鱼缸或正式入缸许可。`,
    {
     suggestions: [
      '基础属性初筛未发现明确冲突；正式入缸前仍需核对目标鱼缸的实测水温、pH、GH、空间、群体数量与生命阶段。',
      '物种身份、捕食及繁殖期行为等未完成审核的资料仍需单独核验；初筛结果不等于长期安全保证。',
     ],
     ruleCodes: ['species_only_basic_screening'],
     decisionReadiness: result.metadata.decisionReadiness === 'reviewed' ? 'reviewed' : 'partial',
    });
  }
  const merged = new Map([...result.missingData, ...gaps].map(rule => [rule.code + '::' + rule.evidence, rule]));
  return withStatus(result, 'insufficient_data',
   `${gaps.map(rule => rule.title).join('、')}；补齐基础字段后才能完成物种初筛。`,
   {
    missingData: [...merged.values()],
    ruleCodes: gaps.map(rule => rule.code),
    decisionReadiness: 'unknown',
   });
 }

 // Reuse Domain's reviewed-critical-field predicate for the same provider
 // fact that the engine consumed. No profile is required merely to describe
 // known risk; positive pair/tank/stage proof remains a separate gate.
 const hasReviewedRuntimeFacts = (fish: Fish) => {
  const fact = evidenceProvider
   ? evidenceProvider.getReviewedSpeciesFact?.(fish)
   : getRuntimeReviewedFieldAuthority(fish.id)?.fact;
  return Boolean(fact && fact.id === fish.id && fact.evidenceIds?.length
   && !Object.values(fact.compatibilityFactDispositions || {}).includes('identity_unresolved')
   && hasDecisionAuthority({ ...fact, reviewed: false }));
 };
 const absent = unique.filter(fish => Boolean(getCatalogIdentityBoundary(fish.id))
  || !(evidenceProvider?.getProfile(fish.id) || getReviewedCompatibilityProfileForFish(fish)
   // A fully evidence-backed DOMAIN decision may be assembled from several
   // independently reviewed field claims, not only one compiled profile.
   // Preserve those when identity is independently resolved. An incomplete
   // or merely generic field record still fails closed.
   || hasReviewedRuntimeFacts(fish)
   || getCompatibilityCoreFieldCoverageRow(fish, { taxonFactResolver: evidenceProvider?.getTaxonFact }).decisionReady));
 if (!absent.length) return result;
 const names = absent.map(fish => fish.name);
 const missingRules: TankCompatibilityRule[] = absent.map(fish => {
  const hold = getCatalogIdentityBoundary(fish.id);
  return {
   code: hold ? 'species_identity_unresolved' : 'species_runtime_profile_missing',
   title: hold ? '物种身份尚未确认' : '缺少该物种的混养审核档案',
   evidence: hold
    ? fish.name + '的身份或商业品系尚未核实，不能借用近似物种的混养许可。'
    : fish.name + '缺少当前可用的已审核混养档案；通用特征和警告不足以确认能加入。',
   severity: 'medium',
   basis: 'species_trait',
   confidence: 'unknown',
   reviewStatus: 'draft',
   affectedSpeciesIds: [fish.id],
   citations: [],
  };
 });
 const merged = new Map<string, TankCompatibilityRule>();
 for (const rule of [...result.missingData, ...missingRules]) merged.set(rule.code + '::' + rule.evidence, rule);
 return withStatus(result, 'insufficient_data',
  names.join('、') + '缺少身份或专业混养审核资料，暂时不能批准添加。',
  {
   missingData: [...merged.values()],
   ruleCodes: missingRules.map(rule => rule.code),
   decisionReadiness: 'unknown',
  });
};