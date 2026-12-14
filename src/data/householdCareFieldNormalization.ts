/**
 * Household atlas source references, never compatibility/stocking authority.
 * Shared by the public atlas and the read-only Content API.
 * A number in a publisher's text is not automatically an approved minimum.
 */
export const HOUSEHOLD_CARE_FACTS_VERSION = 'aqua-household-source-facts-20261214-v2' as const;
export const HOUSEHOLD_CARE_FIELDS = ['temperature', 'ph', 'gh', 'adult_size', 'tank_size', 'group_size', 'temperament'] as const;
export type HouseholdCareField = (typeof HOUSEHOLD_CARE_FIELDS)[number];
export type HouseholdFactAvailability = 'specific_value' | 'advice_only' | 'missing';
export type HouseholdCareNumeric = {
  unit: 'C' | 'pH' | 'dGH' | 'cm' | 'L' | 'gal_unspecified' | 'cm_footprint' | 'cm_length' | 'fish' | 'fish_sex_ratio';
  min: number | null;
  max: number | null;
  /** "reported" and "recorded_maximum" are NOT reviewed care thresholds. */
  qualifier: 'reported' | 'suggested_minimum' | 'recorded_maximum' | 'reported_range';
  measurementBasis?: 'SL' | 'TL' | 'DW';
};
export type HouseholdCareFact = {
  availability: HouseholdFactAvailability;
  display: string | null;
  sourceText: string | null;
  numeric: HouseholdCareNumeric | null;
  behaviorTags: readonly ('peaceful' | 'territorial' | 'aggressive' | 'fin_nipping' | 'shy')[];
  /** Always false: source references cannot silently become mixing thresholds. */
  compatibilityEligible: false;
  fieldAuthorityApproved: false;
};
const round = (n: number) => Math.round(n * 10) / 10;
const pair = (text: string) => text.match(/(\d+(?:\.\d+)?)\s*(?:–|—|~|～|-)\s*(\d+(?:\.\d+)?)/);
const finiteRange = (m: RegExpMatchArray | null, minimum: number, maximum: number) => {
  if (!m) return null;
  const a = Number(m[1]), b = Number(m[2]);
  return Number.isFinite(a) && Number.isFinite(b) && a >= minimum && b <= maximum && a <= b ? { min: a, max: b } : null;
};
const shortText = (s: string) => {
  const first = s.replace(/（[^）]*(?:审核|混养|批准|阈值|来源参考)[^）]*）/g, '').trim();
  return first.length > 85 ? first.slice(0, 82) + '…' : first;
};
const numericFact = (text: string, display: string, numeric: HouseholdCareNumeric): HouseholdCareFact => ({
  availability: 'specific_value', display, sourceText: text, numeric, behaviorTags: [],
  compatibilityEligible: false, fieldAuthorityApproved: false,
});
export const normalizeHouseholdCareFact = (field: HouseholdCareField, input: string | null | undefined): HouseholdCareFact => {
  const text = (input || '').trim();
  const base = { sourceText: text || null, numeric: null, compatibilityEligible: false, fieldAuthorityApproved: false } as const;
  if (!text) return { ...base, availability: 'missing', display: null, behaviorTags: [] };
  // A provisional or explicitly rejected value is not a numeric recommendation.
  if (/(?:无法|不能|不可|暂不|尚未|未核实|待核).{0,15}(?:给出|确认|签发|统一|精确|准确|数值|体长)/.test(text)
    && !/(?:来源|原种|品系|家庭).{0,18}\d/.test(text)) {
    return { ...base, availability: 'advice_only', display: shortText(text), behaviorTags: [] };
  }
  if (field === 'temperature') {
    const c = text.match(/(\d+(?:\.\d+)?)\s*(?:–|—|~|～|-)\s*(\d+(?:\.\d+)?)\s*(?:°\s*C|℃)/i);
    const bounds = finiteRange(c, 0, 45);
    if (bounds) return numericFact(text, `${bounds.min}–${bounds.max}℃`, { ...bounds, unit: 'C', qualifier: 'reported_range' });
    // A single source-recommended temperature is a point of reference, not
    // an independently reviewed tolerance/"suitable" range.
    const point = text.match(/(?:约|建议|维持|保持|水温)[^。；;]{0,12}?(\d+(?:\.\d+)?)\s*(?:°\s*C|℃)/i);
    if (point && Number(point[1]) >= 0 && Number(point[1]) <= 45)
      return numericFact(text, `约 ${point[1]}℃（来源单点建议）`, {
        min: Number(point[1]), max: Number(point[1]), unit: 'C', qualifier: 'reported',
      });
    const f = text.match(/(\d+(?:\.\d+)?)\s*(?:–|—|~|～|-)\s*(\d+(?:\.\d+)?)\s*°?\s*F\b/i);
    const fb = finiteRange(f, 30, 115);
    if (fb) {
      const min = round((fb.min - 32) * 5 / 9), max = round((fb.max - 32) * 5 / 9);
      return numericFact(text, `约 ${min}–${max}℃（源值 ${fb.min}–${fb.max}°F）`, { min, max, unit: 'C', qualifier: 'reported_range' });
    }
  }
  if (field === 'ph') {
    const ph = finiteRange(pair(text), 0, 14);
    if (ph) return numericFact(text, `pH ${ph.min}–${ph.max}`, { ...ph, unit: 'pH', qualifier: 'reported_range' });
  }
  if (field === 'gh') {
    const bounds = finiteRange(text.match(/(\d+(?:\.\d+)?)\s*(?:–|—|~|～|-)\s*(\d+(?:\.\d+)?)\s*(?:°?dGH|°dH|dH)\b/i), 0, 50);
    if (bounds) return numericFact(text, `${bounds.min}–${bounds.max} dGH`, { ...bounds, unit: 'dGH', qualifier: 'reported_range' });
    const ceiling = text.match(/(?:≤|<|低于|小于|不超过|最高)\s*(\d+(?:\.\d+)?)\s*(?:°?dGH|°dH|dH)\b/i);
    if (ceiling && Number(ceiling[1]) <= 50)
      return numericFact(text, `${/(?:<|低于|小于)/.test(ceiling[0]) ? '<' : '≤'}${ceiling[1]} dGH`, { min: null, max: Number(ceiling[1]), unit: 'dGH', qualifier: 'reported' });
  }
  if (field === 'adult_size') {
    const qualifier = /最大|maximum|max\b/i.test(text) ? 'recorded_maximum' : 'reported';
    const mm = text.match(/(\d+(?:\.\d+)?)\s*mm\b/i);
    if (mm && Number(mm[1]) <= 3000) {
      const cm = round(Number(mm[1]) / 10);
      const basis = text.match(/\b(SL|TL|DW)\b/i)?.[1]?.toUpperCase() as 'SL' | 'TL' | 'DW' | undefined;
      return numericFact(text, `${qualifier === 'recorded_maximum' ? '记录最大 ' : '约 '}${cm} cm${basis ? ' (' + basis + ')' : ''}`, { min: null, max: cm, unit: 'cm', qualifier, measurementBasis: basis });
    }
    const cmRange = text.match(/(\d+(?:\.\d+)?)\s*(?:–|—|~|～|-)\s*(\d+(?:\.\d+)?)\s*cm\b/i);
    const bounds = finiteRange(cmRange, 0, 300);
    if (bounds) return numericFact(text, `${bounds.min}–${bounds.max} cm`, { ...bounds, unit: 'cm', qualifier: 'reported_range' });
    const cm = text.match(/(\d+(?:\.\d+)?)\s*cm\b/i);
    if (cm && Number(cm[1]) <= 300) {
      if (/^(?:.*?)(?:>|＞|大于|超过)\s*\d+(?:\.\d+)?\s*cm/i.test(text))
        return numericFact(text, `＞${cm[1]} cm（来源记录）`, { min: Number(cm[1]), max: null, unit: 'cm', qualifier: 'reported' });
      return numericFact(text, `${qualifier === 'recorded_maximum' ? '记录最大 ' : '约 '}${cm[1]} cm`, { min: null, max: Number(cm[1]), unit: 'cm', qualifier });
    }
    const inch = text.match(/(\d+(?:\.\d+)?)\s*(?:in|inch(?:es)?)\b/i);
    if (inch && Number(inch[1]) <= 120) {
      const cmValue = round(Number(inch[1]) * 2.54);
      return numericFact(text, `约 ${cmValue} cm（源值 ${inch[1]} in）`, { min: null, max: cmValue, unit: 'cm', qualifier });
    }
  }
  if (field === 'tank_size') {
    const footprint = text.match(/(?:缸底|底部|底面积|footprint)[^。；;]*?(≥|至少|不小于)?\s*(\d+(?:\.\d+)?)\s*[×x*]\s*(\d+(?:\.\d+)?)\s*cm/i);
    if (footprint) {
      const minFlag = /(?:≥|至少|最低|不小于)/.test(text.slice(0, text.indexOf(footprint[0]) + footprint[0].length));
      return numericFact(text, `缸底${minFlag ? '≥' : '参考 '}${footprint[2]}×${footprint[3]} cm`, {
        min: Number(footprint[2]), max: Number(footprint[3]), unit: 'cm_footprint', qualifier: minFlag ? 'suggested_minimum' : 'reported',
      });
    }
    const litreRange = text.match(/(\d+(?:\.\d+)?)\s*(?:–|—|~|～|-)\s*(\d+(?:\.\d+)?)\s*L\b/i);
    const litreBounds = finiteRange(litreRange, 1, 100000);
    if (litreBounds)
      return numericFact(text, `约 ${litreBounds.min}–${litreBounds.max} L`, { ...litreBounds, unit: 'L', qualifier: 'reported_range' });
    const usRange = text.match(/(\d+(?:\.\d+)?)\s*(?:–|—|~|～|-)\s*(\d+(?:\.\d+)?)\s*美制加仑/);
    const usBounds = finiteRange(usRange, 1, 10000);
    if (usBounds) {
      const min = round(usBounds.min * 3.785411784), max = round(usBounds.max * 3.785411784);
      return numericFact(text, `约 ${min}–${max} L（来源 ${usBounds.min}–${usBounds.max} 美制加仑）`, {
        min, max, unit: 'L', qualifier: 'reported_range',
      });
    }
    const usGallon = text.match(/(\d+(?:\.\d+)?)\s*美制加仑/);
    if (usGallon && Number(usGallon[1]) <= 10000) {
      const min = round(Number(usGallon[1]) * 3.785411784);
      const pos = text.indexOf(usGallon[0]);
      const before = text.slice(Math.max(0, pos - 12), pos);
      const after = text.slice(pos + usGallon[0].length, pos + usGallon[0].length + 3);
      const minFlag = /(?:至少|≥|最低(?:缸容|水体)?|不低于)\s*$/.test(before) || /^(?:以上|起|及以上)/.test(after);
      return numericFact(text, `${minFlag ? '≥' : '约 '}${min} L（来源 ${usGallon[1]} 美制加仑）`, {
        min, max: null, unit: 'L', qualifier: minFlag ? 'suggested_minimum' : 'reported',
      });
    }
    const litre = text.match(/(\d+(?:\.\d+)?)\s*(?:L\b|升\b|升(?=[，。、；）]|$))/i);
    if (litre && Number(litre[1]) <= 100000) {
      const litrePos = text.indexOf(litre[0]);
      const before = text.slice(Math.max(0, litrePos - 14), litrePos);
      const after = text.slice(litrePos + litre[0].length, litrePos + litre[0].length + 3);
      const isMin = /(?:≥|至少|不低于|minimum|最低(?:缸容|水体)?|最小(?:缸容|水体)?)\s*$/i.test(before)
        || /^(?:以上|起|及以上)/.test(after);
      return numericFact(text, `${isMin ? '≥' : '约 '}${litre[1]} L`, { min: Number(litre[1]), max: null, unit: 'L', qualifier: isMin ? 'suggested_minimum' : 'reported' });
    }
    const gal = text.match(/(\d+(?:\.\d+)?)\s*(?:gal|gallon(?:s)?)\b/i);
    if (gal && Number(gal[1]) <= 10000)
      return numericFact(text, `${gal[1]} gal（源单位，未换算升）`, { min: Number(gal[1]), max: null, unit: 'gal_unspecified', qualifier: 'reported' });
    const unspecifiedGallon = text.match(/(\d+(?:\.\d+)?)\s*加仑(?![a-z])/i);
    if (unspecifiedGallon && Number(unspecifiedGallon[1]) <= 10000)
      return numericFact(text, `${unspecifiedGallon[1]} 加仑（未确认美/英制，不换算）`, {
        min: Number(unspecifiedGallon[1]), max: null, unit: 'gal_unspecified', qualifier: 'reported',
      });
    // A recommended tank length is useful but must NOT become litres.
    const length = text.match(/(?:缸长|游泳通道|游动通道)[^。；;]{0,35}?(\d+(?:\.\d+)?)\s*(cm|m\b)/i)
      || text.match(/(\d+(?:\.\d+)?)\s*(cm|m\b)[^。；;]{0,18}(?:缸长|游泳通道|游动通道)/i)
      || text.match(/(?:至少|≥)\s*(\d+(?:\.\d+)?)\s*(m|cm)\s*长(?:的|水体|鱼缸)/i);
    if (length) {
      const cm = round(Number(length[1]) * (length[2] === 'm' ? 100 : 1));
      if (cm > 0 && cm <= 3000) {
        const explicitMin = /(?:≥|至少|最低|不低于)/.test(text.slice(Math.max(0, text.indexOf(length[0]) - 8), text.indexOf(length[0]) + length[0].length));
        return numericFact(text, `缸长参考${explicitMin ? '≥' : ' '}${cm} cm（非缸容升数）`, {
          min: cm, max: null, unit: 'cm_length', qualifier: explicitMin ? 'suggested_minimum' : 'reported',
        });
      }
    }
  }
  if (field === 'group_size') {
    const sexRatio = text.match(/(?:1\s*尾?\s*雄(?:鱼)?|1雄)[^。；;]{0,15}?(?:搭配|配|与)?\s*(?:至少\s*)?(\d+)\s*(?:–|—|~|～|-)\s*(\d+)\s*尾?\s*雌/)
      || text.match(/(?:1\s*尾?\s*雄(?:鱼)?|1雄)[^。；;]{0,15}?(?:搭配|配|与)?\s*(?:至少\s*)?(\d+)\s*尾?\s*雌/);
    if (sexRatio && Number(sexRatio[1]) < 30 && (!sexRatio[2] || Number(sexRatio[2]) < 30))
      return numericFact(text, `1 雄配 ${sexRatio[1]}${sexRatio[2] ? '–' + sexRatio[2] : ''} 雌（性别比例，非群游下限）`, {
        min: Number(sexRatio[1]), max: sexRatio[2] ? Number(sexRatio[2]) : null,
        unit: 'fish_sex_ratio', qualifier: 'reported',
      });
    if (/可单养|可以单养|一缸只养一条|(?:建议|一般|通常)单养/.test(text) && !/不可单养|不宜单养|不能单养/.test(text))
      return numericFact(text, '可单养（非强制群游下限）', { min: 1, max: 1, unit: 'fish', qualifier: 'reported' });
    if (/雄鱼.{0,8}(?:单养|独养)|(?:建议|通常|一般)单养|单只(?:雄鱼|饲养)/.test(text))
      return numericFact(text, '单养（来源建议）', { min: 1, max: 1, unit: 'fish', qualifier: 'reported' });
    if (!/(?:不宜|不建议|避免|不能|禁止).{0,5}成对/.test(text)
      && /(?:建议|适合|通常|可)?成对(?:饲养|生活|结对)?/.test(text))
      return numericFact(text, '成对（来源建议）', { min: 2, max: 2, unit: 'fish', qualifier: 'reported' });
    // Breeding sex ratios are not group-size minima.
    if (!/\d\s*尾雄鱼.{0,12}\d/.test(text)) {
      const min = text.match(/(?:至少|不少于|≥|建议|推荐|最好|同类)\s*(?:约\s*)?(\d+)\s*(?:尾|只)/);
      if (min && Number(min[1]) <= 100)
        return numericFact(text, `建议≥${min[1]}尾（来源参考）`, { min: Number(min[1]), max: null, unit: 'fish', qualifier: 'suggested_minimum' });
      const range = text.match(/(\d+)\s*(?:–|—|~|～|-)\s*(\d+)\s*尾/);
      const bounds = finiteRange(range, 1, 100);
      if (bounds) return numericFact(text, `建议 ${bounds.min}–${bounds.max} 尾（来源参考）`, { ...bounds, unit: 'fish', qualifier: 'reported_range' });
      const number = text.match(/(?:群养|结群|同种)\D{0,10}(\d+)\s*(?:尾|只)/);
      if (number && Number(number[1]) <= 100)
        return numericFact(text, `来源提及 ${number[1]} 尾`, { min: Number(number[1]), max: null, unit: 'fish', qualifier: 'reported' });
    }
  }
  if (field === 'temperament') {
    const tags: HouseholdCareFact['behaviorTags'][number][] = [];
    if (/温和|peaceful|温顺|性情平和/i.test(text) && !/不温和|并不温和|not peaceful/i.test(text)) tags.push('peaceful');
    if (/领地|territorial|护巢|占区/i.test(text)) tags.push('territorial');
    if (/好斗|凶猛|攻击|aggressive|捕食|掠食/i.test(text)) tags.push('aggressive');
    if (/咬鳍|啄鳍|fin.nipp/i.test(text)) tags.push('fin_nipping');
    if (/胆小|害羞|shy|易受惊/i.test(text)) tags.push('shy');
    if (tags.length) {
      const labels = {peaceful:'温和',territorial:'有领地性',aggressive:'攻击/捕食风险',fin_nipping:'咬鳍风险',shy:'胆小易受惊'};
      return { ...base, availability: 'specific_value', display: tags.map(t=>labels[t]).join(' · '), behaviorTags: tags };
    }
  }
  return { ...base, availability: 'advice_only', display: shortText(text), behaviorTags: [] };
};
