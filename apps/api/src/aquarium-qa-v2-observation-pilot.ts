/**
 * LOCAL M0 only. Reuses existing canonical Care summaries with a strict
 * split between semantic topic discovery, observed-user-fact extraction,
 * and candidate-to-observation relationship typing.
 *
 * Returns ONLY existing pending/non-authoritative summaries. No evidence
 * source IDs and no citation rights. High-risk guides excluded; no
 * Compatibility verdict can be produced here.
 */
import {canonicalAquariumRetrievalIndex} from '../../../src/modules/knowledge/retrieval/retrieval.index';
import {selectSemanticCareCandidates} from './aquarium-qa-v2-semantic-care-pilot';
import {extractModelObservedFacts,classifyModelObservationRelations} from './aquarium-qa-v2-observation-model';

export type PilotCareSnippet=Readonly<{
 id:string;knowledgeId:string;topic:string;text:string;
 actualSourceIds:readonly string[];reviewStatus:'pending';
}>;

export const discoverObservedSemanticCare=async(question:string):Promise<readonly PilotCareSnippet[]>=>{
 if(!question.trim()||question.length>800)return [];
 try{
  // Neither model sees the other's output. The observed facts are grounded
  // in the user's own question, not in speculative candidate source titles.
  const [selection,observed]=await Promise.all([
   selectSemanticCareCandidates(question),
   extractModelObservedFacts(question),
  ]);
  if(selection.status!=='applied'||observed.status!=='applied')return [];
  const direct=new Set(classifyModelObservationRelations(observed.facts,selection.guides)
   .filter(r=>r.relation==='direct_support'&&r.reviewStatus==='pending'&&!r.citationAllowed)
   .map(r=>r.guideId));
  return selection.guides.filter(g=>direct.has(g.id)).slice(0,2).flatMap(g=>{
   const unit=canonicalAquariumRetrievalIndex.find(u=>u.id==='care:'+g.id+':summary');
   const m=unit?.metadata;
   if(!unit||!m||m.corpus!=='care_guide_summary'||m.reviewStatus!=='pending'
    ||m.risk==='high'||m.sourceOrigin!=='canonical'
    ||m.executionStatus!=='not_applicable'||m.authorityUse!=='direct_answer')return [];
   return [{
    id:'P'+(selection.guides.indexOf(g)+1),
    knowledgeId:unit.id,topic:unit.title,text:unit.content.slice(0,620),
    actualSourceIds:[],reviewStatus:'pending' as const,
   }];
  });
 }catch{return [];}
};
