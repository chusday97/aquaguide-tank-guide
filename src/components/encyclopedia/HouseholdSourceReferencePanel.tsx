import { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api/api-client';

type SourceRef = {
  catalog_key: string;
  field_key: string;
  reference_value: unknown;
  source_grade: string;
  independent_science_approved: boolean;
  eligible_for_compatibility: boolean;
  source_url: string;
  source_page_sha256: string | null;
  source_publisher: string;
  source_license: string;
};

const numeric = (v: unknown): number | null => typeof v === 'number' && Number.isFinite(v) ? v : null;
const pretty = (v: number) => Number(v.toFixed(2)).toString();

const profileTraits: Record<string, [string, string]> = {
  shoaling: ['群游性', 'Shoaling'],
  territorial: ['有领地意识', 'Territorial'],
  predatory: ['有捕食习性', 'Predatory'],
  peaceful: ['通常温和', 'Usually peaceful'],
  very_large_space_requirement: ['需要很大空间', 'Needs very large space'],
  jumper: ['容易跳缸', 'May jump'],
  breeding_defense: ['繁殖期护巢', 'Defends nest during breeding'],
  group_living: ['偏好群居', 'Group-living'],
  small_fish_predation: ['可能捕食小鱼', 'May prey on small fish'],
  bottom_dwelling: ['偏好底层活动', 'Bottom-dwelling'],
  fin_nipping: ['可能咬鳍', 'May nip fins'],
  interspecific_aggression: ['可能攻击其他鱼种', 'May be aggressive to other species'],
  intraspecific_aggression: ['同种个体间可能争斗', 'May be aggressive to conspecifics'],
  age_increasing_aggression: ['成年后可能更强势', 'Aggression may increase with age'],
  breeding_aggression: ['繁殖期攻击性上升', 'Breeding aggression'],
  dominance_hierarchy: ['有等级行为', 'Dominance hierarchy'],
  male_territoriality: ['雄鱼可能争夺领地', 'Male territoriality'],
  mucus_grazing_risk: ['可能啃食其他鱼的黏液', 'May graze mucus from other fish'],
  pair_living: ['存在成对生活习性', 'Pair-living'],
  pair_parental_care: ['亲鱼共同育幼', 'Parental care by pair'],
  pond_scale: ['更适合池塘级空间', 'Pond-scale space'],
  peaceful_to_dissimilar_fish: ['对不同体型／种类的鱼可能温和', 'May be peaceful with dissimilar fish'],
  vulnerable_to_aggressive_tankmates: ['易受强势同缸鱼欺负', 'Vulnerable to aggressive tankmates'],
  male_conspecific_territoriality: ['同种雄鱼存在领地竞争', 'Territoriality between males'],
  rival_male_aggression: ['同种雄鱼可能互相攻击', 'Aggression between rival males'],
  home_aquarium_unsuitable: ['可能不适合普通家庭鱼缸', 'May be unsuitable for a household tank'],
  slow_feeder: ['进食速度较慢', 'Slow feeder'],
  chasing: ['可能追逐其他鱼', 'May chase other fish'],
  social_variable: ['社交行为因个体而异', 'Social behavior varies'],
  species_tank_required: ['可能需要单独品种缸', 'May need a species-only tank'],
  cave_territoriality: ['可能争夺洞穴', 'Cave territoriality'],
  variable_temperament: ['性格存在个体差异', 'Temperament varies'],
  very_large_open_water_predator: ['大型开放水域捕食者', 'Large open-water predator'],
  biting: ['可能发生咬伤', 'Biting risk'],
  male_dominance: ['雄鱼间有优势竞争', 'Male dominance'],
};

const isProfile = (ref: SourceRef) => (
  ref.field_key === 'profile_behavior_summary'
  && ref.source_grade === 'existing_reviewed_profile_behavior_summary'
  && ref.source_license === 'AQUAGUIDE_ORIGINAL_RECORD'
  && ref.source_publisher === 'AquaGuide 已收录档案'
  && ref.source_page_sha256 === null
);

const isVarietyBase = (ref: SourceRef) => (
  ref.source_license === 'CC-BY-4.0'
  && ref.reference_value !== null
  && typeof ref.reference_value === 'object'
  && !Array.isArray(ref.reference_value)
  && (ref.reference_value as Record<string, unknown>).sourceScope === 'base_species_only_not_cultivar_specific'
  && (ref.reference_value as Record<string, unknown>).notDirectVarietyEvidence === true
  && (
    (ref.field_key === 'variety_base_temperature_ph'
      && ['variety_base_temperature_ph_reference_only', 'tmc_original_base_water_reference_only']
        .includes(ref.source_grade)
      && ref.source_publisher === 'TankmateChecker')
    || (ref.field_key === 'variety_base_gh'
      && ref.source_grade === 'variety_base_gh_reference_only'
      && ref.source_publisher === 'AquaCompat')
  )
);

const isFishBaseLengthContext = (ref: SourceRef) => (
  ref.field_key === 'fishbase_length_context'
  && ref.source_grade === 'fishbase_length_with_sex_reference_noncommercial'
  && ref.source_publisher === 'FishBase'
  && ref.source_license === 'CC-BY-NC-4.0'
  && /^https:\/\/www\.fishbase\.se\/summary\/[0-9]+$/.test(ref.source_url)
  && typeof ref.source_page_sha256 === 'string'
  && /^[a-f0-9]{64}$/.test(ref.source_page_sha256)
);

const isPublisherBaseWater = (ref: SourceRef) => (
  ref.field_key === 'variety_base_temperature_ph_gh'
  && ref.source_grade === 'publisher_base_water_reference_source_only'
  && ref.source_license === 'FACTS_ONLY_ATTRIBUTED_NO_LICENSE_CLAIM'
  && ref.reference_value !== null
  && typeof ref.reference_value === 'object'
  && !Array.isArray(ref.reference_value)
  && (ref.reference_value as Record<string, unknown>).sourceScope === 'base_species_only_not_cultivar_specific'
  && (ref.reference_value as Record<string, unknown>).notDirectVarietyEvidence === true
  && (ref.reference_value as Record<string, unknown>).sourceFactsOnly === true
  && ((ref.source_publisher === 'Tetra Fishkeeper'
    && ref.source_url === 'https://blog.tetra.net/en-en/firehead-tetra-hemigrammus-bleheri/')
    || (ref.source_publisher === 'Seriously Fish'
      && ref.source_url === 'https://www.seriouslyfish.com/species/poecilia-latipinna/'))
);

const displayValue = (ref: SourceRef, isEn: boolean): { label: string; value: string } | null => {
  if (!ref.reference_value || typeof ref.reference_value !== 'object' || Array.isArray(ref.reference_value)) return null;
  const v = ref.reference_value as Record<string, unknown>;
  if (isProfile(ref)) {
    if (v.sourceScope !== 'reviewed_aquaguide_profile_related_sources_not_field_excerpt'
        || !Array.isArray(v.behaviorTraits)) return null;
    const tags = (v.behaviorTraits as unknown[]).filter((item): item is string =>
      typeof item === 'string' && Object.prototype.hasOwnProperty.call(profileTraits, item));
    if (!tags.length) return null;
    const labels = tags.slice(0, 5).map(t => profileTraits[t][isEn ? 1 : 0]);
    const group = numeric(v.groupReferenceCount);
    if (group !== null && group >= 2 && group <= 25) {
      labels.push(isEn ? `Recorded group reference ${group}+` : `既有档案群居参考 ${group} 条以上`);
    }
    return {
      label: isEn ? 'Recorded behavior profile (related citations)' : '站内行为档案（关联资料）',
      value: labels.join(' · '),
    };
  }
  if (isVarietyBase(ref)) {
    const name = typeof v.baseScientificName === 'string' && /^[A-Z][a-z]+ [a-z]+$/.test(v.baseScientificName)
      ? v.baseScientificName : null;
    if (!name) return null;
    if (ref.field_key === 'variety_base_temperature_ph') {
      const minC = numeric(v.baseTemperatureMinC), maxC = numeric(v.baseTemperatureMaxC);
      const minPh = numeric(v.basePhMin), maxPh = numeric(v.basePhMax);
      return minC !== null && maxC !== null && minPh !== null && maxPh !== null
        && minC <= maxC && minPh <= maxPh
        ? {
            label: isEn ? `Base species ${name} water (not cultivar-specific)` : `基础物种 ${name} 的水质参考（非品系专属）`,
            value: `${pretty(minC)}–${pretty(maxC)}°C · pH ${pretty(minPh)}–${pretty(maxPh)}`,
          } : null;
    }
    if (ref.field_key === 'variety_base_gh' && v.unit === 'dGH') {
      const minGh = numeric(v.baseGhMin), maxGh = numeric(v.baseGhMax);
      return minGh !== null && maxGh !== null && minGh <= maxGh
        ? {
            label: isEn ? `Base species ${name} GH (not cultivar-specific)` : `基础物种 ${name} 的 GH 参考（非品系专属）`,
            value: `${pretty(minGh)}–${pretty(maxGh)} °dGH`,
          } : null;
    }
  }
  if (isPublisherBaseWater(ref)) {
    const sci = typeof v.baseScientificName === 'string' && /^[A-Z][a-z]+ [a-z]+$/.test(v.baseScientificName)
      ? v.baseScientificName : null;
    const minC = numeric(v.baseTemperatureMinC), maxC = numeric(v.baseTemperatureMaxC);
    const minPh = numeric(v.basePhMin), maxPh = numeric(v.basePhMax);
    const minGh = numeric(v.baseGhMin), maxGh = numeric(v.baseGhMax);
    if (!sci || v.unit !== 'dGH'
      || minC === null || maxC === null || minC > maxC
      || minPh === null || maxPh === null || minPh > maxPh
      || minGh === null || maxGh === null || minGh > maxGh) return null;
    return {
      label: isEn
        ? `Publisher base species ${sci} water (not cultivar-specific)`
        : `基础物种 ${sci} 水温／pH／GH 参考（非品系专属）`,
      value: `${pretty(minC)}–${pretty(maxC)}°C · pH ${pretty(minPh)}–${pretty(maxPh)} · GH ${pretty(minGh)}–${pretty(maxGh)} °dGH`,
    };
  }

  if (isFishBaseLengthContext(ref)) {
    const baseName = typeof v.baseScientificName === 'string'
      && /^[A-Z][a-z]+ [a-z]+$/.test(v.baseScientificName)
      ? v.baseScientificName : null;
    const male = numeric(v.reportedMaximumMaleUnsexedCm);
    const female = numeric(v.reportedMaximumFemaleCm);
    const unit = v.lengthType;
    const baseOnly = v.sourceScope === 'base_species_only_not_cultivar_specific'
      && v.notDirectVarietyEvidence === true;
    const exactSpecies = v.sourceScope === 'exact_species_record'
      && v.notDirectVarietyEvidence === false;
    if (!baseName || (!baseOnly && !exactSpecies)
      || male === null || male <= 0 || male > 200 || (unit !== 'TL' && unit !== 'SL')
      || (female !== null && (female <= 0 || female > 200))) return null;
    const length = female !== null
      ? (isEn
        ? `Male/unsexed ${pretty(male)} cm · female ${pretty(female)} cm · ${unit}`
        : `雄／未分性 ${pretty(male)} cm · 雌性 ${pretty(female)} cm · ${unit}`)
      : `${pretty(male)} cm · ${unit}`;
    return {
      label: baseOnly
        ? (isEn
          ? `FishBase ${baseName} recorded maximum (not this cultivar's adult size)`
          : `FishBase 基础物种 ${baseName} 记录最大体长（非品系专属）`)
        : (isEn ? 'FishBase recorded maximum (not captive adult size)'
          : 'FishBase 记录最大体长（非家庭成体标准）'),
      value: length,
    };
  }
  if (ref.field_key === 'temperature') {
    const a = numeric(v.minC), b = numeric(v.maxC);
    return a !== null && b !== null && a <= b
      ? { label: isEn ? 'Temperature' : '水温', value: `${pretty(a)}–${pretty(b)}°C` } : null;
  }
  if (ref.field_key === 'ph' || ref.field_key === 'gh') {
    const a = numeric(v.min), b = numeric(v.max);
    if (a === null || b === null || a > b) return null;
    return ref.field_key === 'ph'
      ? { label: 'pH', value: `${pretty(a)}–${pretty(b)}` }
      : v.unit === 'dGH' ? { label: 'GH', value: `${pretty(a)}–${pretty(b)} °dGH` } : null;
  }
  if (ref.field_key === 'adult_size') {
    if (ref.source_grade === 'fishbase_noncommercial_reported_max_length_reference') {
      const cm = numeric(v.reportedMaximumLength);
      const lengthType = v.lengthType;
      return cm !== null && cm > 0 && cm <= 300 && (lengthType === 'SL' || lengthType === 'TL')
        ? { label: isEn ? 'FishBase maximum record (not captive adult size)' : 'FishBase 记录最大体长（非家庭成体标准）',
            value: `${pretty(cm)} cm · ${lengthType}` } : null;
    }
    const cm = numeric(v.cm);
    return cm !== null && cm > 0
      ? { label: isEn ? 'Publisher adult-size estimate' : '来源估计成体体长', value: `${pretty(cm)} cm` } : null;
  }
  if (ref.field_key === 'tank_size') {
    const litres = numeric(v.minLiters);
    return litres !== null && litres > 0
      ? { label: isEn ? 'Publisher tank-size suggestion' : '来源建议缸容', value: `${pretty(litres)} L` } : null;
  }
  if (ref.field_key === 'social_behavior'
    && ref.source_grade === 'publisher_group_and_temperament_suggestion_unapproved'
    && v.scope === 'publisher_description_not_hard_group_minimum') {
    const rawGroup = v.groupRecommendation, rawTemperament = v.temperament;
    if (typeof rawGroup !== 'string' || typeof rawTemperament !== 'string') return null;
    const match = /^Groups of ([3-9][0-9]?)\+$/.exec(rawGroup);
    const group = match ? (isEn ? `Groups of ${match[1]}+` : `来源建议群养 ${match[1]} 条以上`)
      : rawGroup === 'Alone or in pairs' ? (isEn ? 'Alone or in pairs' : '来源建议单养或成对')
        : rawGroup === 'One per tank' ? (isEn ? 'One per tank' : '来源建议每缸一条') : null;
    const temperament: Record<string, [string, string]> = {
      Peaceful: ['温和', 'Peaceful'],
      'Semi-aggressive': ['有一定攻击性', 'Semi-aggressive'],
      Aggressive: ['攻击性较强', 'Aggressive'],
    };
    const t = temperament[rawTemperament];
    return group && t ? {
      label: isEn ? 'Publisher social advice (not a hard requirement)' : '来源社交建议（非硬性要求）',
      value: `${group} · ${t[isEn ? 1 : 0]}`,
    } : null;
  }
  return null;
};

/** The source reference UI never modifies compatibility facts or stocking approval. */
export function HouseholdSourceReferencePanel({ speciesId, isEn }: { speciesId: string; isEn: boolean }) {
  const [loaded, setLoaded] = useState<{ id: string; rows: SourceRef[] }>({ id: '', rows: [] });

  useEffect(() => {
    if (!/^sp_[0-9]{4,}$/.test(speciesId)) return;
    let cancelled = false;
    const load = async () => {
      try {
        const response = await apiRequest<{ items: SourceRef[] }>(
          '/species-household-source-references?catalogKey=' + encodeURIComponent(speciesId),
          { authenticated: false },
        );
        if (cancelled) return;
        const rows = Array.isArray(response.items) ? response.items.filter(ref =>
          ref.catalog_key === speciesId
          && ref.independent_science_approved === false
          && ref.eligible_for_compatibility === false
          && (
            (ref.source_license === 'CC-BY-4.0' && [
              'professional_reference_unapproved',
              'structured_dataset_reference_unapproved',
              'publisher_group_and_temperament_suggestion_unapproved',
            ].includes(ref.source_grade))
            || (
              ref.source_license === 'CC-BY-NC-4.0'
              && ref.source_grade === 'fishbase_noncommercial_reported_max_length_reference'
              && ref.source_publisher === 'FishBase'
              && ref.field_key === 'adult_size'
              && /^https:\/\/www\.fishbase\.se\/summary\/[A-Za-z-]+\.html$/.test(ref.source_url)
            )
            || (
              isProfile(ref)
              && (ref.reference_value as Record<string, unknown> | null)?.sourceScope
                === 'reviewed_aquaguide_profile_related_sources_not_field_excerpt'
            )
            || isPublisherBaseWater(ref)
            || isFishBaseLengthContext(ref)
            || (
              isVarietyBase(ref)
            )
          )
          && typeof ref.source_url === 'string'
          && /^https:\/\//.test(ref.source_url)
          && (isProfile(ref) || (typeof ref.source_page_sha256 === 'string'
            && /^[a-f0-9]{64}$/.test(ref.source_page_sha256)))
          && displayValue(ref, isEn) !== null
        ) : [];
        setLoaded({ id: speciesId, rows });
      } catch {
        if (!cancelled) setLoaded({ id: speciesId, rows: [] });
      }
    };
    void load();
    return () => { cancelled = true; };
  }, [speciesId, isEn]);

  const rows = loaded.id === speciesId ? loaded.rows : [];
  if (!rows.length) return null;
  const profileOnly = rows.every(isProfile);
  const varietyOnly = rows.every(ref => isVarietyBase(ref) || isPublisherBaseWater(ref));

  return (
    <section data-household-source-references={speciesId} data-compatibility-eligible="false"
      aria-label={isEn ? 'Care reference with source scope' : '养护参考与来源范围'}
      className="rounded-xl border border-sky-200 bg-sky-50/60 p-4">
      <h3 className="text-sm font-bold text-slate-900">
        {isEn ? 'Care and behavior references' : '养护与行为参考'}
        <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
          {isEn ? 'Not a stocking permit' : '不是入缸许可'}
        </span>
      </h3>
      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
        {varietyOnly
          ? (isEn ? 'These are BASE-species temperature, pH and GH suggestions, NOT independently verified for this cultivar; never stocking or mixing approval.'
            : '以下仅是基础物种的水温、pH、GH 参考，未核验当前改良品系；不能据此直接判断入缸或混养。')
          : profileOnly
          ? (isEn
            ? 'This is existing AquaGuide behavior-profile data. The link is related reading, not a verbatim source for each trait.'
            : '来自 AquaGuide 既有行为档案。所附链接是档案关联资料，并非每个行为标签的逐字段原文。')
          : (isEn
            ? 'Values are attributed publisher references, not guaranteed safe limits or compatibility permission.'
            : '这些数值是注明来源的参考建议，不代表安全耐受极限，也不会自动批准混养。')}
      </p>
      <dl className="mt-3 grid grid-cols-2 gap-2">
        {rows.map(ref => {
          const shown = displayValue(ref, isEn);
          if (!shown) return null;
          return (
            <div key={`${ref.field_key}:${ref.source_publisher}`}
              data-source-only-field={ref.field_key} data-reviewed="false"
              className="min-w-0 rounded-lg border border-sky-100 bg-white px-3 py-2.5">
              <dt className="text-[11px] text-slate-500">{shown.label}</dt>
              <dd className="mt-0.5 text-sm font-semibold text-slate-900">{shown.value}</dd>
              <a href={ref.source_url} target="_blank" rel="noopener noreferrer"
                className="mt-1.5 inline-block break-words text-[10px] text-sky-700 underline underline-offset-2">
                {isProfile(ref)
                  ? (isEn ? 'AquaGuide · related reading, not a field citation' : 'AquaGuide · 档案关联资料（非逐字段引文）')
                  : `${ref.source_publisher} · ${ref.source_license === 'CC-BY-NC-4.0'
                    ? 'CC BY-NC 4.0 · 非商业'
                    : ref.source_license === 'FACTS_ONLY_ATTRIBUTED_NO_LICENSE_CLAIM'
                      ? (isEn ? 'Attributed facts · original source' : '事实摘录 · 来源见链接')
                      : 'CC BY 4.0'}`}
              </a>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
