import assert from 'node:assert/strict';
import fs from 'node:fs';
import { classifyCompatibilityRule } from '../src/services/aquarium/aquarium-compatibility-risk.service';

// 1. Tank length below minimum (Neon Tetra 45cm < 60cm) — MUST map to tank_length + split_tank, never schooling_group
const lengthCase = classifyCompatibilityRule(
  'tank_length_below_species_minimum',
  '该物种建议至少 60cm 缸长，当前实际记录约 45cm，低于参考要求。',
  [{ id: 'sp_0003', name: '红绿灯', quantity: 1 }],
);
assert.equal(lengthCase.riskType, 'tank_length');
assert.equal(lengthCase.recommendedAction, 'split_tank');
assert.deepEqual(lengthCase.metrics, { required: 60, current: 45, unit: 'cm' });

// 2. Schooling group not met (1/8)
const groupCase = classifyCompatibilityRule(
  'minimum_group_not_met',
  '该物种建议至少 8 条群养，当前仅 1 条。',
  [{ id: 'sp_0003', name: '红绿灯', quantity: 1 }],
);
assert.equal(groupCase.riskType, 'schooling_group');
assert.equal(groupCase.recommendedAction, 'add_buddies');
assert.deepEqual(groupCase.metrics, { current: 1, required: 8, unit: 'tail' });

// 3. pH edge overlap
const phCase = classifyCompatibilityRule(
  'ph_range_edge_overlap',
  '两个物种的已审核 pH 区间只在 6.5–7.0 边界相接。',
  [],
);
assert.equal(phCase.riskType, 'ph_water');
assert.equal(phCase.recommendedAction, 'ask_aqua');
assert.deepEqual(phCase.metrics, { min: 6.5, max: 7.0, unit: 'pH' });

// 4. Temperature conflict
const tempCase = classifyCompatibilityRule('tank_temperature_conflict', '当前水温超出 20–26°C 适宜范围。', []);
assert.equal(tempCase.riskType, 'temperature');
assert.equal(tempCase.recommendedAction, 'adjust_temp');
assert.deepEqual(tempCase.metrics, { min: 20, max: 26, unit: '°C' });

// 5. Predation / life stage / salinity / volume / missing info
assert.equal(classifyCompatibilityRule('predation_risk', '捕食风险').riskType, 'predation_aggression');
assert.equal(classifyCompatibilityRule('fry_predation_risk', '鱼苗风险').riskType, 'life_stage');
assert.equal(classifyCompatibilityRule('water_type_conflict', '海淡冲突').riskType, 'salinity_water_type');
assert.equal(classifyCompatibilityRule('tank_volume_below_species_minimum', '建议 54L，当前 33L').riskType, 'tank_volume');
assert.equal(classifyCompatibilityRule('tank_length_missing', '缺少缸长').recommendedAction, 'edit_tank_size');

// 6. Verify InlineTankRiskCard.tsx contains ZERO Chinese keyword regexes
const uiSource = fs.readFileSync('src/components/aquarium/InlineTankRiskCard.tsx', 'utf8');
assert.equal(/\/[^/\n]*[\u4e00-\u9fa5][^/\n]*\//.test(uiSource), false, 'InlineTankRiskCard must not contain Chinese regexes');

console.log('✅ test-p2-structured-risks: all assertions passed');
