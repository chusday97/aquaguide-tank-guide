/** One G3 local retrieval entry backed by the EXISTING canonical index.
 * Dataset candidates, pending Care steps and compatibility verdicts NEVER
 * become answer facts. This is not a second species/Care knowledge store. */
import {searchCanonicalAquariumKnowledge} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {getKnowledgeSource} from '../src/modules/knowledge/knowledgeSources';
import {reviewedProfessionalIssueFacts} from '../src/data/reviewedProfessionalIssueFacts';
import {fieldDirectlyAnswersQuestion,buildReviewedSpeciesFactFromFacet,
 type VerifiedFieldAnswer} from './aqua-rag-m0-reviewed-species-fact-answer';
import {validateSource,type TypedSource} from './aqua-rag-m0-typed-authority';
import type {AquaQuestionIntent} from './aqua-rag-m0-question-intent';

export type AquaG3UnifiedReviewedFact=Readonly<{
 id:string;kind:'reviewed_species_field'|'reviewed_care_cause';
 statement:string;quote:string;source:TypedSource;
 provenance:'existing_canonical_reviewed_fact';
 physicalActionPermission:false;compatibilityVerdictPermission:false;
}>;

const singleFactIntent=(question:string):AquaQuestionIntent=>({
 task:'fact',subjectQuote:question.slice(0,100),
 target:question.slice(0,100),searchTerms:[question.slice(0,100)]
});
const eligibleReadOnly=(question:string)=>question.trim().length>=9
 &&!/(?:怎么处理|怎么办|治疗|诊断|用药|加药|下药|剂量|调温|调整|换水|加鱼(?!之间)|入鱼|混养|放鱼|捞鱼|隔离|拔电|断电|拆|修理|停泵|投放)/u.test(question);

const fieldNames=['environment','spaceAndGrowth','socialBehavior',
 'sexIdentification','reproduction'] as const;

export const retrieveAquaG3UnifiedReviewedFact=(
 question:string,historyUser:readonly string[]=[],
):AquaG3UnifiedReviewedFact|null=>{
 // Leave follow-up evidence comparison to the existing, USER-attributed
 // cross-turn Reviewer. A reviewed general fact cannot diagnose one tank.
 if(historyUser.length||!eligibleReadOnly(question))return null;
 const fields=fieldNames.filter(f=>fieldDirectlyAnswersQuestion(question,f));
 if(fields.length===1){
  const verified=buildReviewedSpeciesFactFromFacet(
   question,singleFactIntent(question),fields[0]);
  if(verified&&validateSource(verified.source))
   return {id:verified.sourceId,kind:'reviewed_species_field',
    statement:verified.claim,quote:verified.claim,source:verified.source,
    provenance:'existing_canonical_reviewed_fact',
    physicalActionPermission:false,compatibilityVerdictPermission:false};
 }
 // General husbandry facts are not species disease diagnoses, and Care
 // drafts are never eligible. Use exact existing reviewed atomic source.
 if(!/(?:是否|会不会|会否|原因|为什么|为何|可能)/u.test(question))return null;
 const matches=searchCanonicalAquariumKnowledge(question,{},12)
  .filter(x=>x.score>=30&&x.unit.id.startsWith('care:professional:')
   &&x.unit.metadata.reviewStatus==='reviewed'
   &&x.unit.metadata.authorityUse==='direct_answer');
 if(matches.length!==1)return null;
 const unit=matches[0].unit;
 const fact=reviewedProfessionalIssueFacts.find(f=>
  unit.id==='care:professional:'+f.id
  &&f.positiveEntailed&&f.falseAbsoluteRejected
  &&f.actionScope==='information_only_no_stocking_permission');
 if(!fact||fact.contentZh!==unit.content||!unit.metadata.evidenceSourceIds
  ?.includes(fact.sourceId))return null;
 const origin=getKnowledgeSource(fact.sourceId);
 if(origin?.reviewStatus!=='reviewed'||origin.url!==fact.sourceUrl
  ||!fact.originalQuote||!/^https:\/\//u.test(origin.url))return null;
 const source:TypedSource={
  id:unit.id,kind:'canonical',knowledgeId:unit.id,title:unit.title,
  url:origin.url,excerpt:unit.content,checked:true,
  registrySourceIds:[fact.sourceId],
  sourceLinks:[{sourceId:fact.sourceId,title:origin.title,url:origin.url}]
 };
 if(!validateSource(source))return null;
 return {id:unit.id,kind:'reviewed_care_cause',
  statement:fact.contentZh,quote:fact.originalQuote,
  source,provenance:'existing_canonical_reviewed_fact',
  physicalActionPermission:false,compatibilityVerdictPermission:false};
};
