import test from 'node:test';
import assert from 'node:assert/strict';
import { fishData } from '../../data/fishData';
import { getCompatibilitySpeciesOverview } from '../compatibility/compatibility-species-overview.service';
import { buildSpeciesWaterMaintenancePlan } from './species-water-maintenance.service';
import { getSpeciesWaterSpecialTip } from './species-water-special-tips.service';

const sixthBatchIds = new Set(["sp_0049", "sp_0050", "sp_0108", "sp_0109", "sp_0197", "sp_0198", "sp_0216", "sp_0223", "sp_0224", "sp_0411", "sp_0103", "sp_0104", "sp_0116", "sp_0242", "sp_0283", "sp_0284", "sp_0407", "sp_0408", "sp_0117", "sp_0118", "sp_0105", "sp_0106", "sp_0048", "sp_0069", "sp_0070", "sp_0130", "sp_0139", "sp_0138", "sp_0040", "sp_0037"]);
const seventhBatchIds = new Set(["sp_0060","sp_0201","sp_0054","sp_0041","sp_0015","sp_0043","sp_0044","sp_0061","sp_0107","sp_0137","sp_0131","sp_0132","sp_0140","sp_0361","sp_0395","sp_0112","sp_0162","sp_0173","sp_0047","sp_0209"]);
const finalBatchIds = new Set(['sp_0042','sp_0046']);
const supported = [
  ['sp_0011', '中硬', 'Seriously Fish'],
  ['sp_0013', '成熟', 'Aquarium Co-Op'],
  ['sp_0018', '偏碱', 'Seriously Fish'],
  ['sp_0019', '偏软', 'Seriously Fish'],
  ['sp_0020', '成熟过滤', 'Seriously Fish'],
  ['sp_0039', '溶氧', 'Loaches Online'],
  ['sp_0126', '富氧', 'Seriously Fish'],
  ['sp_0437', '加盐', 'Seriously Fish'],
  ['sp_0438', '稳定', 'Seriously Fish'],
  ['sp_0448', '水温', 'Seriously Fish'],
] as const;

test('all ten audited species have an evidenced, linked, practical tip', () => {
  for (const [id, cue, publisher] of supported) {
    const f = fishData.find(item => item.id === id);
    assert.ok(f, id);
    const held = getCompatibilitySpeciesOverview(f).identityHeld;
    assert.equal(held, false, id);
    const plan = buildSpeciesWaterMaintenancePlan(f);
    const tip = plan.specialTip;
    assert.ok(tip, id);
    assert.equal(tip.id, id);
    assert.ok(tip.detailZh.includes(cue), id);
    assert.equal(tip.sourcePublisher, publisher);
    assert.ok(tip.sourceUrl.startsWith('https://'));
    assert.equal(getSpeciesWaterSpecialTip(f, held)?.sourceUrl, tip.sourceUrl);
    assert.equal(plan.steps.length, 4, id);
    // Supplemental guidance never becomes a compatibility or stocking limit.
    assert.equal(plan.conditions.length, 3, id);
  }
});

test('catalog held identity and name mismatch cannot get special tips', () => {
  const f = fishData.find(item => item.id === 'sp_0013');
  assert.ok(f);
  assert.equal(getSpeciesWaterSpecialTip(f, true), null);
  assert.equal(getSpeciesWaterSpecialTip({ ...f, scientificName: 'Otocinclus affinis' }, false), null);
  assert.equal(buildSpeciesWaterMaintenancePlan({ ...f, scientificName: 'Otocinclus affinis' }).specialTip, null);
  for (const id of ['sp_0110', 'sp_0372', 'sp_0416', 'sp_0217', 'sp_0270']) {
    const held = fishData.find(item => item.id === id);
    assert.ok(held);
    const plan = buildSpeciesWaterMaintenancePlan(held);
    assert.equal(plan.identityHeld, true, id);
    assert.equal(plan.specialTip, null, id);
  }
});

test('no generic template is presented as independently reviewed special knowledge', () => {
  const f = fishData.find(item => item.id === 'sp_0110');  assert.ok(f);
  const plan = buildSpeciesWaterMaintenancePlan(f);
  assert.equal(plan.specialTip, null);
  assert.equal(plan.steps.length, 4);
});

test('special tips must have original publisher links and never fabricate numeric water targets', () => {
  for (const [id] of supported) {
    const f = fishData.find(item => item.id === id);
    assert.ok(f);
    const plan = buildSpeciesWaterMaintenancePlan(f);
    const tip = plan.specialTip;
    assert.ok(tip);
    assert.doesNotMatch(tip.detailZh + tip.detailEn, /(?:每周|weekly)\s*\d+\s*%|盐度\s*\d+|\d+\s*ppt/i);
    assert.ok(!plan.sources.some(s => s.url === tip.sourceUrl),
      'Special-tip publisher link is shown beside the tip, not repeated in the numeric-source footer');
  }
});


test('new batch of 25 existing household and reviewed references resolves without promotion', () => {
  const ids = ['sp_0012','sp_0045','sp_0114','sp_0133','sp_0440','sp_0026','sp_0038','sp_0051','sp_0063','sp_0120','sp_0121','sp_0122','sp_0123','sp_0129','sp_0144','sp_0172','sp_0202','sp_0258','sp_0261','sp_0262','sp_0389','sp_0391','sp_0441','sp_0447','sp_0475'];
  const totals = { reviewed: 0, publisher_reference: 0, shared_reference: 0 };
  for (const id of ids) {
    const fish = fishData.find(x => x.id === id);
    assert.ok(fish, id);
    const plan = buildSpeciesWaterMaintenancePlan(fish);
    const tip = plan.specialTip;
    assert.ok(tip, id);
    assert.ok(tip.sourcePublisher && tip.sourceUrl.startsWith('https://'), id);
    assert.equal(getSpeciesWaterSpecialTip({ ...fish, scientificName: 'unmatched name' }, false), null, id);
    assert.equal(getSpeciesWaterSpecialTip(fish, true), null, id);
    assert.equal(plan.steps.length, 4);
    totals[tip.evidence]++;
  }
  assert.deepEqual(totals, { reviewed: 5, publisher_reference: 19, shared_reference: 1 });
});

test('previous 25 priority household entries keep their original evidence status', () => {
  const ids = ['sp_0149','sp_0150','sp_0349','sp_0350','sp_0351','sp_0386','sp_0387','sp_0143','sp_0436','sp_0431','sp_0432','sp_0433','sp_0467','sp_0470','sp_0362','sp_0155','sp_0240','sp_0272','sp_0446','sp_0388','sp_0259','sp_0260','sp_0390','sp_0125','sp_0257'];
  const totals = { reviewed: 0, publisher_reference: 0, shared_reference: 0 };
  for (const id of ids) {
    const fish = fishData.find(x => x.id === id);
    assert.ok(fish, id);
    const plan = buildSpeciesWaterMaintenancePlan(fish);
    const tip = plan.specialTip;
    assert.ok(tip && tip.sourcePublisher && tip.sourceUrl.startsWith('https://'), id);
    totals[tip.evidence]++;
    assert.equal(getSpeciesWaterSpecialTip(fish, true), null, id);
    assert.equal(getSpeciesWaterSpecialTip({ ...fish, scientificName: 'unmatched' }, false), null, id);
    assert.equal(plan.steps.length, 4, id);
    assert.equal(plan.conditions.length, 3, id);
  }
  assert.deepEqual(totals, { reviewed: 0, publisher_reference: 19, shared_reference: 6 });
  const all = fishData.map(buildSpeciesWaterMaintenancePlan).flatMap(p => p.specialTip && !sixthBatchIds.has(p.specialTip.id) && !seventhBatchIds.has(p.specialTip.id) && !finalBatchIds.has(p.specialTip.id) ? [p.specialTip] : []);  assert.ok(new Set(all.map(x => x.id)).size >= 60);});

test('third batch supplies practical maintenance for 30 additional entries and preserves 90 total', () => {
  const ids = ["sp_0014","sp_0052","sp_0053","sp_0443","sp_0231","sp_0017","sp_0221","sp_0016","sp_0146","sp_0157","sp_0450","sp_0451","sp_0128","sp_0413","sp_0062","sp_0115","sp_0469","sp_0468","sp_0471","sp_0472","sp_0010","sp_0218","sp_0134","sp_0136","sp_0458","sp_0113","sp_0111","sp_0196","sp_0439","sp_0442"];
  const totals = { reviewed: 0, publisher_reference: 0, shared_reference: 0 };
  for (const id of ids) {
    const f = fishData.find(x => x.id === id);
    assert.ok(f, id);
    const plan = buildSpeciesWaterMaintenancePlan(f);
    const tip = plan.specialTip;
    assert.ok(tip, id);
    assert.ok(tip.sourcePublisher && tip.sourceUrl.startsWith('https://'), id);
    assert.equal(getSpeciesWaterSpecialTip(f, true), null, id);
    assert.equal(getSpeciesWaterSpecialTip({ ...f, scientificName: 'unmatched' }, false), null, id);
    assert.equal(plan.steps.length, 4, id);
    assert.equal(plan.conditions.length, 3, id);
    totals[tip.evidence]++;
  }
  assert.deepEqual(totals, { reviewed: 0, publisher_reference: 21, shared_reference: 9 });
  const all = fishData.map(buildSpeciesWaterMaintenancePlan).flatMap(p => p.specialTip && !sixthBatchIds.has(p.specialTip.id) && !seventhBatchIds.has(p.specialTip.id) && !finalBatchIds.has(p.specialTip.id) ? [p.specialTip] : []);  const nextBatch = new Set(["sp_0444","sp_0153","sp_0233","sp_0267","sp_0445","sp_0156","sp_0435","sp_0152","sp_0434","sp_0171","sp_0426","sp_0168","sp_0169","sp_0292","sp_0293","sp_0161","sp_0151","sp_0174","sp_0207","sp_0214","sp_0449","sp_0473","sp_0199","sp_0200","sp_0234","sp_0252","sp_0295","sp_0215","sp_0253","sp_0180"]);  const fifthBatch = new Set(["sp_0064","sp_0065","sp_0066","sp_0067","sp_0068","sp_0348","sp_0385","sp_0289","sp_0290","sp_0291","sp_0363","sp_0364","sp_0419","sp_0203","sp_0237","sp_0236","sp_0176","sp_0177","sp_0178","sp_0057","sp_0058","sp_0266","sp_0059","sp_0119","sp_0181","sp_0135","sp_0213","sp_0254","sp_0338","sp_0229"]);
  const prior = all.filter(t => !nextBatch.has(t.id) && !fifthBatch.has(t.id));
  assert.equal(new Set(prior.map(x => x.id)).size, 90);
  assert.equal(prior.length, 90);
  const actual = prior.reduce((acc, t) => ({ ...acc, [t.evidence]: acc[t.evidence]+1 }), { reviewed: 0, publisher_reference: 0, shared_reference: 0 });
  assert.deepEqual(actual, { reviewed: 15, publisher_reference: 59, shared_reference: 16 });
  const byId = (id: string) => all.find(t => t.id === id)!;
  assert.match(byId('sp_0443').sourceUrl, /hoplisoma-panda/);
  assert.equal(byId('sp_0231').evidence, 'shared_reference');
  assert.match(byId('sp_0017').detailZh, /10.15%/);
  assert.match(byId('sp_0451').detailZh, /30.50%/);
  assert.equal(byId('sp_0125').sourceUrl, 'https://www.seriouslyfish.com/species/hypancistrus-inspector');
});


test('fourth batch reaches 120 catalog entries and identifies group-level guidance as reference only', () => {
  const ids = ["sp_0444","sp_0153","sp_0233","sp_0267","sp_0445","sp_0156","sp_0435","sp_0152","sp_0434","sp_0171","sp_0426","sp_0168","sp_0169","sp_0292","sp_0293","sp_0161","sp_0151","sp_0174","sp_0207","sp_0214","sp_0449","sp_0473","sp_0199","sp_0200","sp_0234","sp_0252","sp_0295","sp_0215","sp_0253","sp_0180"];
  const totals = { reviewed: 0, publisher_reference: 0, shared_reference: 0 };
  for (const id of ids) {
    const fish = fishData.find(f => f.id === id);
    assert.ok(fish, id);
    const plan = buildSpeciesWaterMaintenancePlan(fish);
    const tip = plan.specialTip;
    assert.ok(tip?.sourceUrl.startsWith('https://') && tip.sourcePublisher, id);
    totals[tip.evidence]++;
    assert.equal(getSpeciesWaterSpecialTip(fish, true), null, id);
    assert.equal(getSpeciesWaterSpecialTip({ ...fish, scientificName: 'unmatched taxon' }, false), null, id);
    assert.equal(plan.steps.length, 4, id);
    assert.equal(plan.conditions.length, 3, id);
  }
  assert.deepEqual(totals, { reviewed: 0, publisher_reference: 3, shared_reference: 27 });
  const fifthBatch = new Set(["sp_0064","sp_0065","sp_0066","sp_0067","sp_0068","sp_0348","sp_0385","sp_0289","sp_0290","sp_0291","sp_0363","sp_0364","sp_0419","sp_0203","sp_0237","sp_0236","sp_0176","sp_0177","sp_0178","sp_0057","sp_0058","sp_0266","sp_0059","sp_0119","sp_0181","sp_0135","sp_0213","sp_0254","sp_0338","sp_0229"]);
  const all = fishData.map(buildSpeciesWaterMaintenancePlan).flatMap(p => p.specialTip && !sixthBatchIds.has(p.specialTip.id) && !seventhBatchIds.has(p.specialTip.id) && !finalBatchIds.has(p.specialTip.id) && !fifthBatch.has(p.specialTip.id) ? [p.specialTip] : []);  assert.equal(all.length, 120);  assert.equal(new Set(all.map(t => t.id)).size, 120);
  const actual = all.reduce((acc, t) => ({ ...acc, [t.evidence]: acc[t.evidence] + 1 }), { reviewed: 0, publisher_reference: 0, shared_reference: 0 });
  assert.deepEqual(actual, { reviewed: 15, publisher_reference: 62, shared_reference: 43 });
  const byId = (id: string) => all.find(t => t.id === id)!;
  assert.match(byId('sp_0435').sourceUrl, /danios-and-white-cloud-mountain-minnows/);
  assert.match(byId('sp_0435').detailZh, /25%/);
  assert.equal(byId('sp_0444').evidence, 'shared_reference');
  assert.match(byId('sp_0292').sourceUrl, /guppies-and-mollies/);
  assert.match(byId('sp_0215').detailZh, /30.50%/);
  assert.equal(byId('sp_0473').evidence, 'publisher_reference');
  assert.equal(byId('sp_0234').evidence, 'shared_reference');
});


test('fifth batch adds 30 attributed entries while retaining all earlier 120', () => {
  const ids = ["sp_0064","sp_0065","sp_0066","sp_0067","sp_0068","sp_0348","sp_0385","sp_0289","sp_0290","sp_0291","sp_0363","sp_0364","sp_0419","sp_0203","sp_0237","sp_0236","sp_0176","sp_0177","sp_0178","sp_0057","sp_0058","sp_0266","sp_0059","sp_0119","sp_0181","sp_0135","sp_0213","sp_0254","sp_0338","sp_0229"];
  const all = fishData.map(buildSpeciesWaterMaintenancePlan).flatMap(p => p.specialTip && !sixthBatchIds.has(p.specialTip.id) && !seventhBatchIds.has(p.specialTip.id) && !finalBatchIds.has(p.specialTip.id) ? [p.specialTip] : []);  assert.equal(all.length, 150);  assert.equal(new Set(all.map(t => t.id)).size, 150);
  const actual = all.reduce((acc, t) => ({ ...acc, [t.evidence]: acc[t.evidence] + 1 }), { reviewed: 0, publisher_reference: 0, shared_reference: 0 });
  assert.deepEqual(actual, { reviewed: 15, publisher_reference: 66, shared_reference: 69 });
  for (const id of ids) {
    const f = fishData.find(x => x.id === id);
    assert.ok(f, id);
    const t = buildSpeciesWaterMaintenancePlan(f).specialTip;
    assert.ok(t && t.sourceUrl.startsWith('https://') && t.sourcePublisher, id);
    assert.equal(getSpeciesWaterSpecialTip(f, true), null, id);
    assert.equal(getSpeciesWaterSpecialTip({ ...f, scientificName: 'unmatched' }, false), null, id);
  }
  const tip = (id: string) => all.find(x => x.id === id)!;
  assert.ok(tip('sp_0119').detailZh.includes('160–245 L/h'));
  assert.equal(tip('sp_0181').evidence, 'publisher_reference');
  assert.equal(tip('sp_0068').evidence, 'shared_reference');
  assert.match(tip('sp_0135').sourceUrl, /pseudomugil-furcatus/);
});

test('24 earlier entries gain attributed routine guidance without losing their original tips', () => {
  for (const id of ["sp_0063","sp_0149","sp_0150","sp_0349","sp_0350","sp_0351","sp_0386","sp_0387","sp_0258","sp_0261","sp_0262","sp_0389","sp_0391","sp_0259","sp_0260","sp_0390","sp_0144","sp_0143","sp_0436","sp_0437","sp_0240","sp_0272","sp_0446","sp_0388"]) {
    const fish = fishData.find(f => f.id === id);
    assert.ok(fish, id);
    const p = buildSpeciesWaterMaintenancePlan(fish);
    assert.ok(p.specialTip, id);
    assert.match(p.steps.find(s => s.key === 'routine')!.detailZh, /25%/, id);
    assert.ok(p.sources.some(x => x.url.includes('ornamentalfish.org')), id);
  }
  const all = fishData.map(buildSpeciesWaterMaintenancePlan).filter(p => p.specialTip && !sixthBatchIds.has(p.specialTip.id) && !seventhBatchIds.has(p.specialTip.id) && !finalBatchIds.has(p.specialTip.id));  assert.equal(all.length, 150);  for (const p of all) {
    assert.match(p.steps.find(s => s.key === 'routine')!.detailZh, /每天/);
    assert.match(p.steps.find(s => s.key === 'response')!.detailZh, /每日复测/);
  }
});


test('sixth batch supplies 30 large fish and native fish entries and preserves all previous guidance', () => {
  const all = fishData.map(buildSpeciesWaterMaintenancePlan).flatMap(p => p.specialTip && !seventhBatchIds.has(p.specialTip.id) && !finalBatchIds.has(p.specialTip.id) ? [p.specialTip] : []);  assert.equal(all.length, 180);  assert.equal(new Set(all.map(t => t.id)).size, 180);
  const actual = all.reduce((acc, t) => ({ ...acc, [t.evidence]: acc[t.evidence]+1 }), { reviewed: 0, publisher_reference: 0, shared_reference: 0 });
  assert.deepEqual(actual, { reviewed: 15, publisher_reference: 82, shared_reference: 83 });
  const batch = all.filter(t => sixthBatchIds.has(t.id));
  assert.equal(batch.length, 30);
  assert.equal(batch.filter(t => t.evidence === 'publisher_reference').length, 16);
  for (const t of batch) {
    const f = fishData.find(x => x.id === t.id)!;
    assert.ok(t.sourceUrl.startsWith('https://') && t.sourcePublisher);
    assert.equal(getSpeciesWaterSpecialTip(f, true), null);
    assert.equal(getSpeciesWaterSpecialTip({ ...f, scientificName: 'unmatched' }, false), null);
  }
  const byId = (id: string) => all.find(t => t.id === id)!;
  assert.match(byId('sp_0103').detailZh, /30.50%/);
  assert.match(byId('sp_0117').detailZh, /4.5/);
  assert.match(byId('sp_0118').detailZh, /KH/);
  assert.equal(byId('sp_0242').evidence, 'shared_reference');
});

test('11 earlier entries receive separately attributed operational supplements', () => {
  const expected = [
    ['sp_0045', /15.20/, 'sewellia-lineolata'],
    ['sp_0128', /10.15/, 'beaufortia-kweichowensis'],
    ['sp_0126', /30.50%/, 'chromobotia-macracanthus'],
    ['sp_0125', /30.50%/, 'hypancistrus-inspector'],
    ['sp_0440', /30.50%/, 'dawkinsia-denisonii'],
    ['sp_0196', /30.50%/, 'dawkinsia-denisonii'],
    ['sp_0448', /10.15%/, 'mikrogeophagus-ramirezi'],
    ['sp_0016', /10.15%/, 'mikrogeophagus-ramirezi'],
    ['sp_0146', /10.15%/, 'mikrogeophagus-ramirezi'],
    ['sp_0157', /10.15%/, 'mikrogeophagus-ramirezi'],
    ['sp_0020', /nitrate/i, 'phenacogrammus-interruptus'],
  ] as const;
  for (const [id, rx, url] of expected) {
    const f = fishData.find(x => x.id === id)!;
    const p = buildSpeciesWaterMaintenancePlan(f);
    assert.ok(p.specialTip, id);
    const routine = p.steps.find(s => s.key === 'routine')!;
    assert.match(routine.detailZh + routine.detailEn, rx, id);
    assert.ok([p.specialTip.sourceUrl, ...p.sources.map(s => s.url)].some(s => s.includes(url)), id);
  }
});

test('seventh batch adds 20 source-linked care entries while retaining all earlier 180', () => {
  const all = fishData.map(buildSpeciesWaterMaintenancePlan).flatMap(p => p.specialTip && !finalBatchIds.has(p.specialTip.id) ? [p.specialTip] : []);  assert.equal(all.length, 200);
  assert.equal(new Set(all.map(t => t.id)).size, 200);
  const batch = all.filter(t => seventhBatchIds.has(t.id));
  assert.equal(batch.length, 20);
  for (const tip of batch) {
    const fish = fishData.find(f => f.id === tip.id)!;
    assert.ok(tip.sourceUrl.startsWith('https://') && tip.sourcePublisher);
    assert.notEqual(tip.evidence, 'reviewed');
    assert.equal(getSpeciesWaterSpecialTip(fish, true), null);
    assert.equal(getSpeciesWaterSpecialTip({ ...fish, scientificName: 'unmatched' }, false), null);
    assert.equal(buildSpeciesWaterMaintenancePlan(fish).conditions.length, 3);
  }
  const byId = (id: string) => batch.find(t => t.id === id)!;
  assert.match(byId('sp_0060').detailZh, /10–15%/);
  assert.match(byId('sp_0015').detailZh, /30–50%/);
  assert.equal(byId('sp_0201').evidence, 'shared_reference');
  assert.match(byId('sp_0201').sourceUrl, /l240/);
  assert.match(byId('sp_0047').sourceUrl, /tachysurus-fulvidraco/);
  assert.equal(byId('sp_0209').evidence, 'shared_reference');
});

test('final two unheld species have source-linked household tips without new numeric targets', () => {
  for (const id of ['sp_0042','sp_0046']) {
    const f = fishData.find(f=>f.id===id)!;
    const p = buildSpeciesWaterMaintenancePlan(f);
    assert.equal(p.identityHeld,false);
    assert.ok(p.specialTip);
    assert.notEqual(p.specialTip.evidence,'reviewed');
    assert.match(p.specialTip.detailZh,/每周/);
    assert.match(p.specialTip.detailZh,/放生/);
    assert.equal(getSpeciesWaterSpecialTip(f,true),null);
    assert.equal(getSpeciesWaterSpecialTip({...f,scientificName:'unmatched'},false),null);
  }
});
