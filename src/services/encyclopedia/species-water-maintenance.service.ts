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

// Attributed group-level routine supplements for existing species tips; not compatibility thresholds.
const routineReferences = [
  {
    "ids": [
      "sp_0063",
      "sp_0149",
      "sp_0150",
      "sp_0349",
      "sp_0350",
      "sp_0351",
      "sp_0386",
      "sp_0387"
    ],
    "url": "https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-coldwater-fish/how-to-look-after-fancy-goldfish/",
    "zh": "观赏型金鱼类群参考：每周检测并参考25%部分换水，虹吸固体废物；用喷淋管或分散出水减弱局部冲击。",
    "en": "Fancy goldfish group reference: test weekly and consider a 25% partial change; siphon solid waste and distribute outlet flow with a spray bar.",
    "publisher": "OATA"
  },
  {
    "ids": [
      "sp_0258",
      "sp_0261",
      "sp_0262",
      "sp_0389",
      "sp_0391",
      "sp_0259",
      "sp_0260",
      "sp_0390"
    ],
    "url": "https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-siamese-fighting-fish-bettas/",
    "zh": "斗鱼类群参考：每周测水并参考25%部分换水；过滤持续运行，保持温和出水，清洗滤材用换出的缸水。保留水面呼吸通道。",
    "en": "Betta group reference: test weekly and consider a 25% partial change. Keep filtration running with gentle flow, rinse media in removed tank water and retain surface access.",
    "publisher": "OATA"
  },
  {
    "ids": [
      "sp_0144",
      "sp_0143",
      "sp_0436",
      "sp_0437"
    ],
    "url": "https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-guppies-and-mollies/",
    "zh": "孔雀鱼／玛丽鱼类群参考：每周测水并参考25%部分换水；鱼群繁殖、增鱼或加喂后复测氨与亚硝酸盐，检查过滤堵塞。",
    "en": "Guppy and molly group reference: test weekly and consider a 25% partial change; retest after stocking or feeding increases and check filter blockage.",
    "publisher": "OATA"
  },
  {
    "ids": [
      "sp_0240",
      "sp_0272",
      "sp_0446",
      "sp_0388"
    ],
    "url": "https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-american-cichlids/",
    "zh": "美洲慈鲷类群参考：每周检测并参考25%部分换水，按实际负荷调整；清理残饵，保持过滤循环，长鳍鱼需保留平静休息区。",
    "en": "American cichlid group reference: test weekly and consider a 25% partial change, adjusted to actual load; remove leftovers and maintain filtration.",
    "publisher": "OATA"
  },
  {
    "ids": [
      "sp_0045"
    ],
    "url": "https://www.seriouslyfish.com/species/sewellia-lineolata",
    "zh": "本种专业养护补充：全缸循环量参考每小时15–20倍水体，必要时采用辅助循环泵和气石。循环量并非全部经过滤材的流量；保留低流休息区，检查实际出水与溶氧，不能只按水泵铭牌判断。",
    "en": "Species-source supplement: total circulation around 15–20 tank volumes per hour, using supplemental pumps and aeration as needed. This is not all flow through filter media; verify actual flow and oxygen and provide resting areas.",
    "publisher": "Seriously Fish"
  },
  {
    "ids": [
      "sp_0128"
    ],
    "url": "https://www.seriouslyfish.com/species/beaufortia-kweichowensis/",
    "zh": "本种专业养护补充：全缸循环参考每小时10–15倍水体，可用辅助循环泵及气石补足。注意滤材阻力、实际水流和暖季溶氧，不把循环倍率当成生物过滤容量或所有鱼的通用值。",
    "en": "Species-source supplement: total circulation around 10–15 tank volumes per hour, with supplemental circulation and aeration as needed. Check actual flow and oxygen; turnover is not biological filter capacity.",
    "publisher": "Seriously Fish"
  },
  {
    "ids": [
      "sp_0126"
    ],
    "url": "https://www.seriouslyfish.com/species/chromobotia-macracanthus",
    "zh": "本种来源建议每周30–50%常规换水。按成鱼群体、硝酸盐趋势与喂食量调整；新水须除氯并匹配条件。清理底部及藏身处残饵，检查出水和供氧。",
    "en": "The species source recommends weekly 30–50% water changes. Adjust to stocking, feeding and nitrate trends, use matched conditioned water and inspect shelter waste and circulation.",
    "publisher": "Seriously Fish"
  },
  {
    "ids": [
      "sp_0125"
    ],
    "url": "https://www.seriouslyfish.com/species/hypancistrus-inspector",
    "zh": "本种来源建议每周30–50%换水以控制有机污染积累；根据实测负荷调整。需要时可加循环泵或气石，检查洞穴附近水体交换，避免仅增加流量而忽略生物过滤。",
    "en": "Species-source reference: weekly 30–50% changes to limit organic accumulation, adjusted to testing. Supplemental circulation or aeration can help maintain exchange near caves.",
    "publisher": "Seriously Fish"
  },
  {
    "ids": [
      "sp_0440",
      "sp_0196"
    ],
    "url": "https://www.seriouslyfish.com/species/dawkinsia-denisonii",
    "zh": "一眉道人本种／原种参考：每周30–50%换水及适度水流、高溶氧。每天检查出水和呼吸，按群体负荷及检测调整换水；金色型沿用原种参考，不设品系独立阈值。",
    "en": "Species/parent Denison barb reference: weekly 30–50% changes, moderate current and good oxygenation. Adjust to measured load; no gold-variety-specific threshold.",
    "publisher": "Seriously Fish"
  },
  {
    "ids": [
      "sp_0448",
      "sp_0016",
      "sp_0146",
      "sp_0157"
    ],
    "url": "https://www.seriouslyfish.com/species/mikrogeophagus-ramirezi",
    "zh": "荷兰凤凰本种／原种参考：温和出水、规律小量换水（来源约10–15%，未规定统一周期）；仅适用于稳定、轻负荷日常维护，依检测和负荷调整。氨或亚硝酸盐异常时不得受此比例限制。选育型无独立换水阈值。",
    "en": "Species/parent ram reference: gentle flow and regular small changes of roughly 10–15% in stable lightly stocked conditions, with no universal interval. Adjust to tests; this is not an emergency cap or variety-specific threshold.",
    "publisher": "Seriously Fish"
  },
  {
    "ids": [
      "sp_0020"
    ],
    "url": "https://www.seriouslyfish.com/species/phenacogrammus-interruptus",
    "zh": "本种专业来源提示水质不佳可能影响雄鱼鳍发育和体色。每周测水并跟踪硝酸盐，按负荷换水；若出现异常褪色、鳍受损或呼吸改变，同时检查水质和同缸追咬，而不是直接加药。",
    "en": "The species source notes impaired fin development and coloration under poor water quality. Track nitrate and test weekly; investigate chemistry and bullying if fins or colour deteriorate.",
    "publisher": "Seriously Fish"
  }
] as const;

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

  const specialTip = getSpeciesWaterSpecialTip(fish, reviewed.identityHeld);
  const routineRef = specialTip && !reviewed.identityHeld && fish.waterType !== 'saltwater' && fish.waterType !== 'brackish'
    ? routineReferences.find(r => (r.ids as readonly string[]).includes(fish.id)) : undefined;
  const steps: SpeciesWaterMaintenancePlan['steps'] = [
    { key: 'temperature', titleZh: '① 水温怎么保持', titleEn: '1. Maintain temperature', detailZh: tempZh, detailEn: tempEn },
    { key: 'chemistry', titleZh: '② pH 和硬度怎么管', titleEn: '2. pH and hardness',
      detailZh: `${phZh} ${ghZh}`, detailEn: `${phEn} ${ghEn}` },
    { key: 'routine', titleZh: '③ 平时检测与换水', titleEn: '3. Routine testing and water changes',
      detailZh: `每天观察鱼的呼吸、游动与进食，检查水温、过滤出水，清除残饵。稳定家庭淡水缸每周测试总氨／氨、亚硝酸盐与硝酸盐，并按鱼数、投喂和测试结果安排部分换水。新缸、加鱼或检测异常时提高检测频率；滤材堵塞时用换出的缸水轻洗，不同时彻底清洗所有生物滤材。新水先处理氯／氯胺，匹配温度及水质。${waterTypeZh}${routineRef ? ' '+routineRef.zh : ''}`,
      detailEn: `Daily, observe breathing, swimming and feeding, check temperature and filter output, and remove leftovers. In established home freshwater tanks, test ammonia, nitrite and nitrate weekly and adjust partial changes to stocking, feeding and results. Test more frequently after setup, new fish or abnormal readings. Gently rinse clogged media in removed tank water, not all biological media at once. Condition and match replacement water. ${waterTypeEn}${routineRef ? ' '+routineRef.en : ''}` },
    { key: 'response', titleZh: '④ 检测异常先做什么', titleEn: '4. What to do when readings change',
      detailZh: "突然浮头、呼吸急促或含氮废物异常：立即检查过滤与供氧，同时测水温、pH、总氨／氨和亚硝酸盐；若疑似缺氧，及时加强合适的水面交换。检出氨或亚硝酸盐时至少每日复测，按情况用已除氯且温度、水质接近的新水进行必要的部分换水。若长期未换水且pH异常低，或总氨很高且水呈酸性，避免突然大换水或升高pH，尽快寻求水族兽医帮助。不要盲目加盐、用药或停掉生物过滤；严重症状及时求助。",
      detailEn: "If fish suddenly gasp or nitrogen waste is detected, immediately check filtration and aeration, and test temperature, pH, ammonia and nitrite. Improve appropriate surface exchange if oxygen is suspected to be low. If ammonia or nitrite is detected, retest at least daily and use necessary partial changes with conditioned, matched water. In a neglected tank with unusually low pH, or when very high total ammonia coincides with acidic water, avoid abrupt large changes or raising pH and seek aquatic veterinary help. Do not blindly dose salt or medication or stop biofiltration." },
  ];
  // The special-tip source is linked beside the tip itself. Keep this
  // archive for numeric field references only, without duplicate links.
  const sources = conditions.flatMap(item =>
    item.evidence !== 'reviewed' && item.evidence !== 'missing' && item.publisher && item.url
      ? [{ publisher: item.publisher, url: item.url }] : []);
  if (routineRef && routineRef.url.replace(/\/$/, '') !== specialTip?.sourceUrl.replace(/\/$/, '')) sources.push({ publisher: routineRef.publisher, url: routineRef.url });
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
