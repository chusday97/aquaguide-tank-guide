import test from 'node:test';
import assert from 'node:assert/strict';
import { fishData } from './fishData';
import { getCompatibilitySpeciesOverview } from '../services/compatibility/compatibility-species-overview.service';
import { HOUSEHOLD_CARE_FACTS_VERSION, HOUSEHOLD_CARE_FIELDS, normalizeHouseholdCareFact } from './householdCareFieldNormalization';
import { getAtlasHouseholdCareReferences } from './householdCareFieldReferences';
import { createBusinessApiApp } from '../../apps/api/src/business-app';

test('conservative household source normalization: unit, context and safety', () => {
  const facts = [
    ['temperature', '72–79°F', 'specific_value', 'C'],
    ['temperature', '20–26°C', 'specific_value', 'C'],
    ['ph', 'pH 6.0–7.5', 'specific_value', 'pH'],
    ['gh', '6–15 dGH', 'specific_value', 'dGH'],
    ['adult_size', '最大约 60 mm SL', 'specific_value', 'cm'],
    ['tank_size', '来源缸底尺寸 ≥75×30 cm', 'specific_value', 'cm_footprint'],
    ['tank_size', '来源缸底尺寸 45×30 cm', 'specific_value', 'cm_footprint'],
    ['tank_size', '20 gal', 'specific_value', 'gal_unspecified'],
    ['tank_size', '原种一对建议至少36英寸长、约30美制加仑', 'specific_value', 'L'],
    ['tank_size', '来源建议缸长至少150cm（非升数）', 'specific_value', 'cm_length'],
    ['tank_size', '家养群体单只成体参考底面积≥80×35cm', 'specific_value', 'cm_footprint'],
    ['group_size', '来源建议 1 尾雄鱼搭配 2–3 尾雌鱼', 'specific_value', 'fish_sex_ratio'],
    ['group_size', '至少 10 只同类群养', 'specific_value', 'fish'],
    ['group_size', '原种可从6条幼鱼中自然配对，配对后分缸', 'advice_only', null],
    ['group_size', '至少12尾同类群养', 'specific_value', 'fish'],
    ['group_size', '来源未给具体群养尾数，依同种关系安排', 'advice_only', null],
    ['group_size', '不建议成对饲养', 'advice_only', null],
    ['adult_size', '球形品系身份未核实，不能给出精确成体体长', 'advice_only', null],
    ['temperament', '总体温和；繁殖期领地性强', 'specific_value', null],
  ] as const;
  for (const [field, raw, state, unit] of facts) {
    const fact = normalizeHouseholdCareFact(field, raw);
    assert.equal(fact.availability, state, field + ':' + raw);
    assert.equal(fact.numeric?.unit ?? null, unit, field + ':' + raw);
    assert.equal(fact.fieldAuthorityApproved, false);
    assert.equal(fact.compatibilityEligible, false);
  }
  const recorded = normalizeHouseholdCareFact('adult_size', '最大约 60 mm SL');
  assert.equal(recorded.numeric?.qualifier, 'recorded_maximum');
  assert.equal(recorded.numeric?.measurementBasis, 'SL');
  assert.equal(normalizeHouseholdCareFact('tank_size', '来源缸底尺寸 ≥75×30 cm').numeric?.unit, 'cm_footprint');
  assert.equal(normalizeHouseholdCareFact('group_size', '').availability, 'missing');
  const gallonContext = normalizeHouseholdCareFact('tank_size', '原种一对建议至少36英寸长、约30美制加仑');
  assert.equal(gallonContext.numeric?.qualifier, 'reported', 'the minimum applies to 36-inch length, not to 30 gallons');
  assert.equal(normalizeHouseholdCareFact('tank_size', '蛋种金鱼建议20美制加仑起').numeric?.qualifier, 'suggested_minimum');
  assert.equal(normalizeHouseholdCareFact('tank_size', '来源建议缸长至少150cm（非升数）').numeric?.unit, 'cm_length');
});

test('exact source rules retain reviewed identity holds and advice-only group gaps', () => {
  const fish = (id: string) => {
    const value = fishData.find(item => item.id === id);
    assert.ok(value, id);
    return value;
  };
  const blackSkirt = fish('sp_0010');
  const blackSource = getAtlasHouseholdCareReferences(blackSkirt, getCompatibilitySpeciesOverview(blackSkirt).identityHeld);
  assert.equal(normalizeHouseholdCareFact('group_size', blackSource.findReference('group_size')?.value).numeric?.min, 12);
  const moonfish = fish('sp_0011');
  const moonSource = getAtlasHouseholdCareReferences(moonfish, getCompatibilitySpeciesOverview(moonfish).identityHeld);
  assert.equal(normalizeHouseholdCareFact('group_size', moonSource.findReference('group_size')?.value).availability, 'advice_only');
  const balloon = fish('sp_0372');
  const heldSource = getAtlasHouseholdCareReferences(balloon, getCompatibilitySpeciesOverview(balloon).identityHeld);
  assert.equal(heldSource.heldOriginalSourcePreview, true);
  assert.equal(heldSource.findReference('adult_size'), null);
  assert.equal(HOUSEHOLD_CARE_FIELDS.length, 7);
});

test('published yellow-catfish taxonomic synonym unlocks only attributed source facts', () => {
  const legacy = getAtlasHouseholdCareReferences({
    id: 'sp_0047', scientificName: 'Pseudobagrus fulvidraco',
  }, false);
  assert.equal(legacy.verifiedLegacySynonym, true);
  assert.equal(legacy.exact, true);
  assert.equal(legacy.source?.publisher, 'Einrichtungsbeispiele');
  assert.equal(legacy.source?.fieldAuthorityApproved, false);
  assert.equal(legacy.source?.compatibilityEligible, false);
  assert.equal(normalizeHouseholdCareFact('tank_size', legacy.findReference('tank_size')?.value).availability, 'specific_value');
  assert.equal(normalizeHouseholdCareFact('group_size', legacy.findReference('group_size')?.value).numeric?.min, 3);
  assert.equal(legacy.findReference('group_size')?.url,
    'https://www.einrichtungsbeispiele.de/zierfische/asien-australien/tachysurus-fulvidraco-slnk.html');

  const current = getAtlasHouseholdCareReferences({
    id: 'sp_0047', scientificName: 'Tachysurus fulvidraco',
  }, false);
  assert.equal(current.verifiedLegacySynonym, false);
  assert.equal(current.exact, true);
  assert.equal(current.source?.publisher, 'Einrichtungsbeispiele', 'same exact taxon uses corrected specialist archive');
  assert.equal(current.findReference('ph')?.value, legacy.findReference('ph')?.value);

  const wrong = getAtlasHouseholdCareReferences({
    id: 'sp_0047', scientificName: 'Pseudobagrus vachellii',
  }, false);
  assert.equal(wrong.exact, false);
  assert.equal(wrong.findReference('tank_size'), null);

  const identityHeld = getAtlasHouseholdCareReferences({
    id: 'sp_0047', scientificName: 'Pseudobagrus fulvidraco',
  }, true);
  assert.equal(identityHeld.verifiedLegacySynonym, false);
  assert.equal(identityHeld.findReference('tank_size'), null);

  const blueNotDiamond = getAtlasHouseholdCareReferences({
    id: 'sp_0177', scientificName: 'Pterophyllum scalare var. Blue',
  }, false);
  assert.equal(blueNotDiamond.verifiedLegacySynonym, false);
  assert.equal(blueNotDiamond.exact, false);
  const oldBlueGroup = blueNotDiamond.findReference('group_size');
  assert.equal(oldBlueGroup?.scope, 'shared');
  assert.equal(normalizeHouseholdCareFact('group_size', oldBlueGroup?.value).availability, 'advice_only');
  assert.equal(normalizeHouseholdCareFact('group_size', oldBlueGroup?.value).numeric, null);
  assert.equal(oldBlueGroup?.publisher, 'TankmateChecker');
  assert.equal(oldBlueGroup?.directValue, null);
  assert.equal(oldBlueGroup?.directUrl, null);
  const oldParentSize = blueNotDiamond.findReference('adult_size');
  assert.equal(oldParentSize?.scope,'shared');
  assert.equal(oldParentSize?.publisher,'TankmateChecker');
  assert.equal(normalizeHouseholdCareFact('adult_size', oldParentSize?.value).numeric?.max,15.2);
  assert.equal(oldParentSize?.directValue,null);
  assert.match(oldParentSize?.sharedNote || '',/原种体长/);
  const oldParentBehaviour = blueNotDiamond.findReference('temperament');
  assert.equal(oldParentBehaviour?.scope,'shared');
  assert.equal(oldParentBehaviour?.publisher,'TankmateChecker');
  assert.equal(normalizeHouseholdCareFact('temperament', oldParentBehaviour?.value).availability,'specific_value');
  assert.ok(normalizeHouseholdCareFact('temperament', oldParentBehaviour?.value).behaviorTags.includes('territorial'));
  assert.equal(oldParentBehaviour?.directValue,null);
  assert.match(oldParentBehaviour?.sharedNote || '',/原种行为/);
  for (const field of ['temperature','ph','adult_size','temperament'] as const) {
    const oldValue = blueNotDiamond.findReference(field);
    assert.equal(oldValue?.directValue ?? null, null, field);
    assert.equal(oldValue?.directUrl ?? null, null, field);
    assert.notEqual(oldValue?.publisher, 'TropAquatics', field);
  }
  const genuineBlueDiamond = getAtlasHouseholdCareReferences({
    id:'sp_0177', scientificName:'Pterophyllum scalare var. Blue Diamond',
  }, false);
  assert.equal(genuineBlueDiamond.findReference('temperature')?.directPublisher, 'TropAquatics');
  assert.equal(genuineBlueDiamond.findReference('adult_size')?.publisher, 'TropAquatics');
  assert.equal(genuineBlueDiamond.findReference('group_size')?.publisher, 'Seriously Fish');
  const unrelatedBlueName = getAtlasHouseholdCareReferences({
    id:'sp_0177', scientificName:'Pterophyllum scalare var. Marble',
  }, false);
  assert.equal(unrelatedBlueName.findReference('group_size'), null);
  assert.equal(unrelatedBlueName.findReference('adult_size'), null);
  assert.equal(unrelatedBlueName.findReference('temperature')?.directValue, null);
});

test('public API returns the same 291 source facts and retains three-tier summary', async () => {
  const app = createBusinessApiApp();
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>(resolve => server.once('listening', resolve));
  try {
    const address = server.address();
    assert.ok(address && typeof address === 'object');
    const origin = 'http://127.0.0.1:' + address.port;
    const response = await fetch(origin + '/api/v1/household-care-facts', {signal: AbortSignal.timeout(25000)});
    assert.equal(response.status, 200);
    const payload = (await response.json()).data;
    assert.equal(payload.version, HOUSEHOLD_CARE_FACTS_VERSION);
    assert.equal(payload.items.length, 291);
    assert.deepEqual(payload.statusCounts, {reviewed:620,source_reference:1387,pending:30});
    assert.deepEqual(payload.availability, {specific_value:1911,advice_only:96,missing:30});
    assert.equal(payload.noCompatibilityPromotion, true);
    const sample = payload.items.find((value: {speciesId: string}) => value.speciesId === 'sp_0011');
    assert.equal(sample.fields.group_size.availability, 'advice_only');
    assert.equal(sample.fields.group_size.sourceFact.fieldAuthorityApproved, false);
    assert.equal(sample.fields.group_size.sourceFact.compatibilityEligible, false);
    assert.match(sample.fields.group_size.sourceFact.sourceUrl, /^https:\/\//);
    // Seven exact-species records now have fresh publisher-reported schooling
    // suggestions; these must remain in the source-reference tier only.
    for (const speciesId of ['sp_0053','sp_0443','sp_0114','sp_0469','sp_0061','sp_0137','sp_0107']) {
      const row = payload.items.find((item: {speciesId: string}) => item.speciesId === speciesId);
      assert.ok(row, speciesId);
      const group = row.fields.group_size;
      assert.equal(group.status, 'source_reference', speciesId);
      assert.equal(group.availability, 'specific_value', speciesId);
      assert.equal(group.sourceFact.numeric?.min, 6, speciesId);
      assert.equal(group.sourceFact.fieldAuthorityApproved, false, speciesId);
      assert.equal(group.sourceFact.compatibilityEligible, false, speciesId);
      assert.match(group.sourceFact.sourceUrl, /^https:\/\//, speciesId);
    }
    const invalid = await fetch(origin+'/api/v1/household-care-facts?speciesId=bad-id');
    assert.equal(invalid.status, 400);
  } finally {
    await new Promise<void>((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
  }
});
