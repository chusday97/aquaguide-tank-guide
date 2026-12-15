import type { Fish } from '../../types';
import { getAtlasHouseholdCareReferences } from '../../data/householdCareFieldReferences';
import type { HouseholdCareField } from '../../data/householdCareFieldNormalization';
import { getReviewedSpeciesKnowledgeForFish } from '../../modules/knowledge/speciesKnowledge';
import { getKnowledgeSource } from '../../modules/knowledge/knowledgeSources';

export type SpeciesWaterSpecialTip = {
  id: string;
  titleZh: string;
  detailZh: string;
  titleEn: string;
  detailEn: string;
  evidence: 'reviewed' | 'publisher_reference' | 'shared_reference';
  sourcePublisher: string;
  sourceUrl: string;
};

type AuditedTip = Omit<SpeciesWaterSpecialTip, 'id' | 'sourcePublisher' | 'sourceUrl' | 'evidence'> & {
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
  sp_0012: { scientificName: "Puntius titteya", checkedEnvironmentPhrase: "养殖群体对水化学适应范围较宽", reviewedSourceId: "seriouslyfish-puntius-titteya", titleZh: "先确认来源是人工繁殖还是野生", detailZh: "人工繁殖樱桃灯适应的水质较宽，野生来源则偏软、弱酸到中性。入鱼和换水前先问清原饲养水质，逐步适应，不要直接套用人工繁殖鱼的范围。", titleEn: "Check captive-bred or wild origin", detailEn: "Wild cherry barbs favour softer, mildly acidic to neutral water; captive-bred fish are more adaptable. Check their previous conditions and acclimate gradually." },
  sp_0045: { scientificName: "Sewellia lineolata", checkedEnvironmentPhrase: "需要成熟、洁净、富氧并有明显水流", reviewedSourceId: "seriouslyfish-sewellia-lineolata", titleZh: "优先保证循环与溶氧", detailZh: "使用已成熟的过滤系统，保持明显水流与水面扰动，同时留有可附着和休息的区域。清洗滤材后检查出水是否变弱，气泵开启并不代表溶氧一定足够。", titleEn: "Prioritise flow and oxygenation", detailEn: "Use established filtration, strong circulation and surface movement, with resting surfaces. Check flow after filter maintenance; an air pump alone does not guarantee oxygenation." },
  sp_0114: { scientificName: "Hyphessobrycon amandae", checkedEnvironmentPhrase: "长期保持稳定、偏软到中等硬度", reviewedSourceId: "seriouslyfish-hyphessobrycon-amandae", titleZh: "保持偏软且稳定的水", detailZh: "换水前对比新旧水硬度、pH 和温度，避免一次大幅变化。使用与原缸相近的处理后水源；不要为了追求软水直接大量加入纯水。", titleEn: "Maintain stable, relatively soft water", detailEn: "Compare replacement-water hardness, pH and temperature with the tank; avoid abrupt shifts or large additions of pure water." },
  sp_0133: { scientificName: "Glossolepis incisus", checkedEnvironmentPhrase: "长期更适合中硬到硬、接近中性到偏碱性", reviewedSourceId: "seriouslyfish-glossolepis-incisus", titleZh: "定期检查硬度与酸碱度", detailZh: "优先维持适合本种的中硬至硬水和中性至偏碱条件。换水时先测原水，不用软水鱼的调酸方案，也不以加盐代替硬度管理。", titleEn: "Check hardness and pH", detailEn: "Maintain appropriate moderately hard to hard, neutral to alkaline water. Test source water; do not copy soft-water acidification routines or substitute salt for hardness." },
  sp_0440: { scientificName: "Sahyadria denisonii", checkedEnvironmentPhrase: "偏好洁净、高溶氧并有一定水流", reviewedSourceId: "seriouslyfish-sahyadria-denisonii", titleZh: "水流、溶氧和过滤一起维护", detailZh: "一眉道人需要洁净、富氧且流动的水体；使用有足够游动空间的缸，观察出水量、水面交换和鱼群呼吸。按群体实际负荷检测含氮废物，安排换水。", titleEn: "Maintain clean, oxygenated flowing water", detailEn: "Provide suitable swimming space, circulation and surface exchange. Monitor filter output, respiration and nitrogen waste in relation to group load." },
};

type HouseholdTip = Omit<SpeciesWaterSpecialTip, 'id' | 'sourcePublisher' | 'sourceUrl' | 'evidence'> & {
  scientificName: string;
  field: HouseholdCareField;
  phrase: string;
  url: string;
  scope: 'direct' | 'shared';
};
// Practical interpretations of already archived household references. No new
// thresholds, reviewer calls or database tables; resolve the same field as atlas.
const householdTips: Readonly<Record<string, HouseholdTip>> = {
  sp_0026: { scientificName: "Hypostomus plecostomus", field: "tank_size", phrase: "强过滤", url: "https://www.aqualog.space/care/common-pleco", scope: "direct", titleZh: "成鱼排泄量大，优先维护过滤", detailZh: "不要按幼鱼或清藻工具规划过滤。检查滤材堵塞、吸走残饵和粪便，并依据氨、亚硝酸盐及硝酸盐检测安排换水。", titleEn: "Plan filtration for adult waste load", detailEn: "Do not size filtration for juvenile fish. Check filter blockage, remove waste and adjust water changes to nitrogen tests." },
  sp_0038: { scientificName: "Opsariichthys bidens", field: "tank_size", phrase: "高溶氧", url: "https://lotixnature.org/zh/species/opsariichthys-bidens", scope: "shared", titleZh: "溪流型水体参考", detailZh: "原种资料建议宽长溪流缸与高溶氧。维持连续循环和水面交换，避免闷热静水；不要以属群或贸易名称推断本鱼精确流速。", titleEn: "River-tank reference", detailEn: "The parent-species reference favours a long river-style tank and high oxygen. Maintain circulation and surface exchange without inventing a precise flow rate." },
  sp_0051: { scientificName: "Acrossocheilus fasciatus", field: "tank_size", phrase: "高水流缸", url: "https://lotixnature.org/en/species/acrossocheilus-fasciatus", scope: "direct", titleZh: "保留连续水流与游动空间", detailZh: "来源建议长缸和较高水流。检查过滤出水是否被堵塞，避免把全部空间都变成强冲刷区，保持合适的休息位置。", titleEn: "Maintain circulation and swimming space", detailEn: "The care reference favours a long tank with stronger flow. Check outlet blockage and retain resting areas." },
  sp_0063: { scientificName: "Carassius auratus var. Ranchu", field: "group_size", phrase: "空间和过滤", url: "https://tropicalfishandaquariums.com/goldfish/ranchu-goldfish/", scope: "direct", titleZh: "兰寿要有过滤，也要能轻松游动", detailZh: "按鱼数和排泄负荷维持过滤，观察短身缓游鱼是否被出水冲得持续费力；必要时分散出水，同时保留水面交换，按检测结果换水。", titleEn: "Balance filtration with gentle swimming conditions", detailEn: "Maintain filtration for stocking load, but check that slow fancy goldfish are not continually struggling against the outlet. Diffuse flow while retaining surface exchange." },
  sp_0120: { scientificName: "Gymnotus carapo", field: "tank_size", phrase: "稳定过滤", url: "https://www.seriouslyfish.com/species/gymnotus-carapo/", scope: "direct", titleZh: "先确保大型缸过滤稳定", detailZh: "保持成熟过滤与可躲藏区域，吸走可见残饵，不要一次洗净全部生物滤材。按实际投喂负荷和水质测试安排换水。", titleEn: "Maintain stable filtration in a large tank", detailEn: "Use established filtration and sheltered areas, remove leftovers and avoid cleaning all biological media at once." },
  sp_0121: { scientificName: "Peckoltia compta", field: "temperament", phrase: "高溶氧", url: "https://tropicalfishandaquariums.com/plecos/leopard-frog-pleco/", scope: "direct", titleZh: "检查洞穴附近水流和溶氧", detailZh: "维持有循环的富氧水体；清理进出水口积污，确保洞穴和底层周围有水体交换，同时保留藏身处。", titleEn: "Check flow around caves", detailEn: "Maintain oxygenated circulation, clear blocked inlets and outlets and ensure water exchange near shelters." },
  sp_0122: { scientificName: "Panaque nigrolineatus", field: "tank_size", phrase: "强过滤", url: "https://www.aqualog.space/care/royal-pleco", scope: "direct", titleZh: "沉木碎屑与过滤负荷", detailZh: "保留所需沉木，定期吸走积聚的碎屑和粪便，检查过滤进水与机械滤材。根据实际水质趋势安排部分换水，避免一次清空生物滤材。", titleEn: "Manage wood debris and filtration load", detailEn: "Retain suitable wood, remove accumulated debris and inspect mechanical filtration. Base water changes on test trends." },
  sp_0123: { scientificName: "Pterygoplichthys gibbiceps", field: "tank_size", phrase: "高负载过滤", url: "https://www.aqualog.space/care/sailfin-pleco", scope: "direct", titleZh: "按成鱼负荷检查过滤", detailZh: "女王异型体型较大，检查出水量、积污和氮循环检测结果，及时移走固体废物。不要把清藻表现误认为鱼缸不需要维护。", titleEn: "Check filtration for adult load", detailEn: "Monitor output, accumulated waste and nitrogen tests; remove solid waste and do not treat algae grazing as a substitute for maintenance." },
  sp_0129: { scientificName: "Zacco platypus", field: "tank_size", phrase: "冷凉高流速", url: "https://aquario.me/fish/common-zacco", scope: "direct", titleZh: "冷凉流水环境", detailZh: "关注水温上升、循环减弱及水面交换不足；使用有游动空间的流水缸，按实际水温和水质检查是否需要加强供氧。", titleEn: "Maintain cooler flowing conditions", detailEn: "Monitor warming, reduced circulation and surface exchange in a spacious river-style tank." },
  sp_0144: { scientificName: "Poecilia reticulata var.", field: "tank_size", phrase: "成熟过滤", url: "https://www.kingsoftheaquarium.com.au/product-page/blue-grass-guppy", scope: "direct", titleZh: "先稳定过滤再增加孔雀鱼", detailZh: "蓝草尾来源强调成熟过滤。新增鱼只或幼鱼增多后，复查氨和亚硝酸盐；根据实际数量和投喂变化调整换水，不要沿用原来的固定节奏。", titleEn: "Establish filtration before increasing stock", detailEn: "Recheck ammonia and nitrite after adding fish or when fry increase stocking load. Adjust maintenance to actual feeding and population." },
  sp_0172: { scientificName: "Tanichthys albonubes var. Longfin", field: "temperament", phrase: "水流也不宜过强", url: "https://tankbud.com/species/longfin-white-cloud-minnow", scope: "direct", titleZh: "长鳍品系要避免过强水流", detailZh: "观察鱼能否自在游动和休息，必要时分散出水方向或设置低流速区；保持过滤和水面交换，不是直接关闭过滤。", titleEn: "Avoid excessive current for long fins", detailEn: "Check swimming effort and rest areas. Diffuse the outlet rather than disabling filtration." },
  sp_0202: { scientificName: "Scobinancistrus aureatus", field: "temperament", phrase: "强流动、高溶氧", url: "https://tropicalfishandaquariums.com/plecos/sunshine-pleco/", scope: "direct", titleZh: "重点保持底层循环与溶氧", detailZh: "保证持续循环和水面扰动，检查底层洞穴附近是否积污。清洁进出水口和滤材时保留生物过滤，依据检测结果安排换水。", titleEn: "Maintain oxygenation and bottom circulation", detailEn: "Maintain flow and surface exchange, check waste near shelters and preserve biological filtration during cleaning." },
  sp_0258: { scientificName: "Betta splendens var. Koi", field: "tank_size", phrase: "有过滤加热的缸", url: "https://tropicalfishandaquariums.com/betta/koi-betta/", scope: "direct", titleZh: "不要把斗鱼长期放在无过滤小容器", detailZh: "以稳定加热、成熟过滤为基础。小水体容易出现温度与水质变化，应实际检测含氮废物并及时处理，而不是只补蒸发的水。", titleEn: "Use heated, filtered housing", detailEn: "Maintain stable heating and established filtration. Test small water volumes rather than relying on topping off evaporation." },
  sp_0261: { scientificName: "Betta splendens var. Dumbo Halfmoon", field: "temperament", phrase: "需温和水流", url: "https://tropicalfishandaquariums.com/betta/dumbo-betta/", scope: "direct", titleZh: "大耳半月需要温和水流", detailZh: "观察大鳍是否被持续推向一侧，适当分散出水并提供平静休息区；维持过滤、加热和必要的水面交换。", titleEn: "Provide gentle flow for large fins", detailEn: "Diffuse the outlet if fins are pushed continuously. Provide calm resting areas without removing filtration or heating." },
  sp_0262: { scientificName: "Betta splendens var. Dragon", field: "tank_size", phrase: "稳定加热过滤", url: "https://tropicalfishandaquariums.com/betta/dragon-scale-betta/", scope: "direct", titleZh: "稳定加热与过滤比追逐数字重要", detailZh: "检查加热器与过滤是否持续正常工作。定期实测水温和含氮废物，换水用除氯且温度接近的水。", titleEn: "Maintain stable heating and filtration", detailEn: "Check heater and filter operation; measure temperature and nitrogen waste and match conditioned replacement water." },
  sp_0389: { scientificName: "Betta splendens var. Platinum", field: "temperament", phrase: "避免强水流", url: "https://tropicalfishandaquariums.com/betta/halfmoon-betta/", scope: "direct", titleZh: "半月大鳍需要低冲击出水", detailZh: "检查游动与休息是否受强流影响，使用分散出水而不是停过滤。必要时移走可能损伤鳍的尖锐物体。", titleEn: "Avoid strong outlet jets", detailEn: "Diffuse outlet flow if large fins make swimming difficult; keep filtration active and remove sharp objects." },
  sp_0391: { scientificName: "Betta splendens var. Blue Dragon", field: "tank_size", phrase: "过滤加热", url: "https://tropicalfishandaquariums.com/betta/dragon-scale-betta/", scope: "direct", titleZh: "短鳍斗鱼仍需要稳定水质", detailZh: "不能因为短鳍游动能力较强就省去过滤、加热或检测。观察温度和氨、亚硝酸盐的变化，再决定维护频率。", titleEn: "Short fins do not remove water-care needs", detailEn: "Maintain filtration, heating and testing regardless of fin length. Adjust maintenance using measured conditions." },
  sp_0441: { scientificName: "Gyrinocheilus aymonieri", field: "tank_size", phrase: "良好过滤", url: "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=126", scope: "direct", titleZh: "不要用清藻代替过滤维护", detailZh: "检查过滤出水与底层积污，按成鱼体型和投喂负荷维护。藻类减少并不意味着氨、亚硝酸盐或硝酸盐已经正常。", titleEn: "Algae grazing is not filtration", detailEn: "Check filter flow and waste buildup, and maintain the aquarium for adult size and feeding load." },
  sp_0447: { scientificName: "Symphysodon aequifasciatus", field: "temperament", phrase: "水质稳定性", url: "https://tankmatechecker.com/fish/discus/", scope: "direct", titleZh: "七彩神仙尤其重视稳定性", detailZh: "记录实际水温、pH 及含氮废物趋势。换水前检查新旧水差异，尽量避免水源或过滤系统突然变化；出现异常先复测。", titleEn: "Prioritise consistent conditions", detailEn: "Track temperature, pH and nitrogen waste. Compare replacement water with the tank and avoid sudden changes in source water or filtration." },
  sp_0475: { scientificName: "Rhodeus ocellatus", field: "tank_size", phrase: "冷凉富氧", url: "https://tankbud.com/species/rosy-bitterling", scope: "direct", titleZh: "注意升温与缺氧", detailZh: "来源建议冷凉富氧的长底缸，保持水面交换和适当循环。炎热时检查实测温度及鱼只状态，不要凭气泵开关判断溶氧。", titleEn: "Monitor warming and oxygenation", detailEn: "Maintain circulation and surface exchange in a cooler tank. Check actual temperature and fish condition in hot weather." },
  sp_0149: { scientificName: "Carassius auratus var. Panda", field: "temperament", phrase: "温和缓游", url: "https://aquario.me/fish/panda-goldfish", scope: "direct", titleZh: "有效过滤与缓流兼顾", detailZh: "熊猫金鱼游速慢；观察出水是否让鱼持续费力游动，必要时分散出水，保留水面交换。及时吸走粪便和残饵，按检测结果换水。", titleEn: "Balance filtration and gentle flow", detailEn: "Observe swimming effort; diffuse outlet jets if necessary, retain surface exchange and remove waste. Use test results to guide changes." },
  sp_0150: { scientificName: "Carassius auratus var. Oranda", field: "temperament", phrase: "游速慢", url: "https://amazoniaaquarium.com/product/short-tailed-shogun-oranda/", scope: "direct", titleZh: "给短尾狮头保留平静水域", detailZh: "来源说明游速慢；检查鱼能否自由停留、觅食，适当调整出水方向。不要为降低水流关闭过滤，及时清理残饵。", titleEn: "Provide calm resting areas", detailEn: "Check swimming and feeding; adjust outlet direction rather than stopping filtration, and remove leftovers." },
  sp_0349: { scientificName: "Carassius auratus var. Calico Ranchu", field: "temperament", phrase: "慢游", url: "https://tropicalfishandaquariums.com/goldfish/ranchu-goldfish/", scope: "direct", titleZh: "缓游兰寿的过滤维护", detailZh: "按兰寿慢游特点安排分散出水，留出无尖锐物的休息空间；检查投喂后的残饵，换水避免温度骤变，保留成熟过滤。", titleEn: "Maintain filtration for slow ranchu", detailEn: "Diffuse outlets and retain smooth resting areas. Remove leftovers, match replacement-water temperature and preserve established filtration." },
  sp_0350: { scientificName: "Carassius auratus var. Black Oranda", field: "temperament", phrase: "温和慢游", url: "https://tropicalfishandaquariums.com/goldfish/oranda-goldfish/", scope: "direct", titleZh: "清洁水体并防止头瘤碰伤", detailZh: "黑狮头慢游且有头瘤；维护时检查进水口和装饰，及时移除有机废物。清水不等于水质安全，仍需检测。", titleEn: "Keep water clean and protect head growth", detailEn: "Check intake and decoration hazards, remove organic waste and test water rather than relying on clarity." },
  sp_0351: { scientificName: "Carassius auratus var. Butterfly Tail", field: "temperament", phrase: "温和而慢游", url: "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/", scope: "direct", titleZh: "蝶尾注意出水冲击", detailZh: "缓游蝶尾应有平静区域，检查进出水口是否造成碰撞或持续费力游动；维持循环和过滤，按实际检测换水。", titleEn: "Protect butterfly-tail fish from outlet jets", detailEn: "Retain calm areas, inspect intake and outlet hazards and maintain filtration. Use measured conditions to guide changes." },
  sp_0386: { scientificName: "Carassius auratus var. Black Moor", field: "temperament", phrase: "视力较弱", url: "https://tropicalfishandaquariums.com/goldfish/black-moor-goldfish/", scope: "direct", titleZh: "龙睛注意吸入口与残饵", detailZh: "视力较弱且慢游，检查进水防护及过强出水，观察是否能找到食物；及时移除未吃完的饲料以减少水质负担。", titleEn: "Inspect intakes and leftovers", detailEn: "Guard intakes, diffuse excessive jets and monitor whether visually impaired fish find food. Remove uneaten food." },
  sp_0387: { scientificName: "Carassius auratus var. Panda Butterfly", field: "temperament", phrase: "保护眼部和尾鳍", url: "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/", scope: "direct", titleZh: "蝶尾品系注意鳍眼防护", detailZh: "参考蝶尾养护，保留安静水域并检查吸入口和尖锐物；保持有效过滤而非停泵，结合排泄量和检测换水。", titleEn: "Protect fins and eyes", detailEn: "Use calm areas and guarded intakes. Keep filtration running and adjust water changes to waste load and tests." },
  sp_0143: { scientificName: "Poecilia reticulata var.", field: "gh", phrase: "8–25 dGH", url: "https://www.aqualog.space/care/guppy", scope: "shared", titleZh: "红草尾先查原水硬度", detailZh: "原种孔雀鱼参考偏中硬至较硬。测原水与缸水 GH，避免突然大量使用纯水或加矿物盐；品系专属硬度尚未核实。", titleEn: "Use parent guppy hardness guidance", detailEn: "Compare source and tank GH and avoid abrupt dilution or mineral additions. The parent reference is not a verified variety target." },
  sp_0436: { scientificName: "Poecilia reticulata", field: "gh", phrase: "8–25 dGH", url: "https://www.aqualog.space/care/guppy", scope: "shared", titleZh: "孔雀鱼关注硬度与繁殖负荷", detailZh: "先测原水 GH 和 pH，使用相近的处理后水源；幼鱼增多时复查氨与亚硝酸盐，调整换水节奏，不盲目加盐。", titleEn: "Check hardness and growing stock load", detailEn: "Compare source and tank GH and pH, recheck nitrogen waste as fry increase stocking load, and avoid unnecessary salt additions." },
  sp_0431: { scientificName: "Paracheirodon innesi", field: "temperature", phrase: "21–25°C", url: "https://www.seriouslyfish.com/species/paracheirodon-innesi/", scope: "direct", titleZh: "红绿灯不要照搬高温鱼方案", detailZh: "本种温度参考与宝莲灯有所不同。实测缸温，夏季注意升温，换水先匹配水温，不因同属灯鱼统一调高温度。", titleEn: "Avoid copying warmer tetra routines", detailEn: "Measure actual temperature, monitor summer warming and match replacement water; related tetras may need different temperatures." },
  sp_0432: { scientificName: "Paracheirodon axelrodi", field: "gh", phrase: "1–12 dGH", url: "https://www.seriouslyfish.com/species/paracheirodon-axelrodi/", scope: "direct", titleZh: "宝莲灯换水注意软水与酸碱度", detailZh: "来源偏软至中等硬度；比较原水和缸水 GH、pH，差异较大时规划逐渐适应，不骤然加入大量纯水或调酸剂。", titleEn: "Compare hardness and pH", detailEn: "Compare source and tank GH and pH. Avoid rapid changes or large additions of pure water." },
  sp_0433: { scientificName: "Hemigrammus rhodostomus", field: "ph", phrase: "5.5–7.0", url: "https://www.seriouslyfish.com/species/petitella-rhodostoma/", scope: "direct", titleZh: "红鼻剪刀关注酸碱度和群养负荷", detailZh: "参考本种弱酸至中性 pH，避免突然调酸。群体投喂后检查残饵、氨和亚硝酸盐；不要套用其他红鼻鱼的耐受值。", titleEn: "Maintain pH and monitor group load", detailEn: "Use the exact-species pH reference, avoid abrupt acidification and monitor waste after feeding a group." },
  sp_0467: { scientificName: "Hyphessobrycon megalopterus", field: "ph", phrase: "5.0–7.0", url: "https://www.seriouslyfish.com/species/megalamphodus-megalopterus", scope: "direct", titleZh: "黑扯旗比较新旧水 pH", detailZh: "来源偏酸至中性；原水较碱时先问清原饲养条件，逐步适应，不直接往缸内投调酸剂追极限值。", titleEn: "Compare replacement-water pH", detailEn: "Assess previous conditions and adapt gradually rather than rapidly dosing the tank to chase an extreme pH." },
  sp_0470: { scientificName: "Hyphessobrycon herbertaxelrodi", field: "gh", phrase: "1–12 dGH", url: "https://www.seriouslyfish.com/species/hyphessobrycon-herbertaxelrodi", scope: "direct", titleZh: "黑莲灯注意水源硬度变化", detailZh: "来源偏软至中等硬度。换水前比较 GH，尤其更换原水或净水设备时，避免突然改变矿物含量。", titleEn: "Monitor source-water hardness", detailEn: "Compare GH when changing water, especially when switching water sources or purification methods." },
  sp_0362: { scientificName: "Hemigrammus rodwayi", field: "temperature", phrase: "24–28°C", url: "https://www.seriouslyfish.com/species/hemigrammus-rodwayi/", scope: "direct", titleZh: "黄金灯关注偏暖环境与供氧", detailZh: "实测昼夜及换水温差；炎热时检查呼吸、水面交换和过滤出水，避免突然降温。", titleEn: "Monitor warmth and oxygen exchange", detailEn: "Check measured temperature, respiration and circulation in warm weather; avoid sudden cooling." },
  sp_0155: { scientificName: "Paracheirodon innesi var.", field: "temperament", phrase: "长鳍易被咬鳍鱼伤害", url: "https://tankbud.com/species/longfin-neon-tetra", scope: "direct", titleZh: "长鳍红绿灯维护时检查鳍", detailZh: "根据长鳍损伤风险检查进水口、出水方向和追咬行为；保持有效过滤，发现鳍受伤及时复查水质。", titleEn: "Inspect long fins during maintenance", detailEn: "Check intakes, outlet direction and bullying; maintain filtration and recheck water quality if fins are damaged." },
  sp_0240: { scientificName: "Pterophyllum scalare var. Platinum Longfin", field: "temperament", phrase: "长鳍可能遭到咬鳍鱼伤害", url: "https://tropicalfishandaquariums.com/angelfish/veil-angelfish/", scope: "direct", titleZh: "长鳍神仙避免局部强冲", detailZh: "保留垂直空间，观察出水是否造成持续费力游动；必要时分散局部出水，保留过滤循环，换水时检查鳍及呼吸。", titleEn: "Protect veil fins while retaining circulation", detailEn: "Provide vertical space and observe swimming effort. Diffuse concentrated outlet jets while retaining filtration." },
  sp_0272: { scientificName: "Pterophyllum scalare var. Black Longfin", field: "temperament", phrase: "较易被咬鳍", url: "https://tropicalfishandaquariums.com/angelfish/veil-angelfish/", scope: "direct", titleZh: "黑长鳍神仙检查出水与鳍损伤", detailZh: "过滤维护后检查吸入口和过强局部出水，保留安静区域；出现追咬或鳍损伤先复查水质，不盲目用药。", titleEn: "Check fins after filter maintenance", detailEn: "Inspect intake and outlet hazards, retain calm areas and recheck water quality if fins are damaged." },
  sp_0446: { scientificName: "Pterophyllum scalare", field: "temperature", phrase: "24–30°C", url: "https://www.aqualog.space/care/angelfish", scope: "shared", titleZh: "神仙鱼保持温度与水源稳定", detailZh: "根据神仙鱼养护参考检查实际水温与加热器。换水匹配温度，核对 pH、GH；水温较高时尤其留意水面交换。", titleEn: "Keep warm-water conditions consistent", detailEn: "Check actual temperature and match replacement water. Compare pH and GH and monitor surface exchange in warmer water." },
  sp_0388: { scientificName: "Pterophyllum scalare var. Super Red", field: "gh", phrase: "3–15 dGH", url: "https://www.aqualog.space/care/angelfish", scope: "shared", titleZh: "红神仙硬度仅采用原种参考", detailZh: "红色品系暂无独立硬度目标，先比较原水 GH、pH 与缸水，不为色泽骤然软化或调酸，保持稳定水源和成熟过滤。", titleEn: "Use parent angelfish hardness guidance", detailEn: "Compare source and tank GH and pH; the parent reference is not a red-variety target. Avoid sudden chemical changes for coloration." },
  sp_0259: { scientificName: "Betta splendens var. Halfmoon", field: "tank_size", phrase: "38L更稳定", url: "https://tropicalfishandaquariums.com/betta/halfmoon-betta/", scope: "direct", titleZh: "半月斗鱼小水体更需复查", detailZh: "来源认为较大水体更稳定。检查加热过滤，测水温及含氮废物；长鳍持续费力游动时分散出水而不是停过滤。", titleEn: "Check small aquariums closely", detailEn: "Check heating, filtration and nitrogen waste. Diffuse outlet jets if long fins impede swimming." },
  sp_0260: { scientificName: "Betta splendens var. Crowntail", field: "temperament", phrase: "鳍条易受伤", url: "https://tropicalfishandaquariums.com/betta/crowntail-betta/", scope: "direct", titleZh: "狮王斗鱼注意鳍条与水质", detailZh: "检查吸入口防护、尖锐装饰和局部出水，保留安静休息区；鳍条异常先检查水质及机械损伤原因，不直接加盐或药。", titleEn: "Protect crown rays and check water quality", detailEn: "Inspect intakes, decorations and outlet jets. Investigate water quality and mechanical injury before treatment." },
  sp_0390: { scientificName: "Betta splendens var. Kohaku Crown", field: "temperature", phrase: "原种建议约27°C", url: "https://www.aquariumcoop.com/blogs/aquarium/betta-fish-care-guide", scope: "shared", titleZh: "红白狮头斗鱼参考原种稳定加热", detailZh: "原种温度仅为参考。实测缸温，换水匹配温度并维持过滤，避免小容器昼夜温差；不将原种数值当作该品系专属目标。", titleEn: "Use parent betta heating guidance", detailEn: "Measure actual temperature and match replacement water. Maintain heating and filtration; the parent reference is not variety-specific." },
  sp_0125: { scientificName: "Hypancistrus inspector", field: "tank_size", phrase: "120×45 cm", url: "https://www.seriouslyfish.com/species/hypancistrus-inspector/", scope: "direct", titleZh: "雪球异型维护底层空间", detailZh: "来源以较大缸底面积为参考；检查底部残饵、粪便与水体交换，按实际鱼数和含氮废物检测安排维护，不将底面积换算为固定升数。", titleEn: "Maintain exchange across bottom areas", detailEn: "Inspect bottom waste and circulation; adjust maintenance to stocking and nitrogen tests. A footprint is not a fixed volume." },
  sp_0257: { scientificName: "Peckoltia compta var. Gold", field: "tank_size", phrase: "需底面积与洞穴", url: "https://dssaquatics.com/resources/species-profiles/peckoltia-compta/", scope: "shared", titleZh: "黄金斑马异型关注洞穴周边循环", detailZh: "原种资料强调底面积和洞穴；清理附近残饵和积污，保持循环过滤，不一次拆掉全部藏身处。改良型专属条件仍待核。", titleEn: "Check exchange around caves", detailEn: "Remove waste near caves while retaining circulation, filtration and shelters. The parent guidance does not establish gold-variety targets." },
};

function householdTip(fish: Fish): SpeciesWaterSpecialTip | null {
  const rule = householdTips[fish.id];
  if (!rule || rule.scientificName !== fish.scientificName) return null;
  const ref = getAtlasHouseholdCareReferences(fish, false).findReference(rule.field);
  if (!ref || ref.url !== rule.url || ref.scope !== rule.scope || !ref.value.includes(rule.phrase)) return null;
  return {
    id: fish.id, titleZh: rule.titleZh, detailZh: rule.detailZh,
    titleEn: rule.titleEn, detailEn: rule.detailEn,
    evidence: ref.scope === 'shared' ? 'shared_reference' : 'publisher_reference',
    sourcePublisher: ref.publisher, sourceUrl: ref.url,
  };
}

export function getSpeciesWaterSpecialTip(fish: Fish, identityHeld: boolean): SpeciesWaterSpecialTip | null {
  if (identityHeld) return null;
  const rule = auditedTips[fish.id];
  if (!rule || rule.scientificName !== fish.scientificName) return householdTip(fish);
  const evidence = getReviewedSpeciesKnowledgeForFish(fish)?.environment;
  if (evidence?.evidence.reviewStatus !== 'reviewed'
    || !evidence.notes?.some(note => note.includes(rule.checkedEnvironmentPhrase))
    || !evidence.evidence.sourceIds.includes(rule.reviewedSourceId)) return null;
  const source = getKnowledgeSource(rule.reviewedSourceId);
  if (!source || source.reviewStatus !== 'reviewed' || !source.url?.startsWith('https://')) return null;
  return {
    id: fish.id, titleZh: rule.titleZh, detailZh: rule.detailZh,
    titleEn: rule.titleEn, detailEn: rule.detailEn,
    evidence: 'reviewed', sourcePublisher: source.publisher, sourceUrl: source.url,
  };
}
