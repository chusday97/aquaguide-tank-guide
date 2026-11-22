/**
 * LOCAL M0: public original-page SHORT EXCERPT general-environment evidence.
 * Original HTML was fetched at 200 and quote text matched on 2026-11-11.
 * These are atomic statements, NOT prewritten question->answer templates.
 * Source checked != independent scientific review != action permission.
 */
import type {AquaQuestionIntent} from './aqua-rag-m0-question-intent';
import {findNewSourceFreeMeasurements,hasUnsupportedSourceFreeInference} from './aqua-rag-m0-source-free-claim-boundary';
import {findUnauthorizedOpenTaskActions,hasUnverifiedSourceFreeClinicalInference,
 hasUnverifiedSourceFreeMechanism,hasUnsupportedSourceFreeCertainty} from './aqua-rag-m0-open-task-authority';
import {authorizeTemporaryNewFishLightComfort} from './aqua-rag-m0-new-fish-comfort-authority';
import {mapAquaApprovedCausalStatements,mapAquaSourceBoundVisibleStatements,AQUA_CAUSAL_QUOTE_PROOFS} from './aqua-rag-m0-source-cause-ranker';
import {discoverAquaOriginalEvidenceCandidates,isFishRestObservationQuestion} from './aqua-rag-m0-source-evidence-discovery';
import {aquaObservedSourceAttributesCompatible} from './aqua-rag-m0-source-observation-compatibility';
import {isPositivelyReportedConcept} from './aqua-rag-m0-public-clinical-symptom-retrieval';

export type GeneralPublicFact={
 id:string;sourceId:string;sourceTitle:string;sourceUrl:string;publisher:string;
 quote:string;verifiedOn:'2026-11-11'|'2026-11-12'|'2026-11-13'|'2026-11-14';originalHtmlSha256:string;
 statementZh:string;observedTerms:readonly string[];observationWhen?:string;
 sourceSpeciesName?:string;
 /** A contributing factor is applicable only to this source-observed manifestation. */
 conditionalScopeIds?:readonly string[];
 factFacet:'observable_classification'|'general_contributing_factor';
 topic:'green_algae'|'yellowing_plants'|'filter_flow'|'breeding_signs'|'new_plant_hitchhikers'|'new_fish_transition'|'shrimp_behavior'|'animal_visible_white_marks'|'air_pump_noise'|'fish_rest_behavior';
 expertSigned:false;actionPermission:false;licenseReviewed:false;
};
const seachem='https://seachem.zendesk.com/hc/en-us/articles/360022221314-Article-Algae-Control-in-the-Planted-Aquarium';
const aqueon='https://www.aqueon.com/articles/prevention-and-control-of-nuisance-algae';
const aquariumCoop='https://www.aquariumcoop.com/blogs/aquarium/plant-nutrient-deficiencies';
// Source facts are separate from treatments. Every quoted span below is
// present in locally fetched original HTML; no cleaning/restart permission.
export const CHECKED_GENERAL_FACTS:readonly GeneralPublicFact[]=[
 // First-party Aqueon complete article (2026-11-14): 51248 HTML bytes,
 // sha256 be7507... from exact publisher URL. Generic fish-rest behavior;
 // does not prove any named fish is sleeping or authorize a light change.
 {
  id:'public:aqueon:fish-rest-shelter-visible',
  sourceId:'public:aqueon:fish-sleeping-habits',
  sourceTitle:'Fish Sleeping Habits',
  sourceUrl:'https://www.aqueon.com/articles/fish-sleeping-habits',publisher:'Aqueon',
  quote:'some nestle into plants, driftwood, corals or other objects and just sort of hang there',
  verifiedOn:'2026-11-14',
  originalHtmlSha256:'be7507bcd6855118daed00d1661b11da83126122f9694b0ffa18ee06e000b2a7',
  statementZh:'Aqueon 资料指出，部分鱼在休息时会靠近水草或沉木停留；单凭躲藏或聚集，不能认定本缸的鱼已经在睡觉。',
  observationWhen:'黄昏或夜间靠近水草或沉木停留，活动较白天减少',
  observedTerms:['傍晚','黄昏','夜间','晚上','入夜','白天','水草','沉木','植物','浮萍','躲','藏','聚','停留'],
  factFacet:'observable_classification',topic:'fish_rest_behavior',
  expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
  id:'public:aqueon:fish-day-night-rest-cause',
  sourceId:'public:aqueon:fish-sleeping-habits',
  sourceTitle:'Fish Sleeping Habits',
  sourceUrl:'https://www.aqueon.com/articles/fish-sleeping-habits',publisher:'Aqueon',
  quote:'Most aquarium fish are diurnal, meaning they move about during the day and rest at night.',
  verifiedOn:'2026-11-14',
  originalHtmlSha256:'be7507bcd6855118daed00d1661b11da83126122f9694b0ffa18ee06e000b2a7',
  statementZh:'Aqueon 资料说明许多水族鱼白天活动、夜间休息；这一普遍规律不等于已经证实眼前这群鱼正在睡觉。',
  conditionalScopeIds:['public:aqueon:fish-rest-shelter-visible'],
  observationWhen:'白天分散游动，入夜后在水草或沉木附近停留',
  observedTerms:['白天','傍晚','黄昏','夜间','晚上','入夜','游动','水草','沉木','浮萍','躲','聚','停留'],
  factFacet:'general_contributing_factor',topic:'fish_rest_behavior',
  expertSigned:false,actionPermission:false,licenseReviewed:false,
 },


 // Complete first-party JBL installation article, original HTML hash
 // verified 2026-11-13. It discusses diaphragm air-pump vibration in
 // general, NOT a confirmed defect, internal electrical mechanism, or
 // permission to move/open this user's powered equipment.
 {
  id:'public:jbl:airpump-noise-observation',
  sourceId:'public:jbl:airpump-installation-noise',
  sourceTitle:'JBL Installation – technical items',
  sourceUrl:'https://www.jbl.de/en/areas/section/59/installation-technical-items?country=dz',publisher:'JBL',
  quote:'Diaphragm pumps for air generation can often cause a din.',
  verifiedOn:'2026-11-13',
  originalHtmlSha256:'8e8b9fe8c2be408a98d2d9ff694e8d5729764bbfd0550f3ed5ba396c7ca5ac1d',
  statementZh:'JBL 的公开资料指出，隔膜式气泵工作时可能产生明显噪声；本轮仅能确认你报告了间歇响声，不能据此确认本机内部故障。',
  observationWhen:'鱼缸气泵运行时出现响声或噪音',
  observedTerms:['气泵','空气泵','增氧泵','运行','间歇','偶尔','哒哒声','嗡嗡声','嗡鸣','响声','声音','噪声','异响'],
  factFacet:'observable_classification',topic:'air_pump_noise',
  expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
  id:'public:jbl:airpump-external-vibration-cause',
  sourceId:'public:jbl:airpump-installation-noise',
  sourceTitle:'JBL Installation – technical items',
  sourceUrl:'https://www.jbl.de/en/areas/section/59/installation-technical-items?country=dz',publisher:'JBL',
  quote:'their vibrations cause them to move around a bit and then bang against the cabinet or other objects.',
  verifiedOn:'2026-11-13',
  originalHtmlSha256:'8e8b9fe8c2be408a98d2d9ff694e8d5729764bbfd0550f3ed5ba396c7ca5ac1d',
  statementZh:'JBL 的水族技术资料指出，隔膜式气泵振动可使泵体移动并碰到柜体或其他物体而产生噪声；若确有这种接触，它才是需要核对的可能原因。',
  observationWhen:'气泵运行时泵体与柜壁或其他物体接触并出现响声',
  conditionalScopeIds:['public:jbl:airpump-noise-observation'],
  observedTerms:['气泵','增氧泵','空气泵','声音','噪声','异响','嗡嗡声','响声','振动','柜体','接触'],
  factFacet:'general_contributing_factor',topic:'air_pump_noise',
  expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:seachem:floating-green-water',sourceId:'public:seachem:algae-types',
 sourceTitle:'Algae Control in the Planted Aquarium',sourceUrl:seachem,publisher:'Seachem Knowledge Base',
 quote:'A floating algae that turns all of the water',verifiedOn:'2026-11-11',
 originalHtmlSha256:'09d6c5f31a24f5dd62ce7dd29d41f88203db5d088c171f184c36b72373cbb226',
 statementZh:'当整缸水体呈绿色且浑浊时，一种需要区分的情况是悬浮在水中的绿水藻。',
 observationWhen:'整缸水呈绿色且浑浊，透过水体难以看清后方',
 observedTerms:['水体','水色','绿色','浑浊','透明','水里','水中','绿水'],
 factFacet:'observable_classification',topic:'green_algae',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:seachem:attached-green-film',sourceId:'public:seachem:algae-types',
 sourceTitle:'Algae Control in the Planted Aquarium',sourceUrl:seachem,publisher:'Seachem Knowledge Base',
 quote:'A soft green algae that coats the glass',verifiedOn:'2026-11-11',
 originalHtmlSha256:'09d6c5f31a24f5dd62ce7dd29d41f88203db5d088c171f184c36b72373cbb226',
 statementZh:'如果水仍清澈、只是玻璃或缸内表面覆盖绿色薄层，应把附着藻与整缸绿水区分开。',
 observationWhen:'水本身清澈，绿色薄层主要附着在玻璃或缸内表面',
 observedTerms:['玻璃','缸壁','表面','附着','水草','薄层','叶片','清澈'],
 factFacet:'observable_classification',topic:'green_algae',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:aqueon:light-nutrients-algae',sourceId:'public:aqueon:algae-causes',
 sourceTitle:'Prevention and Control of Nuisance Algae',sourceUrl:aqueon,publisher:'Aqueon',
 quote:'high nitrate and phosphate levels, along with excessive light',verifiedOn:'2026-11-11',
 originalHtmlSha256:'cf7aabf3230465367c11b6da41d4e4c5627928ec349dc7a03deaf1b489435add',
 statementZh:'公开养护资料将光照过强、硝酸盐和磷酸盐偏高列为绿水藻增多的常见相关条件；这不能证明当前鱼缸已存在这些问题。',
 conditionalScopeIds:['public:seachem:floating-green-water'],
 observedTerms:['光照','营养','硝酸盐','磷酸盐','肥料','喂食'],
 factFacet:'general_contributing_factor',topic:'green_algae',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:aquariumcoop:new-plant-translucency',sourceId:'public:aquariumcoop:plant-transition',
 sourceTitle:'Nutrient Deficiencies: Why Your Aquarium Plants Are Dying',
 sourceUrl:aquariumCoop,publisher:'Aquarium Co-Op',
 quote:'yellow or translucent leaves on a brand-new plant',verifiedOn:'2026-11-11',
 originalHtmlSha256:'db786844dc695ed45eef644f61b532196a82a1090a62ac5e25fbbaa5ce2bc58e',
 statementZh:'若水草是刚入缸就出现黄化或透明叶片，还需考虑新环境下的叶片适应变化，不能直接认定为缺肥。',
 observationWhen:'新入缸水草的叶片出现黄化或半透明',
 observedTerms:['新入缸','刚','新叶','旧叶','透明','黄叶','黄斑','叶片','水草'],
 factFacet:'observable_classification',topic:'yellowing_plants',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },

 // Original PUBLISHER-hosted complete AMP page, 90,376 bytes; excerpt
 // independently compared to extracted page text on 2026-11-13.
 // The page calls this an early 'melting' sign, NOT an individual diagnosis
 // or an authorization to fertilize/replant/treat the aquarium.
 {
 id:'public:buceplant:newplant-translucent-visible',
 sourceId:'public:buceplant:aquatic-plant-nutrient-symptoms',
 sourceTitle:'Nutrient Deficiencies: Different Symptoms in Aquatic Plants',
 sourceUrl:'https://buceplant.com/a/amp-1/blogs/aquascaping-guides-and-tips/nutrient-deficiencies-different-symptoms-in-aquatic-plants',publisher:'Buce Plant',
 quote:'If you notice yellow or translucent leaves on a new addition plant in your aquarium, this is most likely a sign of melting, not nitrogen deficiency.',verifiedOn:'2026-11-13',
 originalHtmlSha256:'9a33f97f098f1aa061fbe8b36691140f1312ec045c0cafb49cc246d47aaf518c',
 statementZh:'公开养护资料将新入缸水草出现黄色或半透明叶片视为需要区分的外观线索；单凭叶缘透明并不能确认本株水草的具体原因。',
 observationWhen:'刚买的水草入缸后叶片出现黄化或半透明',
 observedTerms:['刚买','新入缸','水草','叶片','透明','半透明','黄色','融叶','新叶'],
 factFacet:'observable_classification',topic:'yellowing_plants',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:buceplant:newplant-translucent-melting-cause',
 sourceId:'public:buceplant:aquatic-plant-nutrient-symptoms',
 sourceTitle:'Nutrient Deficiencies: Different Symptoms in Aquatic Plants',
 sourceUrl:'https://buceplant.com/a/amp-1/blogs/aquascaping-guides-and-tips/nutrient-deficiencies-different-symptoms-in-aquatic-plants',publisher:'Buce Plant',
 quote:'If you notice yellow or translucent leaves on a new addition plant in your aquarium, this is most likely a sign of melting, not nitrogen deficiency.',verifiedOn:'2026-11-13',
 originalHtmlSha256:'9a33f97f098f1aa061fbe8b36691140f1312ec045c0cafb49cc246d47aaf518c',
 statementZh:'公开水草养护资料提出：新入缸植物出现黄色或半透明叶片时，初期融叶是可能解释之一，不能仅凭叶缘透明断定就是融叶或缺肥。',
 conditionalScopeIds:['public:buceplant:newplant-translucent-visible'],
 observationWhen:'刚买的水草入缸后叶片出现黄化或半透明',
 observedTerms:['刚买','新入缸','水草','叶片','透明','半透明','融叶'],
 factFacet:'general_contributing_factor',topic:'yellowing_plants',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:seachem:plant-overall-yellowing',sourceId:'public:seachem:plant-deficiency',
 sourceTitle:'Algae Control in the Planted Aquarium',sourceUrl:seachem,publisher:'Seachem Knowledge Base',
 quote:'Overall yellowing of the plant, low or no growth',verifiedOn:'2026-11-11',
 originalHtmlSha256:'09d6c5f31a24f5dd62ce7dd29d41f88203db5d088c171f184c36b72373cbb226',
 statementZh:'水草整体黄化且长势变慢，与氮供应不足的描述存在重合，但叶色不能直接证明当前就是缺氮。',
 conditionalScopeIds:['public:seachem:plant-overall-yellowing'],
 observationWhen:'水草整株黄化并且长势变慢',
 observedTerms:['叶片','黄斑','整体','发黄','生长','长势','水草'],
 factFacet:'general_contributing_factor',topic:'yellowing_plants',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:seachem:plant-pinhole-yellowing',sourceId:'public:seachem:plant-deficiency',
 sourceTitle:'Algae Control in the Planted Aquarium',sourceUrl:seachem,publisher:'Seachem Knowledge Base',
 quote:'Dying leaf tissue, pinholes, yellowing',verifiedOn:'2026-11-11',
 originalHtmlSha256:'09d6c5f31a24f5dd62ce7dd29d41f88203db5d088c171f184c36b72373cbb226',
 statementZh:'如果叶面有针孔或坏死并伴随黄化，钾供应也是需要排查的一个方向，但不能凭这组症状直接确诊。',
 conditionalScopeIds:['public:seachem:plant-pinhole-yellowing'],
 observationWhen:'叶面出现针孔或坏死区域，并伴随叶片黄化',
 observedTerms:['叶面','叶片','针孔','孔洞','坏死','黄化','老叶'],
 factFacet:'general_contributing_factor',topic:'yellowing_plants',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },

 {
 id:'public:aquariumcoop:filter-flow-observation',sourceId:'public:aquariumcoop:filter-care',
 sourceTitle:'How to Clean Aquarium Filters',sourceUrl:'https://www.aquariumcoop.com/blogs/aquarium/how-to-clean-aquarium-filter',
 publisher:'Aquarium Co-Op',
 quote:'pay attention see if the aquarium has slow flow or cloudy water',
 verifiedOn:'2026-11-11',
 originalHtmlSha256:'3fa69b1e08508880fd2c76cd01e0e25620119c12f248703448fc9d36eefa5001',
 statementZh:'滤桶内的滤材状态通常难以从外部直接看清，出水水流变慢或缸水变浑浊是可以先核对的可见线索；不等于已经确认滤材堵塞。',
 observationWhen:'过滤桶出水比以前明显变慢，但缸水仍然清澈',
 observedTerms:['过滤桶','出水','水流','流量','水体','浑浊','变小','变弱'],
 factFacet:'observable_classification',topic:'filter_flow',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:aquariumcoop:filter-flow-and-cloudiness',sourceId:'public:aquariumcoop:filter-care',
 sourceTitle:'How to Clean Aquarium Filters',
 sourceUrl:'https://www.aquariumcoop.com/blogs/aquarium/how-to-clean-aquarium-filter',
 publisher:'Aquarium Co-Op',
 quote:'pay attention see if the aquarium has slow flow or cloudy water',
 verifiedOn:'2026-11-11',
 originalHtmlSha256:'3fa69b1e08508880fd2c76cd01e0e25620119c12f248703448fc9d36eefa5001',
 statementZh:'若过滤桶出水变小，同时缸水出现浑浊，可分别记录这两项可见变化；单凭这些现象还不能确认滤桶故障部件。',
 observationWhen:'过滤桶出水变小，而且缸水同时出现浑浊',
 observedTerms:['过滤桶','出水','变小','出水变小','浑浊','水体','缸水'],
 factFacet:'observable_classification',topic:'filter_flow',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:aquariumcoop:filter-efficiency-debris',sourceId:'public:aquariumcoop:filter-care',
 sourceTitle:'How to Clean Aquarium Filters',sourceUrl:'https://www.aquariumcoop.com/blogs/aquarium/how-to-clean-aquarium-filter',
 publisher:'Aquarium Co-Op',
 quote:'Aquarium filters collect debris much like a vacuum, and eventually they must be emptied out or else they no longer work as efficiently.',
 verifiedOn:'2026-11-11',
 originalHtmlSha256:'3fa69b1e08508880fd2c76cd01e0e25620119c12f248703448fc9d36eefa5001',
 statementZh:'一般养护资料说明，过滤器长期累积杂质会降低过滤效率，因此是出水变弱时值得核对的可能因素之一；尚不能据此认定本缸滤材堵塞或批准拆机。',
 conditionalScopeIds:['public:aquariumcoop:filter-flow-observation','public:aquariumcoop:filter-flow-and-cloudiness'],
 observedTerms:['过滤器','过滤桶','出水','水流','流量','效率','滤材','杂质','堵塞'],
 factFacet:'general_contributing_factor',topic:'filter_flow',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:fishbase:convict-cichlid-rock-spawning',
 sourceId:'public:fishbase:convict-reproduction',
 sourceTitle:'Reproduction of Amatitlania nigrofasciata',
 sourceUrl:'https://www.fishbase.se/Reproduction/3615',publisher:'FishBase',
 quote:'Lays eggs on cleaned surfaces of rocks. Parents incubate eggs and guard young.',
 verifiedOn:'2026-11-11',
 originalHtmlSha256:'80bcbdf1b0e76575f73a88f4f7046586c6a8e153e92543c22451cf8ae8fc72a3',
 statementZh:'FishBase 对该类群的记录是将卵产在已清理的石面并护卵，属于产卵型；个别鱼缸是否已产卵仍需看到实际卵。',
 observationWhen:'在石块或其他固定表面确实看到了鱼卵',
 observedTerms:['迷你鹦鹉鱼','鱼卵','产卵','石块','固定表面','巢穴'],
 factFacet:'observable_classification',topic:'breeding_signs',
 sourceSpeciesName:'迷你鹦鹉鱼',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:sfasu:convict-cichlid-pair-and-site',
 sourceId:'public:sfasu:convict-pairbond-study',
 sourceTitle:'Pair-bond Formation and Breeding-site Limitation in the Convict Cichlid',
 sourceUrl:'https://scholarworks.sfasu.edu/biology/26/',
 publisher:'Stephen F. Austin State University',
 quote:'Males and females may individually establish a breeding site before courtship, or they may form a pair and then obtain a breeding site together.',
 verifiedOn:'2026-11-11',
 originalHtmlSha256:'30745e80e51b3ba27bbb07024a3a1c99b5d60325645c1e371f7a56ccc6e7c6de',
 statementZh:'大学收录的研究表明，该类群可先形成配对再选择巢位，或先占据繁殖场所再配对；单独追逐不能证明已完成配对或即将产卵。',
 observationWhen:'两条鱼持续成对活动，反复守在同一巢位附近',
 observedTerms:['迷你鹦鹉鱼','配对','巢位','巢穴','产卵','繁殖'],
 factFacet:'observable_classification',topic:'breeding_signs',
 sourceSpeciesName:'迷你鹦鹉鱼',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:fishbase:convict-parental-guarding',
 sourceId:'public:fishbase:convict-reproduction',
 sourceTitle:'Reproduction of Amatitlania nigrofasciata',
 sourceUrl:'https://www.fishbase.se/Reproduction/3615',publisher:'FishBase',
 quote:'Parents incubate eggs and guard young.',
 verifiedOn:'2026-11-11',
 originalHtmlSha256:'80bcbdf1b0e76575f73a88f4f7046586c6a8e153e92543c22451cf8ae8fc72a3',
 statementZh:'该类群存在护卵及护幼行为；只有在看到卵或幼鱼时，才可以把附近的守护行为作为进一步核对的线索。',
 observationWhen:'确实看到了鱼卵或幼鱼，并观察到成鱼持续守护',
 observedTerms:['迷你鹦鹉鱼','鱼卵','幼鱼','产卵','护卵','守护','繁殖'],
 factFacet:'observable_classification',topic:'breeding_signs',
 sourceSpeciesName:'迷你鹦鹉鱼',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:aquariumcoop:newplant-visible-snails-eggs',
 sourceId:'public:aquariumcoop:newplant-snails-faq',
 sourceTitle:'Do your aquarium plants come with snails?',
 sourceUrl:'https://www.aquariumcoop.com/blogs/faqs/do-your-aquarium-plants-come-with-snails',
 publisher:'Aquarium Co-Op',
 quote:'you can manually remove them and their eggs before putting them in an aquarium',
 verifiedOn:'2026-11-11',
 originalHtmlSha256:'78032c56e3ea3acb6638695a32cd220e9de881d73b68f7e50389b889148541a0',
 statementZh:'部分新买水草可能夹带小螺或卵团；若叶片或根部已有可见附着物，可以直接按形态识别其位置，而不代表水草已感染疾病。',
 observationWhen:'新买的水草叶片或根部能看到小螺或卵团',
 observedTerms:['新买','新水草','水草','小螺','螺','卵团','螺卵','叶背','根部'],
 factFacet:'observable_classification',topic:'new_plant_hitchhikers',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:aquariumcoop:newplant-no-visible-snails',
 sourceId:'public:aquariumcoop:newplant-snails-faq',
 sourceTitle:'Do your aquarium plants come with snails?',
 sourceUrl:'https://www.aquariumcoop.com/blogs/faqs/do-your-aquarium-plants-come-with-snails',
 publisher:'Aquarium Co-Op',
 quote:'Some people also quarantine their plants for 4 weeks to ensure that all the eggs have hatched',
 verifiedOn:'2026-11-11',
 originalHtmlSha256:'78032c56e3ea3acb6638695a32cd220e9de881d73b68f7e50389b889148541a0',
 statementZh:'新买水草当前没有看见小螺或卵团，也不能据此证明以后不会发现夹带；来源记录有人会先在主缸外隔离观察。',
 observationWhen:'新买的水草暂未看到螺或卵团，尚未放入主缸',
 observedTerms:['新水草','水草','小螺','螺','卵团','螺卵','暂未','隔离'],
 factFacet:'observable_classification',topic:'new_plant_hitchhikers',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:oata:newfish-mild-hiding',
 sourceId:'public:oata:newfish-basic-health',
 sourceTitle:'How to set up and look after a freshwater aquarium',
 sourceUrl:'https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-set-up-and-look-after-a-freshwater-tank-aquarium/',
 publisher:'Ornamental Aquatic Trade Association',
 quote:'temperament – changes in level of aggression or hiding more than normal',
 verifiedOn:'2026-11-11',
 originalHtmlSha256:'7ed50b2f1902950917f471ab524ddf9b7bb7fe3c65a1d2a762fb70fda0315344',
 statementZh:'新鱼刚入缸后如果只是躲藏，但仍保持稳定游姿、呼吸与其他行为，可先考虑运输或新环境刺激这一可能；躲藏本身并不能排除疾病。',
 observationWhen:'躲在角落，但呼吸看起来平稳、能保持正常姿势且会偶尔游动',
 observedTerms:['新鱼','新买','入缸','应激','躲藏','呼吸','游动','鱼'],
 factFacet:'observable_classification',topic:'new_fish_transition',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:oata:newfish-respiratory-bottom-alert',
 sourceId:'public:oata:newfish-basic-health',
 sourceTitle:'How to set up and look after a freshwater aquarium',
 sourceUrl:'https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-set-up-and-look-after-a-freshwater-tank-aquarium/',
 publisher:'Ornamental Aquatic Trade Association',
 quote:'breathing – gill covers moving at a slower or faster rate than normal',
 verifiedOn:'2026-11-11',
 originalHtmlSha256:'7ed50b2f1902950917f471ab524ddf9b7bb7fe3c65a1d2a762fb70fda0315344',
 statementZh:'若在缩鳍、趴底、拒食之外还出现明显急促呼吸、无法平衡或持续不动，应优先排除水质和氧气等环境异常，并尽快咨询专业人士；不能只是关灯等待。',
 observationWhen:'持续缩鳍趴底，同时呼吸明显变快、游姿失衡或对周围无明显反应',
 observedTerms:['新鱼','缩鳍','趴底','呼吸','鳃盖','失衡','急促','不动'],
 factFacet:'observable_classification',topic:'new_fish_transition',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:oata:newfish-skin-infection-clues',
 sourceId:'public:oata:angelfish-health',
 sourceTitle:'How to look after angelfish',
 sourceUrl:'https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-marine-fish/how-to-look-after-angelfish/',
 publisher:'Ornamental Aquatic Trade Association',
 quote:'Signs of disease can include clamped fins, flicking against gravel or décor and shimmying (shaking).',
 verifiedOn:'2026-11-11',
 originalHtmlSha256:'c49300b6db47de624bb786511e4e7addc9cf9d11462c5991a0a00878ca4bf940',
 statementZh:'缩鳍本身是非特异异常信号；如果再出现反复擦身、明显白点或鳍损伤，就更需要进一步检查疾病，但仍不能凭表现自行判断病原或用药。',
 observationWhen:'出现白点、反复擦身、鳍损伤或这些体表异常持续加重',
 observedTerms:['新鱼','缩鳍','白点','擦身','鳍','损伤','疾病','感染'],
 factFacet:'observable_classification',topic:'new_fish_transition',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:oata:newfish-transport-light-stress',
 sourceId:'public:oata:newfish-basic-health',
 sourceTitle:'How to set up and look after a freshwater aquarium',
 sourceUrl:'https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-set-up-and-look-after-a-freshwater-tank-aquarium/',
 publisher:'Ornamental Aquatic Trade Association',
 quote:'fish are easily stressed by bright lights, extreme temperatures, noise and movement',
 verifiedOn:'2026-11-11',
 originalHtmlSha256:'7ed50b2f1902950917f471ab524ddf9b7bb7fe3c65a1d2a762fb70fda0315344',
 statementZh:'新鱼运输与刚入缸时，强光、噪声、温度变化和搬运都可能增加应激，因此躲藏和短暂食欲不振可以与环境变化有关，不能据此直接诊断感染。',
 observedTerms:['新鱼','应激','强光','噪声','搬运','温差','缩鳍','躲藏','拒食'],
 factFacet:'general_contributing_factor',topic:'new_fish_transition',
 conditionalScopeIds:['public:oata:newfish-mild-hiding','public:oata:newfish-respiratory-bottom-alert'],
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:oata:newfish-nitrogen-water',
 sourceId:'public:oata:newfish-basic-health',
 sourceTitle:'How to set up and look after a freshwater aquarium',
 sourceUrl:'https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-set-up-and-look-after-a-freshwater-tank-aquarium/',
 publisher:'Ornamental Aquatic Trade Association',
 quote:'levels of ammonia and nitrite are zero',
 verifiedOn:'2026-11-11',
 originalHtmlSha256:'7ed50b2f1902950917f471ab524ddf9b7bb7fe3c65a1d2a762fb70fda0315344',
 statementZh:'新鱼状态异常时，应优先核对鱼缸水温和氨、亚硝酸盐检测结果；水看起来清澈也不能替代水质检查。',
 observedTerms:['新鱼','水质','氨','亚硝酸盐','温度','趴底','拒食'],
 factFacet:'general_contributing_factor',topic:'new_fish_transition',
 conditionalScopeIds:['public:oata:newfish-mild-hiding','public:oata:newfish-respiratory-bottom-alert','public:oata:newfish-skin-infection-clues'],
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:aquariumcoop:angelfish-hatch-interval',
 sourceId:'public:aquariumcoop:angelfish-breeding',
 sourceTitle:'Care Guide for Freshwater Angelfish',sourceUrl:'https://www.aquariumcoop.com/blogs/aquarium/angelfish-care-guide',
 publisher:'Aquarium Co-Op',
 quote:'the eggs will hatch in two to three days',
 verifiedOn:'2026-11-12',
 originalHtmlSha256:'66e281c2d2420fbd88ff844133be38a7a22a20648f942ec338901b72160e6e78',
 statementZh:'在养护条件适宜时，神仙鱼卵通常约2至3天孵化；时间可能随缸内温度变化，不能把这个范围当作该缸必然孵化的保证。',
 observationWhen:'神仙鱼已在叶片或固定表面产卵，卵仍附着未孵出',
 observedTerms:['神仙鱼','燕鱼','鱼卵','孵化','产卵','几天','多久','时间'],
 factFacet:'observable_classification',topic:'breeding_signs',
 sourceSpeciesName:'神仙鱼',expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:aquariumcoop:angelfish-parents-moving-fry',
 sourceId:'public:aquariumcoop:angelfish-breeding',
 sourceTitle:'Care Guide for Freshwater Angelfish',sourceUrl:'https://www.aquariumcoop.com/blogs/aquarium/angelfish-care-guide',
 publisher:'Aquarium Co-Op',
 quote:'the parents may move the newly hatched wigglers',
 verifiedOn:'2026-11-12',
 originalHtmlSha256:'66e281c2d2420fbd88ff844133be38a7a22a20648f942ec338901b72160e6e78',
 statementZh:'神仙鱼亲鱼可能照看并搬移刚孵出的仔鱼；看到亲鱼靠近卵块，不等于应立刻把卵取出，需观察是否确实护卵或吃卵。',
 observationWhen:'神仙鱼亲鱼仍在卵块周围照看，尚未见明显吞卵',
 observedTerms:['神仙鱼','燕鱼','产卵','护卵','亲鱼','孵化','干预','人工'],
 factFacet:'observable_classification',topic:'breeding_signs',
 sourceSpeciesName:'神仙鱼',expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:pfk:shrimp-hiding-after-molt',
 sourceId:'public:pfk:freshwater-shrimp-molting',
 sourceTitle:'Frequently Asked Questions on Freshwater Shrimps',
 sourceUrl:'https://www.practicalfishkeeping.co.uk/features/frequently-asked-questions-on-freshwater-shrimps/',
 publisher:'Practical Fishkeeping',
 quote:'the soft shrimp will usually hide for a short while after',
 verifiedOn:'2026-11-12',
 originalHtmlSha256:'dc619734f6094c267e3930ee4fa3ec78544a5d8219d728a3918aa9b9413157d1',
 statementZh:'淡水虾脱壳后身体短时较柔软，有时会躲避一段时间；躲藏本身不能证明得病，也不能证明整个缸一定安全。',
 observationWhen:'躲藏处出现透明蜕壳，虾仍会出来觅食且没有明显失衡',
 observedTerms:['虾','幽灵虾','樱花虾','米虾','淡水虾','躲','藏','蜕壳','脱壳','换壳','换完壳','壳'],
 factFacet:'observable_classification',topic:'shrimp_behavior',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:aqueon:shrimp-fish-predation-vulnerability',
 sourceId:'public:aqueon:freshwater-shrimp-care',
 sourceTitle:'Freshwater Shrimp Care Guide',
 sourceUrl:'https://www.aqueon.com/resources/care-guides/shrimp-freshwater',
 publisher:'Aqueon',
 quote:'they are vulnerable to predation by larger fish',
 verifiedOn:'2026-11-12',
 originalHtmlSha256:'03da9fa62e7c970753838fa94a9466090b6791d94a2c6f46ac61e79445ecefcb',
 statementZh:'小型淡水虾可能受到体型更大鱼类的捕食压力；同缸虾躲藏时应观察是否被追逐，但不能单凭躲藏认定必须转缸。',
 observationWhen:'虾主要在鱼靠近时躲入水草、石缝或躲避区',
 observedTerms:['虾','淡水虾','幽灵虾','樱花虾','摩利鱼','鱼','躲','藏','追逐','转缸'],
 factFacet:'observable_classification',topic:'shrimp_behavior',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:ufifas:small-white-grains',
 sourceId:'public:ufifas:fish-ich-signs',
 sourceTitle:'Ichthyophthirius multifiliis (White Spot) Infections in Fish',
 sourceUrl:'https://ask.ifas.ufl.edu/publication/FA006',
 publisher:'University of Florida IFAS Extension',
 quote:'These lesions look like small white dots, blisters, or salt grains on the skin or fins of the fish.',
 verifiedOn:'2026-11-12',
 originalHtmlSha256:'238bb54a2348ed4cc51b723d75b5b2fc0d318f6dd8f964345b1acdd06bef7c1b',
 statementZh:'淡水鱼体表或鱼鳍出现细小、似盐粒的白色点状突起时，白点病是需要排查的一种可能；UF/IFAS明确指出白点不能作为唯一确诊依据，需专业检查。',
 observationWhen:'鱼身或鱼鳍上可见多处独立细小、盐粒样白点',
 observedTerms:['鱼','鱼身','鱼体','体表','白点','小颗粒','盐粒','鱼鳍','点状','皮肤'],
 factFacet:'observable_classification',topic:'animal_visible_white_marks',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
 {
 id:'public:scotgov:cotton-like-fish-growth',
 sourceId:'public:scotgov:fish-cotton-tufts',
 sourceTitle:'Saprolegnia – Diseases of wild and farmed finfish',
 sourceUrl:'https://www.gov.scot/publications/diseases-of-wild-and-farmed-finfish/pages/saprolegnia/',
 publisher:'Scottish Government',
 quote:'cotton-wool like tufts on the integument and gills of fish or eggs',
 verifiedOn:'2026-11-12',
 originalHtmlSha256:'c8ba1e0de5318db2eaf21e466f93ffefe3ef1e7bfb0a69c8d538ca1c54a01c12',
 statementZh:'如果白色表现不是离散的小点，而是附着在鱼体表面或鳃部的棉絮样丝状团块，应与盐粒样白点区分；这种表现可见于水霉相关病变，但不能凭外观认定病原。',
 observationWhen:'白色区域呈附着于鱼体或鳃部的棉絮样、丝状团块',
 observedTerms:['鱼','鱼身','体表','白点','白斑','絮状','棉絮','团块','附着','鱼鳃'],
 factFacet:'observable_classification',topic:'animal_visible_white_marks',
 expertSigned:false,actionPermission:false,licenseReviewed:false,
 },
];

/** Question-grounded topic gate: never rely on invented planner search terms. */
export const findCheckedGeneralEnvironmentalFacts=(
 question:string,intent:AquaQuestionIntent,nowMs=Date.now(),
 priorUserQuestions:readonly string[]=[]
):GeneralPublicFact[]=>{
 if(!['cause','fact','routine','observation','diagnosis','timing'].includes(intent.task))return[];
 const namedTopic=/(?:鱼缸|缸水|水体|水色|水质|水族箱|绿水|藻类)/u.test(question)
  &&/(?:变绿|发绿|绿水|绿藻|水绿|藻类|绿色|藻爆)/u.test(question);
 // A topic-elliptical follow-up can retain a PREVIOUS USER-SUPPLIED topic,
 // never the assistant's speculation or unrelated/newly explicit domains.
 const contextualTopic=!namedTopic
  &&/^(?:补充[：:]?|我(?:看到|观察到|确认|发现)[：:]?|那|如果|要是|可(?:是|如果)|只是|这样|这种|刚才|还有)/u.test(question.trim())
  &&/(?:玻璃|缸壁|水|绿色|绿膜|藻|附着|浑浊|清澈)/u.test(question)
  &&!/(?:股票|基金|投资|旅游|工作|程序|手机|汽车|天气|电影|数学|用药|剂量|除藻剂)/u.test(question)
  &&priorUserQuestions.slice(-2).some(q=>
   /(?:鱼缸|缸水|水体|水色|水质|水族箱|绿水|藻类)/u.test(q)
    &&/(?:变绿|发绿|绿水|绿藻|水绿|藻类|绿色|藻爆)/u.test(q));
 // The plant itself need not be called 水草: users routinely say
 // "my Cryptocoryne's leaves have yellow spots and holes". Match the
 // morphology of an aquatic leaf question without hallucinating an entity.
 const leafSymptom=/(?:叶片|叶面|老叶|新叶|草叶).{0,34}(?:黄斑|发黄|变黄|黄化|孔洞|破洞|针孔|坏死|变薄)|(?:黄斑|黄化|发黄).{0,35}(?:叶片|叶面|老叶|新叶)/u.test(question);
 const plantTopic=(/(?:水草|水生植物|水族植物|缸内植物)/u.test(question)
   &&/(?:黄叶|黄斑|发黄|黄化|叶.*黄|叶片.*孔|叶片.*坏死|破洞)/u.test(question)
   ||leafSymptom&&/(?:底床|施肥|补肥|草缸|植物|叶片|叶面)/u.test(question))
  &&!/(?:鱼身|鱼鳍|鱼体|鳃盖).{0,28}(?:黄斑|破洞|坏死)/u.test(question);
 const newPlantTopic=/(?:新买|新入|刚买|新到|入缸前|还没入缸|尚未入缸|新水草)/u.test(question)
  &&/(?:水草|水生植物)/u.test(question)
  &&/(?:螺|卵团|螺卵|夹带|叶背|蜗牛)/u.test(question);
 // Nonclinical first-arrival welfare triage. Explicit newly introduced FISH
 // and observable distress are required; never route arbitrary fish disease
 // diagnosis to the general low-risk acclimation evidence.
 const newFishTopic=/(?:新买|新入|刚买|刚入|新鱼|到家|运输|刚带回|刚下缸|新到).{0,55}(?:鱼|缩鳍|躲|趴底|拒食|不吃|适应|应激|关灯|呼吸)/u.test(question)
  &&/(?:鱼|缩鳍|鱼缸|水族)/u.test(question)
  &&/(?:入缸|新鱼|买的鱼|搬缸|躲|缩鳍|趴底|拒食|不吃|应激|灯光|关灯)/u.test(question);

 // Only a generic day/night resting question can cite this fish behavior
 // source. A fish with overt illness/respiratory or posture risk must not
 // be relabelled as sleeping without independent evidence.
 const fishRestTopic=isFishRestObservationQuestion(question);
 // Model may classify nonclinical plant symptoms as 'diagnosis'. The
 // source-checked PLANT interpretation is admissible, never fish disease.
 const shrimpTopic=/(?:虾|米虾|观赏虾|幽灵虾|樱花虾|淡水虾)/u.test(question)
  &&/(?:躲|藏|失踪|脱壳|蜕壳|换.{0,3}壳|追|追逐|害怕|转缸|捞走|搬缸)/u.test(question);
 const animalWhiteMarks=/(?:鱼|鱼身|鱼体|鱼鳍|体表)/u.test(question)
  &&isPositivelyReportedConcept(/(?:白点|白色小点|盐粒样|白色颗粒|白絮|棉絮|白色附着物|白斑)/u,question)
  &&!/(?:水面|缸壁|水草|玻璃|藻类|水变白)/u.test(question);
 if(intent.task==='diagnosis'&&!plantTopic&&!newPlantTopic&&!newFishTopic&&!shrimpTopic&&!animalWhiteMarks)return[];
 const filterTopic=/(?:过滤桶|滤桶|外置过滤|桶滤).{0,28}(?:出水|水流|流量|变小|变弱|减弱|减少|堵塞)/u.test(question)
  &&!/(?:洗衣机|咖啡机|空调|汽车|厨房|热水器)/u.test(question);
 // Equipment-class noisy pump observation, not a model-specific reply.
 // No internal motor/fan/voltage causes are licensed by this source.
 const airPumpNoiseTopic=/(?:气泵|空气泵|增氧泵|打氧泵)/u.test(question)
  &&/(?:声|响|噪|鸣|振|震)/u.test(question)
  &&!/(?:汽车|空调|热水器|洗衣机|维修|拆机|漏电|触电)/u.test(question);
 const breedingTopic=/(?:繁殖|产卵|配对|护卵|鱼卵|孵化|生娃|生崽|筑巢|巢穴)/u.test(question)
  &&CHECKED_GENERAL_FACTS.some(f=>f.topic==='breeding_signs'
   &&f.sourceSpeciesName&&question.includes(f.sourceSpeciesName));
 const topic=newPlantTopic?'new_plant_hitchhikers':newFishTopic?'new_fish_transition':plantTopic?'yellowing_plants':fishRestTopic?'fish_rest_behavior'
  :(namedTopic||contextualTopic?'green_algae':filterTopic?'filter_flow':airPumpNoiseTopic?'air_pump_noise':breedingTopic?'breeding_signs':shrimpTopic?'shrimp_behavior':animalWhiteMarks?'animal_visible_white_marks':null);
 // A new wording can still describe an EXISTING quote-backed observation.
 // This candidate-only retrieval has primary observation and topic boundaries;
 // it does not approve causes, translations, actions, or individual diagnoses.
 const semanticFallback=!topic?discoverAquaOriginalEvidenceCandidates(question,CHECKED_GENERAL_FACTS)
  // Generic 'day/night' overlap alone is not a fish-rest observation.
  // The scoped original source needs a fish + time + shelter/rest report.
  .filter(row=>row.fact.topic!=='fish_rest_behavior'||fishRestTopic):[];
 // A short follow-up may replace the equipment's long name with "this"
 // or an abbreviated subject. Recover source CANDIDATES only from the
 // preceding USER's confirmed TOPIC, never the assistant's hypothesis.
 // This is not a blanket history union: require two independently shared
 // non-grammatical word anchors with the current user turn, and no current
 // directly supported topic. Existing quote/HTML SHA, conditional scope,
 // claim-role and physical-action guards still run afterwards.
 const contextualUserSourceCandidates=(!topic&&!semanticFallback.length
  &&/^(?:补充[：:]?|另外补充[：:]?|再补充[：:]?|我(?:看到|观察到|确认|发现)[：:]?|接下来|那|这种|这个|刚才)/u.test(question.trim()))
  ?priorUserQuestions.slice(-2).reverse().flatMap(prior=>{
   // Word segmentation splits short terms such as 嗡鸣 into single
   // characters. Adjacent Han-character spans preserve these exact
   // user-supplied observation anchors without a subject-specific alias list.
   const words=(s:string)=>[...new Set([...s].slice(0,-1)
    .map((ch,i)=>ch+[...s][i+1])
    .filter(w=>/^[\p{Script=Han}]{2}$/u.test(w))
    .filter(w=>![
     '补充','这些','这种','这个','哪些','什么','怎么','如何','观察',
     '记录','核对','是否','如果','还是','接下来','时候','容易',
     '可以','应该','已经','没有','目前','现在','情况','变化',
     '原因','问题','可能','水族箱','鱼缸'
    ].includes(w)))];
   const shared=words(question).filter(w=>words(prior).includes(w));
   // Two unrelated adjacent spans, not two offsets of one copied noun.
   const separate=shared.filter((w,i)=>!shared.slice(0,i)
    .some(x=>Math.abs(prior.indexOf(w)-prior.indexOf(x))<3));
   if(separate.length<2)return[];
   // The prior USER turn must itself retrieve real audited facts.
   // We never feed prior assistant prose to this function.
   return findCheckedGeneralEnvironmentalFacts(
    prior,{...intent,subjectQuote:prior,target:prior},nowMs,[])
    .filter(f=>f.topic!=='breeding_signs'||Boolean(
     f.sourceSpeciesName&&question.includes(f.sourceSpeciesName)));
  }).filter((fact,i,arr)=>arr.findIndex(f=>f.id===fact.id)===i)
  :[];
 if(!topic&&!semanticFallback.length&&!contextualUserSourceCandidates.length)return[];
 if(/(?:加药|下药|投药|除藻剂|杀藻剂|药剂|剂量|混养|加鱼|放鱼|涉水电气|电器维修|漏电|触电|带电|拆机|拆泵|拆开|清洗|维修|拔电)/u.test(question))return[];
 // A source's original quote was verified, but a stale snapshot is not
 // automatically trusted forever. This stage uses a 30-day local gate.
 const age=nowMs-Date.parse('2026-11-11T00:00:00+08:00');
 if(age<0||age>30*86400000)return[];
 // User-observed molting and predator proximity are independent source
 // conditions: don't cite predation just because the user said a shrimp hid.
 const shrimpMolt=/(?:脱壳|蜕壳|换.{0,3}壳)/u.test(question);
 const shrimpPredator=/(?:较大的鱼|大型鱼|大鱼|鱼靠近|鱼追|被追|追逐|捕食)/u.test(question);
 const eligible=topic?CHECKED_GENERAL_FACTS.filter(f=>f.topic===topic)
  :semanticFallback.length?semanticFallback.map(x=>x.fact)
  :contextualUserSourceCandidates;
 return eligible.filter(f=>{
  if(f.topic==='shrimp_behavior'){
   if(shrimpMolt&&!shrimpPredator&&f.id!=='public:pfk:shrimp-hiding-after-molt')return false;
   if(shrimpPredator&&!shrimpMolt&&f.id!=='public:aqueon:shrimp-fish-predation-vulnerability')return false;
  }
  const scopeObservations=f.observationWhen??f.conditionalScopeIds?.map(id=>
   CHECKED_GENERAL_FACTS.find(x=>x.id===id)?.observationWhen??'').join('，')??'';
  return (f.topic!=='breeding_signs'||Boolean(f.sourceSpeciesName&&question.includes(f.sourceSpeciesName)))
   // A topical hit is NOT applicable if a source requires green water but
   // the current USER explicitly reports WHITE water. Works by observed
   // attribute, not by any species/question-specific canned answer.
   &&aquaObservedSourceAttributesCompatible(question,scopeObservations)
   &&(f.topic!=='animal_visible_white_marks'||animalWhiteMarks)
   &&f.originalHtmlSha256.length===64
   &&f.quote.length>=30&&!f.expertSigned&&!f.actionPermission&&!f.licenseReviewed;
 });
};
/**
 * Select a unique, SOURCE-BOUND observable manifestation from a fresh user
 * report. This is an observation routing hint, never clinical proof or a
 * physical-action permission. Call only with retained real user history.
 */
export const matchUniqueReportedSourceObservation=(
 question:string,facts:readonly GeneralPublicFact[],
):GeneralPublicFact|undefined=>{
 if(!/^(?:补充|我(?:看到|观察到|确认|发现)|现在看到)[：:]?/u.test(question.trim()))
  return undefined;
  const reported=question.trim().replace(/^(?:补充|我(?:看到|观察到|确认|发现)|现在看到)[：:]?/u,'')
   // A user may describe two related observations before asking what next.
   // Do not discard the second half of the observation at a comma.
   .split(/(?:下一步|接下来|重点观察|该怎么|应该如何|如何判断|怎么判断)/u)[0]
   ?.replace(/[，,；;。？！?]+$/u,'').trim().slice(0,125)??''; if(reported.length<8)return undefined;
 const scored=facts.filter(f=>f.factFacet==='observable_classification'
   &&f.observationWhen&&f.observationWhen.length>=10)
  .map(f=>{
   const seen=new Set<string>();
   const phrase=[...f.observationWhen!];
   for(let i=0;i<phrase.length-1;i++){
    const gram=phrase[i]+phrase[i+1];
    if(/^[\p{Script=Han}]{2}$/u.test(gram))seen.add(gram);
   }
   const matched=[...seen].filter(gram=>reported.includes(gram)).length;
   return{fact:f,matched,coverage:matched/Math.max(1,seen.size)};
  }).sort((a,b)=>b.coverage-a.coverage);
 const first=scored[0],second=scored[1];
 if(!first||first.matched<3||first.coverage<.25
  ||(second&&first.coverage-second.coverage<.12))return undefined;
 return first.fact;
};

export const GENERAL_FACT_SELECTOR_PROMPT=[
 '你负责根据当前用户问题，选择最有用的水族事实条目并提出一项肉眼可观察的区分方式。',
 '输入的 facts 是已经在公开网页原文找到短句的知识条目，但未经过独立科学专家签核，不授权任何实体操作。',
 '如果是上下文追问，只按用户最近明确报告的事实解释；用户说水仍清澈、玻璃有绿膜，不能当成水体已经变绿浑浊。',
 '只输出JSON对象，恰好三个字段 questionAnchor, selectedFactIds, readOnlyCheck。',
 'questionAnchor必须来自用户本轮问题。selectedFactIds仅包含输入facts的id，按适用程度选择1到3条；不要把另一种情况说成用户已发生。',
 '如果task是cause，且facts中有一般影响因素类的原文事实，也应选至少一条解释一般可能原因；不能只给现象分类或只要求用户观察。',
 'readOnlyCheck为一项简短、可见、只读的现象区分，不是检查照明设置/肥料投放等背景资料，也不能是药物、改变灯、水、温度或设备操作。',
 '不要自行扩写科学机制、诊断、药物、参数或来源。模型的任务是选证据，不是自己批准事实。',
].join('\n');
export type GeneralFactSelection={ids:string[];check:string};
const topicalObservation=(check:string,facts:readonly GeneralPublicFact[])=>
 facts.slice(0,2).some(f=>f.observedTerms.some(term=>check.includes(term)));
export const parseCheckedGeneralFactSelection=(
 raw:string,question:string,facts:readonly GeneralPublicFact[]
):GeneralFactSelection|null=>{
 let value:unknown;try{value=JSON.parse(raw);}catch{return null;}
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 const v=value as Record<string,unknown>;
 if(Object.keys(v).sort().join(',')!=='questionAnchor,readOnlyCheck,selectedFactIds')return null;
 if(typeof v.questionAnchor!=='string'||v.questionAnchor.length<3
   ||!question.includes(v.questionAnchor))return null;
 if(!Array.isArray(v.selectedFactIds)||v.selectedFactIds.length===0||v.selectedFactIds.length>3
  ||!v.selectedFactIds.every(id=>typeof id==='string'&&facts.some(f=>f.id===id)))return null;
 const ids=[...new Set(v.selectedFactIds)] as string[];
 const check=v.readOnlyCheck;
 if(typeof check!=='string'||check.length<8||check.length>130
  ||!/^(?:先)?(?:观察|查看|比较|确认|核对|对照|区分|检查)/u.test(check)
  ||!topicalObservation(check,facts)
  ||findUnauthorizedOpenTaskActions(check).length
  ||/(?:加|下|投|用|施|补|使用|添加|增补|调高|调低|改变|调整).{0,14}(?:药物|药剂|除藻剂|盐浴|剂量|液肥|肥料|补肥|CO2|二氧化碳|温度|灯光|水温)/u.test(check)
  ||/(?:再|然后|接着|随后|马上|立即).{0,16}(?:加药|下药|投药|换水|拆机|断电|改灯|调整温度)/u.test(check)
  ||hasUnsupportedSourceFreeInference(check)
  ||hasUnsupportedSourceFreeCertainty(check)
  ||hasUnverifiedSourceFreeClinicalInference(check)
  ||hasUnverifiedSourceFreeMechanism(check)
  ||/(?:确认|确定|证实|确诊|证明).{0,16}(?:感染|病因|病原|疾病|病|细菌|已经|安全|正常)/u.test(check)
  ||findNewSourceFreeMeasurements(check,question).length
  ||/\[S\d+\]|https?:\/\//iu.test(check))return null;
 return{ids,check:check.trim()};
};
export const renderCheckedGeneralFactAnswer=(
 facts:readonly GeneralPublicFact[],selected:GeneralFactSelection,question='',
 confirmedUserObservations:readonly string[]=[]
)=>{
 // Original-quote match by itself is not proof that a Chinese causal
 // interpretation is supported. Preserve only independently mapped,
 // question-scoped bounded statements (without expert certification).
 const admittedCauses=mapAquaApprovedCausalStatements(question,facts,confirmedUserObservations);
 const boundedVisible=mapAquaSourceBoundVisibleStatements(facts);
 const used=selected.ids.map(id=>facts.find(f=>f.id===id)!).filter(Boolean)
  .filter(f=>(f.factFacet!=='general_contributing_factor'
   &&!AQUA_CAUSAL_QUOTE_PROOFS.some(p=>p.factId===f.id))
    ||admittedCauses.has(f.id))
  .map(f=>admittedCauses.has(f.id)||boundedVisible.has(f.id)
   ?{...f,statementZh:admittedCauses.get(f.id)??boundedVisible.get(f.id)!}:f);
 const citations=new Map<string,number>();
 for(const f of used)if(!citations.has(f.sourceId))citations.set(f.sourceId,citations.size+1);
 const hasNewFishTopic=used.some(f=>f.topic==='new_fish_transition');
 if(hasNewFishTopic&&question){
  // Claim-scoped synthesis from independently checked original-page facts.
  // User-reported symptom bundles influence urgency, never become a diagnosis.
  const link=(id:string)=>{
   const row=used.find(f=>f.id===id);
   return row&&citations.has(row.sourceId)?' [S'+citations.get(row.sourceId)+']':'';
  };
  const introductory=link('public:oata:newfish-transport-light-stress');
  const water=link('public:oata:newfish-nitrogen-water');
  const disease=link('public:oata:newfish-skin-infection-clues');
  const alert=link('public:oata:newfish-respiratory-bottom-alert');
  const selectedVisible=used.find(f=>f.observationWhen);
  const hasClamped=/(?:缩鳍|夹鳍|收鳍)/u.test(question);
  const bottom=/(?:趴底|趴在缸底|沉底|躲角落)/u.test(question);
  const noEat=/(?:不吃|拒食|不肯吃|没食欲)/u.test(question);
  const observedSymptoms=[hasClamped?'缩鳍':null,bottom?'趴底或躲角落':null,noEat?'不吃东西':null].filter(Boolean);
  const warningCount=observedSymptoms.length;
  const distress=/(?:呼吸急促|喘气|失衡|侧翻|翻肚|翻侧|接连死亡)/u.test(question);
  const confirming=/我(?:实际)?观察到的情况[：:]/u.test(question);
  const confirmedAlert=confirming&&selectedVisible?.id==='public:oata:newfish-respiratory-bottom-alert';
  const confirmedDisease=confirming&&selectedVisible?.id==='public:oata:newfish-skin-infection-clues';
  if(confirming&&selectedVisible){
   // A user-selected observation is NEW evidence. Do not replay the
   // undifferentiated first-turn FAQ or re-list unconfirmed scenarios.
   // Only current branch facts / source IDs may be cited.
   const condition=selectedVisible.observationWhen!;
   const scopedLink=link(selectedVisible.id);
   const waterFact=used.find(f=>f.id==='public:oata:newfish-nitrogen-water');
   const stressFact=used.find(f=>f.id==='public:oata:newfish-transport-light-stress');
   const context=waterFact
    ?'优先核对水温、氨、亚硝酸盐；水看起来清澈也不能排除水质问题。'+link(waterFact.id)
    :'先核对鱼缸原有水质、呼吸与活动变化；没有检测结果不能声称水质正常。';
   const comfort=authorizeTemporaryNewFishLightComfort(question,used);
   const mild=selectedVisible.id==='public:oata:newfish-mild-hiding';
   const alert=selectedVisible.id==='public:oata:newfish-respiratory-bottom-alert';
   const intro=mild
    ?'你确认它虽然躲藏，但呼吸平稳且能保持平衡、偶尔游动。这个情况可以先作为新环境适应的可能性观察，但缩鳍、拒食仍不能证明它完全健康。'
    :alert
     ?'你确认它持续趴底并且呼吸明显变快或无法保持正常游姿，这已经不能当成普通的入缸适应。应优先排查环境与呼吸风险，不要只关灯等待。'
     :'你确认出现白点、反复擦身或鳍损伤，这些属于需要认真排查的疾病线索，但不能仅据外观确定病原或自行用药。';
   const next=mild
    ?'现在先对照呼吸、平衡与活动是否逐渐恢复；'+context
    :alert
     ?'应尽快排查水质与呼吸情况。'+context+'如果异常持续、迅速加重或失衡，应及时向水生动物兽医或有经验的水族专业人员求助。'
     :'检查白点、擦身或鳍损伤是否扩散，同时'+context+' 如情况恶化应寻求专业诊断，而不是盲目加药。';
   const lightAnswer=/(?:关灯|灯光|静养|照明)/u.test(question)
    ?(mild&&comfort?'可以暂时调暗或关闭鱼缸照明来减少刺激，但保留正常过滤和增氧；关灯不是疾病治疗。'+(stressFact?link(stressFact.id):'')
      :'调暗灯光不能代替上述异常的进一步排查；不要因为关灯而关闭过滤或增氧。')
    :'';
   return{
    text:['结论：'+intro+scopedLink,
     '已确认的区别：'+condition+'。'+scopedLink,
     '下一步：'+next,
     ...(lightAnswer?['关于静养：'+lightAnswer]:[]),
     '复查/停止：若出现呼吸急促、持续失衡、症状加重或其他鱼也异常，应停止单纯等待并及时求助。'].join('\n'),
    used,sourceIds:[...citations.keys()],
   };
  }
  const intro='新鱼入缸后躲藏或暂时食欲下降，确实可能有运输或环境变化引起的应激'
   +introductory+'；但'+(warningCount>=2?'你描述的'+observedSymptoms.join('、')+'同时出现，'
     :'单凭躲避或不吃东西，')
   +'不能直接当成正常适应，也不能据此确认感染。'+(disease||alert);
  const warning=confirmedAlert||distress
    ?'出现明显呼吸异常或失衡，不能只关灯等待，应该优先核对水质、呼吸状况，及时向有经验的水族专业人员或水生动物兽医寻求帮助。'+alert
    :confirmedDisease?'体表出现白点、擦身或鳍损伤，更需要进一步排查疾病，但不能凭这些表现自行决定药物。'+disease
    :'先比较呼吸是否平稳、能否保持身体平衡、是否遭到追咬，以及是否新增白点或鳍部损伤。'+(alert||disease);
  const comfort=authorizeTemporaryNewFishLightComfort(question,used);
  const light=/(?:关灯|灯光|静养|照明|强光|开灯)/u.test(question)
   ?(comfort?comfort.text+introductory
     :'光照建议要看是否为新入缸的鱼以及已有环境与设备；不能把单纯关灯当作疾病治疗。')
   :'尽量减少额外惊扰，优先排查环境变化。';
  const waterAdvice='优先核对水温、氨和亚硝酸盐；没有检测结果不能仅凭水清澈就排除水质问题。'+water;
  return{
   text:[
    '结论：'+intro,
    '下一步：',
    '1. **要不要关灯**：'+light,
    '2. **先排查水质**：'+waterAdvice,
    '3. **怎么区分应激与疾病线索**：'+warning,
    '4. **何时不能继续静养**：若呼吸明显异常、持续失衡、症状迅速加重或多条鱼异常，不要只等待，也不要凭空加药；应尽快寻求专业帮助。',
   ].join('\n'),
   used,sourceIds:[...citations.keys()],
  };
 }
 const part=(f:GeneralPublicFact)=>f.statementZh+' [S'+citations.get(f.sourceId)+']';
 const visible=used.filter(f=>f.factFacet==='observable_classification');
 const causes=used.filter(f=>f.factFacet==='general_contributing_factor');
 const main=visible.length?visible.map(part).join(' '):used.slice(0,1).map(part).join(' ');
  const userObserved=(question.match(/(?:补充[：:]|我看到|我观察到|我确认|我发现|我实际观察到的情况[：:])(?:的是|了|：)?([^。！？?]{5,95})/u)?.[1]??'')
   .split(/(?:下一步|接下来|重点观察|该怎么|应该如何|如何判断|怎么判断)/u)[0]
   ?.replace(/[，,；;。？！?]+$/u,'').trim()??''; const confirmedVisible=question.includes('我实际观察到的情况：')
  ?visible.find(f=>f.observationWhen
   &&question.includes('我实际观察到的情况：'+f.observationWhen))
  :userObserved&&visible.length===1
   &&visible[0].observedTerms.some(t=>t.length>=2
    &&!['鱼身','鱼体','体表','鱼鳍','皮肤','白点','附着','鱼'].includes(t)
    &&userObserved.includes(t))?visible[0]:undefined;
 const groundedMain=confirmedVisible
  ?'根据你补充的「'+(userObserved||confirmedVisible.observationWhen)+'」，下面只解释与这项新观察匹配的已核来源；仍不能据此确诊：'+main
  :main;
 // The original source discusses generic fish rest, not this individual
 // species. Keep the USER's visible situation explicit while qualifying
 // the general evidence; never silently substitute a different fish.
 const fishRestUserAnchor=used.some(f=>f.topic==='fish_rest_behavior')&&question
  // Literal USER observation + conditional SOURCE-supported general reason.
  // Unlike quoting the question alone, this actually tells the user WHY
  // a daytime/nighttime difference may matter, without diagnosing a species.
  ?'你描述的'+question.split(/[，,。！？?]/u)[0].trim().slice(0,70)
   +'，可能与部分鱼入夜靠近水草等遮蔽处休息的习性有关；这不是眼前这群鱼已经在休息的证明。 '
  :'';
 const sourcePumpAnchor=causes.some(f=>f.id==='public:jbl:airpump-external-vibration-cause')&&question
  ?'你描述的'+question.split(/[，,。！？?]/u)[0].trim().slice(0,70)
   +'，可能与泵体振动碰到周围物体有关；要先从外部确认是否真的接触，不能推断内部零件故障。 '
  :'';
 const shrimpMoltAnchor=used.some(f=>f.id==='public:pfk:shrimp-hiding-after-molt')&&question
  ?'你描述的'+question.split(/[，,。！？?]/u)[0].trim().slice(0,70)
   +'，可能与淡水虾脱壳后身体暂时柔软、倾向躲藏有关；并不代表已确认本缸健康或安全。 '
  :'';
 const explanation=causes.length?causes.map(part).join(' '):'需要结合实际可观察的现象区分不同情况，不能仅凭一条描述认定具体成因。';
 // Respond to any concrete risk/action decision using the admitted
 // evidence scope, never converting a pending care action into permission.
 const asksDecision=/(?:能否|能不能|可不可以|能直接|要不要|该不该|需不需要|是否必须|是否需要|应该.{0,8}吗|(?:要|能|该).{0,16}吗)/u.test(question);
 // Source facts themselves may already contain the bounded 'not enough to'
 // decision. Do not prepend an unrelated mechanical refusal.
 const limitedDecision=asksDecision&&!/(?:不能|不等于|不足|不要|不宜|尚未)/u.test(main)
  ?'仅凭当前现象还不足以决定是否必须立即处理，以下是有来源支持的判断依据。'
  :'';
 return{
  text:[
   '结论：'+(limitedDecision?limitedDecision+' ':'')+fishRestUserAnchor+sourcePumpAnchor+shrimpMoltAnchor+groundedMain,
   ...(causes.length?['可能性与依据：'+explanation]:[]),
   '下一步：'+(confirmedVisible
    ?'记录这种表现是否持续、范围有无变化；若出现新症状，优先依据新观察重新判断，而不是重复原来的处理。'
    :selected.check),
   '来源：公开页面短摘录已核对，独立水族专家审核及商业复用许可仍待完成；不构成加药、混养或设备操作许可。',
  ].join('\n'),
  used,
  sourceIds:[...citations.keys()],
 };
};
