import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import {
  getSpeciesFilterTags,
  getToolFunctions,
  isSaltwaterSpecies,
} from '../src/modules/species/species.service';

const byName = (name: string) => {
  const f = fishData.find((item) => item.name === name);
  assert.ok(f, `Expected species ${name} in fishData`);
  return f;
};

// 1. Freshwater lookalikes must NOT be classified as saltwater
for (const name of ['方氏拟腹吸鳅', '古代蝴蝶鱼']) {
  const f = byName(name);
  assert.equal(isSaltwaterSpecies(f), false, `${name} must not be classified as saltwater`);
  assert.equal(getSpeciesFilterTags(f).environmentTags.includes('海水'), false, `${name} must not carry 海水 tag`);
}

// 2. Corydoras must NOT be labeled 除藻; Sulawesi shrimp & vampire crab must NOT be 清残饵
const cory = byName('咖啡鼠');
assert.equal(getToolFunctions(cory).includes('除藻'), false, '咖啡鼠 must not be tagged 除藻');
assert.equal(getToolFunctions(cory).includes('清残饵'), true, '咖啡鼠 should be tagged 清残饵');

for (const name of ['苏拉威西虾', '恶魔蟹']) {
  const f = byName(name);
  assert.equal(getToolFunctions(f).includes('清残饵'), false, `${name} must not be tagged 清残饵`);
}

// 3. Freshwater planted-tank shrimp & snails MUST match 适合草缸
for (const name of ['极火虾', '斑马螺', '洋葱螺']) {
  const f = byName(name);
  assert.equal(getSpeciesFilterTags(f).functionTags.includes('适合草缸'), true, `${name} must match 适合草缸`);
}

// 4. Amphibians must NOT be 新手好养; crystal shrimp must NOT be 需加热; hardscape must NOT carry heating tags
for (const name of ['东方蝾螈', '角蛙']) {
  const f = byName(name);
  assert.equal(getSpeciesFilterTags(f).functionTags.includes('新手好养'), false, `${name} must not be tagged 新手好养`);
}
const crystal = byName('水晶虾');
assert.equal(getSpeciesFilterTags(crystal).environmentTags.includes('需加热'), false, '水晶虾 must not be tagged 需加热');

const rock = byName('青龙石');
assert.equal(getSpeciesFilterTags(rock).environmentTags.includes('需加热'), false, '青龙石 must not carry 需加热');
assert.equal(getSpeciesFilterTags(rock).environmentTags.includes('不需加热'), false, '青龙石 must not carry 不需加热');

// 5. Carnivorous/wood-eating fancy L-number plecos must not be tagged 除藻,
//    and duplicate 工具生物 chip must not be emitted alongside 清洁工具
for (const nonAlgaePleco of ['黑斑马异型 (L134)', '金线绿皮异型 (L190)', '雪球异型 (L102)', '黑白双星异型 (L240)', '黄金美洲豹异型 (L014)', '黄金达摩 (改良)']) {
  const f = byName(nonAlgaePleco);
  assert.equal(getSpeciesFilterTags(f).functionTags.includes('除藻'), false, `${nonAlgaePleco} must not be tagged 除藻`);
}
const oto = byName('小精灵');
const otoTags = getSpeciesFilterTags(oto).functionTags;
assert.equal(otoTags.includes('除藻'), true, '小精灵 must remain tagged 除藻');
assert.equal(otoTags.includes('清洁工具'), true, '小精灵 must remain tagged 清洁工具');
assert.equal(otoTags.includes('工具生物'), false, 'Duplicate 工具生物 tag must not be emitted');

// 6. Large or Aggressive species must not be tagged 新手好养
for (const nonBeginner of ['银龙鱼', '地图鱼', '非洲王子', '红宝石鱼', '虎皮鱼', '黄颡鱼（昂刺鱼）']) {
  const f = byName(nonBeginner);
  assert.equal(getSpeciesFilterTags(f).functionTags.includes('新手好养'), false, `${nonBeginner} must not be tagged 新手好养`);
}
for (const trueBeginner of ['红绿灯', '孔雀鱼', '斑马鱼']) {
  const f = byName(trueBeginner);
  assert.equal(getSpeciesFilterTags(f).functionTags.includes('新手好养'), true, `${trueBeginner} must remain tagged 新手好养`);
}

console.log('✅ test-encyclopedia-filter-accuracy: all 6 filter logic fixes verified.');
