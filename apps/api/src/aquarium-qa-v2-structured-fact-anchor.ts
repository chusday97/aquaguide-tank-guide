/**
 * Deterministic, reviewed FIELD reader for exact species group-count facts.
 * This is not a model claim verifier and has no general medical authority.
 * It never infers missing numbers, and never reads pending Care summaries.
 */
import type {AquaV2EvidenceCandidate} from './aquarium-qa-v2-evidence-relevance';

export type ReviewedFieldAnchor={sourceId:string;text:string;minimum:number;knowledgeId:string};
export const deriveReviewedSpeciesGroupMinimum=(
 question:string,
 admitted:readonly AquaV2EvidenceCandidate[],
):ReviewedFieldAnchor|null=>{
 if(!/(?:至少|最少|最低|几条|多少条|几只|多少只|数量|群养|一起养|成群)/u.test(question))return null;
 for(const source of admitted){
  if(source.reviewStatus!=='reviewed'||!source.actualSourceIds?.length
    ||!/\bspecies:sp_\d+:socialBehavior$/u.test(source.knowledgeId))continue;
  // A candidate's self-reported reviewed flag and quoted minimum are not
  // enough to mint a factual S citation. Rebind to the CURRENT canonical row,
  // exactly as the reviewed reproduction-method anchor does below.
  const canonical=canonicalAquariumRetrievalIndex.find(x=>x.id===source.knowledgeId);
  const originalSources=canonical?.metadata.evidenceSourceIds??[];
  if(!canonical||canonical.metadata.corpus!=='species_fact'
    ||canonical.metadata.reviewStatus!=='reviewed'
    ||canonical.metadata.authorityUse!=='direct_answer'
    ||canonical.metadata.executionStatus==='review_required'
    ||canonical.title!==source.topic
    ||(canonical.content!==source.text&&canonical.content.slice(0,660)!==source.text)
    ||originalSources.length===0||originalSources.length!==source.actualSourceIds.length
    ||!source.actualSourceIds.every(id=>originalSources.includes(id)))continue;
  const speciesName=source.topic.split('｜')[0]?.trim();
  if(!speciesName||!question.includes(speciesName))continue;
  const quantity=/\bminimumGroupSize\s+(\d{1,2})\b/u.exec(source.text);
  if(!quantity)continue;
  const minimum=Number(quantity[1]);
  if(!Number.isInteger(minimum)||minimum<2||minimum>50)continue;
  // The exact minimum number exists in this human-reviewed field, and this
  // particular question asks about that same fish's group-count requirement.
  return {sourceId:source.id,knowledgeId:source.knowledgeId,minimum,
   text:'**已审核物种资料：**'+speciesName+'的群养字段记录的最低群体数为 **'+minimum+' 条** ['+source.id+']。'};
 }
 return null;
};

// A narrowly-scoped reviewed field anchor for a *reproduction method* query.
// This is not a fertility diagnosis, breeding trigger, egg-loss explanation,
// numeric care recommendation or a shortcut to certify a hybrid lineage.
import {canonicalAquariumRetrievalIndex} from '../../../src/modules/knowledge/retrieval/retrieval.index';

export type ReviewedReproductionMethodAnchor={sourceId:string;knowledgeId:string;text:string};
export const deriveReviewedSpeciesReproductionMethod=(
 question:string,
 admitted:readonly AquaV2EvidenceCandidate[],
):ReviewedReproductionMethodAnchor|null=>{
 const comparesMethod=/(?:胎生|卵胎生|卵生|散卵|产卵|直接生|生小鱼|生鱼苗|繁殖方式)/u.test(question)
  &&/(?:还是|或是|还是会|是.?直接|会直接|属于|是胎生|是卵胎生|是不是|繁殖方式|会先)/u.test(question);
 if(!comparesMethod||/(?:为什么|原因|不产|没产|没生|不生|怎么做|怎么办|怎么处理|多久|几天|几个月|需要什么|怎么繁殖)/u.test(question))return null;
 const candidates=admitted.filter(item=>item.reviewStatus==='reviewed'
  &&item.actualSourceIds?.length>0&&/^species:sp_\d+:reproduction$/u.test(item.knowledgeId));
 const exactSpecies=candidates.filter(item=>{
  const name=item.topic.split('｜')[0]?.trim();
  return Boolean(name&&question.includes(name));
 });
 // One fact answer must not silently omit another fish in a comparison.
 if(exactSpecies.length!==1)return null;
 const source=exactSpecies[0];
 const canonical=canonicalAquariumRetrievalIndex.find(x=>x.id===source.knowledgeId);
 if(!canonical||canonical.metadata.reviewStatus!=='reviewed'
  ||canonical.metadata.authorityUse!=='direct_answer'
  ||canonical.metadata.corpus!=='species_fact'
  ||canonical.metadata.evidenceSourceIds?.length===0
  ||canonical.title!==source.topic
  ||canonical.content.slice(0,660)!==source.text)return null;
 const mode=/\bmode\s+([a-z_]+)\b/u.exec(source.text)?.[1];
 const label=/\bplainLanguageLabel\s+([\s\S]*?)\s+summary\s+/u.exec(source.text)?.[1]?.trim();
 const summary=/\bsummary\s+([\s\S]*?)(?=\s+(?:fertilization|parentalCare|gestationOrIncubation|breedingBehavior|parentFryRisk|fryCare)\b|$)/u.exec(source.text)?.[1]?.trim();
 if(!mode||mode==='unknown'||!label||!summary||label.length>45||summary.length>210
  ||/未知|未确认|尚未|推测|没有足够|无法确定/u.test(label+' '+summary))return null;
 const name=source.topic.split('｜')[0]?.trim();
 const complete=summary.endsWith('。')?summary:summary+'。';
 return {sourceId:source.id,knowledgeId:source.knowledgeId,
  text:'**已审核的繁殖方式：**'+name+'属于'+label+'。'+complete+' ['+source.id+']'};
};

