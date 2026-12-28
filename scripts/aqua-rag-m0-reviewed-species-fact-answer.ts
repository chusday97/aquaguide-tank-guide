/**
 * Atomic source fact projection for reviewed, field-scoped species facts.
 * The model selects the relevant source; only source-bound fields enter text.
 * This is not clinical causal inference, a freeform answer verifier, or
 * permission to adjust a user's tank.
 */
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {getKnowledgeSource} from '../src/modules/knowledge/knowledgeSources';
import type {TypedSource} from './aqua-rag-m0-typed-authority';
import type {AquaQuestionIntent} from './aqua-rag-m0-question-intent';
import type {OnePassDecision} from './aqua-rag-m0-onepass-question-answer';
import {findUnauthorizedOpenTaskActions} from './aqua-rag-m0-open-task-authority';
import {asksSpeciesReproductiveSigns} from './aqua-rag-m0-reproduction-facet-policy';
import {asksTemperatureEquipmentNeed} from './aqua-rag-m0-reviewed-temperature-equipment-decision';

export type VerifiedFieldAnswer={
 text:string;source:TypedSource;mode:'reviewed_species_field_fact_only';
 sourceId:string;claim:string;};
const safeNoAction=(text:string)=>findUnauthorizedOpenTaskActions(text).length===0
 &&!/(?:加鱼|加药|下药|换水|升温|降温|拔电|通电|拆机|调整水温|增加鱼)/u.test(text);const extractSummary=(content:string)=>{
 const part=content.match(/(?:^|\s)summary\s+(.+?)(?=\s+(?:points|confidence|maleTraits|femaleTraits|limitations|reliableFromLifeStage|mode|waterType|temperatureRangeC|hardnessDgh)\b|$)/su)?.[1]?.trim();
 return part&&part.length>=14&&part.length<=250?part:null;
};

// A reviewed field is not a reviewed answer to every question about the
// same species. The user's literal topic (not LLM-supplied search terms) must
// license the field. If a question has no supported atomic field, let the
export const fieldDirectlyAnswersQuestion=(question:string,field:string|undefined):boolean=>{ if(!field)return false;
 const topicScopes:ReadonlyArray<{pattern:RegExp;fields:readonly string[]}>= [
  {pattern:/(?:会吃|能吃|吃什么|吃啥|吃不吃|啃食|食性|摄食|觅食|饲料|食物|投喂|喂食|食谱|食量|吃水草|吃藻)/u,
   fields:['diet','feeding','nutrition']},
  {pattern:/(?:繁殖|产卵|产仔|抱卵|怀卵|生娃|生小鱼|繁育)/u,fields:['reproduction']},
  {pattern:/(?:公母|雌雄|性别|分辨公母|辨别性别|公鱼|母鱼)/u,fields:['sexIdentification']},
  {pattern:/(?:群居|群游|成群|群养|独居|社交|打架|性情|攻击性|温顺|领地)/u,fields:['socialBehavior']},
  {pattern:/(?:水温|温度|摄氏|℃|酸碱度|pH|硬度|水质要求)/iu,fields:['environment']},
  {pattern:/(?:体长|体型|长多大|能长多大|生长速度|成体大小|缸大小|鱼缸尺寸|空间需求)/u,
   fields:['spaceAndGrowth']},
  {pattern:/(?:混养|同缸|一起养|合养|可以和.+养)/u,fields:['compatibility']},
 ];
 const topics=topicScopes.filter(topic=>topic.pattern.test(question));
 // Equipment necessity is a husbandry TEMPERATURE facet when no powered
 // device installation/failure is requested. The alias only affects lookup,
 // not the approval of electrical operations or a new biology mechanism.
 if(asksTemperatureEquipmentNeed(question)
  &&!topics.some(t=>t.fields.includes('environment')))
  topics.push({pattern:/(?:加热棒|恒温设备)/u,fields:['environment']});
 return topics.length===1&&topics[0].fields.includes(field);
};
const projectReviewedSpeciesFact=(question:string,intent:AquaQuestionIntent,
 id:string,quote:string):VerifiedFieldAnswer|null=>{
 const unit=canonicalAquariumRetrievalIndex.find(u=>u.id===id);
 if(!unit||unit.metadata.corpus!=='species_fact'||unit.metadata.reviewStatus!=='reviewed'
   ||unit.metadata.authorityUse!=='direct_answer'
   ||!unit.content.includes(quote)||!unit.metadata.evidenceSourceIds?.length)return null;
 const name=unit.title.split('｜')[0];
 if(!name||!question.includes(name))return null;
 const field=unit.id.split(':').at(-1);
 if(!fieldDirectlyAnswersQuestion(question,field))return null;
 if(asksSpeciesReproductiveSigns(question)&&field!=='reproduction')return null;
 let fact:string|null=null;
 if(field==='environment'){
   const dimension=[intent.target,...intent.searchTerms].join(' ');
   if(/(?:温度|水温|摄氏|℃)/u.test(dimension)
    ||asksTemperatureEquipmentNeed(question)){
     const range=unit.content.match(/\btemperatureRangeC\.min\s+(\d+(?:\.\d+)?)\s+temperatureRangeC\.max\s+(\d+(?:\.\d+)?)/u);
     if(range&&quote.includes(range[0])){
       const low=Number(range[1]),high=Number(range[2]);
       if(Number.isFinite(low)&&Number.isFinite(high)&&low<high)
         fact=name+'的已审核物种档案记录水温范围为'+low+'–'+high+'℃。这是档案范围，不是对个别鱼缸安全性的保证。';
     }
   }
 }else{
   const summary=extractSummary(unit.content);
   if(summary&&quote.includes(summary)&&safeNoAction(summary))
     fact=name+'：'+summary;
 }
 if(!fact||!safeNoAction(fact))return null;
 const ids=unit.metadata.evidenceSourceIds;
 const links=ids.map(sourceId=>{
   const source=getKnowledgeSource(sourceId);
   return source?.reviewStatus==='reviewed'&&source.url
    ?{sourceId,title:source.title,url:source.url}:null;
 });
 if(links.some(link=>!link))return null;
 const validLinks=links.filter((link):link is NonNullable<typeof link>=>Boolean(link));
 if(!validLinks.length)return null;
 const source:TypedSource={
   id:unit.id,kind:'canonical',knowledgeId:unit.id,
   title:unit.title,url:validLinks[0].url,excerpt:unit.content,
   checked:true,registrySourceIds:ids,sourceLinks:validLinks,
 };
 return{sourceId:id,source,text:'结论：'+fact,
   mode:'reviewed_species_field_fact_only',claim:fact};
};

/** Model evidence proposals can assist, but are NOT required when a
 * unique, current reviewed fact has already passed exact question-facet
 * retrieval and source registry verification. No per-question canned reply.
 */
export const buildReviewedSpeciesFactFromScopedUnit=(
 question:string,intent:AquaQuestionIntent,unitId:string
):VerifiedFieldAnswer|null=>{
 if(intent.task!=='fact')return null;
 const unit=canonicalAquariumRetrievalIndex.find(u=>u.id===unitId);
 if(!unit||unit.metadata.corpus!=='species_fact')return null;
 // This quote is the canonical source's actual content, never model-written.
 return projectReviewedSpeciesFact(question,intent,unitId,unit.content);
};
export const buildReviewedSpeciesFactAnswer=(
 question:string,intent:AquaQuestionIntent,decision:OnePassDecision
):VerifiedFieldAnswer|null=>{
 if(intent.task!=='fact'||!decision.accepted||decision.draft?.task!=='fact'
   ||decision.admittedEvidence.length!==1)return null;
 const {id,quote}=decision.admittedEvidence[0];
 return projectReviewedSpeciesFact(question,intent,id,quote);
};

/** Route a fact question through the canonical field taxonomy when lexical
 * topic terms miss reviewed material. An LLM can pick a field label; only the
 * exact reviewed species-field unit and verified registry may supply claims.
 * Ambiguous species names or multiple matching units fail closed.
 */
export const buildReviewedSpeciesFactFromFacet=(
 question:string,intent:AquaQuestionIntent,
 field:'reproduction'|'socialBehavior'|'environment'|'sexIdentification'|'spaceAndGrowth'|'compatibility'|'general'
):VerifiedFieldAnswer|null=>{
 if(intent.task!=='fact'||field==='general'||field==='compatibility')return null;
 const units=canonicalAquariumRetrievalIndex.filter(u=>u.metadata.corpus==='species_fact');
 const named=[...new Set(units.map(u=>u.title.split('｜')[0]).filter(name=>name&&question.includes(name)))];
 const maximal=named.filter(name=>!named.some(other=>other!==name&&other.includes(name)));
 if(maximal.length!==1)return null;
 const matches=units.filter(u=>u.title.split('｜')[0]===maximal[0]
  &&u.id.split(':').at(-1)===field);
 if(matches.length!==1)return null;
 return projectReviewedSpeciesFact(question,intent,matches[0].id,matches[0].content);
};
