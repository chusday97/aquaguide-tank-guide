/**
 * Dev-only adapter: V2 reviewed/verified SSE -> the EXISTING CareQaPanel contract.
 * Never imported by the public API router or production client.
 * No extra LLM calls or source authority changes.
 */
import {assistantAskOutputSchema,type AssistantAskOutput} from '../src/modules/assistant/assistant.schema';
import {classifyAquariumQaDomain,classifyAquariumQaRisk,extractAquariumSpeciesIds,searchCanonicalAquariumKnowledge} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {careTopicsData} from '../src/data/careTopicsData';
import {getKnowledgeSource} from '../src/modules/knowledge/knowledgeSources';
import type {AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';
import {CHECKED_GENERAL_FACTS} from './aqua-rag-m0-checked-general-facts';
import {authorizeLowRiskCareAction} from './aqua-rag-m0-low-risk-care-authority';
import {authorizeTemporaryNewFishLightComfort} from './aqua-rag-m0-new-fish-comfort-authority';
import {CONDITIONAL_ACTION_HOLD,CONDITIONAL_RECHECK,CONDITIONAL_STOP,isVerifiedReadOnlyStep} from './aqua-rag-m0-conditional-branches';

type SourcesEvent=Extract<AquaV2ShadowEvent,{type:'sources'}>;
type Source=SourcesEvent['sources'][number];
type FinalEvent=Extract<AquaV2ShadowEvent,{type:'result'}>;
type StageEvent=Extract<AquaV2ShadowEvent,{type:'stage'}>;
export type QaLegacyPreviewStage='knowledge'|'source_check'|'web_search'|'evidence_check'|'answer'|'claim_check'|'final_review';

const canonicalById=new Map(canonicalAquariumRetrievalIndex.map(unit=>[unit.id,unit]));
const unique=<T>(items:T[])=>[...new Set(items)];
const safeHttps=(value:string)=>{
 try{const url=new URL(value);return url.protocol==='https:'&&Boolean(url.hostname)&&!url.username&&!url.password;}
 catch{return false;}
};
const exactSet=(a:readonly string[],b:readonly string[])=>
 a.length===b.length&&new Set(a).size===new Set(b).size&&a.every(id=>b.includes(id));

export const mapV2StageToLegacyPreview=(stage:StageEvent['stage']):QaLegacyPreviewStage|null=>{
 switch(stage){
  case 'retrieving':return 'knowledge';
  case 'checking_sources':return 'source_check';
  case 'web_search':return 'web_search';
  case 'evidence_check':return 'evidence_check';
  case 'generating':return 'answer';
  case 'verifying_claims':return 'claim_check';
  case 'reviewing_response':return 'final_review';
  case 'completed':return null;
 }
};

// A source cannot become "reviewed" merely by claiming to be an S# source.
// Rebind every canonical candidate against the actual reviewed unit and source registry.
const auditedCanonical=(source:Source)=>{
 if(source.sourceOrigin!=='canonical'||source.reviewStatus!=='reviewed'
  ||source.citationAllowed===false||!source.knowledgeId||!/^S[1-9]\d*$/u.test(source.id))return null;
 const unit=canonicalById.get(source.knowledgeId);
 if(!unit||unit.metadata.reviewStatus!=='reviewed'||unit.metadata.authorityUse!=='direct_answer'
  ||unit.metadata.sourceOrigin!=='canonical'
  ||!unit.metadata.evidenceSourceIds?.length
  ||!exactSet(unit.metadata.evidenceSourceIds,source.sourceIds))return null;
 const links=unit.metadata.evidenceSourceIds
  .map(id=>getKnowledgeSource(id)).filter(x=>x&&x.reviewStatus==='reviewed'
    &&typeof x.url==='string'&&safeHttps(x.url));
 if(links.length===0)return null;
 return {knowledgeId:unit.id,links};
};

export const convertAquaV2FinalForCareQaPreview=(
 question:string,final:FinalEvent,sources:readonly Source[],
):AssistantAskOutput=>{
 const admitted=new Set(final.citedSourceIds);
 const factIds:string[]=[];
 const externalEvidenceIds:string[]=[];
 const links:AssistantAskOutput['sources']=[];
 const allowed=new Set<string>();
 for(const source of sources){
  if(!admitted.has(source.id)||!final.text.includes('['+source.id+']')
   ||source.citationAllowed===false||!/^S[1-9]\d*$/u.test(source.id))continue;
  if(source.sourceOrigin==='canonical'){
   const canonical=auditedCanonical(source);
   if(!canonical)continue;
   factIds.push(canonical.knowledgeId);
   for(const registry of canonical.links)links.push({
    id:registry.id,title:registry.title,publisher:registry.publisher,
    url:registry.url!,sourceOrigin:'canonical',tier:'reviewed',
   });
   allowed.add(source.id);
  }else if(source.sourceOrigin==='external_ephemeral'
   &&(source.sourceTier==='trusted'||source.sourceTier==='authoritative')
   &&source.sourceIds.length>0){
   const reliable=source.sourceLinks.filter(link=>source.sourceIds.includes(link.sourceId)
    &&safeHttps(link.url));
   if(!reliable.length)continue;
   for(const link of reliable){
    externalEvidenceIds.push(link.sourceId);
    links.push({id:link.sourceId,title:link.title,publisher:'外部核验来源',
     url:link.url,sourceOrigin:'external_ephemeral',tier:source.sourceTier});
   }
   allowed.add(source.id);
  }
 }
 // Never leave an [S] claim when its exact canonical provenance has failed rebinding.
 // Also remove non-citable B/P/C marker strings rather than laundering them as citations.
 const answer=final.text.replace(/\[(?:[SBCP])\d+\]/gu,full=>allowed.has(full.slice(1,-1))?full:'')
  .replace(/[ \t]{2,}/gu,' ').trim();
 const risk=classifyAquariumQaRisk(question,classifyAquariumQaDomain(question));
 const canonicalIds=unique(factIds),externalIds=unique(externalEvidenceIds);
 // Rebind every model-selected observation to an admitted original-source fact.
 // Branches are read-only; no LLM-proposed treatment/approval is accepted.
 const validatedBranches=(final.conditionalGuidance?.branches??[]).filter(branch=>{
  const fact=CHECKED_GENERAL_FACTS.find(row=>row.id===branch.id);
  return fact&&fact.observationWhen===branch.observation
   &&!fact.actionPermission&&!fact.expertSigned&&!fact.licenseReviewed
   &&branch.sourceIds.length===1&&branch.sourceIds[0]===fact.sourceId
   &&externalIds.includes(fact.sourceId)
   &&branch.steps.length===3
   &&branch.steps.filter(step=>step.kind==='read_only').length===2
   &&branch.steps.every(step=>isVerifiedReadOnlyStep(step)
    ||(step.kind==='hold'&&step.text===CONDITIONAL_ACTION_HOLD))
   &&branch.recheck===CONDITIONAL_RECHECK
   &&branch.stopOrEscalate===CONDITIONAL_STOP;
 });

 // The Shadow/LLM is allowed to supply only observational facts. ONLY the
 // independent, human-maintained product rule can ADD a narrowly-scoped
 // low-risk physical step, and only after the user confirms the observation.
 const admittedPhysicalActions:NonNullable<ReturnType<typeof authorizeLowRiskCareAction>>[]=[];
 const finalBranches=validatedBranches.map(branch=>{
  // Overall user intent may be 'medium' merely for asking about steps;
  // the independent rule grants only its own explicitly low-tier fragment.
  if(final.conditionalGuidance?.selected!==true)return branch;
  const fact=CHECKED_GENERAL_FACTS.find(f=>f.id===branch.id);
  if(!fact)return branch;
  // If a previously source-backed temporary light-comfort recommendation
  // was granted, do not simultaneously render the generic 'adjusting
  // lighting awaits approval' HOLD. Only the first, mild, observed branch
  // is eligible; breathing distress and skin abnormalities never inherit it.
  const comfort=branch.id==='public:oata:newfish-mild-hiding'
   &&externalIds.includes(fact.sourceId)
   ?authorizeTemporaryNewFishLightComfort(question,
    CHECKED_GENERAL_FACTS.filter(row=>row.sourceId===fact.sourceId))
   :null;
  if(comfort)return{...branch,steps:[
   ...branch.steps.filter(step=>step.kind==='read_only'),
   {kind:'approved_action' as const,text:comfort.text,
    authorityId:comfort.authorityId,sourceId:comfort.sourceId,riskTier:'low' as const},
   {kind:'hold' as const,text:'此处仅准入短时减少强光刺激；药物、长期照明方案、换水比例、关闭过滤及增氧和其他操作仍不能据此直接实施。'},
  ]};
  // High-risk symptom labels never authorize general physical maintenance.
  // The separately vetted brief new-fish light-comfort rule above can be
  // eligible if the CURRENT user-confirmed mild observation meets its scope.
  if(risk==='high')return branch;
  const action=authorizeLowRiskCareAction({
   fact,confirmed:true,question,admittedFactSourceIds:externalIds,
  });
  if(!action)return branch;
  admittedPhysicalActions.push(action);
  return{...branch,
   steps:[
    ...branch.steps.filter(step=>step.kind==='read_only'),
    {kind:'approved_action' as const,text:action.text,
     authorityId:action.id,sourceId:action.sourceId,riskTier:action.riskTier},
    {kind:'hold' as const,text:'仅上述低风险人工清理步骤获程序化条件准入；加药、调整设备、换水或其他未审核的实体操作仍不可直接执行。'},
   ],
   recheck:action.recheck,stopOrEscalate:action.stop,
  };
 });
 const additionalActionSources=admittedPhysicalActions.map(action=>({
  id:action.sourceId,title:action.sourceTitle,
  publisher:'Aquarium Co-Op（原文操作依据，非专家签核）',
  url:action.sourceUrl,sourceOrigin:'external_ephemeral' as const,
  tier:'trusted' as const,
 }));
 const mentionedSpeciesIds=extractAquariumSpeciesIds(question);
  // A retrieval hit alone is not a relevant guide. In particular, species
  // keywords must never turn a white-spot question into a breeding guide.
  // Use the existing published guide titles as the only navigation authority;
  // no candidate becomes a scientific source unless separately cited above.
  const genericTitlePairs=new Set(['鱼缸','鱼体','鱼只','小鱼','母鱼','鱼苗','水质','过滤','排查','观察','症状','情况','出现','异常','如何','什么','需要','处理','急救','紧急']);
  const titleAnchorScore=(title:string)=>{
    let score=0;
    for(let i=0;i<title.length-1;i++){
      const pair=title.slice(i,i+2);
      if(/^[\u3400-\u9fff]{2}$/u.test(pair)
        &&!genericTitlePairs.has(pair)&&question.includes(pair))score++;
    }
    return score;
  };
  const matchedCareGuideIds=careTopicsData
    .map(topic=>({id:topic.id,score:titleAnchorScore(topic.title)}))
    .filter(topic=>topic.score>0)
    .sort((left,right)=>right.score-left.score)
    .slice(0,2).map(topic=>topic.id);
 const suggestedActions:AssistantAskOutput['suggestedActions']=[];
 if(matchedCareGuideIds.length>0){
  suggestedActions.push({
   type:'open_care',
   label:'查看完整图文指南',
   careGuideId:matchedCareGuideIds[0],
  });
 }
 if(mentionedSpeciesIds.length>0){
  suggestedActions.push({
   type:'open_species',
   label:'查看物种图鉴详情',
   speciesId:mentionedSpeciesIds[0],
  });
 }
 if(/(?:打架|追咬|混养|欺负|攻击|合缸|领地|同缸|咬尾|咬鳍)/u.test(question)){
  suggestedActions.push({
   type:'open_compatibility',
   label:'去混养风险计算器',
  });
 }else{
  suggestedActions.push({
   type:'open_aquarium',
   label:'去我的鱼缸记录',
  });
 }
 const output:AssistantAskOutput={
  answer:answer||'本次没有生成完整回答，请重新提问。',
  answerMode:final.mode==='delegated'?'safe_guidance'
   :canonicalIds.length>0?'kb_answer'
   :externalIds.length>0?'evidence_answer':null,
  risk,
  requiresClarification:false,
  mentionedSpeciesIds,
  suggestedActions:suggestedActions.slice(0,3),
  // Source-backed, read-only observations remain useful even when severity
  // is high; physical actions still require the independent narrow rule.
  ...(validatedBranches.length?{conditionalGuidance:{
   prompt:final.conditionalGuidance?.selected?'根据已确认的现象逐步核对':'你实际观察到的是哪一种情况？',
   selected:final.conditionalGuidance?.selected===true,branches:finalBranches,
  }}:{}),
  // One visible reference link per original URL, even if source facts and
  // the low-risk action have distinct audit identifiers for the same page.
  sources:[...new Map([...links,...additionalActionSources].map(link=>[link.url,link])).values()],
  grounding:{canonicalUnitIds:canonicalIds,
   externalEvidenceIds:unique([...externalIds,...admittedPhysicalActions.map(a=>a.sourceId)])},
 };
 return assistantAskOutputSchema.parse(output);
};
