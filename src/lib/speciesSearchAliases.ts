import type { Fish } from '../types';

type CommonAliasRule = {
  match: (fish: Fish, name: string, scientific: string) => boolean;
  aliases: readonly string[];
};

const COMMON_SPECIES_ALIAS_RULES: readonly CommonAliasRule[] = [
  {
    match: (_fish, _name, scientific) => scientific.includes('betta splendens'),
    aliases: ['泰国斗鱼', '暹罗斗鱼', 'thai betta', 'siamese fighting fish'],
  },
  {
    match: (_fish, name, scientific) => scientific.includes('xiphophorus maculatus') || name.includes('月光鱼'),
    aliases: ['米奇鱼', '米奇', 'mickey mouse platy'],
  },
  {
    match: (_fish, _name, scientific) => scientific.includes('ancistrus'),
    aliases: ['大胡子', '黄金大胡子', '胡子异型', 'bristlenose'],
  },
  {
    match: (_fish, _name, scientific) => scientific.includes('corydoras'),
    aliases: ['鼠鱼', 'cory'],
  },
  {
    match: (_fish, name, scientific) =>
      scientific.includes('paracheirodon')
      || scientific.includes('hyphessobrycon')
      || scientific.includes('hemigrammus')
      || name.includes('红绿灯')
      || name.includes('宝莲灯'),
    aliases: ['灯鱼', 'tetra'],
  },
];

export const getCommonSpeciesSearchAliases = (fish: Fish): string[] => {
  const name = (fish.name || '').toLowerCase();
  const scientific = (fish.scientificName || '').toLowerCase();
  const result = new Set<string>();
  for (const rule of COMMON_SPECIES_ALIAS_RULES) {
    if (rule.match(fish, name, scientific)) {
      for (const alias of rule.aliases) {
        result.add(alias.toLowerCase());
      }
    }
  }
  return Array.from(result);
};

export const matchesFishSearchKeyword = (fish: Fish, rawKeyword: string): boolean => {
  const keyword = rawKeyword.trim().toLowerCase();
  if (!keyword) return true;
  if (
    fish.name.toLowerCase().includes(keyword)
    || fish.scientificName.toLowerCase().includes(keyword)
    || fish.category.toLowerCase().includes(keyword)
  ) {
    return true;
  }
  return getCommonSpeciesSearchAliases(fish).some(alias => alias.includes(keyword));
};
