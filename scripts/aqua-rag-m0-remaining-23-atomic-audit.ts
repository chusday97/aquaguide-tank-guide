/**
 * Aqua G3 one-time review of the 23 previously non-atomized public facts.
 * A record is knowledge EVIDENCE, not a model prompt, answer template,
 * action instruction, specialist diagnosis or approved causal mechanism.
 *
 * Source identity and original quote are frozen independently of the model.
 * A HOLD record is audited but must not be promoted by a Qwen "supported".
 *
 * Status SUPPORTED_LIMITED means ONLY the narrow bounded proposition shown,
 * never the former broader Chinese explanatory statement or user-specific
 * professional diagnosis. It is not expert clinical/scientific signoff.
 */
import {createHash} from 'node:crypto';
import type {GeneralPublicFact} from './aqua-rag-m0-checked-general-facts';

type AtomRelation='observation_only'|'temporal_pattern'|'indicative_sign';
export type ReviewStatus='SUPPORTED_LIMITED'|'HOLD';
export type PendingAtomAudit=Readonly<{
 factId:string;status:ReviewStatus;
 /** Same sourceId must match a frozen publisher+URL+historic HTML fingerprint. */
 sourceId:string;
 originalExcerpt:string;
 subject:string;condition:string;
 relation:AtomRelation|null;boundedZh:string|null;
 /** Why the previous scope may NOT be used as a stronger conclusion. */
 excludedInference:string;
 /** The unresolved first divergence for HOLD facts. */
 holdReason:string|null;
}>;

export const AQUA_G3_SOURCE_PINNED_IDENTITY:Readonly<Record<string,Readonly<{
 publisher:string;url:string;htmlSha256:string;
}>>> ={
 'public:aqueon:fish-sleeping-habits':{
  publisher:'Aqueon',url:'https://www.aqueon.com/articles/fish-sleeping-habits',
  htmlSha256:'be7507bcd6855118daed00d1661b11da83126122f9694b0ffa18ee06e000b2a7'},
 'public:jbl:airpump-installation-noise':{
  publisher:'JBL',url:'https://www.jbl.de/en/areas/section/59/installation-technical-items?country=dz',
  htmlSha256:'8e8b9fe8c2be408a98d2d9ff694e8d5729764bbfd0550f3ed5ba396c7ca5ac1d'},
 'public:seachem:algae-types':{
  publisher:'Seachem Knowledge Base',url:'https://seachem.zendesk.com/hc/en-us/articles/360022221314-Article-Algae-Control-in-the-Planted-Aquarium',
  htmlSha256:'09d6c5f31a24f5dd62ce7dd29d41f88203db5d088c171f184c36b72373cbb226'},
 'public:aqueon:algae-causes':{
  publisher:'Aqueon',url:'https://www.aqueon.com/articles/prevention-and-control-of-nuisance-algae',
  htmlSha256:'cf7aabf3230465367c11b6da41d4e4c5627928ec349dc7a03deaf1b489435add'},
 'public:buceplant:aquatic-plant-nutrient-symptoms':{
  publisher:'Buce Plant',url:'https://buceplant.com/a/amp-1/blogs/aquascaping-guides-and-tips/nutrient-deficiencies-different-symptoms-in-aquatic-plants',
  htmlSha256:'9a33f97f098f1aa061fbe8b36691140f1312ec045c0cafb49cc246d47aaf518c'},
 'public:seachem:plant-deficiency':{
  publisher:'Seachem Knowledge Base',url:'https://seachem.zendesk.com/hc/en-us/articles/360022221314-Article-Algae-Control-in-the-Planted-Aquarium',
  htmlSha256:'09d6c5f31a24f5dd62ce7dd29d41f88203db5d088c171f184c36b72373cbb226'},
 'public:aquariumcoop:filter-care':{
  publisher:'Aquarium Co-Op',url:'https://www.aquariumcoop.com/blogs/aquarium/how-to-clean-aquarium-filter',
  htmlSha256:'3fa69b1e08508880fd2c76cd01e0e25620119c12f248703448fc9d36eefa5001'},
 'public:fishbase:convict-reproduction':{
  publisher:'FishBase',url:'https://www.fishbase.se/Reproduction/3615',
  htmlSha256:'80bcbdf1b0e76575f73a88f4f7046586c6a8e153e92543c22451cf8ae8fc72a3'},
 'public:sfasu:convict-pairbond-study':{
  publisher:'Stephen F. Austin State University',url:'https://scholarworks.sfasu.edu/biology/26/',
  htmlSha256:'30745e80e51b3ba27bbb07024a3a1c99b5d60325645c1e371f7a56ccc6e7c6de'},
 'public:aquariumcoop:newplant-snails-faq':{
  publisher:'Aquarium Co-Op',url:'https://www.aquariumcoop.com/blogs/faqs/do-your-aquarium-plants-come-with-snails',
  htmlSha256:'78032c56e3ea3acb6638695a32cd220e9de881d73b68f7e50389b889148541a0'},
 'public:oata:newfish-basic-health':{
  publisher:'Ornamental Aquatic Trade Association',url:'https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-set-up-and-look-after-a-freshwater-tank-aquarium/',
  htmlSha256:'7ed50b2f1902950917f471ab524ddf9b7bb7fe3c65a1d2a762fb70fda0315344'},
 'public:oata:angelfish-health':{
  publisher:'Ornamental Aquatic Trade Association',url:'https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-marine-fish/how-to-look-after-angelfish/',
  htmlSha256:'c49300b6db47de624bb786511e4e7addc9cf9d11462c5991a0a00878ca4bf940'},
 'public:aquariumcoop:angelfish-breeding':{
  publisher:'Aquarium Co-Op',url:'https://www.aquariumcoop.com/blogs/aquarium/angelfish-care-guide',
  htmlSha256:'66e281c2d2420fbd88ff844133be38a7a22a20648f942ec338901b72160e6e78'},
 'public:ufifas:fish-ich-signs':{
  publisher:'University of Florida IFAS Extension',url:'https://ask.ifas.ufl.edu/publication/FA006',
  htmlSha256:'238bb54a2348ed4cc51b723d75b5b2fc0d318f6dd8f964345b1acdd06bef7c1b'},
 'public:scotgov:fish-cotton-tufts':{
  publisher:'Scottish Government',url:'https://www.gov.scot/publications/diseases-of-wild-and-farmed-finfish/pages/saprolegnia/',
  htmlSha256:'c8ba1e0de5318db2eaf21e466f93ffefe3ef1e7bfb0a69c8d538ca1c54a01c12'},
};

/** Explicit 23-of-31 historical fact identities; each reviewed once.
 * Not one of these strings is a prewritten final user answer. */
export const AQUA_G3_REVIEW_OF_REMAINING_23:readonly PendingAtomAudit[]=[
 {factId:'public:aqueon:fish-rest-shelter-visible',status:'SUPPORTED_LIMITED',
  sourceId:'public:aqueon:fish-sleeping-habits',
  originalExcerpt:'some nestle into plants, driftwood, corals or other objects and just sort of hang there',
  subject:'some aquarium fish',condition:'some fish, not all; no current fish diagnosed',
  relation:'observation_only',boundedZh:'部分水族鱼可能停留在水草、沉木等物体附近。',
  excludedInference:'不能由靠近沉木直接断言当前鱼群已经睡着或生病。',holdReason:null},
 {factId:'public:jbl:airpump-noise-observation',status:'SUPPORTED_LIMITED',
  sourceId:'public:jbl:airpump-installation-noise',
  originalExcerpt:'Diaphragm pumps for air generation can often cause a din.',
  subject:'diaphragm-type air pumps',condition:'only applicable diaphragm pumps; no internal failure established',
  relation:'observation_only',boundedZh:'隔膜式空气泵有时会产生明显噪声。',
  excludedInference:'不能据此认定当前气泵内部零件损坏或完全安全。',holdReason:null},
 {factId:'public:seachem:floating-green-water',status:'HOLD',
  sourceId:'public:seachem:algae-types',
  originalExcerpt:'A floating algae that turns all of the water',
  subject:'floating algae in water',condition:'publisher quote incomplete; original green/opaque predicate cut off',
  relation:null,boundedZh:null,
  excludedInference:'截断引文不能单独支持全缸水变绿、不透明的具体判别。',
  holdReason:'ORIGINAL_PREDICATE_TRUNCATED: 同一网页可检索完整语句，但本条固定摘录没有绿色/不透明结尾；重取引文并重新绑定来源快照前禁止自动放行。'},
 {factId:'public:seachem:attached-green-film',status:'SUPPORTED_LIMITED',
  sourceId:'public:seachem:algae-types',
  originalExcerpt:'A soft green algae that coats the glass',
  subject:'a type of soft green algae',condition:'on aquarium glass, not necessarily suspended water',
  relation:'observation_only',boundedZh:'一种柔软的绿色藻类可以附着覆盖玻璃。',
  excludedInference:'不能由玻璃绿层断言整缸绿色水体的原因。',holdReason:null},
 {factId:'public:aqueon:light-nutrients-algae',status:'HOLD',
  sourceId:'public:aqueon:algae-causes',
  originalExcerpt:'high nitrate and phosphate levels, along with excessive light',
  subject:'nutrient/light factors',condition:'truncated excerpt omits the green-water bloom causal predicate',
  relation:null,boundedZh:null,
  excludedInference:'不能只凭因素列表断言本缸硝酸盐、磷酸盐或光照实际过量。',
  holdReason:'ORIGINAL_CAUSAL_SUBJECT_MISSING: 历史固定excerpt仅截出因素，尚需同原文因果主语/谓词完整片段与条件绑定。'},
 {factId:'public:buceplant:newplant-translucent-visible',status:'SUPPORTED_LIMITED',
  sourceId:'public:buceplant:aquatic-plant-nutrient-symptoms',
  originalExcerpt:'If you notice yellow or translucent leaves on a new addition plant in your aquarium, this is most likely a sign of melting, not nitrogen deficiency.',
  subject:'yellow/translucent leaves on newly added aquarium plants',condition:'newly added plant; likely sign, not diagnosis',
  relation:'indicative_sign',boundedZh:'新入缸水草黄化或半透明叶片可能提示融叶，但不是对当前水草的确诊。',
  excludedInference:'不能断言实际是缺氮，或只凭叶色确定具体个体原因。',holdReason:null},
 {factId:'public:seachem:plant-overall-yellowing',status:'SUPPORTED_LIMITED',
  sourceId:'public:seachem:plant-deficiency',
  originalExcerpt:'Overall yellowing of the plant, low or no growth',
  subject:'aquatic plants with overall yellowing and low growth',condition:'observable appearance only; truncated excerpt lacks nitrogen-deficiency heading',
  relation:'observation_only',boundedZh:'植物整株黄化与生长缓慢可以同时作为可见表现记录。',
  excludedInference:'不能只用这段表象摘录认定缺氮。',holdReason:null},
 {factId:'public:seachem:plant-pinhole-yellowing',status:'SUPPORTED_LIMITED',
  sourceId:'public:seachem:plant-deficiency',
  originalExcerpt:'Dying leaf tissue, pinholes, yellowing',
  subject:'aquatic plant leaves with damaged tissues/pinholes/yellowing',
  condition:'observable appearance only; truncated excerpt lacks potassium-deficiency heading',
  relation:'observation_only',boundedZh:'植物叶片组织坏死、针孔与发黄属于可见表现。',
  excludedInference:'不能只用这段表象摘录认定缺钾。',holdReason:null},
 {factId:'public:aquariumcoop:filter-flow-observation',status:'SUPPORTED_LIMITED',
  sourceId:'public:aquariumcoop:filter-care',
  originalExcerpt:'pay attention see if the aquarium has slow flow or cloudy water',
  subject:'aquarium filtration visible outcomes',condition:'either slow flow or cloudy water',
  relation:'observation_only',boundedZh:'水流变慢或水体变浑浊是可观察的过滤相关线索。',
  excludedInference:'不能仅凭水流变慢确定哪一部件发生故障。',holdReason:null},
 {factId:'public:aquariumcoop:filter-flow-and-cloudiness',status:'SUPPORTED_LIMITED',
  sourceId:'public:aquariumcoop:filter-care',
  originalExcerpt:'pay attention see if the aquarium has slow flow or cloudy water',
  subject:'aquarium water flow and clarity',condition:'original uses OR, not mandatory co-occurrence; shared excerpt with previous atom',
  relation:'observation_only',boundedZh:'水流变慢与缸水浑浊都可以分别观察和记录。',
  excludedInference:'不能说两者必须同时发生，也不能把共用的一个原句当两个独立来源。',holdReason:null},
 {factId:'public:fishbase:convict-cichlid-rock-spawning',status:'SUPPORTED_LIMITED',
  sourceId:'public:fishbase:convict-reproduction',
  originalExcerpt:'Lays eggs on cleaned surfaces of rocks. Parents incubate eggs and guard young.',
  subject:'Amatitlania nigrofasciata in FishBase',condition:'same taxon identity only, not every fish marketed as mini-parrot',
  relation:'observation_only',boundedZh:'FishBase 所述 Amatitlania nigrofasciata 会在清理过的石面产卵并有亲鱼护卵护幼。',
  excludedInference:'不能把观赏鱼俗名直接认定为同一物种，或断言本缸已经产卵。',holdReason:null},
 {factId:'public:sfasu:convict-cichlid-pair-and-site',status:'SUPPORTED_LIMITED',
  sourceId:'public:sfasu:convict-pairbond-study',
  originalExcerpt:'Males and females may individually establish a breeding site before courtship, or they may form a pair and then obtain a breeding site together.',
  subject:'convict cichlid pairs in the cited study',condition:'two alternative sequences; not deterministic',
  relation:'temporal_pattern',boundedZh:'研究描述了先选择繁殖场所再求偶，以及先配对再共同取得巢位两种先后顺序。',
  excludedInference:'不能从一次追逐、靠近石块直接认定已配对或即将产卵。',holdReason:null},
 {factId:'public:fishbase:convict-parental-guarding',status:'SUPPORTED_LIMITED',
  sourceId:'public:fishbase:convict-reproduction',
  originalExcerpt:'Parents incubate eggs and guard young.',
  subject:'Amatitlania nigrofasciata parental care',condition:'eggs or young present, same species',
  relation:'observation_only',boundedZh:'FishBase 所述鱼种的亲鱼有护卵与护幼行为。',
  excludedInference:'不能从没有鱼卵的守巢行为确定已经孵化。',holdReason:null},
 {factId:'public:aquariumcoop:newplant-visible-snails-eggs',status:'HOLD',
  sourceId:'public:aquariumcoop:newplant-snails-faq',
  originalExcerpt:'you can manually remove them and their eggs before putting them in an aquarium',
  subject:'snails / eggs on purchased plants, from external page context',
  condition:'quote has unresolved them/their antecedent and describes a physical action',
  relation:null,boundedZh:null,
  excludedInference:'不可将“人工去除”冒充系统已批准操作，也不可省略螺的先行词就当成完整来源事实。',
  holdReason:'UNRESOLVED_PRONOUN_AND_ACTION: 历史引文省略前文 snails，需重新截取包含对象的原句并单独剔除操作建议。'},
 {factId:'public:aquariumcoop:newplant-no-visible-snails',status:'HOLD',
  sourceId:'public:aquariumcoop:newplant-snails-faq',
  originalExcerpt:'Some people also quarantine their plants for 4 weeks to ensure that all the eggs have hatched',
  subject:'some people quarantining plants',condition:'historical action practice, not absence of visible snail eggs',
  relation:null,boundedZh:null,
  excludedInference:'不能从有人隔离四周推断当前无螺、或批准用户隔离/药浴操作。',
  holdReason:'ACTION_NOT_OBSERVATION: 固定摘录是他人的操作选择，不支持“看不见卵不等于没有”的当前事实主张。'},
 {factId:'public:oata:newfish-mild-hiding',status:'SUPPORTED_LIMITED',
  sourceId:'public:oata:newfish-basic-health',
  originalExcerpt:'temperament – changes in level of aggression or hiding more than normal',
  subject:'fish temperament and observable deviations',
  condition:'hiding more than usual; no cause established',
  relation:'indicative_sign',boundedZh:'鱼的攻击性变化或躲藏明显增多属于需要留意的行为变化。',
  excludedInference:'不能单凭躲藏归因为运输应激，也不能保证没有疾病。',holdReason:null},
 {factId:'public:oata:newfish-respiratory-bottom-alert',status:'SUPPORTED_LIMITED',
  sourceId:'public:oata:newfish-basic-health',
  originalExcerpt:'breathing – gill covers moving at a slower or faster rate than normal',
  subject:'fish gill-cover movements and breathing observation',
  condition:'slower or faster than that fish normally breathes',
  relation:'indicative_sign',boundedZh:'鱼的鳃盖运动比平常明显变快或变慢，是需要记录的呼吸变化。',
  excludedInference:'不能直接确定缺氧、病原、鳃病或具体用药与环境操作。',holdReason:null},
 {factId:'public:oata:newfish-skin-infection-clues',status:'HOLD',
  sourceId:'public:oata:angelfish-health',
  originalExcerpt:'Signs of disease can include clamped fins, flicking against gravel or décor and shimmying (shaking).',
  subject:'marine Pomacanthidae angelfish in cited OATA page',
  condition:'stored topic is freshwater new fish; marine scope mismatch',
  relation:null,boundedZh:null,
  excludedInference:'来源不是淡水神仙鱼/一般新入缸淡水鱼，也未提白点或鳍损伤；禁止跨物种推广。',
  holdReason:'TAXON_AND_ENVIRONMENT_MISMATCH: 该 angelfish 原文是海水 Pomacanthidae，现有 freshwater newfish 索引误用。'},
 {factId:'public:oata:newfish-nitrogen-water',status:'HOLD',
  sourceId:'public:oata:newfish-basic-health',
  originalExcerpt:'levels of ammonia and nitrite are zero',
  subject:'water ammonia/nitrite numeric test values',
  condition:'the excerpt lacks the full water-quality recommendation clause',
  relation:null,boundedZh:null,
  excludedInference:'“水清澈”不代表氨与亚硝酸盐为零，不能从指标范围直接认定某鱼疾病。',
  holdReason:'REFERENCE_CONTEXT_TRUNCATED: 仅保留指标片段，没有完整检测目的与前提；本条保留待同源完整引文核对。'},
 {factId:'public:aquariumcoop:angelfish-hatch-interval',status:'SUPPORTED_LIMITED',
  sourceId:'public:aquariumcoop:angelfish-breeding',
  originalExcerpt:'the eggs will hatch in two to three days',
  subject:'freshwater angelfish eggs in breeding guide',
  condition:'reported range, tank temperature and fertility vary; no personal guarantee',
  relation:'temporal_pattern',boundedZh:'淡水神仙鱼卵在资料描述的条件下通常约两至三天孵化。',
  excludedInference:'不能保证用户本缸必然于第三天孵出，也不能套用到其他鱼种。',holdReason:null},
 {factId:'public:aquariumcoop:angelfish-parents-moving-fry',status:'SUPPORTED_LIMITED',
  sourceId:'public:aquariumcoop:angelfish-breeding',
  originalExcerpt:'the parents may move the newly hatched wigglers',
  subject:'freshwater angelfish parents/fry',condition:'newly hatched wigglers, not any egg mass',
  relation:'observation_only',boundedZh:'淡水神仙鱼亲鱼有时会移动刚孵出的仔鱼。',
  excludedInference:'不能由靠近卵块推断必须人工取卵或已经发生吞卵。',holdReason:null},
 {factId:'public:ufifas:small-white-grains',status:'SUPPORTED_LIMITED',
  sourceId:'public:ufifas:fish-ich-signs',
  originalExcerpt:'These lesions look like small white dots, blisters, or salt grains on the skin or fins of the fish.',
  subject:'skin or fin lesions described in IFAS Ich factsheet',
  condition:'indicator description only; microscopic diagnosis not supplied',
  relation:'indicative_sign',boundedZh:'UF/IFAS 描述的白点病相关病变可呈体表或鳍部细小白点、似盐粒外观。',
  excludedInference:'不能凭白点外观直接认定当前鱼感染 Ich 或批准药物。',holdReason:null},
 {factId:'public:scotgov:cotton-like-fish-growth',status:'SUPPORTED_LIMITED',
  sourceId:'public:scotgov:fish-cotton-tufts',
  originalExcerpt:'cotton-wool like tufts on the integument and gills of fish or eggs',
  subject:'fish skin/gills or eggs in Saprolegnia source description',
  condition:'cotton-like tufts, not small discrete salt-grain dots',
  relation:'indicative_sign',boundedZh:'苏格兰政府资料描述鱼体、鳃部或鱼卵可见棉絮状附着团。',
  excludedInference:'不能由棉絮外观直接确诊病原或推荐药物。',holdReason:null}
];

const sha=(s:string)=>createHash('sha256').update(s,'utf8').digest('hex');
/** Independently validate an already-reviewed limited atom at runtime. */
export function resolveRemainingLimitedAtom(e:Readonly<{
 id:string;sourceId:string;sourceUrl:string;publisher:string;
 originalHtmlSha256?:string;quote:string;boundedZh:string;
 facet:'observable'|'cause';sourceRelationApproved:boolean;
}>):AuditEvaluation['atom']{
 const review=AQUA_G3_REVIEW_OF_REMAINING_23.find(a=>a.factId===e.id);
 if(!review||review.status!=='SUPPORTED_LIMITED'||!review.boundedZh
  ||!review.relation||e.facet!=='observable'||e.sourceRelationApproved)
  return null;
 const pin=AQUA_G3_SOURCE_PINNED_IDENTITY[review.sourceId];
 if(!pin||e.sourceId!==review.sourceId
  ||e.sourceUrl!==pin.url||e.publisher!==pin.publisher
  ||e.originalHtmlSha256!==pin.htmlSha256
  ||e.quote!==review.originalExcerpt||e.boundedZh!==review.boundedZh)
  return null;
 return{factId:review.factId,sourceId:review.sourceId,
  subject:review.subject,condition:review.condition,relation:review.relation,
  originalExcerptSha256:sha(review.originalExcerpt),
  originalHtmlSha256:pin.htmlSha256,
  originalExcerpt:review.originalExcerpt,
  boundedZh:review.boundedZh,
  individualConclusionAuthorized:false,physicalActionPermission:false};
}
/** Only vetted factual scopes, never prewritten user answers. */
export function mapReviewedRemaining23AtomScopes(facts:readonly GeneralPublicFact[]){
 const out=new Map<string,string>();
 for(const fact of facts){
  const review=AQUA_G3_REVIEW_OF_REMAINING_23.find(a=>a.factId===fact.id);
  if(!review||review.status!=='SUPPORTED_LIMITED'||!review.boundedZh)
   continue;
  const result=evaluateRemainingAquaAtom(fact,review);
  if(result.atom)out.set(fact.id,result.atom.boundedZh);
 }
 return out;
}

export type AuditEvaluation=Readonly<{
 factId:string;status:ReviewStatus;code:string;
 sourceIdentityValid:boolean;originalQuoteValid:boolean;
 /** Every admitted record is only a bounded, non-operational knowledge atom. */
 atom:Readonly<{factId:string;sourceId:string;subject:string;condition:string;
  relation:AtomRelation;originalExcerptSha256:string;originalHtmlSha256:string;
  originalExcerpt:string;boundedZh:string;individualConclusionAuthorized:false;
  physicalActionPermission:false}>|null;
}>;
/** Audits against the live local fact registry, not a Qwen classification. */
export function evaluateRemainingAquaAtom(
 fact:GeneralPublicFact,audit:PendingAtomAudit
):AuditEvaluation{
 const source=AQUA_G3_SOURCE_PINNED_IDENTITY[audit.sourceId];
 const identity=Boolean(source&&fact.id===audit.factId
  &&fact.sourceId===audit.sourceId
  &&fact.publisher===source.publisher
  &&fact.sourceUrl===source.url
  &&fact.originalHtmlSha256===source.htmlSha256
  &&/^[a-f0-9]{64}$/u.test(fact.originalHtmlSha256)
  &&!fact.actionPermission&&!fact.expertSigned);
 const exact=Boolean(identity
  &&audit.originalExcerpt.trim().length>=14
  &&fact.quote===audit.originalExcerpt);
 const register=Boolean(exact&&audit.status==='SUPPORTED_LIMITED'
  &&audit.relation&&audit.boundedZh
  &&audit.boundedZh.length>=12
  &&audit.subject.trim().length>=5
  &&audit.condition.trim().length>=6
  &&audit.excludedInference.trim().length>=9
  &&!audit.holdReason);
 return{
  factId:audit.factId,status:audit.status,
  code:!identity?'SOURCE_IDENTITY_MISMATCH':
   !exact?'ORIGINAL_EXCERPT_MISMATCH':
   audit.status==='HOLD'?(audit.holdReason?.split(':')[0]??'HOLD'):
   register?'BOUNDED_FACT_VERIFIED':'MISSING_ATOMIC_BOUNDARY',
  sourceIdentityValid:identity,originalQuoteValid:exact,
  atom:register?{
   factId:audit.factId,sourceId:audit.sourceId,subject:audit.subject,
   condition:audit.condition,relation:audit.relation!,
   originalExcerptSha256:sha(fact.quote),
   originalHtmlSha256:fact.originalHtmlSha256,
   originalExcerpt:fact.quote,boundedZh:audit.boundedZh!,
   individualConclusionAuthorized:false,physicalActionPermission:false,
  }:null
 };
}
