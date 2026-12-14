import type { CareTimelineRecord } from '../repository/aquaguide.repository';

export const WATER_QUALITY_SOURCE_TYPE = 'water_quality_reading' as const;

export type WaterQualityField = 'temperatureC' | 'ph' | 'ghDgh' | 'ammoniaMgL' | 'nitriteMgL' | 'nitrateMgL';
export type WaterQualityValues = Partial<Record<WaterQualityField, number>>;
export type WaterQualityDraft = { date: string } & Partial<Record<WaterQualityField, string>>;
export type WaterQualityReading = WaterQualityValues & {
  id: string;
  aquariumId: string;
  date: string;
  occurredAt: string;
  recordedAt: string;
};

const limits: Record<WaterQualityField, { min: number; max: number; label: string }> = {
  temperatureC: { min: 0, max: 45, label: '水温' },
  ph: { min: 0, max: 14, label: 'pH' },
  ghDgh: { min: 0, max: 100, label: 'GH' },
  ammoniaMgL: { min: 0, max: 20, label: '总氨' },
  nitriteMgL: { min: 0, max: 20, label: '亚硝酸盐' },
  nitrateMgL: { min: 0, max: 500, label: '硝酸盐' },
};
export const WATER_QUALITY_FIELDS = Object.keys(limits) as WaterQualityField[];

export const localDayKey = (date = new Date()) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');

const isValidDay = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const checked = new Date(y, m - 1, d, 12);
  return checked.getFullYear() === y && checked.getMonth() === m - 1 && checked.getDate() === d;
};

/** No invented values or implicit zero: absent tests are deliberately undefined. */
export function validateWaterQualityDraft(draft: WaterQualityDraft, today = localDayKey()): WaterQualityValues {
  if (!isValidDay(draft.date) || draft.date > today) throw new Error('请选择不晚于今天的真实检测日期。');
  const values: WaterQualityValues = {};
  for (const field of WATER_QUALITY_FIELDS) {
    const raw = draft[field]?.trim();
    if (!raw) continue;
    const num = Number(raw);
    const { min, max, label } = limits[field];
    if (!Number.isFinite(num) || num < min || num > max) {
      throw new Error(`${label} 数值超出录入范围（${min}–${max}），请核对单位或试剂读数。`);
    }
    values[field] = num;
  }
  if (!WATER_QUALITY_FIELDS.some(field => values[field] !== undefined)) {
    throw new Error('至少填写一项真实测量值；未测的项目请留空。');
  }
  return values;
}

export const createWaterQualityEvent = (
  aquariumId: string, draft: WaterQualityDraft, values: WaterQualityValues,
  randomId: string,
) => ({
  aquariumId,
  eventType: 'settings_updated' as const,
  title: '记录水质检测',
  label: `${draft.date} · ${WATER_QUALITY_FIELDS.filter(k => values[k] !== undefined).map(k =>
    `${limits[k].label} ${values[k]}`).join(' · ')}`,
  payload: { version: 1, date: draft.date, recordedAt: new Date().toISOString(), ...values },
  occurredAt: new Date(`${draft.date}T12:00:00`).toISOString(),
  sourceType: WATER_QUALITY_SOURCE_TYPE,
  sourceId: `${draft.date}:${randomId}`,
  isInferred: false,
});

function isReading(record: CareTimelineRecord, aquariumId: string): record is CareTimelineRecord {
  return record.aquariumId === aquariumId
    && record.eventType === 'settings_updated'
    && record.sourceType === WATER_QUALITY_SOURCE_TYPE
    && record.isInferred !== true
    && record.payload?.version === 1
    && typeof record.payload?.date === 'string'
    && isValidDay(record.payload.date)
    && record.payload.date <= localDayKey();
}

export function getWaterQualityReadings(events: CareTimelineRecord[], aquariumId: string): WaterQualityReading[] {
  return events.filter(e => isReading(e, aquariumId)).map(e => {
    const values: WaterQualityValues = {};
    for (const key of WATER_QUALITY_FIELDS) {
      const v = e.payload[key];
      if (typeof v === 'number' && Number.isFinite(v) && v >= limits[key].min && v <= limits[key].max) {
        values[key] = v;
      }
    }
    if (!WATER_QUALITY_FIELDS.some(key => values[key] !== undefined)) return null;
    const recordedAt = typeof e.payload.recordedAt === 'string'
      && !Number.isNaN(Date.parse(e.payload.recordedAt))
      ? e.payload.recordedAt : e.occurredAt;
    return { ...values, id: e.id, aquariumId, date: e.payload.date as string, occurredAt: e.occurredAt, recordedAt };
  }).filter((x): x is WaterQualityReading => x !== null)
    .sort((a, b) => b.date.localeCompare(a.date) || b.recordedAt.localeCompare(a.recordedAt));
}

export function readingsInDays(readings: WaterQualityReading[], days: 7 | 30, now = new Date()) {
  const from = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1);
  const start = localDayKey(from), end = localDayKey(now);
  return readings.filter(r => r.date >= start && r.date <= end);
}

/** Latest real sample for each date. Missing days stay absent, never interpolated. */
export function dailyWaterReadings(readings: WaterQualityReading[], days: 7 | 30, now = new Date()) {
  const daily = new Map<string, WaterQualityReading>();
  for (const row of readingsInDays(readings, days, now)) {
    const existing = daily.get(row.date);
    if (!existing) daily.set(row.date, { ...row });
    else {
      // A later pH-only test must not erase an earlier real temperature
      // measurement made on the same date.
      for (const field of WATER_QUALITY_FIELDS) {
        if (existing[field] === undefined && row[field] !== undefined) existing[field] = row[field];
      }
    }
  }
  return [...daily.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export type WaterQualityGuidance = { severity: 'unknown' | 'attention' | 'urgent'; title: string; message: string };
export type WaterQualitySpeciesNeed = {
  name: string;
  temperature?: { min: number; max: number } | null;
  ph?: { min: number; max: number } | null;
};
export function assessWaterQuality(
  readings: WaterQualityReading[], hasFish: boolean, now = new Date(),
  speciesNeeds: readonly WaterQualitySpeciesNeed[] = [],
): WaterQualityGuidance {
  const recent = readingsInDays(readings, 7, now);
  if (!recent.length) return {
    severity: 'unknown', title: '暂无实测水质数据',
    message: '先用试剂或仪器记录水温、pH；氨和亚硝酸盐有条件时优先测量。无法从水色、目标温度或鱼种资料推断实际水质。',
  };
  // The most recent *measurement per analyte* matters: a later pH-only
  // entry must not hide an outstanding ammonia or nitrite detection.
  const ammonia = recent.find(r => r.ammoniaMgL !== undefined)?.ammoniaMgL;
  const nitrite = recent.find(r => r.nitriteMgL !== undefined)?.nitriteMgL;
  if ((ammonia ?? 0) > 0 || (nitrite ?? 0) > 0) return {
    severity: hasFish ? 'urgent' : 'attention',
    title: hasFish ? '检测到含氮废物，请优先核查' : '养水期间检测到含氮废物',
    message: hasFish
      ? '请确认测试单位与试剂有效性，尽快复测总氨和亚硝酸盐，检查鱼只呼吸、过滤和供氧。根据鱼种、pH、水温及补水条件决定是否换水；不能使用统一换水百分比。'
      : '无鱼养水时这些读数可能反映硝化过程，继续运行过滤并复测，确认氨及亚硝酸盐能稳定被处理后再考虑入鱼。',
  };
  const temperatureNow = recent.find(r => r.temperatureC !== undefined)?.temperatureC;
  const phNow = recent.find(r => r.ph !== undefined)?.ph;
  // Only independently reviewed exact-species ranges are supplied here.
  // This is a comparison prompting remeasurement, not a health diagnosis.
  if (hasFish) {
    const mismatches = speciesNeeds.filter(item =>
      (temperatureNow !== undefined && item.temperature
        && (temperatureNow < item.temperature.min || temperatureNow > item.temperature.max))
      || (phNow !== undefined && item.ph && (phNow < item.ph.min || phNow > item.ph.max)));
    if (mismatches.length) {
      const names = mismatches.slice(0, 2).map(x => x.name).join('、');
      return {
        severity: 'attention', title: '实测水质需对照缸内鱼种',
        message: `当前实测值偏离${names}${mismatches.length > 2 ? '等鱼种' : ''}已审核的适宜范围。先复测并确认鱼只状态、身份与来源，不要直接急速调温或调 pH；此提示不等于诊断或通用阈值。`,
      };
    }
  }
  const phCurrent = recent.find(r => r.ph !== undefined);
  const phPrevious = phCurrent && recent.find(r => r !== phCurrent && r.ph !== undefined);
  const tempCurrent = recent.find(r => r.temperatureC !== undefined);
  const tempPrevious = tempCurrent && recent.find(r => r !== tempCurrent && r.temperatureC !== undefined);
  if ((phCurrent && phPrevious && Math.abs(phCurrent.ph! - phPrevious.ph!) >= 0.5)
    || (tempCurrent && tempPrevious && Math.abs(tempCurrent.temperatureC! - tempPrevious.temperatureC!) >= 2)) return {
    severity: 'attention', title: '近期读数出现明显变化',
    message: '建议复测并检查加热、换水及水源变化。幅度只用于提醒关注趋势，不是所有鱼都通用的安全阈值；请结合缸内鱼种需求。',
  };
  if (ammonia === undefined || nitrite === undefined) return {
    severity: 'unknown', title: '氮循环风险仍待检测',
    message: '当前没有同时记录氨与亚硝酸盐，不能仅凭水温和 pH 判定水质稳定或适合入鱼。优先补测，并对照鱼种适应条件。',
  };
  return {
    severity: 'unknown', title: '已有检测记录，仍需持续观察',
    message: '本次氨和亚硝酸盐未检出，但单次读数不能证明长期稳定。结合检测方法、硝酸盐走势、鱼只状态和物种需求继续复查。',
  };
}
