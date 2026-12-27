/**
 * M0 research-only: observed object and document-relationship boundary.
 *
 * Entity extraction is scoped to user-observed clauses, not "does the
 * question mention a guide name". Descriptors are GUIDE-DOMAIN metadata,
 * not a growing list of complete user question templates.
 *
 * direct_support means "document DIRECTLY ADDRESSES the observed object",
 * NOT publisher/clinical factual claim support or citation approval.
 */
import type {SemanticCareCandidate} from './aquarium-qa-v2-semantic-care-pilot';

export type ObservedSubject=
 |'fish_body'|'fish_fry'|'fish_behavior'|'fish_reproduction'
 |'water_surface'|'tank_water'|'tank_wall'|'aquatic_plant'|'hardscape'
 |'filter_equipment'|'water_temperature'|'water_change'
 |'new_fish_arrival'|'tank_setup'|'travel_care';

export type ObservedFact=Readonly<{
 subject:ObservedSubject;
 polarity:'observed'|'negated';
 evidence:string;
}>;

export type CareCandidateRelation='direct_support'|'contrast_differential'|'irrelevant';

export type RelationAssessment=Readonly<{
 guideId:string;
 relation:CareCandidateRelation;
 querySubjects:readonly ObservedFact[];
 guideSubjects:readonly ObservedSubject[];
 reason:'subject_overlap'|'subject_conflict'|'no_observation_or_scope';
 authority:'non_authoritative';
 reviewStatus:'pending';
 citationAllowed:false;
}>;

/** Topic-level source metadata only: no diagnostic or treatment permissions. */
const guideSubjects:Readonly<Record<string,readonly ObservedSubject[]>>={
 care_01:['new_fish_arrival'],
 care_02:['aquatic_plant'],
 care_03:['tank_setup','tank_water'],
 care_04:['tank_water'],
 care_05:['water_temperature','filter_equipment'],
 care_06:['water_surface'],
 care_07:['tank_water'],
 care_08:['tank_wall','aquatic_plant','hardscape'],
 care_16:['fish_reproduction'],
 care_17:['fish_fry'],
 care_18:['fish_behavior'],
 care_19:['filter_equipment'],
 care_20:['travel_care'],
 care_21:['water_change'],
 care_28:['fish_behavior','fish_body'],
 care_30:['fish_body'],
 care_31:['fish_fry'],
 care_33:['fish_reproduction'],
 care_34:['fish_body'],
};

const subjectPatterns:readonly {subject:ObservedSubject;pattern:RegExp}[]=[
 {subject:'fish_body',pattern:/(?:鱼身|鱼体|鱼鳍|尾鳍|鱼眼|鱼的眼|鱼的背|鱼的肚|鱼头|鱼背|鱼腹|鱼皮|鱼鳃|鱼.*?身上|鱼.*?眼睛|鱼.*?尾巴)/u},
 {subject:'fish_fry',pattern:/(?:鱼苗|刚出生的小鱼|小鱼苗|鱼宝宝|幼鱼)/u},
 {subject:'fish_reproduction',pattern:/(?:母鱼.*(?:怀孕|产卵|生娃|繁殖|产仔)|(?:怀孕|产卵|临产|生娃|繁殖))/u},
 {subject:'fish_behavior',pattern:/(?:鱼.{0,13}(?:追逐|追咬|打架|甩身|打转|躲|游不动|摇摆|翻滚)|游姿|浮力)/u},
 {subject:'water_surface',pattern:/(?:水面|水体表层|水顶|水上|水族箱上面|(?:水|缸水)表面)/u},
 {subject:'tank_water',pattern:/(?:缸水|鱼缸水|水体|水质|水色|整缸水|水族箱水|整缸突然|整缸.*(?:像|发白|变绿)|缸里.*(?:像|发白)|(?:水|水里).{0,10}(?:像淘米|像牛奶|浑浊|变绿|发白))/u},
 {subject:'tank_wall',pattern:/(?:缸壁|缸内壁|鱼缸内壁|(?:鱼缸|缸里|缸内).{0,8}玻璃|玻璃)/u},
 {subject:'aquatic_plant',pattern:/(?:水草|叶背|水草叶|水草老叶|新叶|旧叶|叶片)/u},
 {subject:'hardscape',pattern:/(?:沉木|缸里那块木头|缸中木头|鱼缸木头|造景石)/u},
 {subject:'filter_equipment',pattern:/(?:滤桶|滤筒|滤棉|滤材|回水口|出水口|过滤器|过滤出水|过滤泵|滤泵|水泵|回水|出水|气泵)/u},
 {subject:'water_temperature',pattern:/(?:水温|加热棒|加热器|温度骤降|突然降温)/u},
 {subject:'water_change',pattern:/(?:换水|补水|吸污|洗砂器)/u},
 {subject:'new_fish_arrival',pattern:/(?:新买.{0,8}鱼|刚带回.{0,8}鱼|刚买.{0,8}鱼|新鱼入缸|鱼.*(?:过水|进缸前))/u},
 {subject:'tank_setup',pattern:/(?:新缸|新开.{0,6}缸|开缸|养水|硝化系统|硝化菌)/u},
 {subject:'travel_care',pattern:/(?:出差|旅游|假期|长假|外出几天|离家几天)/u},
];

const negation=/(?:没有|并无|不见|未见|没长|没发现|不长|很干净|清澈|并没有|没什么异常)/u;

/**
 * Clause segmentation prevents a question such as
 * "鱼身有黑毛，水草很干净，这是黑毛藻吗？" from turning the negated plant
 * into a positive plant-algae observation.
 */
export const extractObservedFacts=(question:string):readonly ObservedFact[]=>{
 const clauses=question.split(/[，。！？?!；;\n]/u).map(x=>x.trim()).filter(Boolean);
 const facts:ObservedFact[]=[];
 for(const clause of clauses){
  // Mere question about a possible label is NOT a reported observation.
  if(/^(?:这|它|那|这种情况|会不会|是不是|难道|算是|可能是)/u.test(clause)
   &&/(?:吗|是不是|是|属于|可能)/u.test(clause)
   &&!/(?:上|长|有|出现|看见|看到|漂|浮|变|变得)/u.test(clause))continue;
  const polarity=negation.test(clause)?'negated' as const:'observed' as const;
  for(const {subject,pattern} of subjectPatterns){
   if(!pattern.test(clause))continue;
   // "鱼缸" alone must not be a fish-body observation.
   if(subject==='tank_wall' && /(?:厨房|办公室|窗户|阳台|手机)/u.test(clause)
     && !/(?:鱼缸|缸壁|缸内)/u.test(clause))continue;
   facts.push({subject,polarity,evidence:clause.slice(0,130)});
  }
 }
 return facts;
};

export const relateSemanticCareCandidates=(
 question:string,candidates:readonly SemanticCareCandidate[],
):readonly RelationAssessment[]=>{
 const facts=extractObservedFacts(question);
 const observed=new Set(facts.filter(f=>f.polarity==='observed').map(f=>f.subject));
 const denied=new Set(facts.filter(f=>f.polarity==='negated').map(f=>f.subject));
 return candidates.map(candidate=>{
  const domains=guideSubjects[candidate.id]??[];
  // An absent descriptor or unknown subject cannot be evidence for a
  // "direct" relation. Restrict this lane to 19 explicitly scoped guides.
  const matched=domains.some(subject=>observed.has(subject)&&!denied.has(subject));
  const differentObserved=[...observed].some(subject=>!domains.includes(subject));
  const relation:CareCandidateRelation=matched?'direct_support':
   differentObserved?'contrast_differential':'irrelevant';
  return {
   guideId:candidate.id,relation,querySubjects:facts,guideSubjects:domains,
   reason:matched?'subject_overlap':differentObserved?'subject_conflict':'no_observation_or_scope',
   authority:'non_authoritative',reviewStatus:'pending',citationAllowed:false,
  };
 });
};
