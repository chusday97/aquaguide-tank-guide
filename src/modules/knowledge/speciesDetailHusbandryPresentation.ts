import type { Fish } from '../../types';
import { getCatalogIdentityBoundary } from '../../data/catalogIdentityBoundaries';
import { getHardscapeProvenance } from '../../data/hardscapeProvenance';
import { getKnowledgeEvidenceCeilings } from '../../data/knowledgeEvidenceCeilings';
import { getLifeType } from '../species/species.service';
import { getPhase2Authority } from './phase2AuthorityRegistry';
import { getReviewedSpeciesKnowledgeForFish } from './speciesKnowledge';
import { resolveSpeciesFeedingPresentation, type SpeciesFeedingPresentation } from './speciesFeedingPresentation';

export type SpeciesDetailHusbandryState =
  | 'supported'
  | 'reviewed_unknown'
  | 'identity_boundary'
  | 'evidence_ceiling'
  | 'unverified'
  | 'not_applicable'
  | 'material';

export type SpeciesDetailHusbandryTag = {
  key: string;
  labelZh: string;
  labelEn: string;
  context?: 'aquarium_setup' | 'natural_habitat' | 'material';
};

export type SpeciesDetailHusbandryNote = {
  labelZh: string;
  labelEn: string;
  text: string;
};

export type SpeciesDetailHusbandrySection = {
  state: SpeciesDetailHusbandryState;
  tags: SpeciesDetailHusbandryTag[];
  sourceIds: string[];
  explanationZh: string;
  explanationEn: string;
  foodNote?: string;
  exceptionalNotes: SpeciesDetailHusbandryNote[];
};

export type SpeciesDetailHusbandryPresentation = {
  feeding: SpeciesDetailHusbandrySection;
  habitat: SpeciesDetailHusbandrySection;
};

const unique = <T,>(values: T[]) => [...new Set(values)];
const clean = (value?: string) => value?.trim() || '';
const compactText = (value?: string, limit = 118) => {
  const text = clean(value).replace(/\s+/g, ' ');
  return text.length > limit ? text.slice(0, limit - 1).trim() + '…' : text;
};

const feedingTag = (key: string): SpeciesDetailHusbandryTag => {
  const labels: Record<string, [string, string]> = {
    omnivore: ['杂食', 'Omnivore'],
    omnivore_plant_leaning: ['偏植食杂食', 'Plant-leaning omnivore'],
    omnivore_animal_leaning: ['偏动物食杂食', 'Animal-leaning omnivore'],
    omnivore_filter: ['杂食 / 兼有滤食', 'Omnivore / filter feeder'],
    omnivore_detritivore: ['杂食 / 兼食碎屑', 'Omnivore / detritivore'],
    herbivore: ['植食 / 藻食', 'Herbivore / algae grazer'],
    carnivore: ['肉食 / 捕食', 'Carnivore / predator'],
    filter: ['滤食 / 悬浮摄食', 'Filter / suspension feeder'],
    detritivore: ['碎屑 / 清道夫摄食', 'Detritivore / scavenger'],
    photosymbiotic: ['光合共生营养', 'Photosymbiotic nutrition'],
    specialist: ['特殊食性', 'Specialist feeding'],
    variable: ['食性随生长阶段变化', 'Diet changes with life stage'],
  };
  const labelsForKey = labels[key] || ['已核验食性', 'Reviewed diet'];
  return { key, labelZh: labelsForKey[0], labelEn: labelsForKey[1] };
};

const classifyFeedingType = (value?: string): SpeciesDetailHusbandryTag[] => {
  const text = clean(value);
  if (!text) return [];

  const photo = /光合共生|共生藻|zooxanthell|photosymbiot/i.test(text);
  const specialist = /海绵|被囊|宿主关联|受控(?:成体)?培养直接验证|specialist/i.test(text);
  const filter = /滤食|悬浮摄食|悬浮过滤|微粒滤食|纤毛悬浮|异养浮游\/颗粒摄食|浮游动物食性|filter.feed|suspension.feed|plankton.feeder/i.test(text);
  const detritivore = /碎屑|沉积物|底质膜|清道夫|detrit|scaveng/i.test(text);
  const herbivore = /植食|草食|藻食|刮食|herbiv|algivor|algae.graz/i.test(text);
  const omnivore = /杂食|omnivor/i.test(text);
  const plantLean = /偏植食|偏草食|植物性食物(?:为主|占较大比例|占比较高)|植物性为主|植物\/果实为主/i.test(text);
  const animalLean = /偏动物食|偏肉食|动物性食物(?:为主|占重要位置|占比较高)|动物性为主|强动物食倾向|强烈偏动物性/i.test(text);
  const carnivore = /肉食|捕食|动物食|动物性|掠食|predator|carniv|pisciv|insectiv|zooplanktiv/i.test(text);
  const variable = /随生长|随年龄|随阶段|生长阶段变化|life.stage|growth.stage/i.test(text);

  const tags: SpeciesDetailHusbandryTag[] = [];
  if (photo) tags.push(feedingTag('photosymbiotic'));
  if (specialist) {
    tags.push(feedingTag('specialist'));
    return tags.slice(0, 2);
  }

  if (omnivore) {
    if (variable) {
      tags.push(feedingTag('variable'));
    } else if (filter) {
      tags.push(feedingTag('omnivore_filter'));
    } else if (detritivore) {
      tags.push(feedingTag('omnivore_detritivore'));
    } else if (plantLean || herbivore) {
      tags.push(feedingTag('omnivore_plant_leaning'));
    } else if (animalLean || carnivore) {
      tags.push(feedingTag('omnivore_animal_leaning'));
    } else {
      tags.push(feedingTag('omnivore'));
    }
  } else if (filter) {
    tags.push(feedingTag('filter'));
  } else if (detritivore) {
    tags.push(feedingTag('detritivore'));
  } else if (herbivore) {
    tags.push(feedingTag('herbivore'));
  } else if (carnivore) {
    tags.push(feedingTag('carnivore'));
  }

  if (photo && (filter || carnivore) && tags.length < 2) {
    tags.push(feedingTag(filter ? 'filter' : 'carnivore'));
  }
  if (detritivore && !omnivore && tags.length === 0) tags.push(feedingTag('detritivore'));
  return tags.slice(0, 2);
};

const makeSection = (
  state: SpeciesDetailHusbandryState,
  explanationZh: string,
  explanationEn: string,
  options: Partial<Pick<SpeciesDetailHusbandrySection, 'tags' | 'sourceIds' | 'foodNote' | 'exceptionalNotes'>> = {},
): SpeciesDetailHusbandrySection => ({
  state,
  tags: options.tags || [],
  sourceIds: unique(options.sourceIds || []),
  explanationZh,
  explanationEn,
  foodNote: options.foodNote,
  exceptionalNotes: options.exceptionalNotes || [],
});

const buildFeedingSection = (
  fish: Fish,
  feeding: SpeciesFeedingPresentation | null | undefined,
): SpeciesDetailHusbandrySection => {
  const lifeType = getLifeType(fish);
  if (lifeType === 'plant' || lifeType === 'hardscape') {
    return makeSection(
      'not_applicable',
      lifeType === 'plant' ? '植物不是动物投喂对象；本栏不生成动物食性标签。' : '造景材料不是生物投喂对象；本栏不生成动物食性标签。',
      lifeType === 'plant' ? 'Plants are not animal-feeding subjects; no animal diet tag is generated.' : 'Hardscape materials are not feeding subjects; no animal diet tag is generated.',
    );
  }

  if (feeding) {
    const tags = classifyFeedingType(feeding.feedingType);
    const exceptionalNotes: SpeciesDetailHusbandryNote[] = [];
    if (feeding.specialNotes) {
      exceptionalNotes.push({
        labelZh: '特别说明',
        labelEn: 'Species note',
        text: compactText(feeding.specialNotes),
      });
    }
    if (feeding.avoidFoods) {
      exceptionalNotes.push({
        labelZh: '避免食物',
        labelEn: 'Avoid',
        text: compactText(feeding.avoidFoods),
      });
    }
    const foodNote = compactText(feeding.recommendedFoods, 132);
    if (tags.length > 0) {
      return makeSection(
        'supported',
        '分类仅归纳已审核的物种喂养证据；具体食物参考与特殊限制单独列出。',
        'Categories summarize reviewed species-specific feeding evidence. Food examples and exceptions are kept separate.',
        { tags, sourceIds: feeding.sourceIds, foodNote, exceptionalNotes },
      );
    }
    return makeSection(
      'reviewed_unknown',
      '已有已审核喂养资料，但现有食性表述不足以可靠归入通用类别；不根据食物清单反推食性。',
      'Reviewed feeding material exists, but its wording does not support a reliable coarse category. Diet is not inferred from a food list.',
      { sourceIds: feeding.sourceIds, foodNote, exceptionalNotes },
    );
  }

  const ceiling = getKnowledgeEvidenceCeilings(fish.id).find(item => item.field === 'feeding');
  if (ceiling) {
    return makeSection(
      'evidence_ceiling',
      '现有审核已明确保留该物种的食性结论；不借用相似物种或通用食谱补齐。',
      'The reviewed evidence explicitly leaves this species’ diet unresolved. No related-species or generic menu is substituted.',
      { sourceIds: ceiling.sourceIds },
    );
  }

  const identityBoundary = getCatalogIdentityBoundary(fish.id);
  if (identityBoundary) {
    return makeSection(
      'identity_boundary',
      '物种身份尚未确认到可安全继承喂养资料的层级；暂不套用近似物种结论。',
      'Species identity is not resolved to a level that permits safe feeding-data inheritance. Related-species claims are withheld.',
      { sourceIds: identityBoundary.sourceIds },
    );
  }

  const authority = getPhase2Authority(fish.id)?.feeding;
  if (authority?.status === 'reviewed_unknown' || authority?.status === 'reviewed_supported') {
    return makeSection(
      'reviewed_unknown',
      '已有喂养审核记录，但尚无可安全展示的结构化食性结论；不补猜类别。',
      'A feeding review record exists, but there is no structured diet conclusion safe to display. No category is guessed.',
      { sourceIds: authority.citationIds },
    );
  }

  return makeSection(
    'unverified',
    '暂无足够的物种专属审核资料；不根据名称、分类或通用模板推断食性。',
    'There is not enough reviewed species-specific evidence. Diet is not inferred from names, taxonomy or generic templates.',
  );
};

type FlowKind = 'strong' | 'slow' | 'moderate' | 'avoid_strong';

export const classifyReviewedFlowNote = (note: string): FlowKind | undefined => {
  const text = clean(note);
  if (!text) return undefined;

  if (/不把.{0,48}(?:水流|流速|flow|current).{0,48}(?:模板|话术|升级|作为|当作|optimum|recommendation)|\b(?:not|never)\b.{0,32}\b(?:flow|current)\b.{0,32}\b(?:template|guidance|recommendation|optimum)\b/i.test(text)) {
    return undefined;
  }
  if (/(?:避免|不适合|不宜|不耐|不能承受).{0,16}(?:强水流|急流|强流|水流过强)|\b(?:avoid|not suitable for|unsuitable for|without)\b.{0,16}\b(?:strong current|strong[- ]flow|high flow|excessive flow)\b|\b(?:strong current|strong[- ]flow|high flow|excessive flow)\b.{0,28}\b(?:unsuitable|not suitable|avoid|without)\b/i.test(text)) {
    return 'avoid_strong';
  }
  if (/(?:强水流|急流|湍流|明显水流|水流较强|流速较快|\bfast[- ]flow(?:ing)?\b|\bstrong[- ]flow\b|\bstrong (?:water )?current\b|\bhigh[- ]flow\b|\brapid(?:ly)? flowing\b)/i.test(text)) {
    return 'strong';
  }
  if (/(?:低流速|缓流|水流缓|弱水流|静水|缓慢流动|\bslow[- ]moving\b|\blow[- ]flow\b|\blow[- ]current\b|\bstanding water\b|\bstill water\b|\blower[- ]flow\b)/i.test(text)) {
    return 'slow';
  }
  if (/(?:一定水流|适度水流|适中水流|轻微水流|有些水流|\bsome flow\b|\bmoderate flow\b|\bgentle current\b|\bgentle flow\b)/i.test(text)) {
    return 'moderate';
  }
  return undefined;
};
const flowTag = (kind: FlowKind, context: 'aquarium_setup' | 'natural_habitat'): SpeciesDetailHusbandryTag => {
  const labels: Record<FlowKind, [string, string]> = {
    strong: ['偏强水流', 'Strong flow'],
    slow: ['缓流 / 静水', 'Slow-moving / still water'],
    moderate: ['适度水流', 'Moderate flow'],
    avoid_strong: ['避免强水流', 'Avoid strong flow'],
  };
  const labelsForKind = labels[kind];
  return { key: 'flow_' + kind, labelZh: labelsForKind[0], labelEn: labelsForKind[1], context };
};

type HabitatTagKey =
  | 'sand'
  | 'gravel'
  | 'rock'
  | 'cave_shell'
  | 'wood_root'
  | 'vegetation'
  | 'cover'
  | 'hiding_places'
  | 'grazing_surface'
  | 'burrowable_substrate'
  | 'open_water'
  | 'land_water';
const habitatTag = (
  key: HabitatTagKey,
  context: 'aquarium_setup' | 'natural_habitat',
): SpeciesDetailHusbandryTag => {
  const labels: Record<HabitatTagKey, [string, string]> = {
    sand: ['细砂 / 软质底床', 'Fine sand / soft substrate'],
    gravel: ['圆润砾石底材', 'Rounded gravel substrate'],
    rock: ['岩石 / 礁石结构', 'Rock / reef structure'],
    cave_shell: ['洞穴 / 贝壳躲藏', 'Caves / shells for shelter'],
    wood_root: ['沉木 / 根系结构', 'Driftwood / root structure'],
    vegetation: ['植被 / 水草遮蔽', 'Vegetation / plant cover'],
    cover: ['遮蔽结构', 'Cover / shelter'],
    hiding_places: ['躲藏结构', 'Hiding structures'],
    grazing_surface: ['附着觅食表面', 'Grazing / attachment surfaces'],
    burrowable_substrate: ['可掘挖底质', 'Burrowable substrate'],
    open_water: ['保留开阔活动空间', 'Keep open swimming space'],
    land_water: ['水陆过渡区域', 'Land-water transition zone'],
  };
  const labelsForKey = labels[key];
  return { key, labelZh: labelsForKey[0], labelEn: labelsForKey[1], context };
};

const hasPositivePhrase = (text: string, pattern: RegExp) => {
  const match = pattern.exec(text);
  if (!match || match.index === undefined) return false;
  const prefix = text.slice(Math.max(0, match.index - 26), match.index);
  return !/(?:避免|不建议|不要|不需要|无需|不适合|不宜|不能|不得|no need|not suitable|not recommended|not required|not needed|does not need|do not need|avoid|without)/i.test(prefix);
};
const extractHabitatTags = (
  note: string,
  context: 'aquarium_setup' | 'natural_habitat',
): SpeciesDetailHusbandryTag[] => {
  const patterns: Array<[HabitatTagKey, RegExp]> = [
    ['burrowable_substrate', /掘穴|掘挖|潜沙|钻沙|埋沙|burrow(?:ing)? substrate|digging substrate/i],
    ['sand', /细砂|细沙|沙底|砂底|沙质底|砂质底|软底|fine sand|sandy substrate|sand substrate|soft substrate/i],
    ['gravel', /圆润砾石|圆砾|rounded gravel|smooth gravel/i],
    ['rock', /岩石|岩礁|礁石|石质底|岩底|rocky|rock substrate|reef habitat|rocky reef|rubble/i],
    ['cave_shell', /洞穴|石洞|洞窟|洞居|贝壳|螺壳|shell bed|shell dwelling|cave|crevice|hiding place/i],
    ['wood_root', /沉木|流木|树根|根系|driftwood|wood structure|roots?/i],
    ['vegetation', /水草|植被|密植|水生植物|浮叶|叶片遮蔽|植物覆盖|planted cover|vegetation|dense plants|plant cover/i],
    ['grazing_surface', /附着表面|附着基质|觅食表面|藻膜|生物膜|biofilm|periphyton|aufwuchs|grazing surface|attachment surface/i],
    ['open_water', /开阔水域|开阔活动空间|开放游泳空间|open swimming space|open water/i],
    ['land_water', /半水栖|水陆交界|陆地区|晒台|出水区|陆地活动区|paludarium|land[- ]water|terrestrial zone|emergent zone/i],
  ];

  return patterns
    .filter(([, pattern]) => hasPositivePhrase(note, pattern))
    .map(([key]) => habitatTag(key, context));
};

const hardscapeTag = (fish: Fish, scope: string): SpeciesDetailHusbandryTag => {
  const text = fish.name + ' ' + fish.scientificName;
  if (scope === 'layout_concept') {
    return { key: 'layout_concept', labelZh: '石景 / 造景布局', labelEn: 'Stone layout concept', context: 'material' };
  }
  if (/砂|沙|底床|水草泥|soil|substrate/i.test(text)) {
    return { key: 'substrate_material', labelZh: '底床材料', labelEn: 'Substrate material', context: 'material' };
  }
  if (/木|根|wood|root|driftwood/i.test(text)) {
    return { key: 'wood_material', labelZh: '木质造景材料', labelEn: 'Wood hardscape material', context: 'material' };
  }
  if (/石|岩|stone|rock|lava/i.test(text)) {
    return { key: 'stone_material', labelZh: '石材造景材料', labelEn: 'Stone hardscape material', context: 'material' };
  }
  return { key: 'hardscape_material', labelZh: '已核验造景材料', labelEn: 'Reviewed hardscape material', context: 'material' };
};

const buildHabitatSection = (fish: Fish): SpeciesDetailHusbandrySection => {
  const lifeType = getLifeType(fish);
  if (lifeType === 'hardscape') {
    const provenance = getHardscapeProvenance(fish.id);
    if (!provenance || provenance.sourceIds.length === 0) {
      return makeSection(
        'unverified',
        '该造景对象尚无可展示的已核验材料来源；不推断其化学性质或适用水质。',
        'This hardscape item has no reviewed material source available for display. Its chemistry and water compatibility are not inferred.',
      );
    }
    return makeSection(
      'material',
      '仅确认已核验的材料或布局用途；不代表具体水质影响，也不保证适用于所有生物。',
      'Only the reviewed material or layout purpose is confirmed. This does not establish water-chemistry effects or universal livestock suitability.',
      { tags: [hardscapeTag(fish, provenance.scope)], sourceIds: provenance.sourceIds },
    );
  }

  const knowledge = getReviewedSpeciesKnowledgeForFish(fish);
  const ceilings = getKnowledgeEvidenceCeilings(fish.id);
  const environmentCeiling = ceilings.some(item => item.field === 'environment');
  const spaceCeiling = ceilings.some(item => item.field === 'space');
  const environment = !environmentCeiling
    && knowledge?.environment?.evidence.reviewStatus === 'reviewed'
    && knowledge.environment.evidence.confidence !== 'unknown'
    && knowledge.environment.evidence.sourceIds.length > 0
    ? knowledge.environment
    : undefined;
  const space = !spaceCeiling
    && knowledge?.spaceAndGrowth?.evidence.reviewStatus === 'reviewed'
    && knowledge.spaceAndGrowth.evidence.confidence !== 'unknown'
    && knowledge.spaceAndGrowth.evidence.sourceIds.length > 0
    ? knowledge.spaceAndGrowth
    : undefined;

  const tags: SpeciesDetailHusbandryTag[] = [];
  const sourceIds: string[] = [];
  const exceptionalNotes: SpeciesDetailHusbandryNote[] = [];

  if (space) {
    sourceIds.push(...space.evidence.sourceIds);
    if (space.needsCover === true) tags.push(habitatTag('cover', 'aquarium_setup'));
    if (space.needsHidingPlaces === true) tags.push(habitatTag('hiding_places', 'aquarium_setup'));
    if (space.needsCover === false) {
      exceptionalNotes.push({
        labelZh: '遮蔽需求',
        labelEn: 'Cover',
        text: '已审核资料未指出额外遮蔽需求。',
      });
    }
    if (space.needsHidingPlaces === false) {
      exceptionalNotes.push({
        labelZh: '躲藏需求',
        labelEn: 'Hiding places',
        text: '已审核资料未指出额外躲藏需求。',
      });
    }
    for (const note of [...(space.substrateNotes || []), ...(space.spaceNotes || [])]) {
      tags.push(...extractHabitatTags(note, 'aquarium_setup'));
      const isSpecificCaveat = /避免|不建议|不适合|需保留|必须|requires|avoid|not suitable|must keep|should keep/i.test(note)
        && /底床|底材|水流|流速|遮蔽|躲藏|洞|贝壳|水草|植被|藻膜|觅食表面|substrate|flow|current|cover|hide|cave|shell|plant|biofilm|grazing surface/i.test(note);
      if (isSpecificCaveat && exceptionalNotes.length < 2) {
        exceptionalNotes.push({
          labelZh: '特别布置提示',
          labelEn: 'Setup note',
          text: compactText(note),
        });
      }
      const flow = classifyReviewedFlowNote(note);
      if (flow) tags.push(flowTag(flow, 'aquarium_setup'));
    }
  }

  if (environment) {
    sourceIds.push(...environment.evidence.sourceIds);
    for (const note of environment.notes || []) {
      tags.push(...extractHabitatTags(note, 'natural_habitat'));
      const flow = classifyReviewedFlowNote(note);
      if (flow) tags.push(flowTag(flow, 'natural_habitat'));
    }
  }

  const uniqueTags = [...new Map(tags.map(tag => [tag.key + ':' + (tag.context || ''), tag])).values()];
  const uniqueSources = unique(sourceIds);

  if (uniqueTags.length > 0 || exceptionalNotes.length > 0) {
    const hasNaturalReference = uniqueTags.some(tag => tag.context === 'natural_habitat');
    const hasCeiling = environmentCeiling || spaceCeiling;
    return makeSection(
      'supported',
      (hasNaturalReference ? '自然栖息地记录与水族布置建议分开呈现。' : '') + (hasCeiling ? '仅展示未触及证据边界的已审核字段。' : '标签仅来自已审核的环境或空间资料。'),
      (hasNaturalReference ? 'Natural-habitat references are kept separate from aquarium setup guidance. ' : '') + (hasCeiling ? 'Only reviewed fields outside the evidence boundary are shown.' : 'Tags come only from reviewed environment or space records.'),
      { tags: uniqueTags.slice(0, 7), sourceIds: uniqueSources, exceptionalNotes },
    );
  }

  const relevantCeilings = ceilings.filter(item => item.field === 'environment' || item.field === 'space');
  if (relevantCeilings.length > 0) {
    return makeSection(
      'evidence_ceiling',
      '现有审核已明确保留部分环境或空间结论；不补猜底床、遮蔽或水流要求。',
      'The reviewed record explicitly preserves an environment or space evidence limit. Substrate, cover and flow requirements are not guessed.',
      { sourceIds: relevantCeilings.flatMap(item => item.sourceIds), exceptionalNotes },
    );
  }

  const identityBoundary = getCatalogIdentityBoundary(fish.id);
  if (identityBoundary) {
    return makeSection(
      'identity_boundary',
      '物种身份尚未确认到可安全继承造景与水流资料的层级；不套用近似物种结论。',
      'Species identity is not resolved to a level that permits safe aquascape or flow inheritance. Related-species claims are withheld.',
      { sourceIds: identityBoundary.sourceIds },
    );
  }

  const environmentAuthority = getPhase2Authority(fish.id)?.environment;
  if (environmentAuthority?.status === 'reviewed_unknown') {
    return makeSection(
      'reviewed_unknown',
      '环境资料已有审核结论，但当前没有足够的结构化造景或水流事实可展示。',
      'Environment evidence has been reviewed, but there are no structured aquascape or flow facts safe to display.',
      { sourceIds: environmentAuthority.citationIds },
    );
  }

  if (knowledge?.environment || knowledge?.spaceAndGrowth || environmentAuthority?.status === 'reviewed_supported') {
    const sourceIdsFromReviewed = [
      ...(knowledge?.environment?.evidence.sourceIds || []),
      ...(knowledge?.spaceAndGrowth?.evidence.sourceIds || []),
      ...(environmentAuthority?.citationIds || []),
    ];
    return makeSection(
      'reviewed_unknown',
      '已有相关审核记录，但没有明确的造景或水流分类依据；不从水域类型、活动水层或溶氧水平反推。',
      'Related reviewed records exist, but they do not establish an aquascape or flow category. Water type, swimming layer and oxygenation are not used as proxies.',
      { sourceIds: sourceIdsFromReviewed },
    );
  }

  return makeSection(
    'unverified',
    '暂无足够的物种专属审核资料；不根据分类、活动水层或通用模板推断造景与水流。',
    'There is not enough reviewed species-specific evidence. Aquascape and flow are not inferred from taxonomy, swimming layer or generic templates.',
  );
};

export const buildSpeciesDetailHusbandryPresentation = (
  fish: Fish,
  feedingPresentation: SpeciesFeedingPresentation | null | undefined = resolveSpeciesFeedingPresentation(fish),
): SpeciesDetailHusbandryPresentation => ({
  feeding: buildFeedingSection(fish, feedingPresentation),
  habitat: buildHabitatSection(fish),
});
