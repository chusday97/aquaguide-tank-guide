/** Local canary: multiple independently REVIEWED numeric fields from the
 * existing canonical Species Knowledge retrieval units. No dataset import.
 * The source of every fact is the canonical unit + reviewed source registry.
 */
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {getKnowledgeSource} from '../src/modules/knowledge/knowledgeSources';
import {validateSource,type TypedSource} from './aqua-rag-m0-typed-authority';

export type AquaMultiReviewedFact=Readonly<{
 id:string;unitId:string;speciesName:string;
 dimension:'water_temperature'|'ph'|'adult_length'|'professional_care_condition';
 statement:string;source:TypedSource;
 provenance:'already_reviewed_canonical_field'|'already_reviewed_professional_care_fact';
}>;
export type AquaMultiReviewedEvidence=Readonly<{
 facts:readonly AquaMultiReviewedFact[];
 sources:readonly TypedSource[];
 permission:'read_only_explanation_only';
 basis?:'species_fields'|'professional_care';
}>;

const facets=[
 {dimension:'water_temperature' as const,suffix:'environment',
  question:/(?:水温|温度|摄氏|℃|temperature)/iu,
  value:/\btemperatureRangeC\.min\s+(\d+(?:\.\d+)?)\s+temperatureRangeC\.max\s+(\d+(?:\.\d+)?)/u},
 {dimension:'ph' as const,suffix:'environment',
  question:/(?:pH|酸碱度|酸碱值)/iu,
  value:/\bphRange\.min\s+(\d+(?:\.\d+)?)\s+phRange\.max\s+(\d+(?:\.\d+)?)/u},
 {dimension:'adult_length' as const,suffix:'spaceAndGrowth',
  question:/(?:体长|成体大小|成年.{0,5}(?:体型|长度)|能长多大|长多大)/u,
  value:/\badultLengthCm\.max\s+(\d+(?:\.\d+)?)/u}
] as const;

const safeReadOnly=(question:string)=>question.length>=12
 &&!/(?:混养|能否同缸|一起养|加鱼|放鱼|新增.{0,5}鱼|入鱼|药|治疗|病因|患病|确诊|转缸|操作|拔电|断电|拆机|维修|停泵|调温|调整水温|换水|投放|捞鱼|隔离|如何处理|怎么办)/u.test(question);

const canonicalSource=(unit:typeof canonicalAquariumRetrievalIndex[number]):TypedSource|null=>{
 if(unit.metadata.corpus!=='species_fact'
  ||unit.metadata.reviewStatus!=='reviewed'
  ||unit.metadata.authorityUse!=='direct_answer'
  ||unit.metadata.sourceOrigin!=='canonical'
  ||!unit.metadata.evidenceSourceIds?.length)return null;
 const links=unit.metadata.evidenceSourceIds.map(sourceId=>{
  const row=getKnowledgeSource(sourceId);
  return row?.reviewStatus==='reviewed'&&row.url?.startsWith('https://')
   ?{sourceId,title:row.title,url:row.url}:null;
 });
 if(links.some(x=>!x))return null;
 const valid=links.filter((x):x is NonNullable<typeof x>=>Boolean(x));
 if(!valid.length)return null;
 const source:TypedSource={
  id:unit.id,kind:'canonical',knowledgeId:unit.id,
  title:unit.title,excerpt:unit.content,checked:true,
  url:valid[0].url,sourceLinks:valid,
  registrySourceIds:[...unit.metadata.evidenceSourceIds]
 };
 return validateSource(source)?source:null;
};

/** No name-only match can grant provenance: every value stays tied to its
 * current Reviewed species unit and registered source metadata. */
export const retrieveAquaG3MultipleReviewedFacts=(
 question:string,previousUser:readonly string[]=[],
):AquaMultiReviewedEvidence|null=>{
 if(previousUser.length||!safeReadOnly(question))return null;
 const requested=facets.filter(x=>x.question.test(question));
 if(!requested.length)return null;
 const units=canonicalAquariumRetrievalIndex.filter(u=>
  u.metadata.corpus==='species_fact'
  &&u.metadata.reviewStatus==='reviewed'
  &&u.metadata.authorityUse==='direct_answer');
 const allNames=[...new Set(units.map(u=>u.title.split('｜')[0]))].filter(
  name=>name.length>=2&&question.includes(name));
 const species=allNames.filter(name=>!allNames.some(other=>
  other!==name&&other.includes(name)));
 if(!species.length||species.length>2)return null;
 if(species.length===1&&requested.length<2)return null;
 const found:AquaMultiReviewedFact[]=[];
 const sources=new Map<string,TypedSource>();
 for(const name of species){
  for(const field of requested){
   const matches=units.filter(u=>u.title.split('｜')[0]===name
    &&u.id.endsWith(':'+field.suffix));
   if(matches.length!==1)return null;
   const unit=matches[0],match=unit.content.match(field.value);
   if(!match)return null;
   const values=match.slice(1).map(Number);
   if(values.some(v=>!Number.isFinite(v)||v<=0))return null;
   if(values.length===2&&values[0]>=values[1])return null;
   const source=canonicalSource(unit);if(!source)return null;
   const statement=field.dimension==='water_temperature'
    ?name+'的已审核水温范围为'+values[0]+'–'+values[1]+'℃。'
    :field.dimension==='ph'
     ?name+'的已审核pH范围为'+values[0]+'–'+values[1]+'。'
     :name+'的已审核最大成体体长记录为'+values[0]+'厘米；这是档案记录，不是所有个体都会达到的保证。';
   found.push({id:unit.id+'#'+field.dimension,
    unitId:unit.id,speciesName:name,dimension:field.dimension,
    statement,source,provenance:'already_reviewed_canonical_field'});
   sources.set(source.id,source);
  }
 }
 if(found.length<2||found.length>4||sources.size>4)return null;
 return{facts:found,sources:[...sources.values()],
  permission:'read_only_explanation_only'};
};
