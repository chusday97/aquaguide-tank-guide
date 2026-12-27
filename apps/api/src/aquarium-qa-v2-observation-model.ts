/**
 * LOCAL M0 research only. Structured observation extraction from the USER'S
 * words, before and separately from candidate-document selection.
 *
 * Model receives no guide titles/IDs or citation authority; each observation
 * must quote an exact contiguous passage of the original user question.
 * No model output can approve a source, a treatment or a mixing verdict.
 */
import {streamAquaV2DefaultModel} from './aquarium-qa-v2-shadow';
import type {ObservedSubject,CareCandidateRelation,RelationAssessment} from './aquarium-qa-v2-observation-relations';
import type {SemanticCareCandidate} from './aquarium-qa-v2-semantic-care-pilot';

export type StructuredObservation=Readonly<{
 subject:ObservedSubject;
 polarity:'observed'|'negated'|'suspected';
 quote:string;
}>;

const scopes:readonly ObservedSubject[]=[
 'fish_body','fish_fry','fish_behavior','fish_reproduction',
 'water_surface','tank_water','tank_wall','aquatic_plant','hardscape',
 'filter_equipment','water_temperature','water_change',
 'new_fish_arrival','tank_setup','travel_care',
];

const sourceDomains:Readonly<Record<string,readonly ObservedSubject[]>>={
 care_01:['new_fish_arrival'],care_02:['aquatic_plant'],
 care_03:['tank_setup','tank_water'],care_04:['tank_water'],
 care_05:['water_temperature','filter_equipment'],care_06:['water_surface'],
 care_07:['tank_water'],care_08:['tank_wall','aquatic_plant','hardscape'],
 care_16:['fish_reproduction'],care_17:['fish_fry'],care_18:['fish_behavior'],
 care_19:['filter_equipment'],care_20:['travel_care'],care_21:['water_change'],
 care_28:['fish_behavior','fish_body'],care_30:['fish_body','fish_behavior'],care_31:['fish_fry'],
 care_33:['fish_reproduction'],care_34:['fish_body'],
};

export type ObservationExtractionProvider=(question:string)=>Promise<unknown>;

export const defaultObservationExtractionProvider:ObservationExtractionProvider=async(question)=>{
 const messages=[
  {role:'system' as const,content:[
   '你是水族问答的事实观察抽取器，不是知识检索、疾病诊断或治疗模型。',
   '只读取用户真正报告或准备操作的现象，并判定它发生在哪里；不要把“是不是某种疾病/藻类/症状”的猜测写成已观察到。',
   '若用户说一个对象没有异常或不存在某症状，应标记negated；猜测、提问是否某现象必须标suspected，不能当已观察事实。',
   '每条要包含原话逐字连续引用quote，严禁虚构没有出现的词、地点、鱼种、结果。',
   '对象类别: fish_body=鱼眼/鱼鳍/鱼背/鱼皮/鱼体; fish_fry=幼鱼; fish_behavior=追逐游姿等；fish_reproduction=临产产卵；',
   'water_surface=水面薄膜泡沫；tank_water=整体水色浑浊；tank_wall=鱼缸内壁或玻璃；aquatic_plant=水草叶片莫丝；',
   'hardscape=沉木石材；filter_equipment=滤桶滤材出回水口；water_temperature=加热水温；water_change=换水；',
   'new_fish_arrival=新鱼到家/入缸前；tank_setup=开缸硝化；travel_care=外出托养。',
   '只能输出JSON: {"facts":[{"subject":"tank_water","polarity":"observed","quote":"原话引用"}]}。最多5条。不能输出解释或Markdown。',
   '例如一个提问里既有鱼体异常，又问“是不是水面油膜”，实际鱼体异常标observed，后面的水面油膜是suspected，不得两个都标observed。',
  ].join('\n')},
  {role:'user' as const,content:question},
 ];
 let text='';
 for await(const part of streamAquaV2DefaultModel(messages))text+=part;
 const clean=text.trim().replace(/^\`\`\`(?:json)?\s*/i,'').replace(/\s*\`\`\`$/,'');
 const start=clean.indexOf('{'),end=clean.lastIndexOf('}');
 if(start<0||end<=start)throw Error('invalid_extraction_json');
 return JSON.parse(clean.slice(start,end+1));
};

export const extractModelObservedFacts=async(
 question:string,provider:ObservationExtractionProvider=defaultObservationExtractionProvider,
):Promise<{status:'applied'|'fallback';facts:readonly StructuredObservation[];reason:'provider_error'|'invalid_output'|null}>=>{
 if(!question.trim()||question.length>800)return{status:'fallback',facts:[],reason:'invalid_output'};
 let raw:unknown;
 try{raw=await provider(question);}
 catch{return{status:'fallback',facts:[],reason:'provider_error'};}
 if(!raw||typeof raw!=='object'||!('facts'in raw)||!Array.isArray((raw as {facts:unknown}).facts)
   ||(raw as {facts:unknown[]}).facts.length>5)
  return{status:'fallback',facts:[],reason:'invalid_output'};
 const list:StructuredObservation[]=[];
 for(const item of (raw as {facts:unknown[]}).facts){
  if(!item||typeof item!=='object')return{status:'fallback',facts:[],reason:'invalid_output'};
  const f=item as Record<string,unknown>;
  if(typeof f.subject!=='string'||!scopes.includes(f.subject as ObservedSubject)
    ||typeof f.quote!=='string'||!f.quote.trim()||f.quote.length>145
    ||!question.includes(f.quote)
    ||!['observed','negated','suspected'].includes(String(f.polarity)))
   return{status:'fallback',facts:[],reason:'invalid_output'};
  // Quoted hypothetical questions must never become confirmed facts.
  const at=question.indexOf(f.quote);
  const prefix=question.slice(Math.max(0,at-9),at);
  const forcedSuspected=/(?:是不是|会不会|难道是|可能是|算不算|问是不是)/u.test(f.quote)
    ||/^(?:这是|那是|这算|是否).{0,12}吗/u.test(f.quote)
    ||/(?:是不是|会不会|问是不是|是否|可能是)$/u.test(prefix);
  const forcedNegated=/(?:没有|并无|未见|不见|不长|没长|很干净|仍然清澈)/u.test(f.quote);
  // An observed lack of an expected biological event (such as no fry born)
  // is still a reproduction observation, not a denial of all reproduction.
  // This only matches a document topic; it never confirms pregnancy.
  const absentReproductiveEvent=f.subject==='fish_reproduction'
    &&/(?:未|没|没有|不|迟迟不|一直没|还没).{0,5}(?:产仔|产卵|生产|生娃|产下)/u.test(f.quote);
  list.push({
   subject:f.subject as ObservedSubject,
   polarity:forcedSuspected?'suspected':absentReproductiveEvent?'observed':
    forcedNegated?'negated':f.polarity as StructuredObservation['polarity'],
   quote:f.quote,
  });
 }
 return{status:'applied',facts:list,reason:null};
};

export type SupportedRelation=Readonly<{
 guideId:string;relation:CareCandidateRelation;
 reason:'observed_target'|'contrast_only'|'no_observed_target';
 authority:'non_authoritative';reviewStatus:'pending';citationAllowed:false;
}>;

export const classifyModelObservationRelations=(
 facts:readonly StructuredObservation[],
 candidates:readonly SemanticCareCandidate[],
):readonly SupportedRelation[]=>{
 const observed=new Set(facts.filter(x=>x.polarity==='observed').map(x=>x.subject));
 const negated=new Set(facts.filter(x=>x.polarity==='negated').map(x=>x.subject));
 return candidates.map(candidate=>{
  const domains=sourceDomains[candidate.id]??[];
  const direct=domains.some(x=>observed.has(x)&&!negated.has(x));
  const contrast=!direct&&observed.size>0;
  return{
   guideId:candidate.id,
   relation:direct?'direct_support':contrast?'contrast_differential':'irrelevant',
   reason:direct?'observed_target':contrast?'contrast_only':'no_observed_target',
   authority:'non_authoritative',reviewStatus:'pending',citationAllowed:false,
  };
 });
};
