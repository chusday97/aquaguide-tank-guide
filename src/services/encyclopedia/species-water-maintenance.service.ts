import type { Fish } from '../../types';
import { getAtlasHouseholdCareReferences } from '../../data/householdCareFieldReferences';
import { normalizeHouseholdCareFact, type HouseholdCareField } from '../../data/householdCareFieldNormalization';
import { getCompatibilitySpeciesOverview } from '../compatibility/compatibility-species-overview.service';
import { getSpeciesWaterSpecialTip, type SpeciesWaterSpecialTip } from './species-water-special-tips.service';

export type WaterCareEvidence = 'reviewed' | 'publisher_reference' | 'shared_reference' | 'identity_reference' | 'missing';
export type WaterCareCondition = {
  key: 'temperature' | 'ph' | 'gh';
  display: string | null;
  evidence: WaterCareEvidence;
  contextDisplay?: string;
  sharedNote?: string;
  publisher?: string;
  url?: string;
};
export type SpeciesWaterMaintenancePlan = {
  speciesId: string;
  identityHeld: boolean;
  waterType: Fish['waterType'];
  specialTip: SpeciesWaterSpecialTip | null;
  identityContext: { note: string; publisher: string; url: string } | null;
  conditions: WaterCareCondition[];
  steps: Array<{ key: 'temperature' | 'chemistry' | 'routine' | 'response'; titleZh: string; titleEn: string; detailZh: string; detailEn: string }>;
  sources: Array<{ publisher: string; url: string }>;
};

const waterFields = ['temperature', 'ph', 'gh'] as const;
const units = { temperature: 'C', ph: 'pH', gh: 'dGH' } as const;
/** Audited taxon-link mismatch: this Orinoco catfish source is not a
 * Tachysurus fulvidraco husbandry sheet. Do not turn it into directions.
 * Keep the original source record for separate T1 provenance repair. */
const mismatchedTaxonSourceUrls = new Set([
  'https://aquario.me/fish/squeaking-orinoco-catfish',
]);


const conditionFromSource = (
  field: (typeof waterFields)[number],
  source: ReturnType<typeof getAtlasHouseholdCareReferences>,
  identityHeld: boolean,
): WaterCareCondition | null => {
  // Reuse the atlas's canonical field selection, including qualified parent
  // and named-variety references. Never promote an identity hold to a target.
  const ref = source.findReference(field);
  if (!ref || !ref.url.startsWith('https://')
    || mismatchedTaxonSourceUrls.has(ref.url)) return null;
  const parsed = normalizeHouseholdCareFact(field as HouseholdCareField, ref.value);
  if (!parsed.display || parsed.availability === 'missing') return null;
  const numeric = parsed.availability === 'specific_value' && parsed.numeric?.unit === units[field];
  const evidence = identityHeld ? 'identity_reference' : ref.scope === 'shared' ? 'shared_reference' : 'publisher_reference';
  return { key: field, display: !identityHeld && numeric ? parsed.display : null,
    contextDisplay: identityHeld || !numeric ? parsed.display : undefined,
    sharedNote: ref.sharedNote || undefined, evidence, publisher: ref.publisher, url: ref.url };
};

const formatRange = (key: (typeof waterFields)[number], bounds: { min: number; max: number }) => {
  const range = `${bounds.min}–${bounds.max}`;
  return key === 'temperature' ? `${range}℃` : key === 'ph' ? `pH ${range}` : `${range} dGH`;
};

export function buildSpeciesWaterMaintenancePlan(fish: Fish): SpeciesWaterMaintenancePlan {
  const reviewed = getCompatibilitySpeciesOverview(fish);
  const refs = getAtlasHouseholdCareReferences(
    { id: fish.id, scientificName: fish.scientificName || '' }, reviewed.identityHeld,
  );
  const conditions = waterFields.map(key => {
    const bounds = reviewed.reviewedRanges[key];
    if (bounds && !reviewed.identityHeld) return {
      key, display: formatRange(key, bounds), evidence: 'reviewed' as const,
    };
    return conditionFromSource(key, refs, reviewed.identityHeld)
      || { key, display: null, evidence: 'missing' as const };
  });
  const get = (key: (typeof waterFields)[number]) => conditions.find(item => item.key === key)!;
  const temp = get('temperature'), ph = get('ph'), gh = get('gh');
  const evidenceSuffix = (condition: WaterCareCondition) =>
    condition.evidence === 'reviewed' ? '（已核验）' : condition.evidence === 'shared_reference' ? '（原种／品系群参考，非本品系专属阈值）' : '（来源参考，未作为安全阈值批准）';
  const translatedEvidence = (condition: WaterCareCondition) =>
    condition.evidence === 'reviewed' ? '(reviewed)' : condition.evidence === 'shared_reference' ? '(parent or variety-group reference, not a verified variety limit)' : '(publisher reference, not an approved safety limit)';

  const tempZh = temp.display
    ? `水温资料：${temp.display}${evidenceSuffix(temp)}。用温度计核对缸内水温；换水前让新水接近当前水温，避免骤冷骤热。`
    : '本物种／当前品系暂无可靠的专属适温数值。先核对准确身份与来源，用温度计观察并保持稳定，不直接照搬近似物种数值。';
  const tempEn = temp.display
    ? `Temperature: ${temp.display} ${translatedEvidence(temp)}. Check actual tank temperature and match prepared replacement water; avoid sudden changes.`
    : 'No verified temperature range for this exact fish or variety. Confirm its identity and source; measure and maintain stable conditions rather than borrowing another species’ figures.';
  const phZh = ph.display
    ? `${ph.display}${evidenceSuffix(ph)}；每次换水前比较新水与缸内的 pH，不要为追求单一数字而频繁使用调酸碱药剂。`
    : 'pH 暂无可用于本身份的明确参考范围。先测试自来水与鱼缸的 pH，避免突然调酸调碱；缺资料不等于适应所有酸碱度。';
  const phEn = ph.display
    ? `${ph.display} ${translatedEvidence(ph)}. Compare tap and tank readings before water changes; avoid chasing a number with repeated chemical adjustments.`
    : 'No reliable pH range for this exact identity. Test tap and tank water and avoid rapid changes. Unknown does not mean all pH values are suitable.';
  const ghZh = gh.display
    ? `GH ${gh.display}${evidenceSuffix(gh)}；GH 是总硬度，并非 KH。先测原水硬度，必要时再评估水源调整，不能直接照搬其他品系。`
    : 'GH 总硬度尚缺专属参考，不能简单判断“越软越好”或“越硬越好”。需要改变水源前，先查该物种的可靠资料。';
  const ghEn = gh.display
    ? `GH: ${gh.display} ${translatedEvidence(gh)}. GH is general hardness, not KH; check your source water before changing mineral content.`
    : 'No species-specific GH guidance yet. Neither softer nor harder is automatically better; confirm reliable species evidence before altering water minerals.';

  const waterTypeZh = fish.waterType === 'saltwater'
    ? '海水缸还需测试盐度与适用的海水化学指标；这张卡没有来源支持时，不提供固定盐度目标。'
    : fish.waterType === 'brackish'
      ? '汽水物种应先查核准确盐度需求并用合适仪器测量；不要只凭 pH、GH 或普通食盐估算。'
      : fish.waterType === 'freshwater'
        ? '淡水缸重点持续复核水温、pH 与氮循环；水草、喂食量和生物密度也会影响维护频率。'
        : '水体类型仍需核对，先确认淡水／汽水／海水要求，再选择适用的检测项目与换水方式。';
  const waterTypeEn = fish.waterType === 'saltwater'
    ? 'Marine tanks additionally require salinity and marine chemistry testing; no salinity target is invented without a source.'
    : fish.waterType === 'brackish'
      ? 'Confirm the precise brackish salinity need from the exact species source and measure it; pH or GH cannot substitute for salinity.'
      : fish.waterType === 'freshwater'
        ? 'Freshwater care prioritizes temperature, pH and nitrogen cycling; feeding, plants and stocking also affect maintenance.'
        : 'Water type is not confirmed. Check whether the species requires freshwater, brackish or marine conditions before choosing a testing and water-change routine.';

  const steps: SpeciesWaterMaintenancePlan['steps'] = [
    { key: 'temperature', titleZh: '① 水温怎么保持', titleEn: '1. Maintain temperature', detailZh: tempZh, detailEn: tempEn },
    { key: 'chemistry', titleZh: '② pH 和硬度怎么管', titleEn: '2. pH and hardness',
      detailZh: `${phZh} ${ghZh}`, detailEn: `${phEn} ${ghEn}` },
    { key: 'routine', titleZh: '③ 平时检测与换水', titleEn: '3. Routine testing and water changes',
      detailZh: `新缸、刚加鱼或鱼状态异常时，优先检测总氨／氨、亚硝酸盐与硝酸盐；稳定缸也要定期复测。按检测结果、鱼数、过滤和投喂量安排适度换水，提前处理新水中的氯／氯胺并核对水温；不对所有鱼规定同一换水比例。${waterTypeZh}`,
      detailEn: `Test ammonia, nitrite and nitrate after setup, new stocking or unusual behaviour, and periodically once established. Condition replacement water and match temperature; adjust water-change frequency to tests, stocking, filtration and feeding, not a universal percentage. ${waterTypeEn}` },
    { key: 'response', titleZh: '④ 检测异常先做什么', titleEn: '4. What to do when readings change',
      detailZh: '出现呼吸急促、浮头，或测得氨／亚硝酸盐异常时，先复测并确认试剂单位，检查过滤与供氧、观察鱼只状态；必要时使用已除氯且温差小的新水谨慎换水。不要贸然大幅调 pH、加盐或停掉生物过滤，严重症状应及时寻求水族兽医帮助。',
      detailEn: 'If fish gasp or ammonia/nitrite are detected, retest, check units, filtration and aeration, and observe the fish. Consider cautious partial changes with conditioned, temperature-matched water; do not abruptly alter pH, add salt or disable biological filtration. Seek aquatic veterinary help for severe signs.' },
  ];
  const specialTip = getSpeciesWaterSpecialTip(fish, reviewed.identityHeld);
  // The special-tip source is linked beside the tip itself. Keep this
  // archive for numeric field references only, without duplicate links.
  const sources = conditions.flatMap(item =>
    item.evidence !== 'reviewed' && item.evidence !== 'missing' && item.publisher && item.url
      ? [{ publisher: item.publisher, url: item.url }] : []);
  const background = refs.source;
  const identityContext = background && ['genus_context_only', 'trade_identity_context_only'].includes(background.sourceScope || '')
    && background.sourceContextNote && background.sourceUrl.startsWith('https://')
    ? { note: background.sourceContextNote, publisher: background.publisher, url: background.sourceUrl } : null;
  return {
    speciesId: fish.id, identityHeld: reviewed.identityHeld, waterType: fish.waterType, identityContext,
    conditions, steps, specialTip,
    sources: sources.filter((item, i) => sources.findIndex(other => other.url === item.url) === i),
  };
}
