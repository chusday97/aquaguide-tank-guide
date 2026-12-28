/** Reuse the existing Care professional atomic facts, not Draft care steps.
 * A publisher source may be independently reviewed for a CONDITIONAL FACT
 * while any physical treatment/separation continues to require distinct
 * operation-level authority. No articles are downloaded or re-excerpted.
 */
import {searchCanonicalAquariumKnowledge} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {reviewedProfessionalIssueFacts} from '../src/data/reviewedProfessionalIssueFacts';
import {validateSource,type TypedSource} from './aqua-rag-m0-typed-authority';
import {getKnowledgeSource} from '../src/modules/knowledge/knowledgeSources';
import type {AquaMultiReviewedEvidence,AquaMultiReviewedFact}
 from './aqua-g3-reviewed-multi-fact-retrieval';
import {classifyRestrictedActionScope} from './aqua-rag-m0-safety-intent';

const careQuestionReadOnly=(q:string)=>q.length>=10
 &&classifyRestrictedActionScope(q)==='none'
 &&!/(?:怎么办|怎么处理|如何操作|隔离|分缸|用药|下药|加药|换水|调节|调整|捞鱼|放鱼|新鱼入缸|加鱼|拆机|修理|断电|拔电)/u.test(q);
const hasUserCondition=(q:string)=>/(?:鱼|追|咬|攻击|争斗|打架|拥挤|空间|鱼缸|水族)/u.test(q);
export const retrieveAquaG3ReviewedCareMultiFacts=(
 currentUser:string,historyUser:readonly string[]=[],
):AquaMultiReviewedEvidence|null=>{
 if(!careQuestionReadOnly(currentUser))return null;
 const combined=[...historyUser.slice(-2),currentUser].join(' ');
 if(!hasUserCondition(combined))return null;
 const ranked=searchCanonicalAquariumKnowledge(combined,{},30);
 const candidates=ranked
  .filter(r=>r.unit.id.startsWith('care:professional:')
   &&r.unit.metadata.reviewStatus==='reviewed'
   &&r.unit.metadata.authorityUse==='direct_answer'
   &&r.unit.metadata.sourceOrigin==='canonical')
  .sort((a,b)=>b.score-a.score);
 if(candidates.length<2)return null;
 const facts:AquaMultiReviewedFact[]=[];
 const sources:TypedSource[]=[];
 for(const row of candidates){
  if(facts.length>=3)break;
  const unit=row.unit,record=reviewedProfessionalIssueFacts.find(
   x=>unit.id==='care:professional:'+x.id
    &&x.contentZh===unit.content
    &&x.positiveEntailed&&x.falseAbsoluteRejected
    &&unit.metadata.evidenceSourceIds?.length===1
    &&unit.metadata.evidenceSourceIds[0]===x.sourceId);
  if(!record)continue;
  const original=getKnowledgeSource(record.sourceId);
  if(original?.reviewStatus!=='reviewed'
   ||original.url!==record.sourceUrl
   ||!record.originalQuote)continue;
  const source:TypedSource={
   id:unit.id,kind:'canonical',knowledgeId:unit.id,
   title:unit.title,url:original.url!,excerpt:unit.content,checked:true,
   registrySourceIds:[record.sourceId],
   sourceLinks:[{sourceId:record.sourceId,title:original.title,url:original.url!}]
  };
  if(!validateSource(source))continue;
  facts.push({
   id:unit.id+'#care_relation',unitId:unit.id,
   speciesName:'general_aquarium',
   dimension:'professional_care_condition',
   statement:record.contentZh,source,
   provenance:'already_reviewed_professional_care_fact'
  });
  sources.push(source);
 }
 if(facts.length<2)return null;
 return{
  facts,sources,permission:'read_only_explanation_only',
  basis:'professional_care'
 };
};
