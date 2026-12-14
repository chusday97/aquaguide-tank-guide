import assert from 'node:assert/strict';
import test from 'node:test';
import { careEventCreateSchema } from '../../../packages/contracts/src/business';
import type { CareTimelineRecord } from '../repository/aquaguide.repository';
import { presentCareTimelineItem } from '../care/care-timeline-presentation.service';
import {
  assessWaterQuality, createWaterQualityEvent, dailyWaterReadings,
  getWaterQualityReadings, localDayKey, readingsInDays, validateWaterQualityDraft,
} from './water-quality.service';

const AQUARIUM_ID = 'de4d78be-567f-440c-9ba8-8cd00b93740e';
const OTHER_ID = '8d82065a-b7e3-4aa8-81d2-dcb6bb19d203';
const today = new Date(2026, 11, 15, 12);
const date = (offset: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() + offset);
  return localDayKey(d);
};
const record = (day: string, values: Record<string, number>, id: string, aquariumId = AQUARIUM_ID) => ({
  ...createWaterQualityEvent(aquariumId, { date: day }, values, id),
  id,
  payload: { version: 1, date: day, recordedAt: `2026-12-15T12:00:${id === 'new' ? '59' : '00'}.000Z`, ...values },
}) as CareTimelineRecord;

test('blank, future and malformed measurements are not silently turned into zeros', () => {
  assert.throws(() => validateWaterQualityDraft({ date: date(0) }, date(0)), /至少填写/);
  assert.throws(() => validateWaterQualityDraft({ date: date(1), ph: '7.2' }, date(0)), /日期/);
  assert.throws(() => validateWaterQualityDraft({ date: '2026-02-30', ph: '7' }, date(0)), /日期/);
  assert.throws(() => validateWaterQualityDraft({ date: date(0), nitrateMgL: '-1' }, date(0)), /硝酸盐/);
  assert.throws(() => validateWaterQualityDraft({ date: date(0), ammoniaMgL: 'Infinity' }, date(0)), /总氨/);
  assert.deepEqual(validateWaterQualityDraft({ date: date(0), ammoniaMgL: '0', nitriteMgL: '', ph: '7.3' }, date(0)),
    { ammoniaMgL: 0, ph: 7.3 });
});

test('water sample reuses Care event API with date, measured values and source identity', () => {
  const values = validateWaterQualityDraft({ date: date(0), temperatureC: '24.3', nitrateMgL: '17.5' }, date(0));
  const event = createWaterQualityEvent(AQUARIUM_ID, { date: date(0) }, values, 'operation-1');
  assert.equal(careEventCreateSchema.safeParse(event).success, true);
  assert.equal(event.eventType, 'settings_updated');
  assert.equal(event.sourceType, 'water_quality_reading');
  assert.equal(event.payload.temperatureC, 24.3);
  assert.equal(event.payload.nitrateMgL, 17.5);
  assert.equal(event.payload.ph, undefined);
  assert.match(event.sourceId, /^\d{4}-\d{2}-\d{2}:operation-1$/);
});

test('only explicitly measured Care events from current tank are restored', () => {
  const first = record(date(0), { ph: 7.1, nitriteMgL: 0 }, 'old');
  const second = record(date(-2), { ph: 7.3 }, 'other', OTHER_ID);
  const previousSetting: CareTimelineRecord = { ...first, id: 'settings',
    sourceType: 'aquarium_settings' };
  const all = getWaterQualityReadings([first, second, previousSetting], AQUARIUM_ID);
  assert.equal(all.length, 1);
  assert.equal(all[0].ph, 7.1);
  assert.equal(all[0].nitriteMgL, 0);
  assert.equal(all[0].ammoniaMgL, undefined);
});

test('seven and thirty days use dated samples, not a fabricated week of points', () => {
  const all = getWaterQualityReadings([
    record(date(-28), { temperatureC: 23 }, '28'),
    record(date(-7), { temperatureC: 24 }, '7'),
    record(date(-6), { temperatureC: 24.3, ph: 7.1 }, '6'),
    record(date(0), { ph: 7.2 }, 'new'),
  ], AQUARIUM_ID);
  assert.equal(readingsInDays(all, 7, today).length, 2);
  assert.equal(readingsInDays(all, 30, today).length, 4);
  assert.deepEqual(dailyWaterReadings(all, 7, today).map(x => x.date), [date(-6), date(0)]);
  assert.equal(assessWaterQuality([], true, today).severity, 'unknown');
});

test('multiple real partial samples on same day merge by analyte, not generated values', () => {
  const all = getWaterQualityReadings([
    record(date(0), { temperatureC: 25.2, ammoniaMgL: 0.2 }, 'old'),
    record(date(0), { ph: 7.4 }, 'new'),
  ], AQUARIUM_ID);
  assert.equal(all[0].ph, 7.4);
  const daily = dailyWaterReadings(all, 7, today);
  assert.equal(daily.length, 1);
  assert.deepEqual([daily[0].temperatureC, daily[0].ph, daily[0].ammoniaMgL], [25.2, 7.4, 0.2]);
});

test('an outstanding ammonia/nitrite result is not cleared by later pH-only entry', () => {
  const all = getWaterQualityReadings([
    record(date(-1), { ammoniaMgL: 0.25, nitriteMgL: 0.5 }, 'old'),
    record(date(0), { ph: 7 }, 'new'),
  ], AQUARIUM_ID);
  assert.equal(assessWaterQuality(all, true, today).severity, 'urgent');
  assert.equal(assessWaterQuality(all, false, today).severity, 'attention');
  assert.match(assessWaterQuality(all, true, today).message, /复测/);
});

test('later measured zero can clear an earlier detected reading, but never proves stability', () => {
  const all = getWaterQualityReadings([
    record(date(-1), { ammoniaMgL: 0.25, nitriteMgL: 0.2 }, 'old'),
    record(date(0), { ammoniaMgL: 0, nitriteMgL: 0 }, 'new'),
  ], AQUARIUM_ID);
  const assessment = assessWaterQuality(all, true, today);
  assert.equal(assessment.severity, 'unknown');
  assert.match(assessment.message, /不能证明长期稳定/);
});

test('a sparse pH change is an attention signal, not a universal safe-water judgment', () => {
  const all = getWaterQualityReadings([
    record(date(-2), { ph: 6.7 }, 'old'),
    record(date(0), { ph: 7.5 }, 'new'),
  ], AQUARIUM_ID);
  const result = assessWaterQuality(all, true, today);
  assert.equal(result.severity, 'attention');
  assert.match(result.message, /不是所有鱼都通用的安全阈值/);
});
test('only independently reviewed fish ranges create species-aware attention', () => {
  const all = getWaterQualityReadings([
    record(date(0), { temperatureC: 30, ph: 7.4, ammoniaMgL: 0, nitriteMgL: 0 }, 'new'),
  ], AQUARIUM_ID);
  const reviewed = [{ name: '已审核的小型灯科鱼', temperature: { min: 22, max: 26 }, ph: { min: 6, max: 7.5 } }];
  const alerted = assessWaterQuality(all, true, today, reviewed);
  assert.equal(alerted.severity, 'attention');
  assert.match(alerted.message, /已审核的小型灯科鱼/);
  assert.match(alerted.message, /不要直接急速调温/);
  assert.equal(assessWaterQuality(all, false, today, reviewed).severity, 'unknown');
  assert.equal(assessWaterQuality(all, true, today, []).severity, 'unknown');
});

test('care timeline presents the measured event rather than generic settings', () => {
  const entry = createWaterQualityEvent(
    AQUARIUM_ID,
    { date: date(0) },
    { temperatureC: 24.2, ph: 7.1, nitriteMgL: 0 },
    'test-id',
  );
  const record: CareTimelineRecord = { ...entry, id: 'test-id' };
  const result = presentCareTimelineItem(record, true);
  assert.equal(result.title, 'Recorded water-quality test');
  assert.match(result.label || '', /Temp 24.2 °C/);
  assert.match(result.label || '', /Nitrite 0 mg\/L/);
});

test('future fabricated Care events are excluded from current readings', () => {
  assert.equal(getWaterQualityReadings([
    record(date(2), { temperatureC: 25 }, 'future'),
  ], AQUARIUM_ID).length, 0);
});
