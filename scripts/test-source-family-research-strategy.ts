import assert from 'node:assert/strict';
import fs from 'node:fs';

const strategy = JSON.parse(fs.readFileSync('evaluation/product/source-family-research-strategy.v1.json', 'utf8'));
assert.equal(strategy.status, 'research_strategy_only_no_runtime_projection');

const taxonomyOnly = strategy.source_families.filter((source: any) => source.strength === 'taxonomy_only');
assert.ok(taxonomyOnly.length >= 2);
for (const source of taxonomyOnly) {
  assert.deepEqual(source.eligible_fields, [], source.id + ' must never be treated as husbandry authority');
}

for (const key of ['jellyfish', 'coral_marine_invertebrate', 'aquatic_turtle', 'shrimp_snail_crab']) {
  assert.ok(strategy.field_semantics[key]?.space, key + ' must define life-type-aware space semantics');
}

const aza = strategy.source_families.find((source: any) => source.id === 'aza_jellyfish_care_manual_2025');
assert.ok(aza);
assert.ok(aza.eligible_fields.includes('social'));
assert.ok(aza.restrictions.some((item: string) => /minimum tank volume/i.test(item)));

const merckSpace = strategy.source_families.find((source: any) => source.id === 'merck_reptile_space_table');
assert.deepEqual(merckSpace?.eligible_fields, ['space']);
assert.ok(merckSpace?.restrictions.some((item: string) => /purely aquatic/i.test(item)));

const coralStudy = strategy.source_families.find((source: any) => source.id === 'vietnam_lps_culture_study');
assert.ok(coralStudy?.eligible_fields.includes('social'));
assert.ok(!coralStudy?.eligible_fields.includes('space'), 'aggression without numeric clearance must not be promoted as spacing authority');

const assassinEcology = strategy.source_families.find((source: any) => source.id === 'usfws_anentome_helena_ecology');
assert.deepEqual(assassinEcology?.eligible_fields, ['environment', 'space']);
assert.ok(assassinEcology?.restrictions.some((item: string) => /minimum aquarium volume/i.test(item)));

const assassinPredation = strategy.source_families.find((source: any) => source.id === 'anentome_helena_predation_studies');
assert.deepEqual(assassinPredation?.eligible_fields, ['feeding']);
assert.ok(assassinPredation?.restrictions.some((item: string) => /social mode/i.test(item)));

const amanoLifeStage = strategy.source_families.find((source: any) => source.id === 'caridina_multidentata_reproduction_and_larval_studies');
assert.ok(amanoLifeStage?.eligible_fields.includes('feeding'));
assert.ok(amanoLifeStage?.restrictions.some((item: string) => /adult routine diet/i.test(item)));

const vittinaAdultFeeding = strategy.source_families.find((source: any) => source.id === 'scientificreports_vittina_turrita_feeding_2021');
assert.deepEqual(vittinaAdultFeeding?.eligible_fields, ['feeding', 'environment', 'space']);
assert.ok(vittinaAdultFeeding?.restrictions.some((item: string) => /minimum aquarium volume/i.test(item)));
assert.ok(vittinaAdultFeeding?.restrictions.some((item: string) => /universal feeding frequency/i.test(item)));

const clithonInstitutional = strategy.source_families.find((source: any) => source.id === 'clithon_corona_institutional_ecology');
assert.deepEqual(clithonInstitutional?.eligible_fields, ['feeding', 'environment', 'space']);
assert.ok(clithonInstitutional?.restrictions.some((item: string) => /minimum aquarium volume/i.test(item)));
assert.ok(clithonInstitutional?.restrictions.some((item: string) => /fixed aquarium feeding frequency/i.test(item)));

const geosesarmaExact = strategy.source_families.find((source: any) => source.id === 'geosesarma_dennerle_primary_and_zoo');
assert.deepEqual(geosesarmaExact?.eligible_fields, ['feeding', 'environment', 'space']);
assert.ok(geosesarmaExact?.restrictions.some((item: string) => /minimum liters/i.test(item)));
assert.ok(geosesarmaExact?.restrictions.some((item: string) => /fixed aquarium feeding frequency/i.test(item)));

const lysmataCleaner = strategy.source_families.find((source: any) => source.id === 'lysmata_amboinensis_institutional_cleaner_ecology');
assert.deepEqual(lysmataCleaner?.eligible_fields, ['feeding', 'environment', 'space']);
assert.ok(lysmataCleaner?.restrictions.some((item: string) => /minimum aquarium volume/i.test(item)));
assert.ok(lysmataCleaner?.restrictions.some((item: string) => /conspecific group-size/i.test(item)));

const paguristesDetritivore = strategy.source_families.find((source: any) => source.id === 'paguristes_cadenati_institutional_detritivore_ecology');
assert.deepEqual(paguristesDetritivore?.eligible_fields, ['feeding', 'environment', 'space']);
assert.ok(paguristesDetritivore?.restrictions.some((item: string) => /minimum aquarium liters/i.test(item)));
assert.ok(paguristesDetritivore?.restrictions.some((item: string) => /fixed aquarium feeding frequency/i.test(item)));

const pomaceaDiffusa = strategy.source_families.find((source: any) => source.id === 'pomacea_diffusa_government_ecology');
assert.deepEqual(pomaceaDiffusa?.eligible_fields, ['feeding', 'environment', 'space']);
assert.ok(pomaceaDiffusa?.restrictions.some((item: string) => /must never project into P\. bridgesii/i.test(item)));
assert.ok(pomaceaDiffusa?.restrictions.some((item: string) => /minimum aquarium volume/i.test(item)));

const vittinaNatalensis = strategy.source_families.find((source: any) => source.id === 'vittina_natalensis_taxonomy_plus_ecology');
assert.deepEqual(vittinaNatalensis?.eligible_fields, ['environment', 'space']);
assert.ok(vittinaNatalensis?.restrictions.some((item: string) => /feeding remains reviewed terminal-unknown/i.test(item)));
assert.ok(vittinaNatalensis?.restrictions.some((item: string) => /Vittina turrita.*must never project/i.test(item)));

const caridinaDennerli = strategy.source_families.find((source: any) => source.id === 'caridina_dennerli_iucn_plus_controlled_feed');
assert.deepEqual(caridinaDennerli?.eligible_fields, ['feeding', 'environment', 'space']);
assert.ok(caridinaDennerli?.restrictions.some((item: string) => /study conditions.*must not become universal aquarium optima/i.test(item)));
assert.ok(caridinaDennerli?.restrictions.some((item: string) => /minimum aquarium liters/i.test(item)));

const thorHostEcology = strategy.source_families.find((source: any) => source.id === 'thor_amboinensis_peer_reviewed_host_ecology');
assert.deepEqual(thorHostEcology?.eligible_fields, ['feeding', 'environment', 'space']);
assert.ok(thorHostEcology?.restrictions.some((item: string) => /must not be converted into a universal aquarium conspecific group-size/i.test(item)));
assert.ok(thorHostEcology?.restrictions.some((item: string) => /minimum aquarium volume/i.test(item)));

const lysmataBoggessi = strategy.source_families.find((source: any) => source.id === 'lysmata_boggessi_taxonomy_ecology_culture');
assert.deepEqual(lysmataBoggessi?.eligible_fields, ['feeding', 'environment', 'space']);
assert.ok(lysmataBoggessi?.restrictions.some((item: string) => /without silently renaming/i.test(item)));
assert.ok(lysmataBoggessi?.restrictions.some((item: string) => /Aiptasia-control claims.*must not project/i.test(item)));

const tubastraeaCoccinea = strategy.source_families.find((source: any) => source.id === 'tubastraea_coccinea_government_and_life_history');
assert.deepEqual(tubastraeaCoccinea?.eligible_fields, ['feeding', 'environment', 'space']);
assert.ok(tubastraeaCoccinea?.restrictions.some((item: string) => /experimental feeding frequency.*must not become a universal aquarium schedule/i.test(item)));
assert.ok(tubastraeaCoccinea?.restrictions.some((item: string) => /not fish-style minimum liters/i.test(item)));
assert.ok(strategy.field_semantics.shrimp_snail_crab.social.includes('do not map fish schooling'));

assert.deepEqual(strategy.wave_order.map((wave: any) => wave.category).slice(0, 3), ['龟类', '水母', '珊瑚/海水无脊椎']);
assert.equal(strategy.wave_order.find((wave: any) => wave.category === '珊瑚/海水无脊椎')?.targets, 14);
assert.equal(strategy.wave_order.find((wave: any) => wave.category === '虾螺蟹')?.targets, 0);

console.log('source-family research strategy PASS: field-scoped source capabilities, taxonomy boundary, and life-type-aware space semantics are explicit');
