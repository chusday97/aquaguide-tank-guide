/**
 * Source-backed household care references for the 3 catalog amphibian records
 * (`sp_0007` Axolotl, `sp_0008` Chinese Fire-Bellied Newt, `sp_0009` Ornate Horned Frog).
 *
 * Kept separate from B1 (`catalogPriorityAquaticCareReferences.ts`, locked at 80 records)
 * so existing B1 unit contracts remain intact while completing 100% source-backed coverage
 * across all catalog fish, invertebrates (shrimp/snails/crabs), and amphibians.
 */

export type AmphibianCareSource = Readonly<{
  id: string;
  publisher: string;
  title: string;
  url: string;
}>;

export type AmphibianCareFieldKey =
  | 'temperature'
  | 'water_or_humidity'
  | 'housing'
  | 'substrate'
  | 'diet'
  | 'handling_safety';

export type AmphibianCareField = Readonly<{
  key: AmphibianCareFieldKey;
  labelZh: string;
  labelEn: string;
  sourceId: string;
  zh: string;
  en: string;
}>;

export type AmphibianCareProfile = Readonly<{
  speciesId: string;
  commonName: string;
  scientificName: string;
  habitatMode: 'fully_aquatic' | 'semi_aquatic' | 'terrestrial_burrowing';
  sources: readonly AmphibianCareSource[];
  fields: readonly AmphibianCareField[];
}>;

export const amphibianCareSources: Record<string, AmphibianCareSource> = {
  agsc_uky: {
    id: 'agsc_uky',
    publisher: 'Ambystoma Genetic Stock Center (University of Kentucky)',
    title: 'Axolotl (Ambystoma mexicanum) Care and Husbandry',
    url: 'https://ambystoma.uky.edu/genetic-stock-center/index.php',
  },
  rvc_exotics: {
    id: 'rvc_exotics',
    publisher: 'Royal Veterinary College (RVC)',
    title: 'Axolotl Husbandry & Water Quality Guidance',
    url: 'https://www.rvc.ac.uk/',
  },
  caudata_orientalis: {
    id: 'caudata_orientalis',
    publisher: 'Caudata Culture',
    title: 'Cynops orientalis (Chinese Fire-Bellied Newt) Care Sheet',
    url: 'https://www.caudata.org/cc/species/Cynops/C_orientalis.shtml',
  },
  usgs_orientalis: {
    id: 'usgs_orientalis',
    publisher: 'U.S. Geological Survey (USGS)',
    title: 'Hypselotriton / Cynops orientalis Species Profile',
    url: 'https://nas.er.usgs.gov/',
  },
  lafeber_horned_frog: {
    id: 'lafeber_horned_frog',
    publisher: 'LafeberVet Exotic Animal Medicine',
    title: 'Basic Information Sheet: Horned Frog (Ceratophrys spp.)',
    url: 'https://lafeber.com/vet/basic-information-sheet-for-the-horned-frog/',
  },
};

const AMPHIBIAN_PROFILES: readonly AmphibianCareProfile[] = [
  {
    speciesId: 'sp_0007',
    commonName: '六角恐龙',
    scientificName: 'Ambystoma mexicanum',
    habitatMode: 'fully_aquatic',
    sources: [amphibianCareSources.agsc_uky, amphibianCareSources.rvc_exotics],
    fields: [
      {
        key: 'temperature',
        labelZh: '水温（冷水关键）',
        labelEn: 'Temperature (cool water)',
        sourceId: 'agsc_uky',
        zh: '理想水温 16–18°C；长期高于 20–22°C 易应激与烂鳃/真菌感染，≥24°C 有致死风险，夏季通常需冷水机或风扇降温，不要使用加热棒。',
        en: 'Ideal 16–18°C; chronic temps above 20–22°C cause stress and fungal/bacterial illness, and ≥24°C can be fatal. Use cooling fans or a chiller in summer, not a heater.',
      },
      {
        key: 'water_or_humidity',
        labelZh: '水质与水流',
        labelEn: 'Water chemistry & flow',
        sourceId: 'agsc_uky',
        zh: '全水栖，适宜中性偏弱碱（pH 7.4–7.8）且具一定硬度的除氯水；保持氨与亚硝酸盐为 0、硝酸盐 <20 ppm；水流必须柔和，避免吹弯外鳃。',
        en: 'Fully aquatic; prefers dechlorinated neutral-to-slightly alkaline moderately hard water (pH 7.4–7.8), 0 ppm ammonia/nitrite, <20 ppm nitrate, and gentle diffused flow to protect delicate external gills.',
      },
      {
        key: 'housing',
        labelZh: '缸体空间',
        labelEn: 'Housing footprint',
        sourceId: 'rvc_exotics',
        zh: '底栖重底面积而非高度，单只成体建议 ≥75–100L（约 20 加仑以上），并配避光躲避屋；不建议与小鱼或咬鳃鱼混养。',
        en: 'Bottom-dwelling; floor footprint matters more than height. Allow at least 75–100L (20+ gal) per adult with hides; avoid mixing with fin-nipping fish or small swallowable tankmates.',
      },
      {
        key: 'substrate',
        labelZh: '底床安全（防误吞）',
        labelEn: 'Substrate safety',
        sourceId: 'agsc_uky',
        zh: '推荐裸缸，成体也可用 <1mm 极细砂；严禁使用小石子或碎石，吸食捕猎时极易误吞导致致命肠梗阻。',
        en: 'Bare-bottom is safest; fine sand (<1 mm) is acceptable for adults only. Never use gravel or pebbles, as suction-feeding causes fatal impaction.',
      },
      {
        key: 'diet',
        labelZh: '日常喂食',
        labelEn: 'Diet',
        sourceId: 'agsc_uky',
        zh: '纯肉食：以红虫/蚯蚓段及专用沉底肉食粮为主，成体每周喂 2–3 次，及时清理残饵防败水。',
        en: 'Carnivorous: earthworms, bloodworms, and sinking carnivore pellets; feed adults 2–3 times weekly and remove uneaten food promptly.',
      },
      {
        key: 'handling_safety',
        labelZh: '接触与护理边界',
        labelEn: 'Handling safety',
        sourceId: 'rvc_exotics',
        zh: '皮肤通透且覆黏液层，尽量避免徒手抓握；严禁随意使用含铜鱼药或未除氯自来水。',
        en: 'Delicate permeable skin; avoid unnecessary handling, copper-based fish medications, or untreated tap water.',
      },
    ],
  },
  {
    speciesId: 'sp_0008',
    commonName: '东方蝾螈',
    scientificName: 'Cynops orientalis',
    habitatMode: 'semi_aquatic',
    sources: [amphibianCareSources.caudata_orientalis, amphibianCareSources.usgs_orientalis],
    fields: [
      {
        key: 'temperature',
        labelZh: '水温（偏凉）',
        labelEn: 'Temperature (cool)',
        sourceId: 'caudata_orientalis',
        zh: '理想水温 14–20°C；长期超过 22–23°C 易引发拒食、皮肤溃疡或真菌感染，夏季需注意降温与避光。',
        en: 'Ideal 14–20°C; sustained temperatures above 22–23°C trigger heat stress, anorexia, and skin/fungal infections.',
      },
      {
        key: 'water_or_humidity',
        labelZh: '水陆比例与水流',
        labelEn: 'Aquatic/land setup & flow',
        sourceId: 'caudata_orientalis',
        zh: '成体高度水栖，推荐约 70–80% 静水或缓流水体 + 20–30% 易爬上的陆地/浮木休息区；每周换除氯水 20–25%，避免强水流。',
        en: 'Adults are highly aquatic: ~70–80% calm dechlorinated water with 20–30% easy-access haul-out land (cork bark/rocks), gentle sponge filtration, and 20–25% weekly water changes.',
      },
      {
        key: 'housing',
        labelZh: '空间与防逃逸',
        labelEn: 'Housing & escape-proofing',
        sourceId: 'caudata_orientalis',
        zh: '2–3 只成体建议 ≥40L（10 加仑以上）并密植水草（莫斯、水榕、浮萍）；擅长沿缸壁攀爬，必须配备严密防逃盖。',
        en: 'At least 40L (10+ gal) for 2–3 adults with dense live plants (Java moss, Anubias); tight-fitting lid is mandatory as newts climb glass.',
      },
      {
        key: 'substrate',
        labelZh: '底床与躲避',
        labelEn: 'Substrate & decor',
        sourceId: 'caudata_orientalis',
        zh: '裸缸、细砂或大于头部的大鹅卵石，避免可吞咽的小石子；若健康成体突然长期滞留陆地，常提示水温过高或水质恶化。',
        en: 'Bare-bottom, fine sand, or large stones bigger than the head; prolonged sudden land-staying in an aquatic adult is a warning sign of warm or fouled water.',
      },
      {
        key: 'diet',
        labelZh: '日常喂食',
        labelEn: 'Diet',
        sourceId: 'caudata_orientalis',
        zh: '肉食：切碎蚯蚓、冷冻红虫、水蚤、黑壳虾及沉底肉食颗粒；幼体每日少量，成体每周 2–3 次。',
        en: 'Carnivorous: chopped earthworms, bloodworms, daphnia, small shrimp, and sinking pellets; juveniles daily, adults 2–3 times weekly.',
      },
      {
        key: 'handling_safety',
        labelZh: '皮肤毒素与接触安全',
        labelEn: 'Skin toxin & handling safety',
        sourceId: 'caudata_orientalis',
        zh: '皮肤分泌物含微弱河豚毒素，尽量不徒手把玩；维护换水后务必用清水彻底洗手，避免触碰眼口或伤口。',
        en: 'Skin secretions contain mild tetrodotoxin; avoid bare-hand handling and wash hands thoroughly after tank maintenance, keeping secretions away from eyes, mouth, and cuts.',
      },
    ],
  },
  {
    speciesId: 'sp_0009',
    commonName: '角蛙',
    scientificName: 'Ceratophrys ornata',
    habitatMode: 'terrestrial_burrowing',
    sources: [amphibianCareSources.lafeber_horned_frog],
    fields: [
      {
        key: 'temperature',
        labelZh: '环境温度（非水栖）',
        labelEn: 'Ambient temperature (terrestrial)',
        sourceId: 'lafeber_horned_frog',
        zh: '陆栖伏击蛙类，日间环境温度 24–29°C（留温差梯度），夜间可降至 18–22°C；加热垫建议贴缸侧壁并配温控，切忌放在深厚底材下方过热烫伤。',
        en: 'Terrestrial ambush frog: daytime gradient 24–29°C, nighttime 18–22°C. Mount thermostat-controlled heat pads on the tank side, not underneath deep substrate.',
      },
      {
        key: 'water_or_humidity',
        labelZh: '湿度与浅水盆',
        labelEn: 'Humidity & water dish',
        sourceId: 'lafeber_horned_frog',
        zh: '保持相对湿度 70–85%，每日用除氯水轻喷保湿（垫材湿润但不积水发臭）；配重口浅水盆每日换除氯水，不可像鱼一样深水饲养。',
        en: 'Maintain 70–85% humidity via daily misting with dechlorinated water (damp, never waterlogged). Provide a shallow heavy water dish refreshed daily; never keep in deep aquarium water.',
      },
      {
        key: 'housing',
        labelZh: '严格单养与缸体',
        labelEn: 'Strictly solitary housing',
        sourceId: 'lafeber_horned_frog',
        zh: '具有强烈食同类习性，必须严格单养（绝不可合养或混养鱼虾）；成年雄蛙约 10–20 加仑宽口陆缸，大型雌蛙需更大底面积。',
        en: 'Strictly solitary and cannibalistic—never co-house with other frogs or tankmates. Adult males need 10–20 gal long terrariums; large females need wider floor space.',
      },
      {
        key: 'substrate',
        labelZh: '深层保湿垫材',
        labelEn: 'Deep burrowing substrate',
        sourceId: 'lafeber_horned_frog',
        zh: '铺 10–15 cm 无肥无农药椰土或椰土混水苔供钻土伏击；严禁使用碎石或木屑以防误吞梗阻；每日清理排泄物，每 4–6 周全换垫材防红腿病。',
        en: 'Provide 10–15 cm of fertilizer-free coconut fiber (coir) or bioactive soil mix for burrowing; never use gravel or wood chips. Spot-clean daily and replace substrate every 4–6 weeks to prevent bacterial dermatitis.',
      },
      {
        key: 'diet',
        labelZh: '喂食与补钙',
        labelEn: 'Diet & calcium',
        sourceId: 'lafeber_horned_frog',
        zh: '以杜比亚蟑螂、蟋蟀、蚯蚓等昆虫为主，配合钙+D3 粉预防代谢性骨病（MBD）；少喂高脂乳鼠以防肥胖与角膜脂质沉积。',
        en: 'Staple gut-loaded insects (dubia roaches, crickets, earthworms) dusted with calcium/D3 to prevent MBD; avoid frequent high-fat rodent meals to prevent obesity and corneal lipidosis.',
      },
      {
        key: 'handling_safety',
        labelZh: '防咬与皮肤护理',
        labelEn: 'Bite & skin safety',
        sourceId: 'lafeber_horned_frog',
        zh: '咬合力强且皮肤脆弱，避免徒手拿捏；喂食用长镊子，必要移动时戴无粉湿润丁腈手套。',
        en: 'Strong defensive bite and sensitive skin; use feeding tongs, minimize handling, and wear clean wet powder-free nitrile gloves if movement is necessary.',
      },
    ],
  },
] as const;

const AMPHIBIAN_BY_ID = new Map(AMPHIBIAN_PROFILES.map((p) => [p.speciesId, p]));

export const amphibianCareIds: readonly string[] = AMPHIBIAN_PROFILES.map((p) => p.speciesId);

export function getAmphibianCareReference(fish: {
  id: string;
  scientificName?: string;
}): AmphibianCareProfile | null {
  const profile = AMPHIBIAN_BY_ID.get(fish.id);
  if (!profile) return null;
  if (
    fish.scientificName
    && !fish.scientificName.toLowerCase().includes(profile.scientificName.toLowerCase())
  ) {
    return null;
  }
  return profile;
}
