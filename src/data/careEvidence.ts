import type { CareTopic } from './careTopicsData';
import { careActionEvidenceBindings } from './careActionEvidenceBindings.generated';

export type CareReferenceReviewStatus = 'reviewed' | 'draft';

export interface CareReference {
  id: string;
  title: string;
  publisher: string;
  url: string;
  supports: string;
  reviewStatus: CareReferenceReviewStatus;
  /** Source-document attribution/license, not permission to execute the Guide's actions. */
  author?: string;
  lastUpdated?: string;
  license?: string;
  licenseUrl?: string;
  usageNote?: string;
}

export type CareActionKind = 'immediate' | 'avoid' | 'observe' | 'recheck' | 'next';
export type CareActionExecutionStatus = 'executable' | 'review_required';
export type CareEvidenceBindingStatus = 'explicit_candidate' | 'stale_candidate' | 'heuristic_candidate';

export interface CareActionEvidence {
  id: string;
  kind: CareActionKind;
  text: string;
  supportSummary: string;
  reviewStatus: CareReferenceReviewStatus;
  citations: CareReference[];
  executionStatus: CareActionExecutionStatus;
  bindingStatus: CareEvidenceBindingStatus;
  executionReason?: string;
}

const sources = {
  aquariumManagement: {
    id: 'merck-aquarium-management',
    title: 'Management of Aquarium Fish',
    publisher: 'Merck Veterinary Manual',
    url: 'https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquarium-fish/management-of-aquarium-fish',
    supports: '水质排查、生物过滤、隔离观察，以及原因未明时避免盲目用药。',
    reviewStatus: 'reviewed',
  },
  fishHome: {
    id: 'merck-providing-fish-home',
    title: 'Providing a Home for Fish',
    publisher: 'Merck Veterinary Manual',
    url: 'https://www.merckvetmanual.com/all-other-pets/fish/providing-a-home-for-fish',
    supports: '新水除氯、常规水质检测、温度与鱼缸环境管理。',
    reviewStatus: 'reviewed',
  },
  rspcaEnvironment: {
    id: 'rspca-fish-environment',
    title: 'Creating a suitable environment for fish',
    publisher: 'RSPCA',
    url: 'https://www.rspca.org.uk/adviceandwelfare/pets/fish/environment',
    supports: '过滤、换水、除氯、温度匹配和新缸循环的基础操作。',
    reviewStatus: 'reviewed',
  },
  seachemFilterMaintenance: {
    id: 'seachem-freshwater-filter-maintenance',
    title: 'Guide: Caring for the Freshwater Tank — Filter Maintenance',
    publisher: 'Seachem Knowledge Base',
    url: 'https://seachem.zendesk.com/hc/en-us/articles/360038209893-Guide-Caring-for-the-Freshwater-Tank',
    supports: 'Filter Maintenance: unplug filter, assess mechanical versus biological media, use removed tank water for biofilter media, avoid replacing all bacteria-bearing cartridges and restart the filter.',
    reviewStatus: 'reviewed', // document reviewed; no Care action is automatically reviewed
  },
  ntLabsFilterCleaning: {
    id: 'nt-labs-aquarium-filter-cleaning',
    title: 'How to clean an aquarium filter',
    publisher: 'NT Labs',
    url: 'https://www.nt-labs.com/knowledge-hub/how-to-clean-an-aquarium-filter/',
    supports: 'Differentiate tank-water rinsing of bacteria-bearing filter sponges from tap-water rinsing of mechanical-only filter wool/prefilter cartridges.',
    reviewStatus: 'reviewed', // source qualification does not grant action-level review
  },
  rspcaAuWaterQuality: {
    id: 'rspca-au-fish-water-quality',
    title: 'Why is water quality important when setting up a fish aquarium?',
    publisher: 'RSPCA Australia',
    url: 'https://kb.rspca.org.au/categories/companion-animals/fish/why-is-water-quality-important-when-setting-up-a-fish-aquarium',
    author: 'Dr Rob Jones (The Aquarium Vet)',
    lastUpdated: '2024-05-01',
    license: 'CC BY-NC-ND 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-nc-nd/4.0/',
    usageNote: '仅链接原文、署名及独立事实概述；非商业与禁止演绎转载限制仍有效，不复制或改编原文。',
    supports: 'Care21 的水质检测与氮循环、换水前处理自来水中的氯与氯胺、日常部分换水须视鱼缸状态调整；不批准固定比例或紧急处置。过滤清洁部分支持轻洗滤材及保留硝化细菌。',
    reviewStatus: 'reviewed', // document identified; Care21 actions stay independently unreviewed
  },
  ncsuAquariumPowerOutage: {    id: 'ncsu-aquarium-power-outage',
    title: 'Dealing With Aquariums and Ponds During Power Outages',
    publisher: 'NC State College of Veterinary Medicine',
    url: 'https://cvm.ncsu.edu/news/dealing-with-aquariums-and-ponds-during-power-outages/',
    supports: '冬季停电时可从缸体外部使用毛毯、睡袋或报纸减少热量散失，并用温度计持续监测；安全备用电源应优先保障加热器与泵/过滤等关键设备。',
    reviewStatus: 'reviewed',
  },
  fishNutrition: {
    id: 'merck-fish-nutrition',
    title: 'Nutrition in Fish',
    publisher: 'Merck Veterinary Manual',
    url: 'https://www.merckvetmanual.com/management-and-nutrition/nutrition-exotic-and-zoo-animals/nutrition-in-fish',
    supports: '根据物种选择食物、控制投喂并避免营养或残饵问题。',
    reviewStatus: 'reviewed',
  },
  routineHealth: {
    id: 'merck-routine-fish-health',
    title: 'Routine Health Care of Fish',
    publisher: 'Merck Veterinary Manual',
    url: 'https://www.merckvetmanual.com/all-other-pets/fish/routine-health-care-of-fish',
    supports: '先检查水质、营养、清洁和隔离，再决定是否需要专业诊疗。',
    reviewStatus: 'reviewed',
  },
  fishReproduction: {
    id: 'merck-fish-reproduction',
    title: 'Breeding and Reproduction of Fish',
    publisher: 'Merck Veterinary Manual',
    url: 'https://www.merckvetmanual.com/all-other-pets/fish/breeding-and-reproduction-of-fish',
    supports: '胎生观赏鱼包括孔雀鱼、玛丽鱼等；幼鱼保护应优先维持与主缸相近的稳定条件、提供遮蔽物，并可使用有水交换的育苗网或稳定育苗环境，而不是把固定温差或固定水量当作通用催产方案。',
    reviewStatus: 'reviewed',
  },
  guppyGestationalStress: {
    id: 'jfb-guppy-gestational-stress',
    title: 'Premature birth stunts early growth and is a possible driver of stress-induced maternal effects in the guppy Poecilia reticulata',
    publisher: 'Journal of Fish Biology (PubMed)',
    url: 'https://pubmed.ncbi.nlm.nih.gov/31846081/',
    supports: '孔雀鱼妊娠期应激可缩短妊娠期，并与幼鱼早期生长受抑相关；该证据仅用于支持避免把应激刺激当作常规催产手段，不外推为玛丽鱼等其它胎生鱼的固定治疗阈值。',
    reviewStatus: 'reviewed',
  },
  aquariumFishOverview: {
    id: 'merck-aquarium-fish-overview',
    title: 'Overview of Aquarium Fish',
    publisher: 'Merck Veterinary Manual',
    url: 'https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquarium-fish/overview-of-aquarium-fish',
    supports: '持续浮力/鱼鳔或内部结构异常可通过鱼类临床检查与影像学进一步评估；X 光、超声以及必要时 CT/MRI 对鱼鳔和内部肿块特别有价值。',
    reviewStatus: 'reviewed',
  },
  fishTaxonomy: {
    id: 'merck-fish-taxonomy',
    title: 'Fish Taxonomy',
    publisher: 'Merck Veterinary Manual',
    url: 'https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquarium-fish/fish-taxonomy',
    supports: '鱼类气囊结构和摄食/浮力关系存在物种差异；部分 fancy goldfish（如 oranda、ryukin）可因吞气出现浮力问题，改用下沉饲料可减少这一特定风险，不能泛化成所有鱼的“便秘处理”。',
    reviewStatus: 'reviewed',
  },
  bacterialFishDiseases: {
    id: 'merck-bacterial-fish-diseases',
    title: 'Bacterial Diseases of Fish',
    publisher: 'Merck Veterinary Manual',
    url: 'https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquarium-fish/bacterial-diseases-of-fish',
    supports: '细菌性鱼病的环境诱因、培养诊断与药敏边界，以及抗菌治疗应依据病原和敏感性结果选择。',
    reviewStatus: 'reviewed',
  },
  parasiticFishDiseases: {
    id: 'merck-parasitic-fish-diseases',
    title: 'Parasitic Diseases of Fish',
    publisher: 'Merck Veterinary Manual',
    url: 'https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquarium-fish/parasitic-diseases-of-fish',
    supports: '观赏鱼内鞭毛虫、Cryptobia 和肠道寄生虫的消瘦表现、湿片/直接观察诊断边界，以及不同病原需要不同处理；Spironucleus 的甲硝唑治疗不能泛化到所有消瘦或所有内寄。',
    reviewStatus: 'reviewed',
  },
  monogeneanFishParasites: {
    id: 'uf-ifas-monogenean-fish-parasites',
    title: 'Monogenean Parasites of Fish',
    publisher: 'UF/IFAS Extension',
    url: 'https://edis.ifas.ufl.edu/publication/FA033/pdf',
    supports: '单殖吸虫需结合皮肤/鳃湿片确认；不同单殖吸虫对盐度耐受差异很大，孔雀鱼 Gyrodactylus 研究中约 3 g/L 盐度曾使部分种类数量增加，因此低盐不能泛化为通用杀虫方案。',
    reviewStatus: 'reviewed',
  },
  ammoniaInAquaticSystems: {
    id: 'uf-ifas-ammonia-aquatic-systems',
    title: 'Ammonia in Aquatic Systems',
    publisher: 'UF/IFAS Extension',
    url: 'https://edis.ifas.ufl.edu/publication/FA031/pdf',
    supports: '氨问题必须通过水质检测确认；小型系统可通过减少过量饲料、纠正水质和换水降低氨负荷，但鱼苗对停食更敏感，应避免把成鱼处理机械套用到幼鱼。',
    reviewStatus: 'reviewed',
  },
  mycoticFishDiseases: {
    id: 'merck-mycotic-fish-diseases',
    title: 'Mycotic Diseases of Fish',
    publisher: 'Merck Veterinary Manual',
    url: 'https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquarium-fish/mycotic-diseases-of-fish',
    supports: '水霉等水霉样生物常在外伤、水质或低于物种适温等应激后继发侵入；外部棉絮样病灶需要结合环境与显微检查，而不是只凭外观或统一升温处理。',
    reviewStatus: 'reviewed',
  },
  aquaticEnvironmentalDisease: {
    id: 'merck-aquatic-environmental-disease',
    title: 'Environmental Diseases of Aquatic Animals in Aquatic Systems',
    publisher: 'Merck Veterinary Manual',
    url: 'https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquatic-systems/environmental-diseases-of-aquatic-animals-in-aquatic-systems',
    supports: '气体过饱和可造成浮力异常、眼部/鳍部气泡与凸眼；处理核心是强力曝气并修复水泵、管路或进水造成的气体过饱和。温度应按物种维持稳定，突然数度温变本身可造成应激；Merck 对搬运/转运给出的通用保守原则是温度变化不超过约1°C/小时，同时明确不同鱼种耐受速度可能更高或更低。',
    reviewStatus: 'reviewed',
  },
  fishDisorders: {
    id: 'merck-fish-disorders',
    title: 'Disorders and Diseases of Fish',
    publisher: 'Merck Veterinary Manual',
    url: 'https://www.merckvetmanual.com/all-other-pets/fish/disorders-and-diseases-of-fish',
    supports: 'Aeromonas 等细菌感染可出现腹水/松果鳞、溃疡和凸眼；外观不能直接指定单一病原或药物治疗，也支持鱼类凸眼/眼病的鉴别边界。',
    reviewStatus: 'reviewed',
  },
  fdaAquacultureDrugs: {
    id: 'fda-approved-aquaculture-drugs',
    title: 'Approved Aquaculture Drugs',
    publisher: 'U.S. Food and Drug Administration',
    url: 'https://www.fda.gov/animal-veterinary/aquaculture/approved-aquaculture-drugs',
    supports: '水产化学/药物治疗具有具体鱼种、用途、适应证和产品标签边界；Flavobacterium 与 Saprolegnia 相关获批处理不能泛化为所有观赏鱼或按颜色估药。',
    reviewStatus: 'reviewed',
  },
  ornamentalFishAntibiotics: {
    id: 'uf-ifas-ornamental-fish-antibiotics',
    title: 'Use of Antibiotics in Ornamental Fish Aquaculture',
    publisher: 'UF/IFAS Extension',
    url: 'https://edis.ifas.ufl.edu/publication/FA084/pdf',
    supports: '观赏鱼细菌病应优先由鱼病专业人员/实验室培养并做药敏；在样本分析前不应盲目启动抗菌治疗。',
    reviewStatus: 'reviewed',
  },
  marineGuide: {
    id: 'uf-ifas-marine-aquarium-guide',
    title: 'Marine Aquarium Project Book',
    publisher: 'UF/IFAS Extension',
    url: 'https://edis.ifas.ufl.edu/publication/4H433/pdf',
    supports: '海水缸用水、盐度、过滤、基础维护和常见藻类问题。',
    reviewStatus: 'reviewed',
  },
  ichWhiteSpot: {
    id: 'uf-ifas-ich-white-spot',
    title: 'Ichthyophthirius multifiliis (White Spot) Infections in Fish',
    publisher: 'UF/IFAS Extension',
    url: 'https://edis.ifas.ufl.edu/publication/FA006/pdf',
    supports: '白点病诊断边界、治疗时机、4–5 g/L 盐疗 7–10 天、隔天清理虫囊/残渣，以及硫酸铜和福尔马林的安全边界。',
    reviewStatus: 'reviewed',
  },
  aquaticPlants: {
    id: 'uf-ifas-aquatic-plants',
    title: 'Freshwater Ornamental Aquatic Plant Production in Florida',
    publisher: 'UF/IFAS Extension',
    url: 'https://edis.ifas.ufl.edu/publication/FA251/pdf',
    supports: '水生植物基础背景；家庭草缸具体处理步骤仍需专项园艺来源复核。',
    reviewStatus: 'draft',
  },
  aquaticPlantHitchhikerPrevention: {
    id: 'penn-state-aquatic-plant-hitchhiker-prevention',
    title: 'Facts About Aquatic Invasive Species and Water Gardens',
    publisher: 'Penn State Extension',
    url: 'https://extension.psu.edu/facts-about-aquatic-invasive-species-and-water-gardens',
    supports: '新引入水生植物应在浅色容器中冲洗并检查、移除随附动物和植物碎片；化学清洗方法具有植物类型边界，不应把同一种浸泡方案泛化到所有沉水植物。',
    reviewStatus: 'reviewed',
  },
  aquaticPlantQuarantine: {
    id: 'okstate-water-garden-quarantine',
    title: 'Water Gardens – A Low Management Approach',
    publisher: 'Oklahoma State University Extension',
    url: 'https://extension.okstate.edu/fact-sheets/water-gardens-a-low-management-approach',
    supports: '新水生植物应隔离观察后再进入既有系统；隔离有助于发现和移除 hitchhiker，多数情况下不推荐把强烈化学浸泡作为默认去寄生处理。',
    reviewStatus: 'reviewed',
  },
} satisfies Record<string, CareReference>;

const sourceById = new Map<string, CareReference>(Object.values(sources).map(reference => [reference.id, reference]));

/** Shared source metadata only; the separate action review registry remains authoritative. */
export const getCareReferenceById = (id: string): CareReference | undefined => sourceById.get(id);

const uniqueReferences = (items: CareReference[]) => (
  items.filter((item, index, list) => list.findIndex(candidate => candidate.id === item.id) === index)
);

// Only IDs placed in this registry after a person compares the exact action
// against the cited passage may be exposed as reviewed. Keyword matching below
// only proposes candidate sources and must never grant review status.
export type CareActionHumanReview = {
  reviewedAt: string;
  reviewedBy: string;
  reviewedText: string; // exact action string signed off by the reviewer
  citationIds: string[];
  // Pinpoint sections tied to each selected source, recorded by the actual reviewer.
  evidencePassageLocators: Array<{ citationId: string; locator: string }>;
};

export const hasCareReviewPassageLocators = (review: CareActionHumanReview): boolean => (
  Array.isArray(review.evidencePassageLocators)
  && review.citationIds.length > 0
  && review.citationIds.every(id => review.evidencePassageLocators.some(
    entry => entry.citationId === id && typeof entry.locator === 'string'
      && entry.locator.trim().length >= 8 && !/^(?:待核验|pending|unknown|n\/a)/i.test(entry.locator.trim()),
  ))
  && review.evidencePassageLocators.every(entry => review.citationIds.includes(entry.citationId))
);

export const careActionReviewRegistry: Record<string, CareActionHumanReview> = {};

export const getCareCandidateReferences = (topic: CareTopic, actionText: string): CareReference[] => {
  const text = `${topic.title} ${topic.category} ${topic.summary} ${topic.keywords.join(' ')} ${actionText}`;
  const references: CareReference[] = [];

  // Evidence-candidate discovery must follow the specific Guide task, not a
  // broad taxonomy that can mix unrelated breeding and equipment maintenance.
  const actionIntent = `${topic.title} ${topic.summary} ${actionText}`;
  if (/过滤器|滤材|滤棉/.test(topic.title)) {
    references.push(sources.seachemFilterMaintenance, sources.rspcaAuWaterQuality);
    if (/纯机械|预滤棉|自来水|冲洗|漂洗/.test(actionText)) references.push(sources.ntLabsFilterCleaning);
  }
  // Care21: only bind this source where its water-quality / conditioning
  // passages match the action. Do NOT claim it supports the emergency-ammonia
  // exception or thereby grant approval of any whole action.
  if (topic.id === 'care_21' && /氯|硝酸盐|亚硝酸盐|未经处理的自来水/.test(actionText)) {
    references.push(sources.rspcaAuWaterQuality);
  }
  if (/海缸|海水|比重|珊瑚|海葵|小丑鱼/.test(text)) references.push(sources.marineGuide, sources.aquariumManagement);
  if (/水草|藻|黄叶|烂叶|CO2|光照|肥料/.test(text)) references.push(sources.aquaticPlants, sources.rspcaEnvironment);
  if (/水草|水生植物|aquatic plant|蜗牛|卵团|snail egg|hitchhiker|夹带/i.test(text)) references.push(sources.aquaticPlantHitchhikerPrevention, sources.aquaticPlantQuarantine);
  if (/喂|饲料|拒食|开口|残饵|营养/.test(text)) references.push(sources.fishNutrition, sources.routineHealth);
  if (/水质|白浊|水浑|氨|亚硝酸|硝酸|换水|自来水|除氯|过滤|滤材|油膜|浮头|增氧|打氧|气泵|温度|加热|新缸/.test(text)) {
    references.push(sources.aquariumManagement, sources.fishHome, sources.rspcaEnvironment);
  }
  if (/水温突降|温度骤降|断电|停电|加热棒|加热器故障|power outage|heater failure|temperature plunge/i.test(text)) {
    references.push(sources.aquaticEnvironmentalDisease, sources.ncsuAquariumPowerOutage, sources.aquariumManagement, sources.rspcaEnvironment);
  }
  if (/死亡|白点|烂尾|白毛|红鳃|异常|检疫|隔离|呼吸|兽医|用药|药浴/.test(text)) {
    references.push(sources.aquariumManagement, sources.routineHealth);
  }
  if (/浮力|鱼鳔|倒立|头朝下|头下尾上|尾巴浮|异常悬停|漂浮|swim bladder|gas bladder|buoyancy|head-down|tail-up/i.test(text)) {
    references.push(sources.routineHealth, sources.aquariumManagement, sources.aquaticEnvironmentalDisease, sources.aquariumFishOverview, sources.fishTaxonomy);
  }
  if (/摇摆|蛇游|原地扭动|游不动|异常游动|抽搐游动|spinning|convulsive swimming|erratic swimming|body sway|shimmies/i.test(text)) {
    references.push(sources.routineHealth, sources.aquariumManagement, sources.aquaticEnvironmentalDisease, sources.fishDisorders, sources.fishHome);
  }
  if (/擦身|擦缸|蹭石|蹭缸|甩身|体外寄生虫|锚头鳋|鱼虱|指环虫|皮肤吸虫|flashing|rubbing|external parasite|anchor worm|fish lice|skin fluke/i.test(text)) {
    references.push(sources.monogeneanFishParasites, sources.routineHealth, sources.aquariumManagement);
  }
  if (/(体外寄生虫|锚头鳋|鱼虱|指环虫|皮肤吸虫|external parasite|anchor worm|fish lice|skin fluke|monogenean)/i.test(text) && /(确认|湿片|显微|产品标签|适用|处理|治疗|药)/i.test(text)) {
    references.push(sources.monogeneanFishParasites, sources.fdaAquacultureDrugs);
  }
  if (/白点|小瓜虫|Ich/i.test(text)) references.push(sources.ichWhiteSpot);
  if (/水霉|Saprolegnia|棉絮|白毛|oomyc|fungal/i.test(text)) references.push(sources.mycoticFishDiseases, sources.parasiticFishDiseases, sources.bacterialFishDiseases, sources.fdaAquacultureDrugs, sources.routineHealth);
  if (/柱状|columnaris|Flavobacterium|鳃丝|烂鳃|细菌性鳃病/i.test(text)) references.push(sources.bacterialFishDiseases, sources.fdaAquacultureDrugs);
  if (/烂尾|烂鳍|鳍损伤|fin rot|fin damage|ragged fin|fin erosion/i.test(text)) references.push(sources.fishDisorders, sources.bacterialFishDiseases, sources.ornamentalFishAntibiotics, sources.routineHealth);
  if (/消瘦|刀片背|腹部深陷|sunken belly|wasting|Spironucleus|六鞭毛|Cryptobia|内寄|肠道蠕虫|线虫|nematod/i.test(text)) references.push(sources.parasiticFishDiseases, sources.bacterialFishDiseases, sources.fishNutrition, sources.routineHealth);
  if (/鱼苗|幼鱼|针尾|夹尾|夹鳍|fry|Gyrodactylus|三代虫|单殖吸虫|monogenean/i.test(text)) references.push(sources.ammoniaInAquaticSystems, sources.monogeneanFishParasites, sources.parasiticFishDiseases, sources.aquaticEnvironmentalDisease, sources.routineHealth);
  if (/炸鳞|腹水|松果|dropsy|pinecone|Aeromonas|产气单胞菌/i.test(text)) references.push(sources.fishDisorders, sources.bacterialFishDiseases, sources.ornamentalFishAntibiotics, sources.routineHealth);
  if (/凸眼|蒙白|蒙眼|眼球|cloudy eye|exophthal|气泡病|气泡眼/i.test(text)) references.push(sources.fishDisorders, sources.aquaticEnvironmentalDisease);
  if (/(蒙眼|眼球|cloudy eye|exophthal)/i.test(text) && /(培养|药敏|敏感性|抗菌|antimicrobial|antibiotic)/i.test(text)) references.push(sources.bacterialFishDiseases, sources.ornamentalFishAntibiotics);
  if (/混养|打架|追咬|密度|领地|躲避/.test(text)) references.push(sources.fishHome, sources.aquariumManagement);
  if (/怀孕|繁殖|鱼苗|母鱼|产后|生产|卵黄囊|临产|胎生/.test(actionIntent)) {
    references.push(sources.fishReproduction, sources.routineHealth, sources.aquariumManagement, sources.aquaticEnvironmentalDisease);
    if (/孔雀鱼|guppy/i.test(actionIntent)) references.push(sources.guppyGestationalStress);
  }

  return uniqueReferences(references.length > 0 ? references : [sources.aquariumManagement]);
};

const getBoundActionReferences = (
  topic: CareTopic,
  actionId: string,
  actionText: string,
): { citations: CareReference[]; bindingStatus: CareEvidenceBindingStatus } => {
  const normalizedText = actionText.trim();
  const binding = careActionEvidenceBindings[actionId];
  if (!binding) {
    return {
      citations: getCareCandidateReferences(topic, actionText),
      bindingStatus: 'heuristic_candidate',
    };
  }
  if (binding.text !== normalizedText) {
    return {
      citations: getCareCandidateReferences(topic, actionText),
      bindingStatus: 'stale_candidate',
    };
  }
  const citations = binding.citationIds
    .map(sourceId => sourceById.get(sourceId))
    .filter((reference): reference is CareReference => Boolean(reference));
  if (citations.length !== binding.citationIds.length || citations.length === 0) {
    return {
      citations: getCareCandidateReferences(topic, actionText),
      bindingStatus: 'stale_candidate',
    };
  }
  return {
    citations: uniqueReferences(citations),
    bindingStatus: 'explicit_candidate',
  };
};

const needsSpecialistReview = (topic: CareTopic, actionText: string) => {
  // A discovery category may mix breeding and routine equipment maintenance.
  // Requiring specialist review for every action in that category makes a
  // verified filter-maintenance action impossible to approve.
  const specificIntent = `${topic.title} ${topic.summary} ${actionText}`;
  return /水草|藻|黄叶|烂叶|CO2|肥料|怀孕|繁殖|鱼苗|母鱼|产后|生产|卵黄囊|珊瑚|海葵/.test(specificIntent);
};

const medicationOrChemicalTreatmentPattern = /高锰酸钾|甲基蓝|黄粉|呋喃|聚维酮碘|碘伏|povidone[- ]?iodine|红霉素|卡那霉素|甲硝唑|metronidazole|抗生素|抗菌药|杀菌药|消炎药|杀虫药|杀虫液|驱虫药|驱虫剂|抗寄生虫|吡喹酮|praziquantel|anti[- ]?parasitic|anti[- ]?fluke|敌百虫|trichlorfon|药浴|下药|硫酸镁|泻盐|眼膏|MgSO4|氯化钠|NaCl|无碘[^，。；;]*盐|粗盐|海盐|盐水/i;
// A single NEGATED generic mention of medicated bathing is a caution, not
// an instruction. A second drug/chemical/bath mention stays review-blocked.
const hasUnreviewedDrugAction = (text: string): boolean => {
  const matches = [...text.matchAll(new RegExp(medicationOrChemicalTreatmentPattern.source, 'gi'))];
  if (!matches.length) return false;
  if (matches.length !== 1 || matches[0][0] !== '药浴') return true;
  const start = matches[0].index ?? 0;
  const priorClause = text.slice(Math.max(0, start - 36), start).split(/[。；;，,!！?？]/).at(-1) || '';
  return !/(?:不(?:要|应|能|可|把|建议)?|避免|禁止|切勿)[^。；;，,]{0,26}$/.test(priorClause);
};
const treatmentContextPattern = /白点|烂尾|烂鳍|失鳔|炸鳞|腹水|蒙眼|凸眼|寄生虫|水霉|肠炎|内寄|烂鳃|蛇游|摇摆|针尾|难产|急救|腐烂|充血|异常悬停|呼吸吞气|水温突降|加热棒故障|断电/;
const preciseTreatmentThresholdPattern = /(?:升温|提温|恒温|加热|水温|温差|pH|PH|停食|断食|换水|药浴|浸泡)[^。；;]{0,36}(?:\d+(?:\.\d+)?\s*(?:°C|℃|度|天|小时|分钟|%|升|L)|四分之一|五分之一|三分之一|一半)/i;

// Symptom-specific high-risk procedures need review even when they contain
// neither a named medication nor one of the older treatment-threshold verbs.
// Match both the neurologic context AND an actual prescribed intervention;
// routine observation must remain executable. No hard-coded Guide ID.
const neurologicDistressContextPattern = /失去方向感|高速打转|螺旋翻滚|旋转病|前庭神经|corkscrew swimming|whirling disease|vestibular disorientation/i;
const neurologicProcedurePattern = /(?:水位|水深|water\s*(?:depth|level))[^。；;\n]{0,40}\d+(?:\s*[-~～至]\s*\d+)?\s*(?:cm|厘米|公分)|(?:换水|抽取|water change|siphon out)[^。；;\n]{0,45}(?:\d+\s*\/\s*\d+|\d+(?:\.\d+)?\s*%|三分之一)|(?:补充|溶入|添加|投喂|浸泡|dose|dissolve)[^。；;\n]{0,50}(?:维生素\s*B|vitamin\s*B)/i;

// Spinal deformity is a sign with several possible causes. Probing suspected
// energized submersible equipment and prescribing supplements as a correction
// are NOT routine observation/maintenance. Review must be action-specific.
// Both context and actual intervention must match, not an ID whitelist.
const spinalSymptomContextPattern = /脊柱.*弯曲|脊柱畸形|骨骼发育异常|脊椎.*弯曲|spinal deformity|scoliosis/i;
const spinalUnreviewedInterventionPattern = /(?:排查|检测|测试|用|使用|probe|test)[^。；;\n]{0,48}(?:漏电|感应电笔|万用表|电压|voltage|multimeter)|(?:补充|拌入|添加|混入|fortify|dose)[^。；;\n]{0,70}(?:维生素\s*C|骨粉|vitamin\s*C|bone meal)/i;
// A fixed fraction of aquarium water is an intervention, not an observation.
// The prior '换水 + number' matcher missed direct '换出20%水体'. Keep negative
// examples ('不要换水1/3') and retrospection ('记录之前换出20%') executable.
// This is a conservative review gate, not a general water-change prescription.
const fixedWaterFractionInstructionPattern = /(?:换出|换掉|抽取|抽出|抽掉|换水|更换|排出|换)\s*(?:约|大约|近)?\s*(?:\d+(?:\.\d+)?\s*[%％]|\d+\s*\/\s*\d+|四分之一|五分之一|三分之一|一半)/ig;
const negateOrReportExistingWaterChangePattern = /(?:不要|不能|不可|不应|不建议|不套用|避免|禁止|切勿|无需|不必|别|记录之前|回顾之前|此前|上次|过去)/;
const hasUnreviewedFixedWaterFraction = (actionText: string): boolean =>
  actionText.split(/[。；;!?！？]/).some(sentence => {
    for (const match of sentence.matchAll(fixedWaterFractionInstructionPattern)) {
      const preceding = sentence.slice(Math.max(0, (match.index ?? 0) - 48), match.index);
      if (!negateOrReportExistingWaterChangePattern.test(preceding)) return true;
    }
    return false;
  });

export const careActionRequiresExplicitReviewForExecution = (topic: CareTopic, actionText: string) => {
  // Preserve the original discovery context when the display title is rewritten.
  const context = [topic.title, topic.sourceTitle, topic.category].filter(Boolean).join(' ');
  const text = `${context} ${actionText}`;
  if (hasUnreviewedFixedWaterFraction(actionText)) return true;
  if (hasUnreviewedDrugAction(text)) return true;
  if (spinalSymptomContextPattern.test(`${context} ${topic.summary}`)
    && spinalUnreviewedInterventionPattern.test(actionText)) return true;
  if (neurologicDistressContextPattern.test(`${context} ${topic.summary}`)
    && neurologicProcedurePattern.test(actionText)) return true;
  return treatmentContextPattern.test(context)
    && preciseTreatmentThresholdPattern.test(actionText);
};

const isValidCareReviewDate = (value: string): boolean => (
  /^\d{4}-\d{2}-\d{2}$/.test(value)
  && !Number.isNaN(Date.parse(value))
  && new Date(value).toISOString().slice(0, 10) === value
);

const buildActionEvidence = (
  topic: CareTopic,
  kind: CareActionKind,
  text: string,
  index: number,
): CareActionEvidence => {
  const id = `${topic.id}:${kind}:${index + 1}`;
  const { citations, bindingStatus } = getBoundActionReferences(topic, id, text);
  const explicitReview = careActionReviewRegistry[id];
  const reviewStatus = explicitReview
    && explicitReview.reviewedText === text.trim()
    && isValidCareReviewDate(explicitReview.reviewedAt)
    && Boolean(explicitReview.reviewedBy?.trim())
    && explicitReview.citationIds.length > 0
    && hasCareReviewPassageLocators(explicitReview)
    && explicitReview.citationIds.every(sourceId => citations.some(reference => reference.id === sourceId && reference.reviewStatus === 'reviewed'))
    && bindingStatus === 'explicit_candidate'
    // Only explicitly approved citations matter; unrelated candidate sources
    // must not approve or veto a real action-level human review.
    && !needsSpecialistReview(topic, text)
      ? 'reviewed'
      : 'draft';
  const executionRequiresReview = (kind === 'immediate' || kind === 'next')
    && careActionRequiresExplicitReviewForExecution(topic, text);
  const executionStatus: CareActionExecutionStatus = executionRequiresReview && reviewStatus !== 'reviewed'
    ? 'review_required'
    : 'executable';
  return {
    id,
    kind,
    text: text.trim(),
    supportSummary: reviewStatus === 'reviewed'
      ? `人工审核已确认这些来源直接支持“${text.trim()}”。`
      : executionStatus === 'review_required'
        ? `该操作包含药物、剂量或治疗阈值，来源尚未逐条核验，暂不应作为可直接执行指令。`
        : bindingStatus === 'explicit_candidate'
          ? `已为“${text.trim()}”建立显式候选来源绑定，但尚未逐段完成人工核验。`
          : bindingStatus === 'stale_candidate'
            ? `当前动作与已登记的证据绑定不一致，仅显示回退候选来源；重新绑定前不得进入人工审核通过状态。`
            : `当前动作尚无显式证据绑定，仅显示关键词候选来源；完成绑定前不得进入人工审核通过状态。`,
    reviewStatus,
    citations,
    executionStatus,
    bindingStatus,
    executionReason: executionStatus === 'review_required'
      ? 'unreviewed_treatment_or_numeric_threshold'
      : undefined,
  };
};

export const getCareActionEvidenceForText = (
  topic: CareTopic,
  kind: CareActionKind,
  text: string,
  index = 0,
) => buildActionEvidence(topic, kind, text, index);

export const getCareActionEvidence = (topic: CareTopic): CareActionEvidence[] => {
  const nextText = getCareFollowUpAction(topic);
  const actions: CareActionEvidence[] = [
    ...topic.firstSteps.map((text, index) => buildActionEvidence(topic, 'immediate', text, index)),
    ...topic.avoid.map((text, index) => buildActionEvidence(topic, 'avoid', text, index)),
    // The household observation is also the follow-up. Keep its existing next
    // action ID and execution gate, not a second, ungated duplicate.
    ...topic.observe.flatMap((text, index) =>
      text.trim() === nextText.trim() ? [] : [buildActionEvidence(topic, 'observe', text, index)]),
    ...topic.diagnoseWhen.map((text, index) => buildActionEvidence(topic, 'recheck', text, index)),
  ];
  if (nextText) actions.push(buildActionEvidence(topic, 'next', nextText, 0));
  return actions;
};

export const getCareReferences = (topic: CareTopic): CareReference[] => {
  return uniqueReferences(getCareActionEvidence(topic).flatMap(action => action.citations));
};

export const getCareReferenceReviewStatus = (topic: CareTopic): CareReferenceReviewStatus => (
  getCareActionEvidence(topic).every(action => action.reviewStatus === 'reviewed') ? 'reviewed' : 'draft'
);

export const getCareFollowUpAction = (topic: CareTopic, isEn = false): string => {
  const explicitFollowUp = isEn ? topic.nextStepEn : topic.nextStep;
  if (explicitFollowUp?.trim()) return explicitFollowUp.trim();
  // Category labels (e.g. “繁殖、争斗与日常维护”) are discovery taxonomy,
  // not this guide's task intent. Do not let them assign a pregnancy follow-up
  // to filter cleaning, fighting fish, or an unrelated disease guide.
  const text = `${topic.title} ${topic.summary}`;

  // Arrival method and quarantine are conditional; the generic 24h recheck
  // must not create an unconditional opened-bag mixing prescription.
  if (/新买的鱼到家入缸|过水定水/.test(topic.title)) {
    return isEn
      ? 'Observe breathing, swimming and injuries in the cycled quarantine tank; confirm filtration, aeration, temperature, and ammonia/nitrite if the water or fish appears abnormal. Keep transport bag water out, and move fish to the display only after quarantine, water quality and tankmate compatibility have been checked. Seek aquatic-veterinary advice for persistent distress.'
      : '在已循环的隔离缸观察新鱼呼吸、游姿及伤口，确认过滤、供氧、水温，出现异常时有条件地检查氨和亚硝酸盐；运输袋水不进缸。隔离观察结束并核对主缸水质、混养关系后再决定是否转入，持续异常应咨询水生动物兽医。';
  }

  // Spinal curvature is a symptom triage, never a visual diagnosis or
  // universal low-flow/fast-sinking-feed prescription. Escalate functional loss.
  if (/脊柱弯曲|游动吃力/.test(topic.title)) {
    return isEn
      ? 'Record when spinal curvature first appeared and monitor swimming, balance, breathing, appetite and whether other fish are affected. Confirm filtration, aeration and species-appropriate water conditions; check ammonia and nitrite when testing is available. If curvature is new or worsening, feeding or swimming remains difficult, breathing is abnormal or multiple fish are affected, promptly consult an aquatic veterinarian or fish-health laboratory. Do not infer a vitamin deficiency, self-medicate or probe energized equipment in water.'
      : '记录脊柱弯曲首次出现的时间，复查游姿、平衡、呼吸、摄食及其他鱼是否受累；确认过滤、供氧和当前鱼种水质适宜，有检测条件时检查氨和亚硝酸盐。若弯曲新近出现或加重、无法正常游动或摄食、呼吸异常或多鱼受累，尽快咨询水生动物兽医或鱼病实验室；不凭外观补维生素、用药或自行探测带电水体。';
  }

  // Vacation care is equipment/feeding/caregiver-dependent, not a generic
  // 'check when back' prompt that overlooks a long unattended outage.
  if (/长假外出|长假托养准备|出差或长假/.test(topic.title)) {
    return isEn
      ? 'Before departure, confirm the normal water maintenance is complete, filtration, aeration, heating and light timer work, and the caregiver has measured feeding portions and emergency contacts. During absence the caregiver should check fish behavior, water level and whether critical equipment still runs; if filtration, aeration or heating stops, obtain prompt help rather than waiting for return. On returning, recheck fish, water and equipment before resuming the normal feeding and maintenance plan; avoid compensating with extra food or a blanket large water change.'
      : '离家前核对惯常水质维护、过滤、供氧、加热与灯光定时器正常，照料人已拿到分装饲料与应急联络方式。离家期间请照料人按约定检查鱼只、水位及关键设备，若过滤、供氧或加热停机，应尽快联系处理而不是等返家。返家后复查水质、鱼只与设备，再恢复平时投喂维护，不补喂或一律大换水。';
  }

  // Persistent biting is a compatibility and injury recheck, not a
  // generic 24-hour fish-illness preset or decor-only territory reset.
  if (/疯狂打架追咬|领地争斗|咬烂鱼鳞/.test(topic.title)) {
    return isEn
      ? 'After safely separating the fish, watch for renewed chasing or biting, worsening fin or scale injuries, abnormal breathing, swimming or feeding. Check species and tankmate compatibility, adult size, available space and water conditions before any reintroduction. Keep incompatible fish separated or arrange appropriate long-term housing; seek aquatic-veterinary advice for serious or persistent injuries. Do not rely on a small nursery box or rearranging decor alone.'
      : '安全分开后继续观察是否仍有追咬、伤口或鳍鳞损伤加重，以及呼吸、游姿和摄食是否异常；重新核对鱼种混养关系、成体体型、空间与水质。确认不相容时保持分隔并安排长期合适水体，伤情明显或持续异常咨询水生动物兽医；不要只靠小隔离盒或重排造景解决。';
  }

  // Outage/heater failure: the guide is species-temperature and equipment
  // conditional. Do not inherit a universal 24-hour one-shot follow-up.
  if (/冬季水温突降|加热棒故障断电|冬季.*加热/.test(topic.title)) {
    return isEn
      ? 'During a heater failure or outage, monitor measured water temperature against the reviewed range for the actual fish species and recheck fish breathing and behavior as conditions change. Check whether heating, filtration, pumps and aeration are operating, keep gas exchange unobstructed during external insulation, and confirm safe gradual temperature recovery after power returns. If temperature keeps falling below the species range, essential aeration stays unavailable, or fish show persistent distress, seek species-specific emergency advice; do not pour hot water or use an unverified heater.'
      : '停电或加热故障期间，随情况变化用温度计复测实际水温，对照当前鱼种已审核适温范围，并观察鱼的呼吸与活动；逐项确认加热、过滤、水泵及供氧是否恢复。缸外保温时保持水面气体交换，复电后核对温控正常并循序回温。若水温继续低于该鱼种范围、必要供氧无法恢复或鱼持续异常，应寻求对应鱼种的应急指导；不要向缸内倒热水或使用状态不明的加热器。';
  }

  // New aquatic plants need hitchhiker checks, not a generic planted-tank
  // new-leaf/algae photo recheck. Chemical dipping is not universal.
  if (/新买水草隔离检查|水草隔离检查|防夹带入缸/.test(topic.title)) {
    return isEn
      ? 'During separate observation, re-inspect leaf undersides, roots and container bottom for newly visible snails, egg masses or other hitchhikers; manually remove them and continue observation if anything reappears. Before planting, inspect and gently rinse again, discard quarantine water, then watch for new hitchhikers in the display tank. Do not rely on a fixed-time chemical dip or claim that one rinse guarantees pest removal.'
      : '隔离观察期间反复复查叶背、根部和容器底部是否新出现蜗牛、卵团或其它夹带生物，发现后手动移除并继续观察。入缸前再次检查、轻柔冲洗并弃掉隔离水；入缸后留意是否仍有夹带物，不把固定时间药浴或单次冲洗当作彻底除虫保证。';
  }

  // Film, unwanted foam and normal labyrinth-fish bubble nests must be
  // distinguished. Generic illness fallback wrongly forces isolation.
  if (/泡沫与油膜|水面.*泡沫|水面.*油膜/.test(topic.title)) {
    return isEn
      ? 'Recheck whether oily film or unwanted foam returns, whether a normal bubble nest is present, fish breathing and gentle surface flow; review leftovers, possible cleaning-product exposure, ammonia and nitrite if available. Do not remove a breeding bubble nest or force strong current as a blanket fix.'
      : '复查油膜或污泡是否再次聚集、是否为斗鱼等鱼种的正常泡巢，并观察呼吸与缓和水流；核对残饵、清洁剂接触，有条件时检测氨和亚硝酸盐，不因泡巢或浮膜而强制开大水流。';
  }
  // Suspended green water requires a photosynthetic/nutrient recheck, not
  // the generic acute fish-illness 24-hour follow-up or automatic UV/dose.
  if (/水体突然变绿|绿水爆发|绿水/.test(topic.title)) {
    return isEn
      ? 'Check whether green water returns; record light exposure, feeding, nitrate and phosphate where available. Recheck fish breathing, ammonia and nitrite especially if algae die off rapidly. Never prescribe an unshielded UV lamp, automatic blackout or fixed 30% water change.'
      : '观察绿水是否复发，核对光照、投喂及有条件时的硝酸盐和磷酸盐；若藻类快速死亡，尤其注意鱼只呼吸并复测氨、亚硝酸盐。不按固定遮光天数或30%换水处理，也不安装裸露UV灯。';
  }
  // Diatom/brush-algae maintenance does not require new livestock or the
  // generic 24-hour fish-illness recheck. Track recurrence and its causes.
  if (/褐色.*黑色藻类|褐藻|黑毛藻/.test(topic.title)) {
    return isEn
      ? 'After gentle manual removal, monitor whether algae returns on glass or leaves; review lighting, direct sunlight, feeding residues, plant condition, and nitrate or phosphate readings where available. Do not add any fish, shrimp or snails solely as an algae treatment; assess livestock compatibility separately if considered.'
      : '手动清理后观察缸壁与叶片藻类是否复发，核对光照、直射日光、残饵、水草长势，有条件时记录硝酸盐和磷酸盐变化；不要为除藻直接添鱼虾螺，需要增养生物时先独立完成混养判断。';
  }
  // Jumped-out and in-tank panic are distinct: follow-up records breathing,
  // injury and possible tank causes, not an automatic isolation/treatment.
  if (/惊缸与跳缸急救|跳出鱼缸|跳缸/.test(topic.title)) {
    return isEn
      ? 'If the fish was out, recheck independent breathing, balance, skin and fin injuries after a gentle return to suitable aerated water. If it stayed in the aquarium, avoid needless handling. Review ammonia, nitrite, temperature, tankmates and escape gaps; seek an aquatic veterinarian promptly for persistent distress or wounds.'
      : '如果曾跳缸，轻柔回到适宜充氧水中后复查自主呼吸、平衡、皮肤和鳍部伤势；若鱼始终在水中则避免无谓抓捞。检查氨、亚硝酸盐、水温、追咬和上盖缝隙，持续呼吸困难、失衡或伤口恶化时尽快咨询水生动物兽医。';
  }
  // Routine water changes require actual chlorine/chloramine treatment and
  // post-refill readings; the generic 24-hour water follow-up omits both.
  if (/日常科学换水|每周例行吸污换水/.test(topic.title)) {
    return isEn
      ? 'After the conditioned-water refill, confirm filtration and aeration, observe fish breathing and activity, and check chlorine/chloramine exposure and ammonia or nitrite if water quality or behavior is abnormal. Do not assume standing water was dechlorinated or apply a fixed exchange fraction.'
      : '补入已正确除氯和氯胺的新水后，确认过滤与供氧恢复，观察鱼只呼吸和活动；若出现异常，检查余氯、总氯、氨及亚硝酸盐等指标，不凭晾水时间或固定换水比例判断安全。';
  }
  // Fishless cycling needs nitrogen readings, not a fish-breathing or 24h
  // generic water warning. Route by title intent, never a Guide-ID whitelist.
  if (/新鱼缸开缸|开缸养水|建立硝化系统/.test(topic.title)) {
    return isEn
      ? 'Keep fish out, record ammonia and nitrite measurements repeatedly and review nitrate trends. Add fish gradually only after the nitrogen cycle is stable and ammonia and nitrite remain undetectable; clear water or elapsed days are not proof of readiness.'
      : '继续无鱼养水并反复记录氨、亚硝酸盐和硝酸盐变化；确认氨与亚硝酸盐持续检测不到、硝化系统稳定后才逐步入鱼，不以水清或固定天数作为入鱼依据。';
  }
  // Surface gasping needs prompt reassessment; never defer a distressed fish
  // until a generic 24-hour reminder merely because title wording changed.
  if (/鱼群浮头|浮头大口喘气|水面.*喘气/.test(topic.title)) {
    return isEn
      ? 'After restoring aeration, continue monitoring breathing and swimming and verify the filter and air pump keep working. Retest ammonia, nitrite, pH, and temperature based on the observed problem. If gasping persists, fish lose balance, or several fish worsen, seek aquatic veterinary help promptly instead of waiting for a preset recheck time.'
      : '恢复供氧后持续观察鱼的呼吸和游姿，确认过滤与气泵持续运行；按水质异常及时复测氨、亚硝酸盐、pH 和水温。若仍持续浮头、失去平衡或多鱼恶化，尽快联系水生动物兽医，不等待固定复查时间。';
  }
  // Cloudy/foul water is a sign, not proof of bacterial disease. Water-quality
  // decisions need measured nitrogen compounds and actual fish distress.
  if (/水质突发发白变浑浊|水体突然.*浑浊.*发臭/.test(topic.title)) {
    return isEn
      ? 'Recheck ammonia, nitrite, pH, temperature, fish breathing, and filter outflow. Choose any conditioned-water change from measured conditions and source-water quality, not a universal fraction; seek qualified help if fish are gasping or the problem persists.'
      : '复查氨、亚硝酸盐、pH、水温、鱼只呼吸与过滤出水；是否换水及更换量应依据检测值和原水条件，不套用固定比例。鱼持续浮头、无力或水质无法控制时及时寻求专业帮助。';
  }
  if (/怀孕|母鱼|临产|胎生|产仔|生产/.test(topic.title)) {
    return isEn
      ? 'Recheck the mother’s breathing, swimming, chasing and the amount of safe plant cover. If fry have appeared, check predation and whether a cycled, appropriately aerated fry nursery is actually needed; monitor feeding, ammonia and nitrite. Seek an aquatic veterinarian for persistent maternal distress.'
      : '复查母鱼呼吸、游姿、是否被追咬及水草躲藏区；如已出现鱼苗，观察是否被捕食并判断是否真的需要成熟、适当供氧的育苗空间，留意投喂、氨和亚硝酸盐，母鱼持续异常时咨询水生动物兽医。';
  }

  if (/刚出生.*鱼苗|鱼苗.*开口|育苗保活/.test(topic.title)) {
    return isEn
      ? 'Check whether the fry are free-swimming, can actually ingest species-appropriate microfood, and show normal swimming. Remove uneaten food gently without sucking in fry, monitor filter flow, and check ammonia and nitrite if water quality changes. Do not default to egg-yolk slurry or a fixed feeding day.'
      : '下次观察先确认鱼苗卵黄囊吸收、平游和适口微型饵料的实际进食情况；轻柔清理残饵并避免吸走鱼苗，观察过滤和水质，有异常时测氨、亚硝酸盐。不统一用蛋黄水或固定出生天数安排开口。';
  }

  if (/出差|长假|托养|不在家/.test(topic.title)) {
    return isEn
      ? 'Before leaving, confirm power, filtration and the care arrangements; on returning, check the aquarium and livestock.'
      : '离家前确认供电、过滤和照料安排；返家后检查鱼缸与鱼只状态。';
  }
  if (/打架|追咬|领地/.test(topic.title)) {
    return isEn
      ? 'Observe after the change and record repeated targeting and whether affected animals can feed normally.'
      : '调整后观察是否仍固定追咬同一对象，以及被追个体能否正常进食。';
  }

  // Filter maintenance has an immediate restart/flow check, not a generic
  // fixed-time "water issue" recheck. Seachem's filter procedure explicitly
  // ends with restoring operation; RSPCA links disrupted biofiltration to
  // ammonia/nitrite monitoring, without a universal 24-hour deadline.
  if (/过滤器|滤材|滤棉/.test(topic.title)) {
    return isEn
      ? 'Reassemble the filter media and restart the filter; immediately confirm the water flow and aeration are restored. Observe fish breathing and activity. If biofilter media were heavily cleaned or replaced and testing is available, check ammonia and nitrite and get qualified help if problems persist.'
      : '装回滤材并重新通电启动过滤器，当场确认出水水流和供氧恢复，再观察鱼只呼吸与活动；如果生物滤材曾大量清洗或更换，有条件时检测氨和亚硝酸盐，持续异常应及时向专业人员求助。';
  }

  // Spinning/tumbling is a symptom, not a diagnosed infectious disease.
  // The generic disease fallback orders isolation when things worsen; avoid
  // projecting that unqualified intervention into this source-authored triage.
  // Route by task wording, not by a brittle Guide ID whitelist.
  if (/高速打转|翻滚失衡|失去方向感|螺旋翻滚/.test(topic.title)) {
    return isEn
      ? 'Recheck swimming, breathing, appetite, and how many fish are affected; if possible, record ammonia, nitrite, pH and temperature. If balance problems persist, worsen or spread, share the records with an aquatic veterinarian or fish-health laboratory. Do not prescribe treatment or force isolation from spinning alone.'
      : '再次记录游姿、呼吸、食欲和受影响鱼的数量；有条件时记录氨、亚硝酸盐、pH 与水温。若失衡持续、恶化或多鱼受累，带上记录咨询水生动物兽医或鱼病实验室，不要只凭打转就用药或强制隔离。';
  }
  if (/白点|烂尾|白毛|红鳃|死亡|异常/.test(text)) {
    return isEn
      ? 'After basic checks, record breathing, skin, and activity. If signs spread or deaths continue, isolate affected animals and consult an aquatic veterinarian.'
      : '完成基础排查后记录呼吸、体表和活动变化；若异常扩大或继续死亡，隔离异常个体并咨询水生动物兽医。';
  }
  if (/水质|白浊|水浑|氨|亚硝酸|换水|自来水|过滤|油膜|浮头|气泵|加热|新缸/.test(text)) {
    return isEn
      ? 'Keep filtration and aeration stable, then recheck water, temperature, and breathing within 24 hours.'
      : '完成操作后保持过滤与供氧稳定，并在 24 小时内复查水体、温度和鱼只呼吸。';
  }
  if (/喂|饲料|拒食|开口/.test(text)) {
    return isEn
      ? 'At the next feeding, offer a smaller portion, record whether it is eaten within 3 minutes, and remove leftovers.'
      : '下一次投喂时减少份量，记录 3 分钟内是否进食，并清理未吃完的饲料。';
  }
  if (/水草|藻|黄叶|烂叶|CO2|光照/.test(text)) {
    return isEn
      ? 'Photograph the same area, keep other conditions unchanged, and compare new leaves, decay, and algae after 3 days.'
      : '拍下同一位置作为基线，保持其它条件不变，3 天后比较新叶、烂叶和藻量变化。';
  }
  if (/海缸|海水|盐度|比重|珊瑚|海葵/.test(text)) {
    return isEn
      ? 'Keep salinity and temperature stable, then recheck extension, activity, and water changes within 24 hours.'
      : '完成操作后保持盐度和温度稳定，并在 24 小时内复查生物伸展、活动和水体变化。';
  }
  return isEn
    ? 'After one action, keep other conditions unchanged and recheck the same sign within 24 hours.'
    : '完成一项操作后保持其它条件不变，24 小时内复查同一现象并记录变化。';
};
