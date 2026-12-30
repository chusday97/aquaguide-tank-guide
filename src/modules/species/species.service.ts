import { fishData } from '../../data/fishData';
import { SPECIES_TOOL_ROLES } from '../../data/speciesToolRoles';
import { isAquaticPlantSpecies, isHardscapeSpecies } from '../../lib/speciesClassification';
import { getCommonSpeciesSearchAliases } from '../../lib/speciesSearchAliases';
import { loggerService } from '../../services/logger/logger.service';
import { Aquarium, Fish, SpeciesToolRole } from '../../types';
import { speciesDetailInputSchema, speciesListInputSchema, SpeciesDetailOutput, SpeciesListOutput } from './species.schema';
import { getSpeciesHousingAuthority } from '../knowledge/speciesHousingAuthority';
import { getCanonicalRuntimeFish } from '../../data/runtimeRuleContent';
import { isSmallTankFriendlySpecies } from '../../services/aquarium/tank-space-standard.service';
import { parseCleanTempRange } from '../../services/aquarium/clean-profile.service';

const secondaryCategoryOrder: Record<string, string[]> = {
  freshwaterFish: [
    '灯科鱼',
    '白云金丝',
    '斑马鱼',
    '孔雀/月光/玛丽/剑尾',
    '鳉鱼',
    '斗鱼',
    '曼龙/马甲',
    '神仙鱼',
    '七彩神仙',
    '短鲷',
    '慈鲷',
    '鼠鱼',
    '异型鱼',
    '清道夫/青苔鼠',
    '鳅类/吸鳅',
    '金鱼',
    '锦鲤',
    '雷龙鱼',
    '龙鱼/古代鱼',
    '美人鱼',
    '淡水特色鱼',
  ],
  saltwaterFish: ['小丑鱼', '倒吊鱼', '雀鲷', '海水神仙/蝶鱼', '虾虎/青蛙鱼', '狮子鱼/炮弹鱼', '海水特色鱼'],
  fish: [
    '灯科鱼',
    '白云金丝',
    '斑马鱼',
    '孔雀/月光/玛丽/剑尾',
    '鳉鱼',
    '斗鱼',
    '曼龙/马甲',
    '神仙鱼',
    '七彩神仙',
    '短鲷',
    '慈鲷',
    '鼠鱼',
    '异型鱼',
    '清道夫/青苔鼠',
    '鳅类/吸鳅',
    '金鱼',
    '锦鲤',
    '雷龙鱼',
    '龙鱼/古代鱼',
    '美人鱼',
    '特色观赏鱼',
  ],
  invertebrate: ['除藻生物', '清残饵生物', '翻砂生物', '控螺生物', '观赏虾', '观赏螺', '观赏蟹', '海水清洁生物'],
  reptile: ['六角恐龙/蝾螈', '蛙类', '龟类'],
  coral: ['海葵', '软体珊瑚', 'LPS硬骨珊瑚', 'SPS硬骨珊瑚', '纽扣/菇类珊瑚', '水母', '海水滤食生物'],
  plant: [],
  hardscape: [],
};

const FRESHWATER_LOOKALIKE_REGEX =
  /古代蝴蝶鱼|Pantodon|蝴蝶鲤|拟腹吸鳅|爬岩鳅|吸鳅|Pseudogastromyzon|Beaufortia|Sewellia|枝牙虾虎|韧虾虎|吻虾虎|Rhinogobius|Stiphodon|Sicyopterus/i;

const isMarineFishText = (text: string) => (
  !FRESHWATER_LOOKALIKE_REGEX.test(text)
  && /小丑|倒吊|蓝魔鬼|雀鲷|蝶鱼|炮弹|狮子鱼|红利|泗水玫瑰|五彩青蛙|虾虎|Pseudochromis|Amphiprion|Zebrasoma|Paracanthurus|Chaetodon|Chrysiptera|Pterois|Lutjanus|Pterapogon|Xanthichthys|Centropyge|Pomacanthus|Synchiropus|Gobiodon/i.test(text)
);

export const getTemperatureBand = (fish: Fish) => {
  const range = parseCleanTempRange(fish.waterTemperature);
  if (!range) return '广温';
  if (range.max <= 24 && range.min <= 20) return '冷水';
  if (range.min >= 22 || (range.min >= 20 && range.max >= 25)) return '热带';
  return '广温';
};

export const getSizeLabel = (fish: Fish) => {
  if (fish.size === 'Large') return '大型';
  if (fish.size === 'Medium') return '中型';
  return '小型';
};

export const getTemperamentLabel = (fish: Fish) => {
  if (fish.temperament === 'Aggressive') return '凶猛';
  if (fish.temperament === 'Territorial') return '领地';
  return '温和';
};

export const getDifficultyLabel = (fish: Fish) => {
  if (fish.difficulty === 'Hard') return '困难';
  if (fish.difficulty === 'Medium') return '中等';
  return '极易';
};

export const getLifeType = (fish: Fish) => {
  fish = getCanonicalRuntimeFish(fish) || fish;
  const origCategory = (fish as any)._originalCategory || fish.category;
  const text = `${fish.name} ${fish.scientificName} ${fish.category} ${origCategory}`;

  // Source taxonomy must win over ambiguous common-name tokens such as “丁香”.
  if (origCategory === '珊瑚/海水无脊椎' || fish.category === '珊瑚/海水无脊椎') return 'coral';
  if (origCategory === '水草' || fish.category === '水草') {
    if (isHardscapeSpecies(fish)) return 'hardscape';
    if (isAquaticPlantSpecies(fish)) return 'plant';
  }
  if (isAquaticPlantSpecies(fish)) return 'plant';
  if (isHardscapeSpecies(fish)) return 'hardscape';
  if (/水母|海月|海刺水母|Cassiopea|Aurelia|Chrysaora|Phyllorhiza|Cotylorhiza|Sanderia/i.test(text)) return 'coral';
  if (/珊瑚|海葵|coral|anemone|管虫|海绵|海星|海参|sponge|starfish|Sabellastarte|Protula|Haliclona|Astropecten|Palythoa|Tubastraea/i.test(text)) return 'coral';
  if (isMarineFishText(text)) return 'fish';
  if (origCategory === '虾螺蟹' || origCategory === '虾类' || origCategory === '螺类' || fish.category === '虾螺蟹' || fish.category === '虾类' || fish.category === '螺类' || /虾|螺|蟹|shrimp|snail|crab|Lysmata|\bThor\b|Paguristes|Pomacea|Neritina|Clithon|Anentome|Caridina|Neocaridina|Geosesarma/i.test(text)) return 'invertebrate';
  if (origCategory === '龟类' || origCategory === '两栖/爬宠' || fish.category === '龟类' || fish.category === '两栖/爬宠' || fish.category === 'Amphibians/Reptiles' || fish.category === 'Turtles' || /龟|蛙|蝾螈|六角恐龙|axolotl|turtle|frog|newt|Ambystoma|Cynops|Ceratophrys|Amphibian|Reptile/i.test(text)) return 'reptile';
  if (origCategory === '海水鱼' || fish.category === '海水鱼' || fish.category === 'Marine Fish' || isMarineFishText(text)) return 'fish';
  return 'fish';
};

export const getSecondaryCategory = (fish: Fish) => {
  const text = `${fish.name} ${fish.scientificName}`;
  const lifeType = getLifeType(fish);

  if (lifeType === 'fish') {
    if (isSaltwaterSpecies(fish)) {
      if (/小丑|Amphiprion/i.test(text)) return '小丑鱼';
      if (/倒吊|Zebrasoma|Paracanthurus/i.test(text)) return '倒吊鱼';
      if (/雀鲷|蓝魔鬼|Chrysiptera/i.test(text)) return '雀鲷';
      if (/神仙|蝶|Centropyge|Pomacanthus|Chaetodon/i.test(text)) return '海水神仙/蝶鱼';
      if (/青蛙|虾虎|Synchiropus|Gobiodon/i.test(text)) return '虾虎/青蛙鱼';
      if (/狮子鱼|炮弹|Pterois|Xanthichthys/i.test(text)) return '狮子鱼/炮弹鱼';
      return '海水特色鱼';
    }
    if (/红绿灯|宝莲灯|红鼻|剪刀|黑裙|红裙|樱桃灯|柠檬灯|红莲灯|琥珀灯|蓝眼灯|血心灯|帝王灯|红眼灯|金灯|黄金灯|霓虹灯|红十字灯|玻璃灯|刚果美人|Hyphessobrycon|Paracheirodon|Hemigrammus|Gymnocorymbus|Moenkhausia|Nematobrycon|Phenacogrammus|Boehlkea|Prionobrama|Aphyocharax/i.test(text)) return '灯科鱼';
    if (/白云金丝|唐鱼|Tanichthys/i.test(text)) return '白云金丝';
    if (/斑马鱼|Danio/i.test(text)) return '斑马鱼';
    if (/孔雀|月光鱼|玛丽|剑尾|红剑|皮球|Poecilia|Xiphophorus/i.test(text)) return '孔雀/月光/玛丽/剑尾';
    if (/鳉|Epiplatys|Sawbwa|Dario|Badis|Poropanchax/i.test(text)) return '鳉鱼';
    if (/斗鱼|Betta/i.test(text)) return '斗鱼';
    if (/曼龙|马甲|战舰|天堂鱼|接吻鱼|Trichopodus|Sphaerichthys|Macropodus|Osphronemus|Helostoma/i.test(text)) return '曼龙/马甲';
    if (/七彩神仙|Symphysodon/i.test(text)) return '七彩神仙';
    if (/神仙|Pterophyllum/i.test(text)) return '神仙鱼';
    if (/短鲷|波子|荷兰凤凰|阿卡西|Apistogramma|Mikrogeophagus/i.test(text)) return '短鲷';
    if (/慈鲷|鹦鹉鱼|蓝王子|地图鱼|菠萝鱼|火口|地魔|关刀|凤凰|Hemichromis|Andinoacara|Chindongo|Cichlasoma|Amatitlania|Heros|Astronotus|Thorichthys|Pelvicachromis|Geophagus|Labidochromis|Maylandia|Sciaenochromis|Nimbochromis|Neolamprologus|Altolamprologus/i.test(text)) return '慈鲷';
    if (/鼠鱼|咖啡鼠|熊猫鼠|月光鼠|精灵鼠|Corydoras/i.test(text)) return '鼠鱼';
    if (/异型|胡子|L\d+|Otocinclus|Ancistrus|Panaque|Peckoltia|Hypancistrus|Pterygoplichthys|Leporacanthicus|Scobinancistrus|Parancistrus/i.test(text)) return '异型鱼';
    if (/清道夫|青苔鼠|金苔鼠|Gyrinocheilus|Hypostomus/i.test(text)) return '清道夫/青苔鼠';
    if (/鳅|蛇鱼|Pangio|Botia|Cobitis|Sewellia|Beaufortia|Pseudogastromyzon|Mastacembelus|Chromobotia/i.test(text)) return '鳅类/吸鳅';
    if (/金鱼|龙睛|兰寿|泰狮|蝶尾|狮头|虎头|Carassius auratus/i.test(text)) return '金鱼';
    if (/锦鲤|蝴蝶鲤|Cyprinus carpio/i.test(text)) return '锦鲤';
    if (/雷龙|Channa/i.test(text)) return '雷龙鱼';
    if (/龙鱼|恐龙鱼|古代蝴蝶鱼|电鳗|魟|Scleropages|Osteoglossum|Polypterus|Erpetoichthys|Pantodon|Gymnotus|Potamotrygon/i.test(text)) return '龙鱼/古代鱼';
    if (/美人|彩虹|燕子|Melanotaenia|Glossolepis|Iriatherina|Pseudomugil/i.test(text)) return '美人鱼';
    return '淡水特色鱼';
  }

  if (lifeType === 'invertebrate') {
    if (/海水|清洁虾|医生虾|性感虾|薄荷虾|寄居蟹|Lysmata|\bThor\b|Paguristes/i.test(text)) return '海水清洁生物';
    const roles = getToolFunctions(fish);
    if (roles.includes('控螺')) return '控螺生物';
    if (roles.includes('翻砂')) return '翻砂生物';
    if (roles.includes('除藻')) return '除藻生物';
    if (roles.includes('清残饵')) return '清残饵生物';
    if (/蟹|crab|Geosesarma/i.test(text)) return '观赏蟹';
    if (/螺|snail|Pomacea|Tylomelania|Neritina|Clithon|Vittina/i.test(text)) return '观赏螺';
    return '观赏虾';
  }

  if (lifeType === 'reptile') {
    if (/六角恐龙|蝾螈|axolotl|newt|Ambystoma|Cynops/i.test(text)) return '六角恐龙/蝾螈';
    if (/蛙|frog|Ceratophrys/i.test(text)) return '蛙类';
    return '龟类';
  }

  if (lifeType === 'coral') {
    if (/水母|Aurelia|Chrysaora|Phyllorhiza|Cassiopea|Cotylorhiza|Sanderia/i.test(text)) return '水母';
    if (/海葵|anemone|Entacmaea|Stichodactyla|Heteractis/i.test(text)) return '海葵';
    if (/纽扣|菇|Zoanthus|Palythoa|Actinodiscus/i.test(text)) return '纽扣/菇类珊瑚';
    if (/鹿角|SPS|Acropora/i.test(text)) return 'SPS硬骨珊瑚';
    if (/气泡|火炬|蛙卵|尼罗河|八字脑|糖果脑|炮仗花|太阳花|LPS|Plerogyra|Euphyllia|Catalaphyllia|Trachyphyllia|Micromussa|Tubastraea/i.test(text)) return 'LPS硬骨珊瑚';
    if (/皮革|草皮|丁香|千手|Sarcophyton|Pachyclavularia|Clavularia|Xenia/i.test(text)) return '软体珊瑚';
    if (getToolFunctions(fish).includes('翻砂')) return '翻砂生物';
    return '海水滤食生物';
  }

  if (lifeType === 'plant') {
    if (/矮珍珠|趴地珍珠|牛毛毡|挖耳草|Glossostigma|Hemianthus|Eleocharis|Utricularia|Sagittaria/i.test(text)) return '前景草';
    if (/莫斯|鹿角苔|凤尾藓|Fissidens|Vesicularia|Riccia/i.test(text)) return '莫斯/苔藓';
    if (/水榕|辣椒榕|铁皇冠|黑木蕨|Anubias|Bucephalandra|Microsorum|Bolbitis/i.test(text)) return '阴性附生草';
    if (/椒草|Cryptocoryne/i.test(text)) return '椒草';
    if (/宫廷|红丁香|小对叶|水罗兰|红雨伞|红蝴蝶|蜈蚣草|Rotala|Ludwigia|Bacopa|Hygrophila|Proserpinaca|Egeria|Myriophyllum/i.test(text)) return '有茎草';
    if (/皇冠|水兰|睡莲|红荷根|大浪草|Echinodorus|Vallisneria|Nymphaea|Aponogeton/i.test(text)) return '中后景莲座草';
    if (/浮萍|圆心萍|红根浮萍|Lemna|Limnobium|Phyllanthus/i.test(text)) return '浮草';
    return '其他水草';
  }

  return '';
};

export const isSaltwaterSpecies = (fish: Fish) => {
  const lifeType = getLifeType(fish);
  const identityText = `${fish.name} ${fish.scientificName} ${fish.category}`;
  return fish.category === '海水鱼' || lifeType === 'coral' || /海水/.test(fish.name) || (lifeType === 'fish' && isMarineFishText(identityText));
};

export const getCareTaxonomyPath = (fish: Fish) => ({
  waterType: isSaltwaterSpecies(fish) ? '海水' : '淡水',
  temperatureBand: getTemperatureBand(fish),
  size: getSizeLabel(fish),
  temperament: getTemperamentLabel(fish),
  difficulty: getDifficultyLabel(fish),
  variety: getSecondaryCategory(fish),
});

export const getEncyclopediaLifeType = (fish: Fish) => {
  const lifeType = getLifeType(fish);
  if (lifeType === 'fish') return isSaltwaterSpecies(fish) ? 'saltwaterFish' : 'freshwaterFish';
  return lifeType;
};

export const matchesWaterTypeFilter = (fish: Fish, waterTypeFilter: string) => {
  if (waterTypeFilter === 'Freshwater') return !isSaltwaterSpecies(fish);
  if (waterTypeFilter === 'Saltwater') return isSaltwaterSpecies(fish);
  if (waterTypeFilter === 'Coldwater') {
    return getTemperatureBand(fish) === '冷水';
  }
  if (waterTypeFilter === 'Tropical') return getTemperatureBand(fish) === '热带';
  if (waterTypeFilter === 'BroadRange') return getTemperatureBand(fish) === '广温';
  return true;
};

export const matchesSizeFilter = (fish: Fish, sizeFilter: string) => (
  sizeFilter === 'All' || fish.size === sizeFilter
);

export const matchesTemperamentFilter = (fish: Fish, temperamentFilter: string) => (
  temperamentFilter === 'All' || fish.temperament === temperamentFilter
);

const SPECIES_SEARCH_ALIASES: Record<string, string[]> = {
  '灯鱼': ['灯科鱼', '灯科', '加拉辛', '红绿灯', '宝莲灯', '红莲灯', 'tetra'],
  '灯科': ['灯科鱼', 'tetra'],
  'tetra': ['灯科鱼', '灯科'],
  '鼠鱼': ['鼠鱼', 'corydoras'],
  'cory': ['鼠鱼', 'corydoras'],
  '米虾': ['米虾', '黑壳虾', '极火虾', 'neocaridina'],
  '工具鱼': ['除藻', '清残饵', '控螺', '翻砂'],
  '工具虾': ['除藻', '清残饵'],
  '清洁': ['除藻', '清残饵', '控螺', '翻砂'],
  '苹果螺': ['苹果螺', '神秘螺', 'pomacea'],
  '神秘螺': ['苹果螺', '神秘螺', 'pomacea'],
  '阴性草': ['阴性附生草', '莫斯', '水榕', '椒草'],
  '前景': ['前景草'],
  '莫斯': ['莫斯/苔藓', 'moss'],
};

const expandSpeciesSearchTerms = (rawQuery: string): string[] => {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  return Array.from(new Set([q, ...(SPECIES_SEARCH_ALIASES[q] || [])]));
};

export const matchesSpeciesSearchQuery = (fish: Fish, rawQuery: string): boolean => {
  const terms = expandSpeciesSearchTerms(rawQuery);
  if (terms.length === 0) return true;
  const aliases = getCommonSpeciesSearchAliases(fish).join(' ').toLowerCase();
  const hay = [
    fish.name,
    fish.scientificName || '',
    fish.category || '',
    getSecondaryCategory(fish),
    getToolFunctions(fish).join(' '),
    aliases,
  ].join(' ').toLowerCase();
  return terms.some(term => hay.includes(term));
};

export const rankSpeciesSearchMatch = (fish: Fish, rawQuery: string): number => {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return 0;
  const nameLower = (fish.name || '').toLowerCase();
  const sciLower = (fish.scientificName || '').toLowerCase();
  const secondaryLower = getSecondaryCategory(fish).toLowerCase();
  if (nameLower === q) return 0;
  if (sciLower === q) return 1;
  if (nameLower.startsWith(q)) return 2;
  if (nameLower.includes(q)) return 3;
  if (secondaryLower.includes(q)) return 4;
  return 5;
};

export const getToolFunctions = (fish: Fish): SpeciesToolRole[] => {
  // 1. Prefer explicit structured roles on the record or the curated catalog map.
  if (Array.isArray(fish.toolRoles)) {
    return Array.from(new Set(fish.toolRoles));
  }
  if (Object.prototype.hasOwnProperty.call(SPECIES_TOOL_ROLES, fish.id)) {
    return Array.from(new Set(SPECIES_TOOL_ROLES[fish.id]));
  }

  // 2. Structural fallback for plants/hardscape and custom/unlisted entries.
  const lifeType = getLifeType(fish);
  if (lifeType === 'plant' || lifeType === 'hardscape') {
    return ['造景维护'];
  }
  if (lifeType === 'coral' || lifeType === 'reptile') {
    return [];
  }

  const nameAndSci = `${fish.name} ${fish.scientificName}`;
  const isCory = /鼠鱼|Corydoras/i.test(nameAndSci);
  const isNonScavengerInvert = /苏拉威西|Caridina dennerli|恶魔蟹|吸血鬼蟹|Geosesarma|蟹|crab/i.test(nameAndSci);
  const isNonAlgaeFancyPleco =
    /L014|L102|L134|L190|L191|L240|黄金达摩|黑斑马|雪球|美洲豹|黑白双星|蓝眼异型|金线绿皮|Peckoltia|Hypancistrus|Leporacanthicus|Scobinancistrus|Panaque|Baryancistrus/i.test(nameAndSci);
  const tags: SpeciesToolRole[] = [];

  if (
    !isCory
    && !isNonAlgaeFancyPleco
    && /除藻|藻虾|黑壳虾|飞狐|小精灵|胡子|清道夫|青苔鼠|金苔鼠|\bOtocinclus\b|\bAncistrus\b|\bCrossocheilus\b|\bGyrinocheilus\b|\bPterygoplichthys\b|\bZebrasoma\b|Amano|大和藻虾|角螺|斑马螺|洋葱螺|鲍螺|Neritina|Clithon|Vittina/i.test(nameAndSci)
  ) {
    tags.push('除藻');
  }
  if ((lifeType === 'invertebrate' && !isNonScavengerInvert) || isCory) {
    tags.push('清残饵');
  }
  if (/控螺|杀手螺|食螺|Anentome/i.test(nameAndSci)) {
    tags.push('控螺');
  }
  if (/翻砂|海参|钻沙|Astropecten/i.test(nameAndSci)) {
    tags.push('翻砂');
  }

  return Array.from(new Set(tags));
};

type SpeciesTaxonomyOverride = {
  roleLabel?: string;
  roleLabelEn?: string;
  positioning?: string;
  positioningEn?: string;
  functionTags?: string[];
  environmentTags?: string[];
};

export const speciesTaxonomyOverrides: Record<string, SpeciesTaxonomyOverride> = {
  sp_0141: {
    roleLabel: '小型观赏鱼 / 群游搭配',
    roleLabelEn: 'Small Fish / Schooling Mix',
    positioning: '适合稳定淡水草缸的群游观赏鱼',
    positioningEn: 'A schooling ornamental fish for stable freshwater planted tanks',
    functionTags: ['观赏鱼', '适合草缸', '小缸适合'],
    environmentTags: ['淡水', '淡水热带', '草缸', '小缸', '需加热'],
  },
  sp_0186: {
    roleLabel: '海水观赏鱼 / 谨慎混养',
    roleLabelEn: 'Marine Ornamental Fish / Cautious Community',
    positioning: '海水观赏鱼，加入珊瑚缸前需确认啄食风险',
    positioningEn: 'A marine ornamental fish; confirm coral-nipping risk before adding it to a reef tank',
    functionTags: ['观赏鱼', '谨慎混养'],
    environmentTags: ['海水', '需加热'],
  },
  sp_0460: {
    roleLabel: '水龟 / 建议单养',
    roleLabelEn: 'Aquatic Turtle / Single Setup Preferred',
    positioning: '需要晒背区和强过滤，不作为普通观赏鱼混养对象',
    positioningEn: 'Requires a basking area and strong filtration; not a standard community-tank species',
    functionTags: ['建议单养'],
    environmentTags: ['淡水', '淡水广温', '不需加热'],
  },
};

const uniqueValues = (values: Array<string | null | undefined>) => (
  Array.from(new Set(values.map(value => value?.trim()).filter(Boolean) as string[]))
);

const getSpeciesAliases = (fish: Fish) => {
  const aliases = (fish as Fish & { aliases?: unknown; alias?: unknown; commonNames?: unknown }).aliases
    || (fish as Fish & { alias?: unknown }).alias
    || (fish as Fish & { commonNames?: unknown }).commonNames;
  if (Array.isArray(aliases)) return aliases.map(value => String(value).toLowerCase()).filter(Boolean);
  if (typeof aliases === 'string') return aliases.split(/[、,，/]/).map(value => value.trim().toLowerCase()).filter(Boolean);
  return [];
};

export const getSpeciesRoleLabel = (fish: Fish, isEn = false) => {
  const override = speciesTaxonomyOverrides[fish.id];
  if (override?.roleLabel) return isEn ? (override.roleLabelEn || override.roleLabel) : override.roleLabel;
  const lifeType = getLifeType(fish);
  const secondaryCategory = getSecondaryCategory(fish);
  const tools = getToolFunctions(fish);
  if (secondaryCategory === '水母') return isEn ? 'Ornamental Creature / Specialized Tank' : '观赏生物 / 特殊缸体';
  if (secondaryCategory === '海葵') return isEn ? 'Ornamental Creature / Marine Care' : '观赏生物 / 海水特殊养护';
  if (lifeType === 'plant') return isEn ? 'Aquatic Plant / Aquascape Flora' : '水草造景 / 环境植物';
  if (lifeType === 'hardscape') return isEn ? 'Hardscape / Aquascape Material' : '造景素材 / 环境配置';
  if (lifeType === 'coral') return isEn ? 'Reef Coral / Marine Ecosystem' : '礁岩珊瑚 / 海水生态';
  if (tools.includes('除藻')) return lifeType === 'invertebrate' ? (isEn ? 'Cleaner Shrimp/Snail / Algae Control' : '工具虾螺 / 除藻生物') : (isEn ? 'Utility Creature / Algae Helper' : '工具生物 / 除藻辅助');
  if (tools.includes('清残饵')) return isEn ? 'Bottom Dweller / Scavenger' : '底层生物 / 清残饵';
  if (lifeType === 'reptile') return isEn ? 'Semi-Aquatic / Standalone Tank' : '水陆生物 / 独立规划';
  if (lifeType === 'invertebrate') return isEn ? 'Ornamental Invertebrate / Eco Balance' : '观赏无脊椎 / 生态搭配';
  if (getSpeciesHousingAuthority(fish, isEn).solitaryRequired) return isEn ? 'Feature Specimen / Single Species' : '观赏主角 / 建议单养';
  if (fish.size === 'Small' && fish.temperament === 'Peaceful') return isEn ? 'Small Fish / Schooling Mix' : '小型观赏鱼 / 群游搭配';
  return isEn ? 'Ornamental Creature / Tank Mix' : '观赏生物 / 鱼缸搭配';
};

export const getSpeciesPositioning = (fish: Fish, isEn = false) => {
  const override = speciesTaxonomyOverrides[fish.id];
  if (override?.positioning) return isEn ? (override.positioningEn || override.positioning) : override.positioning;
  const tools = getToolFunctions(fish);
  if (tools.includes('除藻')) return isEn ? 'Suitable as an algae control helper' : '适合作为除藻辅助生物';
  if (tools.includes('清残饵')) return isEn ? 'Suitable bottom dweller for clearing leftover food' : '适合清理残饵的底层生物';
  const housing = getSpeciesHousingAuthority(fish, isEn);
  if (housing.solitaryRequired) return isEn ? 'Best suited for single species keeping' : '更适合单独饲养观察';
  if (housing.minimumGroupSize) return isEn ? `Keep in a group of at least ${housing.minimumGroupSize}; assess tank mates separately` : `建议至少 ${housing.minimumGroupSize} 条/只成群规划；同缸对象仍需单独判断`;
  if (housing.status === 'warning') return isEn ? 'Compatible only after checking tank-mate risks' : '需要先确认同缸对象和行为风险';
  if (fish.difficulty === 'Easy' && fish.size === 'Small') return isEn ? 'Beginner-friendly small ornamental species' : '适合新手的小型观赏生物';
  return fish.temperament === 'Peaceful' ? (isEn ? 'Suitable for peaceful community tanks' : '适合温和社区缸搭配') : (isEn ? 'Requires attention to temperament and tank space' : '需要留意性情和空间');
};

export const getSpeciesFilterTags = (fish: Fish) => {
  const override = speciesTaxonomyOverrides[fish.id];
  const lifeType = getLifeType(fish);
  const taxonomy = getCareTaxonomyPath(fish);
  const tools = getToolFunctions(fish);
  const cleaningTools = tools.filter(tool => tool !== '造景维护');
  const saltwater = isSaltwaterSpecies(fish);
  const temperatureBand = getTemperatureBand(fish);
  const isPlant = lifeType === 'plant';
  const isHardscape = lifeType === 'hardscape';
  const isReptileOrAmphibian = lifeType === 'reptile';
  const isOrnamentalFish = lifeType === 'fish';
  const isPlantedTankInvert =
    lifeType === 'invertebrate'
    && !saltwater
    && !/蟹|crab|Geosesarma|苏拉威西|Caridina dennerli/i.test(`${fish.name} ${fish.scientificName}`);
  const housing = getSpeciesHousingAuthority(fish);
  const canonicalHousingTag = housing.communityCategory === '需观察' ? null : housing.communityCategory;
  const grassTankSuitable = !saltwater && !isHardscape && (
    isPlant
    || isPlantedTankInvert
    || (isOrnamentalFish && fish.temperament === 'Peaceful' && fish.size !== 'Large')
  );
  const isBeginnerFriendly =
    fish.difficulty === 'Easy'
    && !isHardscape
    && !isReptileOrAmphibian
    && fish.size !== 'Large'
    && fish.temperament !== 'Aggressive';
  const isCoolWaterShrimp = /水晶虾|Caridina logemanni|Caridina cantonensis/i.test(`${fish.name} ${fish.scientificName}`);

  const functionTags = uniqueValues(override?.functionTags || [
    isBeginnerFriendly ? '新手好养' : null,
    isBeginnerFriendly ? '新手入门' : null,
    fish.difficulty === 'Easy' ? '简单' : null,
    fish.difficulty === 'Medium' ? '中等' : null,
    fish.difficulty === 'Hard' ? '困难' : null,
    cleaningTools.length > 0 ? '清洁工具' : null,
    tools.includes('除藻') ? '除藻' : null,
    tools.includes('清残饵') ? '清残饵' : null,
    (lifeType === 'fish' || lifeType === 'invertebrate') && isSmallTankFriendlySpecies(fish) ? '小缸适合' : null,
    isOrnamentalFish ? '观赏鱼' : null,
    grassTankSuitable ? '适合草缸' : null,
    isPlant || isHardscape ? '水草造景' : null,
    canonicalHousingTag,
  ]);

  const environmentTags = uniqueValues(override?.environmentTags || [
    saltwater ? '海水' : '淡水',
    !saltwater && temperatureBand === '冷水' ? '淡水冷水' : null,
    !saltwater && temperatureBand === '热带' ? '淡水热带' : null,
    !saltwater && temperatureBand === '广温' ? '淡水广温' : null,
    grassTankSuitable ? '草缸' : null,
    (lifeType === 'fish' || lifeType === 'invertebrate') && isSmallTankFriendlySpecies(fish) ? '小缸' : null,
    isHardscape ? null : (temperatureBand === '热带' && !isCoolWaterShrimp ? '需加热' : '不需加热'),
  ]);

  return {
    functionTags,
    environmentTags,
    difficultyTags: uniqueValues([
      fish.difficulty === 'Easy' ? '简单' : null,
      fish.difficulty === 'Medium' ? '中等' : null,
      fish.difficulty === 'Hard' ? '困难' : null,
    ]),
    housingTags: uniqueValues([housing.communityCategory, housing.label]),
    searchKeywords: uniqueValues([
      fish.name,
      fish.scientificName,
      fish.category,
      fish.description,
      canonicalHousingTag,
      housing.label,
      housing.advice,
      taxonomy.waterType,
      taxonomy.variety,
      getSpeciesRoleLabel(fish),
      ...tools,
      ...getSpeciesAliases(fish),
    ]).map(value => value.toLowerCase()),
  };
};

export const getSpeciesFunctionTags = (fish: Fish) => {
  const preferred = ['新手好养', '除藻', '清残饵', '小缸适合', '适合草缸', '适合混养', '谨慎混养', '建议单养'];
  const tags = getSpeciesFilterTags(fish).functionTags;
  return preferred.filter(tag => tags.includes(tag)).slice(0, 3);
};

export const isSpeciesCompatibleWithWaterType = (fish: Fish, waterType?: Aquarium['waterType']) => (
  waterType === 'Saltwater' ? isSaltwaterSpecies(fish) : !isSaltwaterSpecies(fish)
);

export const getDisplayableSpecies = (source: Fish[] = fishData) => source.filter((fish) => {
  const lifeType = getLifeType(fish);
  return lifeType !== 'plant' && lifeType !== 'hardscape';
});

export const getSecondaryCategories = (fishes: Fish[], lifeTypeFilter: string) => {
  if (lifeTypeFilter === 'All') return [];
  const order = secondaryCategoryOrder[lifeTypeFilter] || [];
  const cats = Array.from(
    new Set(
      fishes
        .filter((fish) => getEncyclopediaLifeType(fish) === lifeTypeFilter)
        .map((fish) => getSecondaryCategory(fish))
        .filter(Boolean),
    ),
  );

  return cats.sort((a, b) => {
    const aIndex = order.indexOf(a);
    const bIndex = order.indexOf(b);
    if (aIndex !== -1 || bIndex !== -1) {
      return (aIndex === -1 ? 999 : aIndex) - (bIndex === -1 ? 999 : bIndex);
    }
    return a.localeCompare(b, 'zh-Hans-CN');
  });
};

export const getLifeTypeCounts = (fishes: Fish[], lifeTypeIds: string[]) => lifeTypeIds.reduce<Record<string, number>>((acc, item) => {
  acc[item] = fishes.filter((fish) => getEncyclopediaLifeType(fish) === item).length;
  return acc;
}, {});

export const speciesService = {
  list: (input: unknown): SpeciesListOutput => {
    const parsed = speciesListInputSchema.safeParse(input);
    if (!parsed.success) {
      loggerService.warn({
        module: 'species',
        action: 'list',
        message: 'Species list input failed schema validation',
        details: parsed.error.flatten(),
      });
      return { items: [], total: 0 };
    }

    const { searchTerm, lifeType, category, includeScenery, limit } = parsed.data;
    const normalizedSearch = searchTerm.trim().toLowerCase();
    const source = includeScenery ? fishData : getDisplayableSpecies();
    const items = source
      .filter((fish) => lifeType === 'All' || getLifeType(fish) === lifeType || getEncyclopediaLifeType(fish) === lifeType)
      .filter((fish) => category === '全部' || getSecondaryCategory(fish) === category)
      .filter((fish) => {
        if (!normalizedSearch) return true;
        return fish.name.toLowerCase().includes(normalizedSearch) || fish.scientificName.toLowerCase().includes(normalizedSearch);
      })
      .slice(0, limit);

    loggerService.info({ module: 'species', action: 'list', message: 'Species list generated', details: { total: items.length } });
    return { items, total: items.length };
  },

  detail: (input: unknown): SpeciesDetailOutput => {
    const parsed = speciesDetailInputSchema.safeParse(input);
    if (!parsed.success) {
      loggerService.warn({
        module: 'species',
        action: 'detail',
        message: 'Species detail input failed schema validation',
        details: parsed.error.flatten(),
      });
      return { item: null };
    }

    const item = fishData.find((fish) => fish.id === parsed.data.speciesId) || null;
    loggerService.info({ module: 'species', action: 'detail', message: 'Species detail read', details: { speciesId: parsed.data.speciesId } });
    return { item };
  },
};
