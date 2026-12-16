import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SpeciesWaterMaintenanceGuide } from '../../components/encyclopedia/SpeciesWaterMaintenanceGuide';
import { fishData } from '../../data/fishData';
import { getAtlasHouseholdCareReferences } from '../../data/householdCareFieldReferences';
import { normalizeHouseholdCareFact } from '../../data/householdCareFieldNormalization';
import { getLifeType } from '../../modules/species/species.service';
import { buildSpeciesWaterMaintenancePlan } from './species-water-maintenance.service';

const species = (id: string) => {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, `Missing catalogue fish ${id}`);
  return fish;
};

test('real beginner freshwater fish shows reviewed care conditions and four practical steps', () => {
  const plan = buildSpeciesWaterMaintenancePlan(species('sp_0053'));
  assert.equal(plan.speciesId, 'sp_0053');
  assert.equal(plan.identityHeld, false);
  assert.deepEqual(plan.conditions.map(x => x.key), ['temperature', 'ph', 'gh']);
  assert.equal(plan.conditions[0].evidence, 'reviewed');
  assert.equal(plan.conditions[0].display, '22–26℃');
  assert.match(plan.steps[0].detailZh, /22–26℃/);
  assert.match(plan.steps[1].detailZh, /pH/);
  assert.match(plan.steps[2].detailZh, /总氨.*亚硝酸盐.*硝酸盐/);
  assert.match(plan.steps[2].detailZh, /氯／氯胺/);
  assert.match(plan.steps[3].detailZh, /检查过滤与供氧/);
  assert.equal(plan.steps.length, 4);
});

test('held Blue Moon snakehead keeps all water targets unknown and does not borrow another taxon', () => {
  const plan = buildSpeciesWaterMaintenancePlan(species('sp_0110'));
  assert.equal(plan.identityHeld, true);
  assert.ok(plan.conditions.every(x => x.evidence === 'missing' && x.display === null));
  assert.match(plan.steps[0].detailZh, /身份/);
  assert.match(plan.steps[1].detailZh, /暂无/);
  assert.deepEqual(plan.sources, []);
});

test('identity-held balloon variant cannot silently inherit parent water values', () => {
  const plan = buildSpeciesWaterMaintenancePlan(species('sp_0372'));
  assert.equal(plan.identityHeld, true);
  assert.ok(plan.conditions.every(x => x.display === null && x.evidence === 'identity_reference' && x.contextDisplay));
  assert.equal(plan.steps.length, 4);
});

test('mislabeled Orinoco catfish page cannot become Tachysurus household advice', () => {
  const plan = buildSpeciesWaterMaintenancePlan(species('sp_0047'));
  assert.equal(plan.conditions[0].evidence, 'reviewed');
  assert.equal(plan.conditions[1].evidence, 'publisher_reference');
  assert.equal(plan.conditions[2].evidence, 'publisher_reference');
  assert.ok(plan.sources.every(x => !x.url.includes('squeaking-orinoco-catfish')));
});

test('source-only reference is distinct from independently reviewed limits where present', () => {
  const plans = fishData.filter(f => getLifeType(f) === 'fish').map(buildSpeciesWaterMaintenancePlan);
  const referred = plans.flatMap(p => p.conditions.filter(c => c.evidence === 'publisher_reference'));
  assert.ok(referred.length > 0, 'Expect at least one exact-taxon attributed publisher reference');
  for (const item of referred) {
    assert.match(item.url || '', /^https:\/\//);
    assert.ok(item.publisher);
  }
  assert.ok(plans.every(p => p.steps.length === 4));
  assert.ok(plans.every(p => p.conditions.length === 3));
});

test('marine and brackish species never receive invented salinity goals', () => {
  // The existing seed fixture covers home freshwater fish only. Exercise
  // marine and brackish copy via their explicit water-type inputs, without
  // fabricating new catalogue identities or salinity values.
  const base = species('sp_0053');
  const m = buildSpeciesWaterMaintenancePlan({ ...base, waterType: 'saltwater' });
  const b = buildSpeciesWaterMaintenancePlan({ ...base, waterType: 'brackish' });
  assert.match(m.steps[2].detailZh, /海水缸.*盐度/);
  assert.match(b.steps[2].detailZh, /汽水物种.*盐度/);
  assert.ok(!/\d+\s*(?:‰|ppt)/.test(m.steps[2].detailZh + b.steps[2].detailZh));
});


test('291 household fish water guide consumes the same canonical references without approving held identities', () => {
  const records = fishData.filter(f => ['灯科鱼','鱼类','鲶鱼/异型','慈鲷/斗鱼'].includes(f.category));
  assert.equal(records.length, 291);
  const totals = { reviewed: 0, publisher_reference: 0, shared_reference: 0, identity_reference: 0, missing: 0 };
  for (const fish of records) {
    const plan = buildSpeciesWaterMaintenancePlan(fish);
    const refs = getAtlasHouseholdCareReferences(fish, plan.identityHeld);
    for (const condition of plan.conditions) {
      totals[condition.evidence]++;
      if (plan.identityHeld) assert.equal(condition.display, null, fish.id);
      if (condition.evidence === 'reviewed') continue;
      const ref = refs.findReference(condition.key);
      if (!ref) { assert.equal(condition.evidence, 'missing', fish.id); continue; }
      assert.equal(condition.url, ref.url, fish.id);
      assert.equal(condition.publisher, ref.publisher, fish.id);
      assert.equal(condition.display || condition.contextDisplay, normalizeHouseholdCareFact(condition.key, ref.value).display, fish.id);
      assert.equal(condition.evidence, plan.identityHeld ? 'identity_reference' : ref.scope === 'shared' ? 'shared_reference' : 'publisher_reference', fish.id);
    }
  }
  assert.deepEqual(totals, { reviewed: 304, publisher_reference: 144, shared_reference: 158, identity_reference: 255, missing: 12 });
});
test('held varieties receive a separate parent-care reference, never a special tip or numeric target', () => {
  const eligible = ['sp_0142','sp_0145','sp_0170','sp_0244','sp_0245','sp_0246','sp_0158','sp_0415','sp_0175','sp_0241','sp_0247','sp_0205','sp_0360','sp_0375','sp_0206','sp_0212','sp_0339','sp_0219','sp_0220','sp_0417','sp_0227','sp_0228','sp_0256','sp_0288','sp_0294','sp_0341','sp_0393','sp_0394','sp_0421','sp_0285','sp_0372','sp_0416','sp_0374','sp_0376'];
  const records = fishData.filter(f => ['灯科鱼','鱼类','鲶鱼/异型','慈鲷/斗鱼'].includes(f.category));
  const plans = records.map(buildSpeciesWaterMaintenancePlan);
  assert.equal(plans.filter(p => p.identityHeld).length, 89);
  assert.equal(plans.filter(p => p.specialTip).length, 202);  assert.deepEqual(plans.filter(p => p.parentCareReference?.parentId).map(p => p.speciesId).sort(), eligible.sort());  for (const id of eligible) {
    const f = species(id), p = buildSpeciesWaterMaintenancePlan(f), ref = p.parentCareReference!;
    const parent = buildSpeciesWaterMaintenancePlan(species(ref.parentId!));    assert.equal(p.identityHeld, true, id);
    assert.equal(p.specialTip, null, id);
    assert.ok(p.conditions.every(c => c.display === null), id);
    assert.equal(ref.evidence, 'parent_reference_only', id);
    assert.equal(ref.compatibilityEligible, false, id);
    assert.equal(ref.parentScientificName, species(ref.parentId!).scientificName, id);    assert.equal(ref.sourceUrl, parent.specialTip?.sourceUrl, id);
    assert.equal(ref.sourcePublisher, parent.specialTip?.sourcePublisher, id);
    assert.equal(buildSpeciesWaterMaintenancePlan({ ...f, scientificName: 'Unknown species var. fake' }).parentCareReference, null, id);
    assert.equal(buildSpeciesWaterMaintenancePlan({ ...f, waterType: 'saltwater' }).parentCareReference, null, id);
  }
  for (const id of ['sp_0110','sp_0217','sp_0270','sp_0414']) {
    const f=species(id), plan=buildSpeciesWaterMaintenancePlan(f); assert.equal(plan.parentCareReference?.evidence,'group_reference_only',id); assert.equal(plan.parentCareReference?.compatibilityEligible,false,id); assert.ok(plan.conditions.every(c=>c.display===null),id); assert.equal(buildSpeciesWaterMaintenancePlan({...f,scientificName:'Wrong taxon'}).parentCareReference,null,id); assert.equal(buildSpeciesWaterMaintenancePlan({...f,waterType:'saltwater'}).parentCareReference,null,id);  }
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0372')).parentCareReference!.formNoteZh, /不照搬原种流速、成体尺寸、缸容/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0376')).parentCareReference!.detailZh, /洞穴/);
  assert.equal(buildSpeciesWaterMaintenancePlan(species('sp_0448')).parentCareReference, null);
});

test('source-linked parent and domestic group references add 44 held entries without promoting identity', () => {
  const added = ["sp_0021","sp_0147","sp_0148","sp_0222","sp_0141","sp_0154","sp_0167","sp_0204","sp_0225","sp_0226","sp_0287","sp_0163","sp_0179","sp_0268","sp_0269","sp_0420","sp_0208","sp_0340","sp_0210","sp_0211","sp_0232","sp_0235","sp_0248","sp_0255","sp_0263","sp_0264","sp_0265","sp_0271","sp_0273","sp_0282","sp_0286","sp_0412","sp_0358","sp_0409","sp_0410","sp_0474","sp_0124","sp_0159","sp_0160","sp_0230","sp_0280","sp_0281","sp_0392","sp_0418"];
  const domestic = ["sp_0124","sp_0159","sp_0160","sp_0230","sp_0280","sp_0281","sp_0392","sp_0418"];
  const plans = fishData.filter(f => ['灯科鱼','鱼类','鲶鱼/异型','慈鲷/斗鱼'].includes(f.category)).map(buildSpeciesWaterMaintenancePlan);
  assert.equal(plans.filter(p => p.parentCareReference).length, 89);
  assert.equal(plans.filter(p => p.specialTip).length, 202);  assert.equal(plans.filter(p => p.identityHeld).length, 89);
  assert.deepEqual(plans.filter(p => p.parentCareReference && p.parentCareReference.parentId === null && !["sp_0127","sp_0182","sp_0055","sp_0243","sp_0056","sp_0359","sp_0373","sp_0110","sp_0217","sp_0270","sp_0414"].includes(p.speciesId)).map(p => p.speciesId).sort(), added.sort());  for (const id of added) {
    const f = species(id), p = buildSpeciesWaterMaintenancePlan(f), ref = p.parentCareReference!;
    assert.equal(p.identityHeld, true, id);
    assert.equal(p.specialTip, null, id);
    assert.equal(ref.compatibilityEligible, false, id);
    assert.ok(p.conditions.every(c => c.display === null), id);
    assert.equal(ref.parentId, null, id);
    assert.match(ref.sourceUrl, /^https:\/\//);
    assert.ok(ref.sourcePublisher && ref.detailZh.length > 35 && ref.detailEn.length > 40);
    assert.equal(buildSpeciesWaterMaintenancePlan({...f, scientificName: f.scientificName + ' wrong'}).parentCareReference, null, id);
    assert.equal(buildSpeciesWaterMaintenancePlan({...f, waterType: 'saltwater'}).parentCareReference, null, id);
    if (domestic.includes(id)) {
      assert.equal(ref.evidence, 'group_reference_only', id);
      assert.equal(ref.parentScientificName, 'Ancistrus sp.', id);
      assert.match(ref.detailZh, /不指定单一原种/);
    }
  }
  assert.equal(buildSpeciesWaterMaintenancePlan(species('sp_0154')).parentCareReference!.parentScientificName, 'Petitella bleheri');
  assert.equal(buildSpeciesWaterMaintenancePlan(species('sp_0232')).parentCareReference!.parentScientificName, 'Osteogaster aenea');
  assert.equal(buildSpeciesWaterMaintenancePlan(species('sp_0271')).parentCareReference!.parentScientificName, 'Rubricatochromis bimaculatus');
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0273')).parentCareReference!.detailZh, /10–15%/);
  assert.equal(buildSpeciesWaterMaintenancePlan(species('sp_0263')).parentCareReference!.evidence, 'group_reference_only');
  assert.deepEqual(plans.filter(p => p.identityHeld && !p.parentCareReference).map(p => p.speciesId).sort(), []);
});

test('final nine care additions preserve four unresolved identities and all existing safety limits', () => {
  const added = ["sp_0127","sp_0182","sp_0055","sp_0243","sp_0056","sp_0359","sp_0373"];
  const plans = fishData.filter(f => ['灯科鱼','鱼类','鲶鱼/异型','慈鲷/斗鱼'].includes(f.category)).map(buildSpeciesWaterMaintenancePlan);
  assert.equal(plans.filter(p => p.specialTip).length, 202);
  assert.equal(plans.filter(p => p.parentCareReference).length, 89);
  assert.equal(plans.filter(p => p.identityHeld).length, 89);
  assert.equal(plans.filter(p => p.specialTip || p.parentCareReference).length, 291);
  for (const id of added) {
    const f = species(id), p = buildSpeciesWaterMaintenancePlan(f), ref = p.parentCareReference!;
    assert.equal(p.identityHeld,true,id);
    assert.equal(p.specialTip,null,id);
    assert.ok(p.conditions.every(c=>c.display===null),id);
    assert.equal(ref.evidence,'group_reference_only',id);
    assert.equal(ref.compatibilityEligible,false,id);
    assert.equal(ref.parentId,null,id);
    assert.match(ref.sourceUrl,/^https:\/\//);
    assert.equal(buildSpeciesWaterMaintenancePlan({...f,scientificName:f.scientificName+' wrong'}).parentCareReference,null,id);
    assert.equal(buildSpeciesWaterMaintenancePlan({...f,waterType:'saltwater'}).parentCareReference,null,id);
  }
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0127')).parentCareReference!.detailZh,/30–50%/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0182')).parentCareReference!.detailZh,/木屑/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0359')).parentCareReference!.detailZh,/Knodus borki/);
  assert.deepEqual(plans.filter(p=>!p.specialTip&&!p.parentCareReference).map(p=>p.speciesId).sort(),[]);
});

test('quality batch adds differentiated routines for three species and four livebearer records', () => {
  const cases = [['sp_0019','硝酸盐积累'],['sp_0432','野生个体'],['sp_0467','静水或缓流'],['sp_0143','长鳍孔雀鱼'],['sp_0144','长鳍孔雀鱼'],['sp_0436','长鳍孔雀鱼'],['sp_0437','长鳍孔雀鱼']] as const;
  for (const [id, phrase] of cases) {
    const p = buildSpeciesWaterMaintenancePlan(species(id));
    const routine = p.steps.find(s=>s.key==='routine')!;
    assert.ok(p.specialTip,id);
    assert.ok(routine.detailZh.includes(phrase),id);
    assert.match(routine.detailZh,/每周/);
    assert.match(routine.detailZh,/过滤/);
    assert.equal(p.identityHeld,false,id);
  }
});

test('quality batch strengthens 28 common fish records with differentiated linked routines', () => {
  const cases = [{"ids":["sp_0063","sp_0149","sp_0150","sp_0349","sp_0350","sp_0351","sp_0386","sp_0387"],"needle":"固体排泄物","url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-coldwater-fish/how-to-look-after-fancy-goldfish/"},{"ids":["sp_0258","sp_0261","sp_0262","sp_0389","sp_0391","sp_0259","sp_0260","sp_0390"],"needle":"气动海绵过滤","url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-siamese-fighting-fish-bettas/"},{"ids":["sp_0240","sp_0272","sp_0446","sp_0388"],"needle":"垂直游动空间","url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-american-cichlids/"},{"ids":["sp_0011","sp_0438"],"needle":"月光鱼／剑尾鱼类群参考","url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-platies-and-swordtails/"},{"ids":["sp_0012"],"needle":"樱桃灯本种补充","url":"https://www.seriouslyfish.com/species/puntius-titteya"},{"ids":["sp_0013"],"needle":"小精灵属群养护补充","url":"https://www.aquariumcoop.com/blogs/aquarium/otocinclus-catfish"},{"ids":["sp_0431","sp_0155"],"needle":"红绿灯本种／长鳍原种参考","url":"https://www.seriouslyfish.com/species/paracheirodon-innesi"},{"ids":["sp_0433"],"needle":"红鼻剪刀本种补充","url":"https://www.seriouslyfish.com/species/petitella-rhodostoma/"},{"ids":["sp_0447"],"needle":"七彩鱼类群参考","url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-discus/"}];
  const ids = cases.flatMap(c=>c.ids);
  assert.equal(new Set(ids).size,28);
  for (const c of cases) for (const id of c.ids) {
    const f=species(id), p=buildSpeciesWaterMaintenancePlan(f);
    const routine=p.steps.find(s=>s.key==='routine')!;
    assert.equal(p.identityHeld,false,id);
    assert.ok(p.specialTip,id);
    assert.ok(routine.detailZh.includes(c.needle),id);
    assert.match(routine.detailZh,/每日|每天/,id);
    assert.match(routine.detailZh,/每周/,id);
    assert.match(routine.detailZh,/过滤/,id);
    assert.match(routine.detailZh,/换水/,id);
    assert.match(routine.detailEn,/daily/i,id);
    assert.match(routine.detailEn,/weekly/i,id);
    const links=[p.specialTip.sourceUrl,...p.sources.map(s=>s.url)].map(u=>u.replace(/\/$/,''));
    assert.ok(links.includes(c.url.replace(/\/$/,'')),id);
    assert.equal(p.steps.length,4,id);
    assert.equal(p.parentCareReference,null,id);
    const invalid=buildSpeciesWaterMaintenancePlan({...f,scientificName:'Unmatched taxon'});
    assert.ok(!invalid.steps.find(s=>s.key==='routine')!.detailZh.includes(c.needle),id);
  }
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0447')).steps.find(s=>s.key==='routine')!.detailZh,/50%/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0013')).steps.find(s=>s.key==='routine')!.detailZh,/腹部凹陷/);
});

test('second quality batch improves 30 existing records without changing identity or mixing eligibility', () => {
  const cases = [{"ids":["sp_0014","sp_0232"],"url":"https://www.seriouslyfish.com/species/osteogaster-aenea","needle":"咖啡鼠本种／白金品系原种补充"},{"ids":["sp_0052","sp_0053"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-freshwater-catfish/","needle":"小型鼠鱼类群补充"},{"ids":["sp_0443","sp_0231"],"url":"https://www.seriouslyfish.com/species/hoplisoma-panda/","needle":"熊猫鼠本种／白子原种补充"},{"ids":["sp_0121","sp_0257","sp_0376"],"url":"https://aquainfo.nl/en/article/peckoltia-compta-l134/","needle":"L134本种／改良品系原种补充"},{"ids":["sp_0122"],"url":"https://www.scotcat.com/loricariidae/panaque_nigrolineatus.htm","needle":"L190本种补充"},{"ids":["sp_0123"],"url":"https://www.scotcat.com/loricariidae/pterygoplichthys_gibbiceps.htm","needle":"L165本种补充"},{"ids":["sp_0202"],"url":"https://www.scotcat.com/factsheets/scobiancistrus_aureatus.htm","needle":"L014本种补充"},{"ids":["sp_0040"],"url":"https://lotixnature.org/zh/species/cobitis-sinensis","needle":"中华花鳅本种来源参考"},{"ids":["sp_0010","sp_0207"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-tetras-and-pencilfish/","needle":"黑裙鱼及白金原种类群参考"},{"ids":["sp_0362","sp_0212","sp_0339"],"url":"https://www.seriouslyfish.com/species/hemigrammus-rodwayi/","needle":"黄金灯本种／原种补充"},{"ids":["sp_0141"],"url":"https://www.seriouslyfish.com/species/hyphessobrycon-pulchripinnis","needle":"甜心柠檬灯原种参考补充"},{"ids":["sp_0450","sp_0372","sp_0416"],"url":"https://www.seriouslyfish.com/species/andinoacara-pulcher/","needle":"蓝宝石鱼本种／球形原种补充"},{"ids":["sp_0451","sp_0374"],"url":"https://www.seriouslyfish.com/species/astronotus-ocellatus","needle":"地图鱼本种／球形原种补充"},{"ids":["sp_0021"],"url":"https://www.seriouslyfish.com/species/amatitlania-nigrofasciata/","needle":"迷你鹦鹉候选原种参考补充"},{"ids":["sp_0156","sp_0445","sp_0179","sp_0268"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-gouramis-and-paradise-fish/","needle":"蓝曼龙／球形曼龙类群参考补充"},{"ids":["sp_0126"],"url":"https://www.seriouslyfish.com/species/chromobotia-macracanthus","needle":"三间鼠本种补充"}];
  const ids = cases.flatMap(c => c.ids);
  assert.equal(ids.length,30);
  assert.equal(new Set(ids).size,30);
  const catalog=fishData.filter(f=>['灯科鱼','鱼类','鲶鱼/异型','慈鲷/斗鱼'].includes(f.category));
  const plans=catalog.map(buildSpeciesWaterMaintenancePlan);
  assert.equal(plans.filter(p=>p.specialTip||p.parentCareReference).length,291);
  assert.equal(plans.filter(p=>p.identityHeld).length,89);
  for(const c of cases) for(const id of c.ids) {
    const f=species(id), p=buildSpeciesWaterMaintenancePlan(f), routine=p.steps.find(s=>s.key==='routine')!;
    assert.ok(p.specialTip||p.parentCareReference,id);
    assert.ok(routine.detailZh.includes(c.needle),id);
    assert.match(routine.detailZh,/每天|每日/,id);
    assert.match(routine.detailZh,/每周/,id);
    assert.match(routine.detailEn,/daily/i,id);
    assert.match(routine.detailEn,/weekly/i,id);
    const links=[p.specialTip?.sourceUrl,p.parentCareReference?.sourceUrl,...p.sources.map(s=>s.url)].filter((u):u is string=>!!u).map(u=>u.replace(/\/$/,''));
    assert.ok(links.includes(c.url.replace(/\/$/,'')),id);
    if(p.identityHeld){
      assert.equal(p.specialTip,null,id);
      assert.ok(p.conditions.every(x=>x.display===null),id);
      assert.equal(p.parentCareReference?.compatibilityEligible,false,id);
      assert.match(routine.detailZh,/仅参考/);
    }
    const invalid=buildSpeciesWaterMaintenancePlan({...f,scientificName:'Unmatched taxon'});
    assert.ok(!invalid.steps.find(s=>s.key==='routine')!.detailZh.includes(c.needle),id);
    const marine=buildSpeciesWaterMaintenancePlan({...f,waterType:'saltwater'});
    assert.ok(!marine.steps.find(s=>s.key==='routine')!.detailZh.includes(c.needle),id);
  }
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0122')).steps.find(s=>s.key==='routine')!.detailZh,/每小时6倍/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0451')).steps.find(s=>s.key==='routine')!.detailZh,/30–50%/);
});

test('third quality batch strengthens 30 records with explicit routines and identity-safe references', () => {
  const cases = [{"ids":["sp_0124","sp_0159","sp_0392"],"url":"https://www.aquariumcoop.com/blogs/aquarium/pleco-care-guide","needle":"家养胡子商品群补充"},{"ids":["sp_0160","sp_0230","sp_0280","sp_0281","sp_0418"],"url":"https://www.aquariumcoop.com/blogs/aquarium/pleco-care-guide","needle":"家养长鳍胡子商品群补充"},{"ids":["sp_0228","sp_0256"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-tetras-and-pencilfish/","needle":"黑裙／红裙改良品系原种类群补充"},{"ids":["sp_0227","sp_0288","sp_0421"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-tetras-and-pencilfish/","needle":"长鳍裙鱼原种类群补充"},{"ids":["sp_0263","sp_0264","sp_0449"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-african-malawi-cichlids/","needle":"马拉维慈鲷类群补充"},{"ids":["sp_0435","sp_0152","sp_0289","sp_0290","sp_0363"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-danios-and-white-cloud-mountain-minnows/","needle":"斑马鱼本种／荧光品系原种类群补充"},{"ids":["sp_0419"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-danios-and-white-cloud-mountain-minnows/","needle":"长鳍斑马鱼原种类群补充"},{"ids":["sp_0434"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-danios-and-white-cloud-mountain-minnows/","needle":"白云金丝本种类群补充"},{"ids":["sp_0448","sp_0016","sp_0146","sp_0157","sp_0219","sp_0220","sp_0417"],"url":"https://www.seriouslyfish.com/species/mikrogeophagus-ramirezi","needle":"荷兰凤凰本种／原种参考"}];
  const ids = cases.flatMap(c => c.ids);
  assert.equal(ids.length,30);
  assert.equal(new Set(ids).size,30);
  const plans=fishData.filter(f=>['灯科鱼','鱼类','鲶鱼/异型','慈鲷/斗鱼'].includes(f.category)).map(buildSpeciesWaterMaintenancePlan);
  assert.equal(plans.filter(p=>p.specialTip||p.parentCareReference).length,291);
  assert.equal(plans.filter(p=>p.identityHeld).length,89);
  for(const c of cases) for(const id of c.ids){
    const f=species(id), p=buildSpeciesWaterMaintenancePlan(f), step=p.steps.find(s=>s.key==='routine')!;
    assert.ok(p.specialTip||p.parentCareReference,id);
    assert.ok(step.detailZh.includes(c.needle),id);
    assert.match(step.detailZh,/每日|每天/,id);
    assert.match(step.detailZh,/每周/,id);
    assert.match(step.detailZh,/过滤/,id);
    assert.match(step.detailZh,/换水/,id);
    assert.match(step.detailEn,/daily/i,id);
    assert.match(step.detailEn,/weekly/i,id);
    const links=[p.specialTip?.sourceUrl,p.parentCareReference?.sourceUrl,...p.sources.map(s=>s.url)].filter((u):u is string=>!!u).map(u=>u.replace(/\/$/,''));
    assert.ok(links.includes(c.url.replace(/\/$/,'')),id);
    if(p.identityHeld){
      assert.equal(p.specialTip,null,id);
      assert.equal(p.parentCareReference?.compatibilityEligible,false,id);
      assert.ok(p.conditions.every(x=>x.display===null),id);
      assert.match(step.detailZh,/仅参考/);
    }
    assert.ok(!buildSpeciesWaterMaintenancePlan({...f,scientificName:'Unmatched taxon'}).steps.find(s=>s.key==='routine')!.detailZh.includes(c.needle),id);
    assert.ok(!buildSpeciesWaterMaintenancePlan({...f,waterType:'saltwater'}).steps.find(s=>s.key==='routine')!.detailZh.includes(c.needle),id);
  }
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0417')).steps.find(s=>s.key==='routine')!.detailZh,/未规定统一周期/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0418')).steps.find(s=>s.key==='routine')!.detailZh,/关灯后/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0434')).steps.find(s=>s.key==='routine')!.detailZh,/不骤然加冰/);
});

test('fourth quality batch strengthens 30 distinct records with equipment, load and retesting guidance', () => {
  const cases = [{"ids":["sp_0151","sp_0174","sp_0294","sp_0394"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-tetras-and-pencilfish/","needle":"裙鱼改良品系维护"},{"ids":["sp_0341","sp_0393"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-tetras-and-pencilfish/","needle":"长鳍裙鱼维护"},{"ids":["sp_0291","sp_0364"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-danios-and-white-cloud-mountain-minnows/","needle":"荧光斑马鱼原种类群维护"},{"ids":["sp_0171","sp_0426"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-danios-and-white-cloud-mountain-minnows/","needle":"白云金丝改良品系原种类群维护"},{"ids":["sp_0172","sp_0361"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-danios-and-white-cloud-mountain-minnows/","needle":"长鳍白云金丝原种类群维护"},{"ids":["sp_0468"],"url":"https://www.seriouslyfish.com/species/trigonostigma-heteromorpha","needle":"金三角灯本种维护"},{"ids":["sp_0145","sp_0170","sp_0244","sp_0245","sp_0246"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-guppies-and-mollies/","needle":"孔雀鱼改良品系原种类群维护"},{"ids":["sp_0142","sp_0292","sp_0293"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-guppies-and-mollies/","needle":"球形玛丽原种类群维护"},{"ids":["sp_0237"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-guppies-and-mollies/","needle":"高鳍玛丽原种类群维护"},{"ids":["sp_0158","sp_0415"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-platies-and-swordtails/","needle":"剑尾鱼改良品系原种类群维护"},{"ids":["sp_0108"],"url":"https://www.seriouslyfish.com/species/channa-bleheri","needle":"彩虹雷龙本种维护"},{"ids":["sp_0109"],"url":"https://www.seriouslyfish.com/species/channa-aurantimaculata","needle":"眼镜蛇雷龙本种维护"},{"ids":["sp_0103"],"url":"https://www.seriouslyfish.com/species/scleropages-formosus/","needle":"亚洲金龙本种参考"},{"ids":["sp_0117"],"url":"https://www.petmd.com/fish/arowana-care-sheet","needle":"银龙鱼类群养护补充"},{"ids":["sp_0039"],"url":"https://www.loaches.com/species-index/pseudogastromyzon-fangi","needle":"方氏拟腹吸鳅本种维护"},{"ids":["sp_0125"],"url":"https://www.seriouslyfish.com/species/hypancistrus-inspector","needle":"L102雪球异型本种维护"}];
  const ids = cases.flatMap(c=>c.ids);
  assert.equal(ids.length,30);
  assert.equal(new Set(ids).size,30);
  const plans=fishData.filter(f=>['灯科鱼','鱼类','鲶鱼/异型','慈鲷/斗鱼'].includes(f.category)).map(buildSpeciesWaterMaintenancePlan);
  assert.equal(plans.filter(p=>p.specialTip||p.parentCareReference).length,291);
  assert.equal(plans.filter(p=>p.identityHeld).length,89);
  for(const c of cases) for(const id of c.ids){
    const f=species(id), p=buildSpeciesWaterMaintenancePlan(f), step=p.steps.find(s=>s.key==='routine')!;
    assert.ok(p.specialTip||p.parentCareReference,id);
    assert.ok(step.detailZh.includes(c.needle),id);
    assert.match(step.detailZh,/每日|每天/,id);
    assert.match(step.detailZh,/每周/,id);
    assert.match(step.detailZh,/过滤/,id);
    assert.match(step.detailZh,/换水/,id);
    assert.match(step.detailZh,/复测/,id);
    assert.match(step.detailEn,/daily/i,id);
    assert.match(step.detailEn,/weekly/i,id);
    assert.match(step.detailEn,/retest/i,id);
    const links=[p.specialTip?.sourceUrl,p.parentCareReference?.sourceUrl,...p.sources.map(s=>s.url)].filter((u):u is string=>!!u).map(u=>u.replace(/\/$/,''));
    assert.ok(links.includes(c.url.replace(/\/$/,'')),id);
    if(p.identityHeld){
      assert.equal(p.specialTip,null,id);
      assert.equal(p.parentCareReference?.compatibilityEligible,false,id);
      assert.ok(p.conditions.every(x=>x.display===null),id);
      assert.match(step.detailZh,/仅参考/);
    }
    assert.ok(!buildSpeciesWaterMaintenancePlan({...f,scientificName:'Unmatched taxon'}).steps.find(s=>s.key==='routine')!.detailZh.includes(c.needle),id);
    assert.ok(!buildSpeciesWaterMaintenancePlan({...f,waterType:'saltwater'}).steps.find(s=>s.key==='routine')!.detailZh.includes(c.needle),id);
  }
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0103')).steps.find(s=>s.key==='routine')!.detailZh,/30–50%/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0108')).steps.find(s=>s.key==='routine')!.detailZh,/季节性/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0125')).steps.find(s=>s.key==='routine')!.detailZh,/30–50%/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0039')).steps.find(s=>s.key==='routine')!.detailZh,/生物膜/);
});

test('fifth quality batch adds 30 distinct records with separately sourced outage recovery', () => {
  const cases=[{"ids":["sp_0049","sp_0223"],"url":"https://www.seriouslyfish.com/species/channa-asiatica","needle":"珍珠赤雷龙及白子原种维护"},{"ids":["sp_0050"],"url":"https://www.seriouslyfish.com/species/channa-barca","needle":"巴卡雷龙本种维护"},{"ids":["sp_0197","sp_0411"],"url":"https://www.seriouslyfish.com/species/channa-stewartii","needle":"蓝宝石雷龙本种／选育型原种维护"},{"ids":["sp_0198"],"url":"https://www.seriouslyfish.com/species/channa-diplogramma","needle":"红宝石雷龙本种维护"},{"ids":["sp_0224"],"url":"https://www.seriouslyfish.com/species/channa-argus","needle":"白金雷龙原种维护"},{"ids":["sp_0216","sp_0285"],"url":"https://www.seriouslyfish.com/species/channa-aurantimaculata","needle":"黄金眼镜蛇雷龙原种维护"},{"ids":["sp_0286","sp_0412"],"url":"https://www.seriouslyfish.com/species/channa-andrao/","needle":"幻彩雷龙原种维护"},{"ids":["sp_0104","sp_0116","sp_0242","sp_0283","sp_0284","sp_0407","sp_0408"],"url":"https://www.seriouslyfish.com/species/scleropages-formosus/","needle":"亚洲龙鱼本种／品系原种维护"},{"ids":["sp_0118"],"url":"https://tropicalfishandaquariums.com/arowana/black-arowana/","needle":"黑龙鱼本种维护"},{"ids":["sp_0105"],"url":"https://www.seriouslyfish.com/species/polypterus-ornatipinnis","needle":"大花恐龙鱼本种维护"},{"ids":["sp_0201"],"url":"https://www.scotcat.com/loricariidae/leporacanthicus_sp_l240.htm","needle":"L240黑白双星异型编号养护"},{"ids":["sp_0282"],"url":"https://www.faunatropica.eu/animals/fish/loricariidae/parancistrus-aurantiacus/","needle":"黄金达摩异型原种维护"},{"ids":["sp_0154","sp_0167","sp_0204","sp_0225","sp_0226","sp_0287"],"url":"https://www.seriouslyfish.com/species/petitella-bleheri/","needle":"红鼻灯改良品系原种维护"},{"ids":["sp_0045"],"url":"https://www.seriouslyfish.com/species/sewellia-lineolata","needle":"越南爬岩鳅本种维护"},{"ids":["sp_0128"],"url":"https://www.seriouslyfish.com/species/beaufortia-kweichowensis/","needle":"中国爬岩鳅本种维护"}];
  const ids=cases.flatMap(c=>c.ids);
  assert.equal(ids.length,30);
  assert.equal(new Set(ids).size,30);
  const plans=fishData.filter(f=>['灯科鱼','鱼类','鲶鱼/异型','慈鲷/斗鱼'].includes(f.category)).map(buildSpeciesWaterMaintenancePlan);
  assert.equal(plans.filter(p=>p.specialTip||p.parentCareReference).length,291);
  assert.equal(plans.filter(p=>p.identityHeld).length,89);
  for(const c of cases) for(const id of c.ids){
    const f=species(id), p=buildSpeciesWaterMaintenancePlan(f), step=p.steps.find(s=>s.key==='routine')!, response=p.steps.find(s=>s.key==='response')!;
    assert.ok(p.specialTip||p.parentCareReference,id);
    assert.ok(step.detailZh.includes(c.needle),id);
    for(const pattern of [/每日|每天/,/每周/,/过滤/,/换水/,/复测/]) assert.match(step.detailZh,pattern,id);
    for(const pattern of [/daily/i,/weekly/i,/retest/i]) assert.match(step.detailEn,pattern,id);
    for(const pattern of [/停电／过滤故障/,/电池气泵/,/滞水/,/至少每日检测/,/逐步恢复成鱼投喂/]) assert.match(response.detailZh,pattern,id);
    assert.match(response.detailEn,/Power outage\/filter failure/);
    const links=[p.specialTip?.sourceUrl,p.parentCareReference?.sourceUrl,...p.sources.map(s=>s.url)].filter((u):u is string=>!!u).map(u=>u.replace(/\/$/,''));
    assert.ok(links.includes(c.url.replace(/\/$/,'')),id);
    assert.ok(links.includes('https://www.aquariumcoop.com/blogs/aquarium/power-outage'),id);
    if(p.identityHeld){assert.equal(p.specialTip,null,id);assert.equal(p.parentCareReference?.compatibilityEligible,false,id);assert.ok(p.conditions.every(x=>x.display===null),id);assert.match(step.detailZh,/仅参考/);}
    for(const altered of [{...f,scientificName:'Unmatched taxon'},{...f,waterType:'saltwater' as const}]){
      const invalid=buildSpeciesWaterMaintenancePlan(altered);
      assert.ok(!invalid.steps.find(s=>s.key==='routine')!.detailZh.includes(c.needle),id);
      assert.ok(!invalid.steps.find(s=>s.key==='response')!.detailZh.includes('停电／过滤故障'),id);
    }
  }
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0045')).steps.find(s=>s.key==='routine')!.detailZh,/15–20倍/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0128')).steps.find(s=>s.key==='routine')!.detailZh,/10–15倍/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0050')).steps.find(s=>s.key==='routine')!.detailZh,/不建议普通家庭缸/);
});

test('sixth quality batch improves 30 existing records with load, substrate and recovery checks', () => {
  const cases=[{"ids":["sp_0055","sp_0243"],"url":"https://www.aquariumcoop.com/blogs/aquarium/blood-parrot-cichlid","needle":"血鹦鹉商品群维护"},{"ids":["sp_0056"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-american-cichlids/","needle":"菠萝鱼美洲慈鲷类群维护"},{"ids":["sp_0265"],"url":"https://www.seriouslyfish.com/species/nimbochromis-livingstonii","needle":"血中红慈鲷原种维护"},{"ids":["sp_0409","sp_0410"],"url":"https://www.seriouslyfish.com/species/potamotrygon-leopoldi","needle":"黑白魟原种维护"},{"ids":["sp_0057","sp_0266"],"url":"https://www.seriouslyfish.com/species/altolamprologus-calvus/","needle":"珍珠虎本种／黄金品系原种维护"},{"ids":["sp_0058"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-african-lake-cichlids/","needle":"九间贝类群维护"},{"ids":["sp_0018"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-african-malawi-cichlids/","needle":"蓝王子马拉维岩栖类群维护"},{"ids":["sp_0037"],"url":"https://lotixnature.org/en/species/acheilognathus-macropterus","needle":"大鳍鱊本种维护"},{"ids":["sp_0038","sp_0130"],"url":"https://lotixnature.org/zh/species/opsariichthys-bidens","needle":"马口鱼本种维护"},{"ids":["sp_0041"],"url":"https://www.seriouslyfish.com/species/abbottina-rivularis","needle":"棒花鱼本种维护"},{"ids":["sp_0042"],"url":"https://fishkeep.ing/species/pseudorasbora-parva/","needle":"麦穗鱼本种维护"},{"ids":["sp_0046"],"url":"https://aquarium-dictionary.com/creature/ad-chinensis/","needle":"中华细鲫本种参考维护"},{"ids":["sp_0051"],"url":"https://lotixnature.org/en/species/acrossocheilus-fasciatus","needle":"光唇鱼本种维护"},{"ids":["sp_0129"],"url":"https://aquario.me/fish/common-zacco","needle":"宽鳍鱲本种参考维护"},{"ids":["sp_0475"],"url":"https://tankbud.com/species/rosy-bitterling","needle":"高体鳑鲏本种参考维护"},{"ids":["sp_0048","sp_0131"],"url":"https://www.seriouslyfish.com/species/mastacembelus-armatus","needle":"刺鳅本种维护"},{"ids":["sp_0047"],"url":"https://www.einrichtungsbeispiele.de/zierfische/asien-australien/tachysurus-fulvidraco-slnk.html","needle":"黄颡鱼本种维护"},{"ids":["sp_0026"],"url":"https://www.aqualog.space/care/common-pleco","needle":"清道夫目录养护参考"},{"ids":["sp_0182"],"url":"https://www.fishkeeper.co.uk/fish/freshwater/catfish/brokenline-royal-plec-l191","needle":"L191蓝眼异型编号维护"},{"ids":["sp_0127"],"url":"https://www.seriouslyfish.com/species/botia-almorhae","needle":"巴基斯坦鼠商品群维护"},{"ids":["sp_0060","sp_0136"],"url":"https://www.seriouslyfish.com/species/sphaerichthys-osphromenoides/","needle":"巧克力曼龙本种维护"},{"ids":["sp_0181"],"url":"https://www.seriouslyfish.com/species/gnathonemus-petersii","needle":"象鼻鱼本种维护"},{"ids":["sp_0106"],"url":"https://www.seriouslyfish.com/species/erpetoichthys-calabaricus","needle":"草绳恐龙鱼本种维护"},{"ids":["sp_0139"],"url":"https://www.seriouslyfish.com/species/piaractus-brachypomus/","needle":"淡水白鲳本种维护"}];
  const ids=cases.flatMap(c=>c.ids);
  assert.equal(ids.length,30);
  assert.equal(new Set(ids).size,30);
  const plans=fishData.filter(f=>['灯科鱼','鱼类','鲶鱼/异型','慈鲷/斗鱼'].includes(f.category)).map(buildSpeciesWaterMaintenancePlan);
  assert.equal(plans.filter(p=>p.specialTip||p.parentCareReference).length,291);
  assert.equal(plans.filter(p=>p.identityHeld).length,89);
  for(const c of cases) for(const id of c.ids){
    const f=species(id),p=buildSpeciesWaterMaintenancePlan(f),routine=p.steps.find(s=>s.key==='routine')!,response=p.steps.find(s=>s.key==='response')!;
    assert.ok(p.specialTip||p.parentCareReference,id);
    assert.ok(routine.detailZh.includes(c.needle),id);
    for(const re of [/每日|每天/,/每周/,/过滤/,/换水/,/复测/]) assert.match(routine.detailZh,re,id);
    for(const re of [/daily/i,/weekly/i,/retest/i]) assert.match(routine.detailEn,re,id);
    for(const re of [/恢复判断/,/至少每日复测/,/连续检测未检出/,/实际摄食/,/一次正常读数/]) assert.match(response.detailZh,re,id);
    assert.match(response.detailEn,/Repeated undetectable readings/);
    const links=[p.specialTip?.sourceUrl,p.parentCareReference?.sourceUrl,...p.sources.map(s=>s.url)].filter((u):u is string=>!!u).map(u=>u.replace(/\/$/,''));
    assert.ok(links.includes(c.url.replace(/\/$/,'')),id);
    assert.ok(links.includes("https://www.merckvetmanual.com/multimedia/table/a-summary-of-water-quality-tests-and-recommended-use"),id);
    if(p.identityHeld){assert.equal(p.specialTip,null,id);assert.equal(p.parentCareReference?.compatibilityEligible,false,id);assert.ok(p.conditions.every(x=>x.display===null),id);assert.match(routine.detailZh,/仅参考/);}
    for(const altered of [{...f,scientificName:'Unmatched taxon'},{...f,waterType:'saltwater' as const}]){
      const invalid=buildSpeciesWaterMaintenancePlan(altered);
      assert.ok(!invalid.steps.find(s=>s.key==='routine')!.detailZh.includes(c.needle),id);
      assert.ok(!invalid.steps.find(s=>s.key==='response')!.detailZh.includes('恢复判断（通用维护参考）'),id);
    }
  }
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0409')).steps.find(s=>s.key==='routine')!.detailZh,/专业设施/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0058')).steps.find(s=>s.key==='routine')!.detailZh,/占用的贝壳/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0060')).steps.find(s=>s.key==='routine')!.detailZh,/10–15%/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0182')).steps.find(s=>s.key==='routine')!.detailZh,/木屑/);
});

test('seventh quality batch improves 30 records with arrival observation and seasonal routines', () => {
  const cases=[{"ids":["sp_0064","sp_0066","sp_0348"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-coldwater-fish/how-to-look-after-fancy-goldfish/","needle":"头瘤金鱼类群维护"},{"ids":["sp_0065","sp_0180","sp_0068"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-coldwater-fish/how-to-look-after-fancy-goldfish/","needle":"蝶尾、龙睛与水泡金鱼类群维护"},{"ids":["sp_0067","sp_0385"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-coldwater-fish/how-to-look-after-fancy-goldfish/","needle":"观赏型短体及改良金鱼类群维护"},{"ids":["sp_0069","sp_0070","sp_0163"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-coldwater-fish/how-to-look-after-pond-fish/","needle":"锦鲤及长鳍品系池塘类群维护"},{"ids":["sp_0114","sp_0469"],"url":"https://www.seriouslyfish.com/species/hyphessobrycon-amandae","needle":"红莲灯／喷火灯本种维护"},{"ids":["sp_0205","sp_0360","sp_0375","sp_0470"],"url":"https://www.seriouslyfish.com/species/hyphessobrycon-herbertaxelrodi","needle":"黑霓虹灯本种／候选原种维护"},{"ids":["sp_0017","sp_0221"],"url":"https://www.seriouslyfish.com/species/apistogramma-agassizii","needle":"阿卡西短鲷本种／选育型维护"},{"ids":["sp_0273"],"url":"https://www.seriouslyfish.com/species/apistogramma-cacatuoides","needle":"血钻短鲷候选原种维护"},{"ids":["sp_0133","sp_0295"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-rainbowfish/","needle":"大型／长鳍美人鱼类群维护"},{"ids":["sp_0134"],"url":"https://www.seriouslyfish.com/species/iriatherina-werneri","needle":"燕子美人本种维护"},{"ids":["sp_0135"],"url":"https://www.seriouslyfish.com/species/pseudomugil-furcatus","needle":"霓虹燕子本种维护"},{"ids":["sp_0153","sp_0233","sp_0269","sp_0420"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-gouramis-and-paradise-fish/","needle":"球形曼龙／珍珠马甲类群维护"},{"ids":["sp_0267","sp_0444"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-gouramis-and-paradise-fish/","needle":"珍珠马甲本种／红头品系类群维护"}];
  const ids=cases.flatMap(c=>c.ids);
  assert.equal(ids.length,30);
  assert.equal(new Set(ids).size,30);
  const plans=fishData.filter(f=>['灯科鱼','鱼类','鲶鱼/异型','慈鲷/斗鱼'].includes(f.category)).map(buildSpeciesWaterMaintenancePlan);
  assert.equal(plans.filter(p=>p.specialTip||p.parentCareReference).length,291);
  assert.equal(plans.filter(p=>p.identityHeld).length,89);
  for(const c of cases) for(const id of c.ids){
    const f=species(id),p=buildSpeciesWaterMaintenancePlan(f),routine=p.steps.find(s=>s.key==='routine')!;
    assert.ok(p.specialTip||p.parentCareReference,id);
    assert.ok(routine.detailZh.includes(c.needle),id);
    for(const re of [/每日|每天/,/每周/,/过滤/,/换水/,/复测/,/投喂/,/新鱼观察/,/至少30天/,/首周每天/,/首周观察不等同检疫完成/]) assert.match(routine.detailZh,re,id);
    for(const re of [/daily/i,/weekly/i,/retest/i,/at least 30 days/i,/first week/i]) assert.match(routine.detailEn,re,id);
    const links=[p.specialTip?.sourceUrl,p.parentCareReference?.sourceUrl,...p.sources.map(s=>s.url)].filter((u):u is string=>!!u).map(u=>u.replace(/\/$/,''));
    assert.ok(links.includes(c.url.replace(/\/$/,'')),id);
    assert.ok(links.includes("https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquarium-fish/management-of-aquarium-fish"),id);
    assert.ok(links.includes("https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-set-up-and-look-after-a-freshwater-tank-aquarium"),id);
    if(p.identityHeld){assert.equal(p.specialTip,null,id);assert.equal(p.parentCareReference?.compatibilityEligible,false,id);assert.ok(p.conditions.every(x=>x.display===null),id);assert.match(routine.detailZh,/仅参考/);}
    for(const altered of [{...f,scientificName:'Unmatched taxon'},{...f,waterType:'saltwater' as const}]){
      const invalid=buildSpeciesWaterMaintenancePlan(altered);
      assert.ok(!invalid.steps.find(s=>s.key==='routine')!.detailZh.includes(c.needle),id);
      assert.ok(!invalid.steps.find(s=>s.key==='routine')!.detailZh.includes('新鱼观察（通用参考）'),id);
    }
  }
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0163')).steps.find(s=>s.key==='routine')!.detailZh,/低温代谢减慢时减喂/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0068')).steps.find(s=>s.key==='routine')!.detailZh,/突出眼部及水泡/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0134')).steps.find(s=>s.key==='routine')!.detailZh,/抢食/);
});

test('eighth quality batch improves 30 records with feeding competition and maintenance logs', () => {
  const cases=[{"ids":["sp_0175","sp_0176","sp_0177","sp_0178"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-american-cichlids/","needle":"神仙鱼改良品系类群维护"},{"ids":["sp_0241","sp_0247"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-american-cichlids/","needle":"球形神仙鱼原种类群维护"},{"ids":["sp_0229","sp_0441","sp_0442"],"url":"https://www.seriouslyfish.com/species/gyrinocheilus-aymonieri","needle":"金苔鼠／青苔鼠本种及品系维护"},{"ids":["sp_0213","sp_0254","sp_0395"],"url":"https://www.seriouslyfish.com/species/crossocheilus-langei","needle":"黑线飞狐改良品系原种维护"},{"ids":["sp_0161","sp_0203"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-guppies-and-mollies/","needle":"皮球玛丽类群维护"},{"ids":["sp_0168","sp_0169","sp_0209"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-guppies-and-mollies/","needle":"宽鳍玛丽改良品系类群维护"},{"ids":["sp_0236"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-platies-and-swordtails/","needle":"白子红剑原种类群维护"},{"ids":["sp_0210","sp_0413"],"url":"https://dssaquatics.com/resources/species-profiles/kuhli-loach/","needle":"蛇鱼／库利鳅商品群维护"},{"ids":["sp_0458"],"url":"https://www.seriouslyfish.com/species/kryptopterus-vitreolus","needle":"玻璃猫鱼本种维护"},{"ids":["sp_0200","sp_0234"],"url":"https://www.seriouslyfish.com/species/dario-dario/","needle":"喷火麒麟及黄金选育型原种维护"},{"ids":["sp_0199"],"url":"https://www.seriouslyfish.com/species/badis-badis","needle":"珍珠麒麟本种维护"},{"ids":["sp_0206"],"url":"https://www.seriouslyfish.com/species/paracheirodon-innesi","needle":"电光红绿灯候选原种维护"},{"ids":["sp_0218"],"url":"https://www.seriouslyfish.com/species/megalamphodus-erythrostigma","needle":"血心灯本种维护"},{"ids":["sp_0440","sp_0196","sp_0215","sp_0253"],"url":"https://www.seriouslyfish.com/species/dawkinsia-denisonii/","needle":"一眉道人本种／改良品系维护"}];
  const ids=cases.flatMap(c=>c.ids);
  assert.equal(ids.length,30);
  assert.equal(new Set(ids).size,30);
  const plans=fishData.filter(f=>['灯科鱼','鱼类','鲶鱼/异型','慈鲷/斗鱼'].includes(f.category)).map(buildSpeciesWaterMaintenancePlan);
  assert.equal(plans.filter(p=>p.specialTip||p.parentCareReference).length,291);
  assert.equal(plans.filter(p=>p.identityHeld).length,89);
  for(const c of cases) for(const id of c.ids){
    const f=species(id),p=buildSpeciesWaterMaintenancePlan(f),routine=p.steps.find(s=>s.key==='routine')!;
    assert.ok(p.specialTip||p.parentCareReference,id);
    assert.ok(routine.detailZh.includes(c.needle),id);
    for(const re of [/每日|每天/,/每周/,/过滤/,/换水/,/复测/,/长期维护记录/,/幼鱼/,/每月回看趋势/,/清洁前后回水变化/]) assert.match(routine.detailZh,re,id);
    for(const re of [/daily/i,/weekly/i,/retest/i,/Long-term care log/,/monthly/i]) assert.match(routine.detailEn,re,id);
    const links=[p.specialTip?.sourceUrl,p.parentCareReference?.sourceUrl,...p.sources.map(s=>s.url)].filter((u):u is string=>!!u).map(u=>u.replace(/\/$/,''));
    assert.ok(links.includes(c.url.replace(/\/$/,'')),id);
    assert.ok(links.includes("https://www.merckvetmanual.com/multimedia/table/essential-maintenance"),id);
    assert.ok(links.includes("https://www.merckvetmanual.com/all-other-pets/fish/providing-a-home-for-fish"),id);
    if(p.identityHeld){assert.equal(p.specialTip,null,id);assert.equal(p.parentCareReference?.compatibilityEligible,false,id);assert.ok(p.conditions.every(x=>x.display===null),id);assert.match(routine.detailZh,/仅参考/);}
    for(const altered of [{...f,scientificName:'Unmatched taxon'},{...f,waterType:'saltwater' as const}]){
      const invalid=buildSpeciesWaterMaintenancePlan(altered);
      assert.ok(!invalid.steps.find(s=>s.key==='routine')!.detailZh.includes(c.needle),id);
      assert.ok(!invalid.steps.find(s=>s.key==='routine')!.detailZh.includes('长期维护记录（通用操作建议）'),id);
    }
  }
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0441')).steps.find(s=>s.key==='routine')!.detailZh,/成长后领地性/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0200')).steps.find(s=>s.key==='routine')!.detailZh,/不假设一定接受干粮/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0440')).steps.find(s=>s.key==='routine')!.detailZh,/30–50%/);
});

test('final quality batch completes 42 remaining records and freezes 287-record scope', () => {
  const cases=[{"ids":["sp_0015"],"url":"https://www.seriouslyfish.com/species/helostoma-temminckii/","needle":"接吻鱼本种维护"},{"ids":["sp_0043"],"url":"https://www.seriouslyfish.com/species/macropodus-ocellatus","needle":"圆尾斗鱼本种维护"},{"ids":["sp_0044"],"url":"https://www.seriouslyfish.com/species/macropodus-spechti/","needle":"黑叉尾斗鱼本种维护"},{"ids":["sp_0059"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-look-after-gouramis-and-paradise-fish/","needle":"天堂鱼类群维护"},{"ids":["sp_0054","sp_0271","sp_0373"],"url":"https://www.seriouslyfish.com/species/rubricatochromis-bimaculatus/","needle":"红宝石慈鲷本种／候选原种维护"},{"ids":["sp_0061","sp_0137"],"url":"https://www.seriouslyfish.com/species/semaprochilodus-insignis","needle":"飞凤鱼本种维护"},{"ids":["sp_0107"],"url":"https://www.seriouslyfish.com/species/semaprochilodus-taeniurus","needle":"国旗飞凤本种维护"},{"ids":["sp_0062"],"url":"https://dssaquatics.com/resources/species-profiles/moenkhausia-sanctaefilomenae/","needle":"红眼灯本种维护"},{"ids":["sp_0111"],"url":"https://www.seriouslyfish.com/species/sawbwa-resplendens","needle":"亚洲红鼻本种维护"},{"ids":["sp_0112"],"url":"https://www.fishkeeper.co.uk/fish/freshwater/killifish/lampeye","needle":"蓝眼灯本种维护"},{"ids":["sp_0113"],"url":"https://dssaquatics.com/resources/species-profiles/epiplatys-annulatus/","needle":"斑节鳉本种维护"},{"ids":["sp_0115"],"url":"https://www.aquariumdb.com/fish/amapa-tetra/","needle":"琥珀灯本种参考维护"},{"ids":["sp_0119"],"url":"https://www.seriouslyfish.com/species/pantodon-buchholzi","needle":"古代蝴蝶鱼本种维护"},{"ids":["sp_0120"],"url":"https://www.seriouslyfish.com/species/gymnotus-carapo/","needle":"圭亚那裸背电鳗本种维护"},{"ids":["sp_0132"],"url":"https://www.seriouslyfish.com/species/chanda-ranga","needle":"玻璃拉拉本种维护"},{"ids":["sp_0138"],"url":"https://www.seriouslyfish.com/species/leporinus-fasciatus","needle":"黑带好汉本种维护"},{"ids":["sp_0140"],"url":"https://www.seriouslyfish.com/species/serrasalmus-rhombeus/","needle":"黑斑水虎本种维护"},{"ids":["sp_0147","sp_0148","sp_0222"],"url":"https://www.seriouslyfish.com/species/amatitlania-nigrofasciata","needle":"迷你鹦鹉候选原种维护"},{"ids":["sp_0162"],"url":"https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-coldwater-fish/how-to-look-after-goldfish-in-an-aquarium-fishtank/","needle":"红草鱼金鱼类群维护"},{"ids":["sp_0173"],"url":"https://www.seriouslyfish.com/species/salminus-brasiliensis/","needle":"黄金河虎原种维护"},{"ids":["sp_0208","sp_0340"],"url":"https://www.seriouslyfish.com/species/aphyocharax-anisitsi","needle":"球形红十字原种维护"},{"ids":["sp_0211"],"url":"https://www.seriouslyfish.com/species/thorichthys-meeki","needle":"大点火口候选原种维护"},{"ids":["sp_0214","sp_0338"],"url":"https://www.seriouslyfish.com/species/pelvicachromis-pulcher","needle":"白金西非凤凰原种维护"},{"ids":["sp_0235"],"url":"https://dssaquatics.com/resources/species-profiles/nematobrycon-palmeri/","needle":"白金黑帝王灯原种维护"},{"ids":["sp_0248"],"url":"https://www.seriouslyfish.com/species/osphronemus-goramy","needle":"黄金战舰原种维护"},{"ids":["sp_0252"],"url":"https://dssaquatics.com/resources/species-profiles/synodontis-nigriventris/","needle":"白金反游猫原种维护"},{"ids":["sp_0255"],"url":"https://www.seriouslyfish.com/species/megalamphodus-sweglesi","needle":"大帆红衣梦幻旗原种维护"},{"ids":["sp_0358"],"url":"https://www.seriouslyfish.com/species/prionobrama-filigera","needle":"红尾玻璃灯原种维护"},{"ids":["sp_0359"],"url":"https://dssaquatics.com/resources/species-profiles/boehlkea-fredcochui/","needle":"红眼蓝钻灯贸易群维护"},{"ids":["sp_0439"],"url":"https://www.seriouslyfish.com/species/puntigrus-tetrazona/","needle":"虎皮鱼本种维护"},{"ids":["sp_0471"],"url":"https://www.seriouslyfish.com/species/makunaima-pittieri/","needle":"钻石灯本种参考维护"},{"ids":["sp_0472"],"url":"https://dssaquatics.com/resources/species-profiles/thayeria-boehlkei/","needle":"企鹅灯本种维护"},{"ids":["sp_0473"],"url":"https://www.seriouslyfish.com/species/nannostomus-beckfordi","needle":"红肚铅笔鱼本种维护"},{"ids":["sp_0474"],"url":"https://www.seriouslyfish.com/species/oryzias-latipes/","needle":"观背青鳉原种维护"},{"ids":["sp_0020"],"url":"https://www.seriouslyfish.com/species/phenacogrammus-interruptus","needle":"刚果美人本种维护"}];  const ids=cases.flatMap(c=>c.ids);
  assert.equal(ids.length,42);
  assert.equal(new Set(ids).size,42);
  const plans=fishData.filter(f=>['灯科鱼','鱼类','鲶鱼/异型','慈鲷/斗鱼'].includes(f.category)).map(buildSpeciesWaterMaintenancePlan);
  assert.equal(plans.length,291);
  assert.equal(plans.filter(p=>p.specialTip||p.parentCareReference).length,291);
  assert.equal(plans.filter(p=>p.identityHeld).length,89);
  for(const c of cases) for(const id of c.ids){
    const f=species(id),p=buildSpeciesWaterMaintenancePlan(f),routine=p.steps.find(s=>s.key==='routine')!;
    assert.ok(p.specialTip||p.parentCareReference,id);
    assert.ok(routine.detailZh.includes(c.needle),id);
    for(const re of [/每日|每天/,/每周/,/过滤/,/换水/,/复测/]) assert.match(routine.detailZh,re,id);
    for(const re of [/daily/i,/weekly/i,/retest/i]) assert.match(routine.detailEn,re,id);
    const links=[p.specialTip?.sourceUrl,p.parentCareReference?.sourceUrl,...p.sources.map(s=>s.url)].filter((u):u is string=>!!u).map(u=>u.replace(/\/$/,''));
    assert.ok(links.includes(c.url.replace(/\/$/,'')),id);
    if(p.identityHeld){assert.equal(p.specialTip,null,id);assert.equal(p.parentCareReference?.compatibilityEligible,false,id);assert.ok(p.conditions.every(x=>x.display===null),id);}
    assert.ok(!buildSpeciesWaterMaintenancePlan({...f,scientificName:'Unmatched taxon'}).steps.find(s=>s.key==='routine')!.detailZh.includes(c.needle),id);
    assert.ok(!buildSpeciesWaterMaintenancePlan({...f,waterType:'saltwater'}).steps.find(s=>s.key==='routine')!.detailZh.includes(c.needle),id);
  }
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0173')).steps.find(s=>s.key==='routine')!.detailZh,/不建议普通家庭缸/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0473')).steps.find(s=>s.key==='routine')!.detailZh,/夜间自然条纹/);
  assert.match(buildSpeciesWaterMaintenancePlan(species('sp_0132')).steps.find(s=>s.key==='routine')!.detailZh,/不因商品名自行加盐/);
});
test('all 89 held fish keep exact targets blocked; 85 render all 255 context values and four have group care',()=>{
 const plans=fishData.filter(f=>['灯科鱼','鱼类','鲶鱼/异型','慈鲷/斗鱼'].includes(f.category)).map(buildSpeciesWaterMaintenancePlan);
 const held=plans.filter(p=>p.identityHeld);assert.equal(held.length,89);assert.ok(held.every(p=>p.conditions.every(c=>c.display===null)&&p.parentCareReference?.compatibilityEligible===false));
 const contexts=held.filter(p=>p.conditions.every(c=>c.contextDisplay&&c.url));assert.equal(contexts.length,85);assert.equal(contexts.flatMap(p=>p.conditions).length,255);
 for(const isEn of [false,true]){let total=0;for(const p of held){const html=renderToStaticMarkup(createElement(SpeciesWaterMaintenanceGuide,{fish:species(p.speciesId),isEn}));assert.match(html,/data-species-water-identity-warning/);assert.match(html,/data-species-water-parent-evidence/);const visible=[...html.matchAll(/data-water-maintenance-context-value=/g)].length;assert.equal(visible,p.conditions.filter(c=>c.contextDisplay&&c.url).length,p.speciesId);total+=visible;}assert.equal(total,255);}
 assert.deepEqual(held.filter(p=>p.conditions.every(c=>!c.contextDisplay)).map(p=>p.speciesId).sort(),['sp_0110','sp_0217','sp_0270','sp_0414'].sort());
});
