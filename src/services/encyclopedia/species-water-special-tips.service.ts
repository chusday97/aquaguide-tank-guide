import type { Fish } from '../../types';
import { getReviewedSpeciesKnowledgeForFish } from '../../modules/knowledge/speciesKnowledge';
import { getKnowledgeSource } from '../../modules/knowledge/knowledgeSources';

export type SpeciesWaterSpecialTip = {
  id: string;
  titleZh: string;
  detailZh: string;
  titleEn: string;
  detailEn: string;
  sourcePublisher: string;
  sourceUrl: string;
};

type AuditedTip = Omit<SpeciesWaterSpecialTip, 'id' | 'sourcePublisher' | 'sourceUrl'> & {
  scientificName: string;
  checkedEnvironmentPhrase: string;
  reviewedSourceId: string;
};

/** Compact, reviewed *environment* interpretations; no new fact thresholds.
 * The exact species, reviewer note and source must ALL agree before display.
 * Parent, cultivar, ecological-only and trade-name guesses are not eligible.
 */
const auditedTips: Readonly<Record<string, AuditedTip>> = {
  sp_0011: {
    scientificName: 'Xiphophorus maculatus',
    checkedEnvironmentPhrase: '偏好中等硬度或更硬的水',
    reviewedSourceId: 'seriouslyfish-xiphophorus-maculatus',
    titleZh: '先查原水硬度', detailZh: '月光鱼偏向中硬或较硬的水。换水前测一下自来水 GH，尽量保持来源和硬度稳定；不要忽然用大量纯水替换原水。',
    titleEn: 'Check hardness before changing water', detailEn: 'Platies prefer moderately hard or harder water. Check the source-water GH and keep replacement water consistent instead of making abrupt shifts.',
  },
  sp_0013: {
    scientificName: 'Otocinclus vittatus',
    checkedEnvironmentPhrase: '成熟、稳定且有持续藻膜/生物膜',
    reviewedSourceId: 'aquariumcoop-otocinclus-catfish',
    titleZh: '不要急着把小精灵放进新缸', detailZh: '优先选择过滤已成熟、叶片和沉木等表面有稳定生物膜的鱼缸；不能把小精灵当作不用投喂的“清洁工”。清理藻膜时保留足够可觅食的表面，并观察是否消瘦。',
    titleEn: 'Use a mature, biofilm-rich aquarium', detailEn: 'Otocinclus need an established, stable tank with grazing biofilm. Do not add them as disposable algae cleaners or remove all grazing surfaces; watch for weight loss.',
  },
  sp_0018: {
    scientificName: 'Chindongo socolofi',
    checkedEnvironmentPhrase: '马拉维湖 Mbuna',
    reviewedSourceId: 'seriouslyfish-pseudotropheus-socolofi',
    titleZh: '稳定维持偏碱的适宜水质', detailZh: '此种马拉维湖慈鲷有明确的偏碱性水质需求。换水时核对 pH 和硬度，优先保持稳定；不要把软水弱酸型热带鱼的养护做法直接套用。',
    titleEn: 'Keep appropriate alkaline conditions stable', detailEn: 'This Malawi mbuna requires suitable alkaline water. Check pH and hardness of replacement water; do not copy soft, acidic-water care routines.',
  },
  sp_0019: {
    scientificName: 'Pterophyllum altum',
    checkedEnvironmentPhrase: 'very soft, acidic, high-temperature aquarium requirement',
    reviewedSourceId: 'seriouslyfish-pterophyllum-altum',
    titleZh: '关注软水、酸碱度与较高水温', detailZh: '本种对偏软、偏酸且相对较温暖的水有专门要求。先确认来源水及鱼缸 pH、GH 与温度，再规划逐步调整；不要为了追一个数字突然用药剂调酸。',
    titleEn: 'Monitor soft, acidic and warm conditions', detailEn: 'Altum angelfish need soft, acidic and relatively warm water. Check source and tank water before gradual adjustments; avoid abrupt chemical pH changes.',
  },
  sp_0020: {
    scientificName: 'Phenacogrammus interruptus',
    checkedEnvironmentPhrase: '稳定、清洁且有良好循环',
    reviewedSourceId: 'seriouslyfish-phenacogrammus-interruptus',
    titleZh: '比追求单次数值更重要的是清洁与稳定', detailZh: '刚果美人对水质变化较敏感。维持成熟过滤和适当水体循环，增鱼、清洗滤材或换水后留意呼吸与游动状态；避免一次性大幅改变环境。',
    titleEn: 'Prioritise stable, clean circulating water', detailEn: 'Congo tetras can be sensitive to changing conditions. Maintain mature filtration and suitable circulation, and observe them closely after stocking or maintenance.',
  },
  sp_0039: {
    scientificName: 'Pseudogastromyzon fangi',
    checkedEnvironmentPhrase: 'fast-flowing, highly oxygenated conditions',
    reviewedSourceId: 'loaches-online-pseudogastromyzon-fangi',
    titleZh: '保持水流和溶氧，别只看温度', detailZh: '方氏拟腹吸鳅适应清凉、流动且含氧充足的水体。设置持续循环和合适的水面扰动，留意过滤出水、溶氧和石面生物膜；不要把它当作适合闷热静水的小鱼。',
    titleEn: 'Maintain circulation and oxygenation', detailEn: 'This hillstream loach favours cool, moving, oxygenated water. Check circulation, surface agitation and mature grazing surfaces, not temperature alone.',
  },
  sp_0126: {
    scientificName: 'Chromobotia macracanthus',
    checkedEnvironmentPhrase: '成熟、洁净、富氧且有一定水流',
    reviewedSourceId: 'seriouslyfish-chromobotia-macracanthus',
    titleZh: '大体型群居鱼要保持成熟过滤和充足溶氧', detailZh: '三间鼠长期需要成熟、洁净、富氧且有适度水流的水体。按成鱼体型和鱼群数量检查过滤负荷与水体循环，不能因为幼鱼暂时很小就减少维护。',
    titleEn: 'Maintain mature filtration and oxygenation', detailEn: 'Clown loaches require mature, clean and oxygenated water with some flow. Size filtration and maintenance to adult fish and group load, not juvenile size.',
  },
  sp_0437: {
    scientificName: 'Poecilia sphenops',
    checkedEnvironmentPhrase: '不把“加盐”当作替代硬度管理的通用规则',
    reviewedSourceId: 'seriouslyfish-poecilia-sphenops',
    titleZh: '玛丽鱼不是靠随手加盐来维持水质', detailZh: '长期更适合中硬到硬、偏碱性的条件。优先测量和维持原水 GH、pH；不要用盲目加盐代替正确的硬度管理。',
    titleEn: 'Do not substitute salt for hardness control', detailEn: 'Mollies usually favour moderately hard to hard, alkaline water. Check GH and pH of source water rather than routinely adding salt to compensate.',
  },
  sp_0438: {
    scientificName: 'Xiphophorus hellerii',
    checkedEnvironmentPhrase: '偏好中硬到硬',
    reviewedSourceId: 'seriouslyfish-xiphophorus-hellerii',
    titleZh: '用稳定的中硬到硬水养护红剑鱼', detailZh: '换水时关注原水 GH 和 pH，维持接近中性到偏碱且稳定的环境。不要因旧目录温度范围较宽，就忽略水温骤变的风险。',
    titleEn: 'Keep stable moderately hard to hard water', detailEn: 'Swordtails favour moderately hard or harder water near neutral to alkaline pH. Match source water and avoid sudden temperature swings.',
  },
  sp_0448: {
    scientificName: 'Mikrogeophagus ramirezi',
    checkedEnvironmentPhrase: '成熟、洁净且稳定的高温淡水环境',
    reviewedSourceId: 'seriouslyfish-mikrogeophagus-ramirezi',
    titleZh: '荷兰凤凰更需要成熟且稳定的高温水体', detailZh: '先确认过滤系统稳定且能持续保持该鱼适宜水温，再考虑入鱼。高水温时特别留意循环和溶氧；换水前检查新旧水温和 pH，避免突然变化。',
    titleEn: 'Prioritise mature, stable warm-water conditions', detailEn: 'Ram cichlids need an established, clean, consistently warm tank. Check circulation and oxygenation in warm water and match replacement-water temperature and pH.',
  },
};

export function getSpeciesWaterSpecialTip(fish: Fish, identityHeld: boolean): SpeciesWaterSpecialTip | null {
  if (identityHeld) return null;
  const rule = auditedTips[fish.id];
  if (!rule || rule.scientificName !== fish.scientificName) return null;
  const evidence = getReviewedSpeciesKnowledgeForFish(fish)?.environment;
  if (evidence?.evidence.reviewStatus !== 'reviewed'
    || !evidence.notes?.some(note => note.includes(rule.checkedEnvironmentPhrase))
    || !evidence.evidence.sourceIds.includes(rule.reviewedSourceId)) return null;
  const source = getKnowledgeSource(rule.reviewedSourceId);
  if (!source || source.reviewStatus !== 'reviewed' || !source.url?.startsWith('https://')) return null;
  return {
    id: fish.id, titleZh: rule.titleZh, detailZh: rule.detailZh,
    titleEn: rule.titleEn, detailEn: rule.detailEn,
    sourcePublisher: source.publisher, sourceUrl: source.url,
  };
}
