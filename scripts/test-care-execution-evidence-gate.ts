import assert from 'node:assert/strict';
import { careTopicsData } from '../src/data/careTopicsData';
import { careActionRequiresExplicitReviewForExecution, getCareActionEvidence, getCareFollowUpAction } from '../src/data/careEvidence';

const byId = new Map(careTopicsData.map(topic => [topic.id, topic]));
const allActions = careTopicsData.flatMap(topic => getCareActionEvidence(topic));
const gated = allActions.filter(action => action.executionStatus === 'review_required');
assert.equal(allActions.length, 203, 'canonical Care action count must remain exactly 203; content edits must not silently merge or split runtime actions');

assert.ok(gated.length > 0, 'canonical Care catalog contains unreviewed treatment actions that must fail closed');
assert.ok(gated.every(action => action.reviewStatus !== 'reviewed'), 'reviewed actions must never remain execution-blocked');
assert.ok(gated.every(action => action.executionReason === 'unreviewed_treatment_or_numeric_threshold'));

const syntheticChemicalTopic = {
  id: 'synthetic-chemical-alias-check',
  title: '外部病灶处理',
  category: '鱼体异常与疾病急救',
} as (typeof careTopicsData)[number];
assert.equal(careActionRequiresExplicitReviewForExecution(syntheticChemicalTopic, '用棉签蘸少量碘伏点涂病灶'), true, 'common Chinese povidone-iodine alias must fail closed');
assert.equal(careActionRequiresExplicitReviewForExecution(syntheticChemicalTopic, 'Apply diluted povidone-iodine to the lesion'), true, 'English povidone-iodine alias must fail closed');
assert.equal(careActionRequiresExplicitReviewForExecution(syntheticChemicalTopic, '按说明书使用体外寄生虫杀虫药'), true, 'generic Chinese antiparasitic medication must fail closed');
assert.equal(careActionRequiresExplicitReviewForExecution(syntheticChemicalTopic, '按剂量使用吡喹酮驱虫'), true, 'Chinese praziquantel treatment must fail closed');
assert.equal(careActionRequiresExplicitReviewForExecution(syntheticChemicalTopic, 'Dose praziquantel antiparasitic medication in the tank'), true, 'English praziquantel / antiparasitic treatment must fail closed');
assert.equal(careActionRequiresExplicitReviewForExecution(syntheticChemicalTopic, '使用敌百虫处理体外寄生虫'), true, 'trichlorfon treatment alias must fail closed');

const care02 = byId.get('care_02');
assert.ok(care02);
assert.doesNotMatch(care02.firstSteps.join(' '), /高锰酸钾|potassium permanganate|浅粉|light rose-pink|3 to 5 minutes|5分钟/i, 'care_02 must not preserve a generic potassium-permanganate-by-color plant dip');
assert.match(care02.summary, /夹带|hitchhiker|隔离观察|检查、冲洗和隔离/, 'care_02 must frame the problem as hitchhiker prevention rather than universal chemical sterilization');
const care02Actions = getCareActionEvidence(care02);
assert.ok(care02Actions.some(action => action.citations.some(citation => citation.id === 'penn-state-aquatic-plant-hitchhiker-prevention')), 'care_02 must bind plant-specific inspection/rinse authority');
assert.ok(care02Actions.some(action => action.citations.some(citation => citation.id === 'okstate-water-garden-quarantine')), 'care_02 must bind plant quarantine/hitchhiker authority');
assert.ok(care02Actions.filter(action => action.kind === 'immediate').every(action => action.executionStatus === 'executable'), 'care_02 replacement steps must be low-risk inspection/quarantine actions rather than an unreviewed chemical treatment');

const care10 = byId.get('care_10');
assert.ok(care10);
assert.equal(careActionRequiresExplicitReviewForExecution(care10, care10.firstSteps[0]), true, 'ich therapeutic temperature threshold must require explicit review');
assert.doesNotMatch(care10.firstSteps.join(' '), /30°C|30度|300克|3 grams|0\.3%/, 'care_10 must not preserve the unsupported 30°C / 3 g/L legacy regimen');
assert.match(care10.firstSteps[1], /4–5 g\/L|4-5 g\/L/, 'care_10 salt step must follow the reviewed UF/IFAS 4–5 g/L range');
assert.match(care10.firstSteps[1], /7–10天|7-10 days/, 'care_10 salt step must preserve the reviewed 7–10 day duration');
const care10Actions = getCareActionEvidence(care10);
assert.equal(care10Actions.find(action => action.id === 'care_10:immediate:2')?.executionStatus, 'review_required', 'exact sodium-chloride treatment dose must remain fail-closed until action-level review');
assert.ok(care10Actions.find(action => action.id === 'care_10:immediate:2')?.citations.some(citation => citation.id === 'uf-ifas-ich-white-spot'), 'care_10 salt regimen must bind the disease-specific UF/IFAS source');
assert.equal(care10Actions.find(action => action.id === 'care_10:immediate:2')?.citations.some(citation => citation.id === 'uf-ifas-marine-aquarium-guide'), false, 'freshwater Ich salt therapy must not inherit the generic marine-aquarium source merely because it mentions salinity');

const care11 = byId.get('care_11');
assert.ok(care11);
assert.doesNotMatch(care11.firstSteps.join(' '), /黄粉|杀菌水|20-30分钟|20–30分钟|nitrofurazone|methylene blue|povidone-iodine|聚维酮碘/i, 'care_11 must not preserve undefined antibacterial/antiseptic bath recipes');
assert.match(care11.summary, /不能仅凭外观确认细菌感染|不能仅凭.*细菌感染/, 'care_11 must expose fin damage as a differential pattern rather than a proven bacterial diagnosis');
const care11Actions = getCareActionEvidence(care11);
assert.ok(care11Actions.some(action => action.citations.some(citation => citation.id === 'merck-fish-disorders')), 'care_11 must bind fish-disorder authority for ragged/hemorrhagic fins');
assert.ok(care11Actions.some(action => action.citations.some(citation => citation.id === 'merck-bacterial-fish-diseases')), 'care_11 must bind bacterial-fish diagnostic authority');
assert.ok(care11Actions.some(action => action.citations.some(citation => citation.id === 'uf-ifas-ornamental-fish-antibiotics')), 'care_11 must bind culture/susceptibility antibiotic authority');
assert.ok(care11Actions.filter(action => action.kind === 'immediate').every(action => action.executionStatus === 'executable'), 'care_11 replacement steps must be cause/environment/diagnostic actions rather than unreviewed drug treatment');

const care13 = byId.get('care_13');
assert.ok(care13);
assert.doesNotMatch(care13.firstSteps.join(' '), /5克|5 g\/L|硫酸镁|泻盐|28°C|28℃|广谱抗菌|连续药浴|卡那霉素|恩诺沙星/i, 'care_13 must not preserve unsupported Epsom-salt, fixed-temperature, or empirical broad-spectrum treatment recipes');
assert.match(care13.summary, /严重的全身性症状.*不能仅凭外观|不能仅凭外观.*细菌感染/, 'care_13 must expose pineconing/dropsy as a syndrome rather than a single proven diagnosis');
const care13Actions = getCareActionEvidence(care13);
assert.ok(care13Actions.some(action => action.citations.some(citation => citation.id === 'merck-fish-disorders')), 'care_13 must bind fish-disorder authority that explicitly includes dropsy/pineconing');
assert.ok(care13Actions.some(action => action.citations.some(citation => citation.id === 'merck-bacterial-fish-diseases')), 'care_13 must bind bacterial-fish diagnostic authority');
assert.ok(care13Actions.some(action => action.citations.some(citation => citation.id === 'uf-ifas-ornamental-fish-antibiotics')), 'care_13 must bind ornamental-fish culture/susceptibility authority');
assert.ok(care13Actions.filter(action => action.kind === 'immediate').every(action => action.executionStatus === 'executable'), 'care_13 replacement steps must remain supportive/diagnostic rather than unreviewed dose-driven treatment');

const care14 = byId.get('care_14');
assert.ok(care14);
assert.doesNotMatch(care14.firstSteps.join(' '), /红霉素|erythromycin|terramycin|眼膏|棉签[^。；;]{0,20}眼球|涂[^。；;]{0,20}眼球/i, 'care_14 must not preserve direct empirical ophthalmic antibiotic application');
assert.match(care14.summary, /眼部异常表现.*不等于.*细菌|外伤.*寄生虫.*气体过饱和/, 'care_14 must expose cloudy/protruding eye as a differential symptom rather than proven bacterial corneal infection');
const care14Actions = getCareActionEvidence(care14);
assert.ok(care14Actions.some(action => action.citations.some(citation => citation.id === 'merck-fish-disorders')), 'care_14 must bind fish-eye differential authority');
assert.ok(care14Actions.some(action => action.citations.some(citation => citation.id === 'merck-aquatic-environmental-disease')), 'care_14 must bind gas-supersaturation eye authority');
assert.ok(care14Actions.some(action => action.citations.some(citation => citation.id === 'uf-ifas-ornamental-fish-antibiotics')), 'care_14 escalation step must bind ornamental-fish culture/susceptibility antibiotic authority');
assert.ok(care14Actions.filter(action => action.kind === 'immediate').every(action => action.executionStatus === 'executable'), 'care_14 replacement steps must be observation/environment/diagnostic actions rather than unreviewed ophthalmic drug treatment');

const care23 = byId.get('care_23');
assert.ok(care23);
assert.doesNotMatch(care23.firstSteps.join(' '), /碘伏|povidone-iodine|甲基蓝|methylene blue|28°C|28℃|3-5天|3–5天|淡天蓝|sky-blue/i, 'care_23 must not preserve empirical povidone-iodine, methylene-blue-by-color, or universal 28°C fungal regimens');
assert.match(care23.summary, /不能只凭肉眼.*真菌|柱状病.*棉絮样|细菌性病变.*棉絮样/, 'care_23 must expose cotton-like lesions as a fungal-vs-bacterial differential rather than visual proof of Saprolegnia');
const care23Actions = getCareActionEvidence(care23);
assert.ok(care23Actions.some(action => action.citations.some(citation => citation.id === 'merck-mycotic-fish-diseases')), 'care_23 must bind disease-specific mycotic-fish authority');
assert.ok(care23Actions.some(action => action.citations.some(citation => citation.id === 'merck-bacterial-fish-diseases')), 'care_23 must bind bacterial cotton-like lesion differential authority');
assert.ok(care23Actions.some(action => action.citations.some(citation => citation.id === 'fda-approved-aquaculture-drugs')), 'care_23 treatment-selection boundary must bind current product/indication scope authority');
assert.ok(care23Actions.filter(action => action.kind === 'immediate').every(action => action.executionStatus === 'executable'), 'care_23 replacement steps must be observation/environment/diagnostic and label-selection actions rather than unreviewed direct chemical treatment');

const care26 = byId.get('care_26');
assert.ok(care26);
assert.doesNotMatch(care26.firstSteps.join(' '), /呋喃|聚维酮碘|1-2mg|1–2mg|15~20|15-20/, 'care_26 must not preserve the unsupported nitrofurazone/povidone-iodine short-bath recipe');
assert.match(care26.summary, /不能确认|湿片|培养/, 'care_26 must expose diagnosis uncertainty before treatment');
const care26Actions = getCareActionEvidence(care26);
assert.ok(care26Actions.some(action => action.citations.some(citation => citation.id === 'merck-bacterial-fish-diseases')), 'care_26 must bind disease-specific bacterial-fish authority');
assert.ok(care26Actions.some(action => action.citations.some(citation => citation.id === 'fda-approved-aquaculture-drugs')), 'care_26 must bind current FDA aquaculture drug scope for Flavobacterium treatment boundaries');
assert.ok(care26Actions.filter(action => action.kind === 'immediate').every(action => action.executionStatus === 'executable'), 'care_26 replacement steps are supportive/diagnostic and must not remain falsely gated as direct drug dosing');

const care27 = byId.get('care_27');
assert.ok(care27);
assert.doesNotMatch(care27.firstSteps.join(' '), /泻盐|硫酸镁|MgSO4|红霉素|黄粉|3-5天|3–5天|5克/, 'care_27 must not preserve unsupported Epsom-salt or empirical antibiotic regimens');
assert.match(care27.summary, /症状，不是单一疾病|气泡病/, 'care_27 must present exophthalmia as a symptom with differential causes');
const care27Actions = getCareActionEvidence(care27);
assert.ok(care27Actions.some(action => action.citations.some(citation => citation.id === 'merck-fish-disorders')), 'care_27 must bind fish-eye differential authority');
assert.ok(care27Actions.some(action => action.citations.some(citation => citation.id === 'merck-aquatic-environmental-disease')), 'care_27 must bind gas-supersaturation/exophthalmos authority');
assert.ok(care27Actions.filter(action => action.kind === 'immediate').every(action => action.executionStatus === 'executable'), 'care_27 replacement steps must be triage/environment actions rather than unreviewed drug dosing');

const care01 = byId.get('care_01');
assert.ok(care01);
assert.ok(getCareActionEvidence(care01).filter(action => action.kind === 'immediate').every(action => action.executionStatus === 'executable'), 'ordinary acclimation steps should remain navigable while their sources are pending review');

const care21 = byId.get('care_21');
assert.ok(care21);
assert.equal(getCareActionEvidence(care21)[0]?.executionStatus, 'executable', 'routine water-change preparation remains pending evidence but is not a treatment-dose gate');

const care15 = byId.get('care_15');
assert.ok(care15);
assert.match(care15.summary, /刺激.*不能只凭.*确诊.*(锚头鳋|体外寄生虫)/, 'care_15 must treat flashing/rubbing as an irritation sign rather than proof of external parasites');
assert.doesNotMatch(care15.firstSteps.join(' '), /小镊子.*拔除|manually pluck|全缸泼洒.*杀虫|praziquantel|48小时后换水三分之一|用药满两天后抽换1\/3/i, 'care_15 must not preserve direct tweezer removal, whole-tank antiparasitic dosing, or fixed post-treatment cleanup recipes');
const care15Actions = getCareActionEvidence(care15);
assert.ok(care15Actions.some(action => action.citations.some(citation => citation.id === 'uf-ifas-monogenean-fish-parasites')), 'care_15 must bind monogenean skin/gill wet-mount authority');
assert.ok(care15Actions.some(action => action.citations.some(citation => citation.id === 'fda-approved-aquaculture-drugs')), 'care_15 treatment-selection boundary must bind product/indication-specific aquaculture drug authority');
assert.match(care15.firstSteps.join(' '), /皮肤\/鳃湿片|皮肤或鳃湿片/, 'care_15 must escalate persistent flashing to skin/gill wet-mount or microscopy confirmation');
assert.match(care15.firstSteps.join(' '), /产品.*剂量、疗程、换水、过滤材料.*无脊椎动物兼容性|产品或专业方案.*剂量、疗程、换水、过滤材料/, 'care_15 must make follow-up treatment and cleanup product-specific rather than universal');
assert.ok(care15Actions.filter(action => action.kind === 'immediate').every(action => action.executionStatus === 'executable'), 'care_15 replacement steps must be water-quality/diagnostic/product-boundary actions rather than unreviewed direct antiparasitic treatment');

const care22 = byId.get('care_22');
assert.ok(care22);
assert.doesNotMatch(care22.firstSteps.join(' '), /加热棒升温至26-28|每两小时调高1度|换出五分之一|关灯停食静养48小时|连续两天不投喂/i, 'care_22 must not preserve universal warming, fixed water-change, or 48-hour fasting recipes');
assert.match(care22.summary, /不能只凭.*判断为.*受凉|不能.*判断为.*温差应激/, 'care_22 must treat clamped fins/bottom sitting as nonspecific illness signs rather than a chilling diagnosis');
assert.equal(care22.avoid.length, 3, 'care_22 must preserve three distinct avoid actions so the canonical 203-action surface does not silently shrink');
const care22Actions = getCareActionEvidence(care22);
assert.ok(care22Actions.some(action => action.citations.some(citation => citation.id === 'uf-ifas-ammonia-aquatic-systems')), 'care_22 must bind measured ammonia/water-quality authority');
assert.ok(care22Actions.some(action => action.citations.some(citation => citation.id === 'merck-parasitic-fish-diseases')), 'care_22 must preserve parasite/Ich differential authority for persistent clamped fins');
assert.ok(care22Actions.some(action => action.citations.some(citation => citation.id === 'merck-routine-fish-health')), 'care_22 must bind general illness/triage authority');
assert.match(care22.firstSteps.join(' '), /水质已恢复到该物种正常范围.*白点.*皮肤\/鳃检查|水质已恢复到该物种正常范围.*白点.*其他诊断/, 'care_22 must escalate persistent clamped fins by accompanying signs after environmental correction');
assert.ok(care22Actions.filter(action => action.kind === 'immediate').every(action => action.executionStatus === 'executable'), 'care_22 replacement steps must be measurement/environment/differential actions rather than unreviewed universal treatment recipes');

const care28 = byId.get('care_28');
assert.ok(care28);
assert.doesNotMatch(care28.firstSteps.join(' '), /缓慢提温至26-28|每2小时调高1度|添加水族千分之二粗盐|每10升水加入20克|若低于6\.8|pH 7\.2-7\.8|恢复中性弱碱/i, 'care_28 must not preserve universal heat, salt, or fixed-pH treatment recipes');
assert.match(care28.summary, /异常游姿.*不是.*确诊.*摇摆病|属于异常游姿.*并不是.*确诊/, 'care_28 must treat wobbling/S-curve swimming as a symptom pattern rather than a named diagnosis');
const care28Actions = getCareActionEvidence(care28);
assert.ok(care28Actions.some(action => action.citations.some(citation => citation.id === 'merck-aquatic-environmental-disease')), 'care_28 must bind environmental toxicity/water-quality authority');
assert.ok(care28Actions.some(action => action.citations.some(citation => citation.id === 'merck-fish-disorders')), 'care_28 must bind fish-disorder differential authority');
assert.ok(care28Actions.some(action => action.citations.some(citation => citation.id === 'merck-routine-fish-health')), 'care_28 must bind abnormal-swimming routine-health authority');
assert.match(care28.firstSteps.join(' '), /实测温度、pH和硬度.*具体鱼种.*已审核适宜范围/, 'care_28 must compare environment against the actual species rather than universal targets');
assert.match(care28.firstSteps.join(' '), /水质.*正常范围.*仍持续.*联系水生动物兽医|水质.*正常范围.*仍持续.*鱼病实验室/, 'care_28 must escalate persistent abnormal swimming after environmental correction');
assert.ok(care28Actions.filter(action => action.kind === 'immediate').every(action => action.executionStatus === 'executable'), 'care_28 replacement steps must be measurement/species-specific correction/diagnostic escalation rather than unreviewed universal salt or temperature treatment');

const care05 = byId.get('care_05');
assert.ok(care05);
assert.match(care05.summary, /不同鱼种.*不能把统一的18°C|适温下限.*不同鱼种/, 'care_05 must treat a winter temperature plunge as a species-bounded environmental emergency rather than a universal 18°C diagnosis threshold');
assert.doesNotMatch(care05.firstSteps.join(' '), /40°C|104°F|每隔2小时|每两小时|26°C|25°C|77°F|1 to 2°C|2°C per hour|心脏负荷|gill organ spasms/i, 'care_05 must not preserve the old universal bottle-temperature, fixed warming schedule, fixed endpoint, or unsupported mechanism claims');
assert.match(care05.firstSteps.join(' '), /温度计.*过滤.*供氧.*毛毯.*备用电源.*适温范围/s, 'care_05 must measure the actual state, reduce heat loss, cover outage-related equipment loss, and recover to the reviewed species range');
const care05Actions = getCareActionEvidence(care05);
assert.ok(care05Actions.some(action => action.citations.some(citation => citation.id === 'merck-aquatic-environmental-disease')), 'care_05 must bind Merck temperature-fluctuation authority');
assert.ok(care05Actions.some(action => action.citations.some(citation => citation.id === 'ncsu-aquarium-power-outage')), 'care_05 must bind veterinary power-outage insulation/equipment authority');
assert.ok(care05Actions.filter(action => action.kind === 'immediate').every(action => action.executionStatus === 'executable'), 'care_05 replacement steps must remain measurable environment/equipment actions rather than an unreviewed universal numeric warming recipe');

const care12 = byId.get('care_12');
assert.ok(care12);
assert.doesNotMatch(care12.firstSteps.join(' '), /连续72小时完全断食|Do not feed any food for 3 consecutive days|水深只有5-8厘米|shallow depth of 12 to 15 cm|raise heater temperature to 28°C|煮熟一颗青豌豆|Green pea fiber acts as a natural, gentle laxative/i, 'care_12 must not preserve universal fixed-depth, 28°C, 72-hour fasting, or pea-laxative treatment recipes');
assert.match(care12.summary, /异常游姿与浮力体征.*不能仅凭外观.*失鳔病|不能仅凭外观.*失鳔病/, 'care_12 must treat belly-up/rolling buoyancy loss as a symptom pattern rather than a single swim-bladder diagnosis');
const care12Actions = getCareActionEvidence(care12);
assert.ok(care12Actions.some(action => action.citations.some(citation => citation.id === 'merck-aquatic-environmental-disease')), 'care_12 must bind environmental/gas-supersaturation buoyancy authority');
assert.ok(care12Actions.some(action => action.citations.some(citation => citation.id === 'merck-aquarium-fish-overview')), 'care_12 must bind internal-structure imaging authority');
assert.ok(care12Actions.some(action => action.citations.some(citation => citation.id === 'merck-fish-taxonomy')), 'care_12 must bind species-specific fancy-goldfish aerophagia/sinking-feed authority');
assert.match(care12.firstSteps.join(' '), /fancy goldfish.*下沉饲料.*X 光|fancy goldfish.*下沉饲料.*超声/i, 'care_12 must keep sinking-feed advice species-bounded and escalate persistent buoyancy loss to internal evaluation');
assert.ok(care12Actions.filter(action => action.kind === 'immediate').every(action => action.executionStatus === 'executable'), 'care_12 replacement steps must remain environment/species-specific/diagnostic rather than unreviewed universal treatment recipes');

const care30 = byId.get('care_30');
assert.ok(care30);
assert.doesNotMatch(care30.firstSteps.join(' '), /停食断粮3天|72小时|72 hours|28°C恒温|升温至28|煮熟[^。；;]{0,30}豌豆|通便清肠圣品|aquatic laxative/i, 'care_30 must not preserve the universal fasting, 28°C, or pea-laxative recipe');
assert.match(care30.summary, /异常游姿.*浮力体征.*不等同于.*便秘|不等同于.*便秘压迫鱼鳔/, 'care_30 must treat head-down/tail-up posture as a buoyancy sign rather than a constipation diagnosis');
const care30Actions = getCareActionEvidence(care30);
assert.ok(care30Actions.some(action => action.citations.some(citation => citation.id === 'merck-aquatic-environmental-disease')), 'care_30 must bind environmental buoyancy/gas-supersaturation authority');
assert.ok(care30Actions.some(action => action.citations.some(citation => citation.id === 'merck-aquarium-fish-overview')), 'care_30 must bind gas-bladder/internal-structure imaging authority');
assert.ok(care30Actions.some(action => action.citations.some(citation => citation.id === 'merck-fish-taxonomy')), 'care_30 must bind species-specific fancy-goldfish aerophagia/sinking-feed authority');
assert.match(care30.firstSteps.join(' '), /fancy goldfish.*下沉饲料.*X 光|fancy goldfish.*下沉饲料.*超声/i, 'care_30 must keep sinking-feed advice species-bounded and escalate persistent buoyancy problems to internal evaluation');
assert.ok(care30Actions.filter(action => action.kind === 'immediate').every(action => action.executionStatus === 'executable'), 'care_30 replacement steps must be observation/environment/species-specific feeding/diagnostic actions rather than unreviewed universal treatment recipes');

const care31 = byId.get('care_31');
assert.ok(care31);
assert.doesNotMatch(care31.firstSteps.join(' '), /千分之二|2\s*g\/L|20克|0\.2%|27-28°C|27–28°C|杀灭[^。；;]{0,20}三代虫|mild salt sanctuary/i, 'care_31 must not preserve the generic 2 g/L salt + universal 27–28°C fry treatment');
assert.match(care31.summary, /不是.*确诊.*针尾|不能.*确诊.*针尾|体征组合.*不是/, 'care_31 must treat clamped needle-like fry tails as a symptom pattern rather than a named diagnosis');
const care31Actions = getCareActionEvidence(care31);
assert.ok(care31Actions.some(action => action.citations.some(citation => citation.id === 'uf-ifas-monogenean-fish-parasites')), 'care_31 must bind monogenean wet-mount and salinity-variability authority');
assert.ok(care31Actions.some(action => action.citations.some(citation => citation.id === 'uf-ifas-ammonia-aquatic-systems')), 'care_31 must bind fry-relevant ammonia detection/management authority');
assert.ok(care31Actions.some(action => action.citations.some(citation => citation.id === 'merck-aquatic-environmental-disease')), 'care_31 must bind species-specific temperature/environment authority');
assert.ok(care31Actions.filter(action => action.kind === 'immediate').every(action => action.executionStatus === 'executable'), 'care_31 replacement steps must be water-quality/diagnostic/nursery-management actions rather than unreviewed fixed-salt or temperature treatment');

const care32 = byId.get('care_32');
assert.ok(care32);
assert.doesNotMatch(care32.firstSteps.join(' '), /甲硝唑|metronidazole|约1%|approx 1%|1%药饵|杀灭内寄/i, 'care_32 must not preserve the generic fixed-ratio metronidazole medicated-feed recipe');
assert.match(care32.summary, /消瘦综合征.*不等于.*内寄|不等于.*确诊.*内寄/, 'care_32 must treat severe wasting as a syndrome rather than a parasite diagnosis');
const care32Actions = getCareActionEvidence(care32);
assert.ok(care32Actions.some(action => action.citations.some(citation => citation.id === 'merck-parasitic-fish-diseases')), 'care_32 must bind parasite-specific diagnosis/treatment-boundary authority');
assert.ok(care32Actions.some(action => action.citations.some(citation => citation.id === 'merck-bacterial-fish-diseases')), 'care_32 must preserve chronic bacterial/mycobacterial differential authority');
assert.ok(care32Actions.filter(action => action.kind === 'immediate').every(action => action.executionStatus === 'executable'), 'care_32 replacement steps must be observation/diagnostic/nutrition actions rather than unreviewed fixed-dose drug treatment');

const care33 = byId.get('care_33');
assert.ok(care33);
assert.match(care33.summary, /不能确认难产|不能.*确认.*难产/, 'care_33 must treat delayed delivery/rapid breathing as a periparturient warning pattern rather than a confirmed dystocia diagnosis');
assert.doesNotMatch(care33.firstSteps.join(' '), /1\.5\s*[~–-]\s*2|15%|不少于5升|at least 5 liters|垂体激素.*催产/i, 'care_33 must not preserve unsupported fixed temperature-shift, fixed water-change, fixed nursery-volume, or hormone-induction claims');
assert.match(care33.firstSteps.join(' '), /氨、亚硝酸.*水温.*适宜范围/, 'care_33 must check environment and preserve species-specific temperature stability before any escalation');
const care33Actions = getCareActionEvidence(care33);
assert.ok(care33Actions.some(action => action.citations.some(citation => citation.id === 'merck-fish-reproduction')), 'care_33 must bind livebearer reproduction/nursery authority');
assert.ok(care33Actions.some(action => action.citations.some(citation => citation.id === 'merck-aquatic-environmental-disease')), 'care_33 must bind temperature/environment stability authority');
assert.ok(care33Actions.some(action => action.citations.some(citation => citation.id === 'jfb-guppy-gestational-stress')), 'care_33 guppy path must bind species-specific gestational-stress evidence without converting it into a treatment threshold');
assert.ok(care33Actions.filter(action => action.kind === 'immediate').every(action => action.executionStatus === 'executable'), 'care_33 replacement steps must be observation/environment/stress-reduction actions rather than an unsupported numeric labor-induction recipe');
const care33FollowUp = getCareFollowUpAction(care33);
assert.doesNotMatch(care33FollowUp, /新叶|烂叶|藻量|new leaves|algae/i, 'care_33 follow-up must never route through the aquatic-plant branch merely because cover is provided');
assert.match(care33FollowUp, /呼吸.*游姿.*(?:追逐|追咬).*兽医|breathing.*swimming.*chasing.*veterinarian/i, 'care_33 follow-up must stay on the reproductive warning/escalation path');

const care01FirstEvidence = getCareActionEvidence(care01).find(action => action.id === 'care_01:immediate:1');
assert.equal(care01FirstEvidence?.bindingStatus, 'explicit_candidate', 'canonical action must resolve through its explicit candidate binding');

const changedCare01 = {
  ...care01,
  firstSteps: [`${care01.firstSteps[0]}（内容已变更）`, ...care01.firstSteps.slice(1)],
};
const changedEvidence = getCareActionEvidence(changedCare01).find(action => action.id === 'care_01:immediate:1');
assert.equal(changedEvidence?.bindingStatus, 'stale_candidate', 'changed canonical action text must invalidate the old explicit binding');
assert.notEqual(changedEvidence?.reviewStatus, 'reviewed', 'stale binding can never remain reviewed');

const futureTopic = { ...care01, id: 'care_future_unbound' };
const futureEvidence = getCareActionEvidence(futureTopic).find(action => action.kind === 'immediate');
assert.equal(futureEvidence?.bindingStatus, 'heuristic_candidate', 'unbound future actions may expose candidate discovery only, never implicit explicit binding');
assert.notEqual(futureEvidence?.reviewStatus, 'reviewed', 'heuristic-only candidate can never become reviewed');

console.log(`Care execution evidence gate PASS: ${gated.length} unreviewed treatment actions fail closed; low-risk pending steps remain executable`);
