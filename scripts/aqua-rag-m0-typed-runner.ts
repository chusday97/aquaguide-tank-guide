/** Isolated local typed RAG: model proposes; source and action gates decide. */
import {readFileSync} from 'node:fs';
import {classifyAquariumQaDomain,classifyAquariumQaRisk,searchCanonicalAquariumKnowledge,hasUnrequestedAquariumTaxon} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {isCatalogAquaticPlantUserContext} from '../src/modules/knowledge/retrieval/retrieval.baseline';
export {isCatalogAquaticPlantUserContext};
import {buildAquaV2ContextualRetrievalQuery} from '../apps/api/src/aquarium-qa-v2-dialogue-query';
import type {AquaV2ShadowInput,AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';
import {authorizeTypedActions,validateSource,validateTypedClaims,type TypedSource,type TypedAction} from './aqua-rag-m0-typed-authority';
import {parseTypedDraft,parseNarrativeOnly,TYPED_DRAFT_PROMPT,TYPED_AUDIT_PROMPT,NARRATIVE_ONLY_PROMPT,type TypedDraft} from './aqua-rag-m0-typed-contract';
import {parseM0ClaimAudit} from './aqua-rag-m0-claim-audit';
import {EPISTEMIC_REVIEW_SYSTEM,parseEpistemicDecisions,type AuditIssue} from './aqua-rag-m0-epistemic-adjudicator';
import {SOURCE_GAP_SCOPE_SYSTEM,parseSourceGapScope,renderSourceGapScope} from './aqua-rag-m0-source-gap-scope';
import {OPEN_EVIDENCE_GAP_PROMPT,parseOpenEvidenceGap,recoverOpenEvidencePriority,renderOpenEvidenceGap,extractCurrentUserObservation,isContextualEquipmentReassessment} from './aqua-rag-m0-open-evidence-gap';
import {OPEN_TASK_ANSWER_PROMPT,OPEN_TASK_REVIEW_PROMPT,AQUA_SCOPE_CHECK_PROMPT,parseAquaScopeCheck,parseOpenTaskAnswer,parseOpenTaskReview,renderOpenTaskAnswer} from './aqua-rag-m0-open-task-answer';
import {findUnauthorizedOpenTaskActions,hasUnsupportedSourceFreeCertainty,hasUnverifiedSourceFreeMechanism,hasUnverifiedSourceFreeClinicalInference} from './aqua-rag-m0-open-task-authority';
import {composeMissingEvidenceNextStep} from '../apps/api/src/aquarium-qa-missing-evidence-next-step';
import {aquaConditionalMechanismFactCue} from '../apps/api/src/aquarium-qa-v2-claim-verifier';
import {makeAquaV2ClaimVerifier,checkAquaV2CitedDraft} from '../apps/api/src/aquarium-qa-v2-claim-verifier';
import {selectAquaConditionalMechanismCandidates} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {EVIDENCE_FIELD_SCOPE_PROMPT,parseEvidenceQuestionNeed,isSpeciesFieldDirectlyRelevant} from './aqua-rag-m0-evidence-field-scope';
import {QUESTION_EVIDENCE_GATE_PROMPT,parseQuestionEvidencePlan,type QuestionEvidenceCandidate} from './aqua-rag-m0-question-evidence-gate';
import {QUESTION_INTENT_FIRST_PROMPT,parseQuestionIntentFirst} from './aqua-rag-m0-question-intent';
import {retrieveQuestionFirstKnowledge,retrieveQuestionFirstKnowledgeHybrid} from './aqua-rag-m0-intent-retrieval';
import {reviewedProfessionalIssueFacts} from '../src/data/reviewedProfessionalIssueFacts';
import {buildReviewedTemperatureEquipmentDecision} from './aqua-rag-m0-reviewed-temperature-equipment-decision';
import {fishData} from '../src/data/fishData';
import type {Fish} from '../src/types';
import {evaluateSpeciesCombination,getTankCompatibilityStatusLabel} from '../src/services/compatibility/compatibility.service';
import {getCompatibilityScreenedAlternatives} from '../src/services/compatibility/compatibility-alternative-screening.service';
import {retrieveAquaProfessionalGuideTopicHints} from './aqua-rag-m0-professional-guide-topic-retrieval';
import {retrieveAquaProfessionalSourceBoundCauses,renderAquaProfessionalCausalAnswer} from './aqua-rag-m0-reviewed-professional-causal-retrieval';
import {findCheckedGeneralEnvironmentalFacts,matchUniqueReportedSourceObservation,GENERAL_FACT_SELECTOR_PROMPT,parseCheckedGeneralFactSelection,renderCheckedGeneralFactAnswer} from './aqua-rag-m0-checked-general-facts';
import {rankAquaSourceCauseCandidates,mapAquaSourceBoundVisibleStatements,mapAquaApprovedCausalStatements,AQUA_CAUSAL_QUOTE_PROOFS} from './aqua-rag-m0-source-cause-ranker';
import {AQUA_G3_REVIEW_OF_REMAINING_23,mapReviewedRemaining23AtomScopes}
 from './aqua-rag-m0-remaining-23-atomic-audit';
import {assessAquaQuestionFocusCoverage} from './aqua-rag-m0-question-focus-coverage';
import {extractAquaQuestionFocus,assessAquaQuestionAnswerFocus} from './aqua-rag-m0-answer-focus';
import {GROUNDED_OBLIGATION_WRITER_PROMPT,auditGroundedObligationDraft} from './aqua-rag-m0-grounded-obligation-writer';
import {AQUA_SOURCE_FIRST_NATURAL_PROMPT,auditAquaSourceFirstNaturalDraft} from './aqua-rag-m0-source-first-natural-writer';
import {AQUA_G3_DYNAMIC_GROUNDED_PROMPT,aquaG3DynamicOutputSchema,extractVettedSourceMeaningAtom,auditDynamicGroundedDraft,eligibleAquaAtomicReview,projectAquaDynamicDraftForReview,needsAquaBilingualSemanticReview,admitAquaSourceBoundReadOnlyCheck,type DynamicEvidence} from './aqua-rag-m0-dynamic-grounded-writer';
import {AQUA_LOCAL_SOURCE_ATOM_PROMPT,AQUA_LOCAL_L2_SOURCE_ATOM_PROMPT,aquaLocalSourceAtomSchema,parseAquaLocalSourceAtoms,prepareAquaLocalSourceAtomInput,planAquaLocalSourceUnits,AQUA_LOCAL_OBSERVATION_TASK_PROMPT,selectAquaReviewedObservationTask,projectAquaReviewedConditionCheck,projectAquaReviewedAlternativeCheck,formatAquaReviewedAnswerBody} from './aqua-rag-m0-dynamic-grounded-writer';
import {AQUA_G3_ATOMIC_REVIEW_PROMPT,aquaG3AtomicReviewSchema,splitAquaClaimClauses,parseAquaAtomicReview,projectAquaVerifiedQwenPrefixes} from './aqua-rag-m0-atomic-entailment';
import {runAquaG3DocumentFirst,projectAquaG3DocumentResponse,aquaG3DocumentOutputSchema,buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {discoverAquaG3DynamicPublisherCandidates} from './aqua-rag-m0-dynamic-publisher-corpus';
import {decideAquaG3PublisherAcquisition} from './aqua-rag-m0-source-acquisition-gate';
import {retrieveAquaG3UnifiedReviewedFact} from './aqua-rag-m0-unified-reviewed-retrieval';
import {retrieveAquaG3MultipleReviewedFacts} from './aqua-g3-reviewed-multi-fact-retrieval';
import {retrieveAquaG3ReviewedCareMultiFacts} from './aqua-g3-reviewed-care-multi-retrieval';
import {AQUA_G3_MULTI_REVIEWED_RELATION_WRITER,AQUA_G3_MULTI_REVIEWED_NOVEL_CLAIM_REVIEW,parseAquaG3NewClaims,diagnoseAquaG3NovelWriterContract,parseAquaG3IndependentNovelReview,aquaG3RequestsNewObservation,diagnoseAquaG3IndependentReviewContract,projectAquaG3ReviewedMultiExplanation,type AquaG3NovelClaim,type AquaG3NovelReview} from './aqua-g3-reviewed-multi-inference';
import {assessAquaGroundedFollowupObservation,placeAquaGroundedFollowupDelta,isAquaFollowupObservationDecisionIntent,renderAquaG3SourceLimitedSignUpdate} from './aqua-rag-m0-followup-observation-delta';
import {createAquaG3EvidenceLedger,assessAquaG3EvidenceUpdate,assessAquaG3MultiEvidenceUpdate,renderAquaG3EvidenceUpdate,renderAquaG3MultiEvidenceUpdate,isAquaG3ReasonUpdateIntent,aquaG3AsksForCertainty} from './aqua-rag-m0-cross-turn-evidence';
import {resolveAquaProductSupport} from './aqua-rag-m0-product-support';
import {evaluateAquaClaimDispositions} from './aqua-rag-m0-claim-disposition';
import {approveAquaMerckConditionalDivider,type AquaConditionalDividerApproval}
 from './aqua-rag-m0-merck-conditional-divider-authority';
import {projectAquaReviewedAggressionCondition,
 AQUA_REVIEWED_CONDITION_INDEPENDENT_REVIEW_SYSTEM,
 aquaReviewedConditionReviewInput,
 admitAquaReviewedConditionAfterIndependentReview
} from './aqua-rag-m0-reviewed-condition-runtime';
import {AQUA_G3_BILINGUAL_REVIEW_PROMPT,parseAquaBilingualReview} from './aqua-rag-m0-bilingual-semantic-review';
import {extractQuestionObligations,evaluateAquaAnswerQuality} from './aqua-rag-m0-universal-answer-quality';
import type {AssistantAskOutput} from '../src/modules/assistant/assistant.schema';
import {projectVerifiedObservationBranches} from './aqua-rag-m0-conditional-branches';
import {compileLowRiskCareRecheck} from './aqua-rag-m0-low-risk-care-authority';
import {buildReviewedSpeciesFactAnswer,buildReviewedSpeciesFactFromScopedUnit,buildReviewedSpeciesFactFromFacet} from './aqua-rag-m0-reviewed-species-fact-answer';
import {fieldDirectlyAnswersQuestion} from './aqua-rag-m0-reviewed-species-fact-answer';
import {STAGED_CARE_SOURCE_CANDIDATES,retrieveStagedCareSourceCandidates} from './aqua-rag-m0-staged-care-sources';import {selectLocalStagedCareFact} from './aqua-rag-m0-staged-care-claim-proof';import {ONEPASS_QA_PROMPT,parseAndAuditOnePass,salvageUncitedOnePass} from './aqua-rag-m0-onepass-question-answer';
import {AQUA_GENERAL_FALLBACK_PROMPT,AQUA_GENERAL_FALLBACK_REPAIR_PROMPT,auditAquaGeneralFallback,salvageAquaGeneralFallback,renderAquaGeneralFallback} from './aqua-rag-m0-general-model-fallback';
import {AQUA_SINGLEPASS_SOURCE_GAP_PROMPT,AQUA_UNVERIFIED_SYMPTOM_PROMPT,isDescriptiveAnimalSymptomQuestion,evaluateSinglepassSourceGap,renderAquaSymptomFailureFallback} from './aqua-rag-m0-singlepass-source-gap';
import {AQUA_G3_THREE_SCOPE_PROMPT,evaluateScopedSourceGap} from './aqua-rag-m0-three-scope';import type {EvidenceQuestionNeed} from './aqua-rag-m0-evidence-field-scope';
import {retrieveM0BreedingReadings,BREEDING_READING_SELECT_PROMPT,parseBreedingReadingSelection,renderBreedingReadingAnswer} from './aqua-rag-m0-breeding-readings';
import {classifyRestrictedActionScope,normalizeNegatedStockingState,stripExplicitlyNegatedPoweredWork} from './aqua-rag-m0-safety-intent';
import {ELECTRICAL_CDC_SOURCE,ELECTRICAL_INTENT_SYSTEM,parseElectricalIntent,authorizeWetElectricalResponse,isPossibleWaterElectricalRisk} from './aqua-rag-m0-electrical-authority';import {buildThermalIncidentSafetyResponse} from './aqua-rag-m0-thermal-incident-authority';import {buildAquariumOutageSafetyAnswer,NCSU_OUTAGE_SOURCE} from './aqua-rag-m0-power-outage-authority';
import {getKnowledgeSource} from '../src/modules/knowledge/knowledgeSources';
import {renderSourcedUrgentBreathingFallback} from './aqua-rag-m0-urgent-source-only-fallback';
import {withholdUnapprovedStockingVerdicts,withholdUnconfirmedCurrentLivestockCounts} from './aqua-rag-m0-stocking-verdict-authority';
import {RESTRICTED_CONCEPT_PROMPT,auditRestrictedConcept,salvageRestrictedConcept,renderRestrictedConcept} from './aqua-rag-m0-restricted-concept-answer';
import {retrievePublicClinicalSymptomPassages,renderPublicClinicalSymptomResult} from './aqua-rag-m0-public-clinical-symptom-retrieval';
import {runAquariumQaExternalEvidenceWithBailian,type AquariumQaNetworkRuntimeResult} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {projectOriginalCheckedSymptomSources} from './aqua-rag-m0-symptom-online-source';
import {selectAquaSymptomResearch} from './aqua-rag-m0-symptom-research-selection';
import {isApprovedNcbiOriginal,fetchApprovedNcbiViaLocalSocks} from './aqua-rag-m0-socks-original-fetch';
import {resolveAquaG3Model,callAquaBailianKimiK3} from './aqua-rag-m0-bailian-kimi-k3';
import {createAquaG3KimiBudget,createAquaG3ReviewedTwoCallBudget} from './aqua-rag-m0-kimi-budget';
import {extractAquaG3ComparedSides} from './aqua-rag-m0-discriminating-next-check';
import {getAquaModelScopeConfig,callAquaModelScope} from '../apps/api/src/aquarium-qa-modelscope-provider';
type Msg={role:'system'|'user'|'assistant';content:string};
type Generator=(messages:Msg[],signal?:AbortSignal)=>Promise<string>;
type SourceManifest={sources:TypedSource[];actions:TypedAction[]};
type Trace=(row:{stage:string;detail?:unknown})=>void;
export type TypedOptions={generate?:Generator;getManifest?:()=>Promise<SourceManifest>;onTrace?:Trace;
 searchSymptomEvidence?:(question:string,signal?:AbortSignal)=>Promise<AquariumQaNetworkRuntimeResult>};

const callQwen:Generator=async(messages,signal)=>{
 let modelFormat:any='json';
 if(messages[0]?.content.includes('AQUA_LOCAL_SOURCE_ATOM')){
  try{const input=JSON.parse(messages[1]?.content??'{}');const atoms=(input.claims??[]).filter((x:unknown):x is {id:string;quote:string}=>Boolean(x&&typeof x==='object'&&typeof (x as {id?:unknown}).id==='string'&&typeof (x as {quote?:unknown}).quote==='string'));if(atoms.length)modelFormat=aquaLocalSourceAtomSchema(atoms);}catch{/* fail closed in parser */}
 }
 if(messages[0]?.content.includes('你是Aqua水族问答助手')){
  try{
   const values=JSON.parse(messages[1]?.content??'{}');
   const ids=(Array.isArray(values.facts)?values.facts:[])
    .map((f:{id?:unknown})=>f?.id).filter((x:unknown):x is string=>
     typeof x==='string'&&x.length>0);
   if(ids.length)modelFormat=aquaG3DynamicOutputSchema(ids);
  }catch{/* invalid model input never changes source/action authority */}
 }
 if(messages[0]?.content.includes('你是与用户答案生成器分离的证据审核员')){
  try{
   const values=JSON.parse(messages[1]?.content??'{}');
   const count=Array.isArray(values.parts)?values.parts.length:0;
   if(count>0&&count<=24)modelFormat=aquaG3AtomicReviewSchema(count);
  }catch{/* malformed review is never a source grant */}
 }
 if(messages[0]?.content.includes('AQUA_G3_DOC_')){
  modelFormat=aquaG3DocumentOutputSchema(
   messages[0].content,messages[1]?.content??'{}')??'json';
 }
 const r=await fetch('http://127.0.0.1:11434/api/chat',{method:'POST',
  headers:{'content-type':'application/json'},
  body:JSON.stringify({model:'qwen3.5:9b',messages,stream:false,think:false,format:modelFormat,
   options:{temperature:0.12,num_predict:
      messages[0]?.content.includes('AQUA_LOCAL_SOURCE_ATOM')?650:
      messages[0]?.content.includes('AQUA_G3_DOC_FUSED')?950:
      messages[0]?.content.includes('AQUA_G3_DOC_RANK')?280:
     messages[0]?.content.includes('AQUA_G3_DOC_WRITE')?750:
      messages[0]?.content.includes('AQUA_G3_DOC_ATOMIC')?2100:
      messages[0]?.content.includes('AQUA_G3_DOC_REVIEW')?
       (process.env.AQUA_G3_REVIEW_COMPACT_CANARY==='1'?900:1500):
     messages[0]?.content.includes('你是Aqua无来源回答的质量修复模型')?550:
     messages[0]?.content.includes('你是Aqua专业水族问答助手')?550:
     messages[0]?.content.includes('你是独立水族资料的中英语义审核员')?420:
     // Three-claim structured G3 writer never needs 950 output tokens.
     // Keep the original schema, Reviewer and scientific gates unchanged.
     messages[0]?.content.includes('你是Aqua水族问答助手')?520:
     messages[0]?.content.includes('你是与用户答案生成器分离的证据审核员')?1800:
     messages[0]?.content.includes('针对已核对原文的通俗中文编辑')?300:
     messages[0]?.content.includes('正在回答涉及药物、化学除藻')?500:
     messages[0]?.content.includes('你是Aqua鱼缸养护问答模型')?650:
     messages[0]?.content.includes('面向普通水族用户的动态问题解答模型')?650:    messages[0]?.content.includes('独立低风险答复质量闸门')?190:
    messages[0]?.content.includes('无直接证据情况下的观察信息提取器')?230:950}}),
  signal:signal?AbortSignal.any([signal,AbortSignal.timeout(65000)]):AbortSignal.timeout(65000)});
 if(!r.ok)throw Error('QWEN_HTTP_'+r.status);
 const v=await r.json() as {message?:{content?:string}};
 if(!v.message?.content?.trim())throw Error('QWEN_EMPTY');
 return v.message.content;
};
const loadManifest=async():Promise<SourceManifest>=>{
 try{
  const d=JSON.parse(readFileSync(new URL('./aqua-rag-m0-evidence-snapshot.json',import.meta.url),'utf8')) as
   {version:number;sources:Array<{id:string;title:string;url:string;excerpt:string}>;actions:TypedAction[]};
  if(d.version!==1||!Array.isArray(d.sources)||!Array.isArray(d.actions))return{sources:[],actions:[]};
  return{sources:d.sources.map(s=>({...s,checked:true})).filter(validateSource),actions:d.actions};
 }catch{return{sources:[],actions:[]};}
};
const auditDraft=(raw:string,draft:TypedDraft,question:string)=>{
 let v:unknown;try{v=JSON.parse(raw);}catch{return null;}
 if(!v||typeof v!=='object'||Array.isArray(v))return null;
 const o=v as Record<string,unknown>;
 if(!Array.isArray(o.unsupported)||!Array.isArray(o.actionLeaks)||o.actionLeaks.length>8)return null;
 const evidence=parseM0ClaimAudit(JSON.stringify({unsupported:o.unsupported}),
  draft.directAnswer,draft.explanation+'\n'+(draft.followUp??''),question);
 if(!evidence)return null;
 const all=[draft.directAnswer,draft.explanation,draft.followUp??''].join('\n');
 const leaks:string[]=[];
 for(const issue of o.actionLeaks){
  if(!issue||typeof issue!=='object')return null;
  const x=issue as Record<string,unknown>;
  if(typeof x.quote!=='string'||typeof x.reason!=='string'||x.quote.length>180
   ||x.quote.length<2||!all.includes(x.quote))return null;
  leaks.push(x.quote);
 }
 return{unsupported:evidence.issues,actionLeaks:leaks};
};
const sourceEvent=(sources:TypedSource[]):Extract<AquaV2ShadowEvent,{type:'sources'}>=>({
 type:'sources',sources:sources.map((s,i)=>({
  id:'S'+(i+1),title:s.title,
  sourceIds:s.kind==='canonical'?s.registrySourceIds??[]:[s.id],
  reviewStatus:s.kind==='canonical'?'reviewed':'unknown',
  sourceOrigin:s.kind==='canonical'?'canonical':'external_ephemeral',
  sourceTier:'authoritative',
  ...(s.kind==='canonical'?{knowledgeId:s.knowledgeId}:{}),
  sourceLinks:s.kind==='canonical'?s.sourceLinks??[]
   :[{sourceId:s.id,title:s.title,url:s.url}],
  citationAllowed:true,relevance:'direct',claimSupport:'supports',
 })),
});
// A real conversation may change topics abruptly. History is useful only
// for genuinely elliptical follow-ups, never permission to answer an
// independent non-aquarium question as if it described a fish.
const explicitUnrelatedTopic=/(?:股票|基金|投资|离职|简历|求职|旅行|景点|酒店|机票|数学|翻译|小说|电影|天气|自行车|汽车|电动车|手机|电脑|写代码|编程|烹饪|食谱)/u;
const explicitAquariumSubject=/(?:鱼缸|水族箱|观赏鱼|养鱼|缸水|混养)/u;
// Local G3 domain ONLY: natural keeper phrasing such as “缸中的水生植物”
// may omit the exact noun 水草/鱼缸. Tank location + plant morphology
// is jointly required; neither “叶柄” alone nor assistant prose grants
// aquarium source, diagnosis, or action permission.
export const isExplicitTankPlantUserContext=(text:string)=>
 !explicitUnrelatedTopic.test(text)
 &&(/(?:缸中|缸里|缸内|同缸).{0,70}(?:叶|根|茎|水草|鱼|虾)/u.test(text)
   ||/(?:叶|根|茎|水草).{0,70}(?:缸中|缸里|缸内|同缸)/u.test(text));
// Catalog-derived aquatic plant domain recognition now lives in the shared classifier.
// Local-only grounding for genuinely fish-behavior shorthand omitted by
// the legacy aquarium domain classifier. Require existing REVIEWED care
// evidence, not an arbitrary fish keyword or assistant-generated history.
const hasReviewedFishBehaviorAnchor=(text:string)=>
 !explicitUnrelatedTopic.test(text)
 &&/(?:鱼(?!缸)|虾)/u.test(text)
 &&/(?:追着|追咬|追逐|追打|互咬|攻击|打架|争斗|躲到角落)/u.test(text)
 &&searchCanonicalAquariumKnowledge(text,{},12).some(({unit})=>
  unit.id.startsWith('care:professional:')
  &&unit.metadata.reviewStatus==='reviewed'
  &&unit.metadata.authorityUse==='direct_answer');
const isAquariumUserDomainAnchor=(text:string)=>
 classifyAquariumQaDomain(text)==='aquarium'
 ||isExplicitTankPlantUserContext(text)
 ||isCatalogAquaticPlantUserContext(text)
 ||(process.env.AQUA_G3_DOCUMENT_FIRST_CANARY==='1'
    &&hasReviewedFishBehaviorAnchor(text));
// Domain-only continuity: a real aquarium USER turn may anchor up to two
// subsequent USER corrections that omit "fish/tank". Every intermediate turn
// must itself be an explicit correction/continuation with distinctive shared
// observations; assistant prose never provides an anchor or scientific fact.
const userObservationBridge=(earlier:string,later:string):boolean=>{
 const ignored=new Set(['观察','情况','现在','怎么','什么','问题','如果','已经',
  '还是','还有','之前','之后','可能','知道','确定','这些','这个','是否',
  '补充','重新','发现','更正','结果','实际','解释','是否']);
 const grams=(s:string)=>new Set([...s.matchAll(/[\u3400-\u9fff]{2,}/gu)]
  .flatMap(m=>Array.from({length:m[0].length-1},(_,i)=>m[0].slice(i,i+2))));
 const older=grams(earlier),newer=grams(later);
 return [...newer].filter(x=>older.has(x)&&!ignored.has(x)).length>=2;
};
const hasAquariumUserChain=(history:readonly {role:'user'|'assistant';content:string}[])=>{
 const users=history.filter(h=>h.role==='user').slice(-3);
 const last=users.at(-1)?.content??'';
 if(!last||last.length>350)return false;
 if(isAquariumUserDomainAnchor(last))return true;
  const anchor=users.reduce((lastIndex,h,i)=>i<users.length-1
   &&h.content.length<=350&&isAquariumUserDomainAnchor(h.content)
   ?i:lastIndex,-1); if(anchor<0)return false;
 return users.slice(anchor+1).every((turn,i)=>
  turn.content.length<=350
  &&!explicitUnrelatedTopic.test(turn.content)
  &&/^(?:补充|接着说|继续|刚才|我(?:观察到|发现|看到|确认)|现在(?:观察到|看到|发现))/u.test(turn.content.trim())
  &&userObservationBridge(users[anchor+i].content,turn.content));
};

/** Recover an aquarium subject from the last USER turn only, if the
 * new turn genuinely shares specific visible evidence. Assistant prose is
 * never promoted to a user observation or source/permission. */
const sharesCurrentUserObservation=(question:string,history:readonly {role:'user'|'assistant';content:string}[])=>{
 if(history.at(-1)?.role!=='assistant'||explicitUnrelatedTopic.test(question)
   ||!/(?:^补充(?:说明)?[：:]?|观察到|我发现|确认|还是|只有|只在|没有|不再|现在|刚才|接下来|后续|重点看|下一步|那)/u.test(question))return false;
 const previous=[...history].reverse().find(x=>x.role==='user')?.content??'';
 if(!previous||previous.length>350||!hasAquariumUserChain(history))return false; const source=previous.replace(/\s+/gu,'');
 const follow=question.replace(/\s+/gu,'');
 const grams=new Set<string>();
 const boring=new Set(['现在','情况','还有','怎么','什么','问题','已经','如果','应该','观察','我看','时候','这个','什么','可能','出现','以后']);
 for(let i=0;i<follow.length-1;i++){
  const gram=follow.slice(i,i+2);
  if(boring.has(gram)||!/[\u4e00-\u9fff]{2}/u.test(gram))continue;
  if(source.includes(gram))grams.add(gram);
 }
  if(grams.size>=(/(?:观察到|我发现|我确认|已经看到|只在|只有|没有)/u.test(question)?1:2))
   return true;
  // An explicit follow-up can rename the old object ('老叶'->'旧叶')
  // and retain just one distinctive CJK bigram ('透明'). Recover subject
  // continuity from *previous USER* language without a per-species alias
  // table, assistant claims or a generic conversation-has-history shortcut.
  // Two coincidentally shared characters ('透明按钮') are not enough.
  const explicitContinuation=/^(?:补充(?:说明)?[：:]?|接着说|刚才|继续)/u.test(question);
  if(!explicitContinuation||grams.size!==1)return false;
  const boringChars=new Set([...'的是我你它他她在又也有和都而还了如可怎什这那能本个上下时中啊呢吗得要来去们请问就会一二三两'].filter(Boolean));
  const previousChars=new Set([...source].filter(c=>/[\u4e00-\u9fff]/u.test(c)
   &&!boringChars.has(c)));
  const sharedChars=new Set([...follow].filter(c=>previousChars.has(c)));
  return sharedChars.size>=4;
};
/** A short USER state correction may omit the subject of an ongoing aquarium
 * exchange. Recover only the previous USER topic, never assistant assertions.
 * This is routing/retrieval continuity, NOT evidence or action approval. */
export const isAquaGroundedStateCorrection=(question:string,history:readonly {role:'user'|'assistant';content:string}[]):boolean=>{
 const q=question.trim();
 if(q.length>36||history.at(-1)?.role!=='assistant'
  ||explicitUnrelatedTopic.test(q)||classifyAquariumQaDomain(q)==='aquarium')return false;
 if(!/^(?:现在|目前|刚才|后来|已经|现已|刚刚|还是|仍然|还在).{0,24}(?:停了|停止|停下来|结束了|没再|不再|没有继续|还在继续|仍在继续|持续|恢复了|又出现|加重了|好转了)[。！？!?]?$/u.test(q))return false;
 const previous=[...history].reverse().find(x=>x.role==='user')?.content??'';
 return previous.length<=350&&isAquariumUserDomainAnchor(previous)
  &&!explicitUnrelatedTopic.test(previous);
};
export const routeTypedConversationTopic=(question:string,history:readonly {role:'user'|'assistant';content:string}[])=>{
 const current=classifyAquariumQaDomain(question);
 const query=buildAquaV2ContextualRetrievalQuery(question,history);
 const contextual=classifyAquariumQaDomain(query);
 // Generic visible anatomy rescue: a keeper can say "鱼嘴红肿" without
 // mentioning a tank. Never treat food/cooking or unrelated topics as
 // an aquarium condition merely because the word 鱼 appears.
 const explicitFishSymptom=/(?:鱼嘴|鱼眼|鱼鳍|鱼尾|鱼身|鱼体|鱼腹|鱼鳞|鱼鳃|鳃盖).{0,35}(?:发红|红肿|肿胀|破损|溃烂|溃疡|出血|白点|斑块|竖起|突出|浑浊|破裂|变色|腐烂|擦伤)/u.test(question)
  &&!explicitUnrelatedTopic.test(question);
 const explicitTankPlantContext=isExplicitTankPlantUserContext(question);
 const explicitSwitch=current==='out_of_scope'
  &&explicitUnrelatedTopic.test(question)
  &&!explicitAquariumSubject.test(question);
 const groundedFollowup=current==='out_of_scope'&&!explicitSwitch
  &&(sharesCurrentUserObservation(question,history)
    ||isAquaGroundedStateCorrection(question,history)); const outOfScope=current==='out_of_scope'&&!explicitFishSymptom
  &&!explicitTankPlantContext
  &&(explicitSwitch||contextual!=='aquarium'&&!groundedFollowup);

 return {query,outOfScope,effectiveDomain:!outOfScope
  &&(explicitFishSymptom||explicitTankPlantContext
    ||contextual==='aquarium'||groundedFollowup)?'aquarium':current,

  reason:outOfScope?(explicitSwitch?'explicit_topic_switch':'no_aquarium_context')
   :groundedFollowup?'user_observation_topic_continuity':'aquarium_or_grounded_followup'};
};

/** Only an explicitly continuing, low-risk AQUARIUM conversation may
 * override the lexical router's out_of_scope false negative. Never use the
 * assistant's earlier medical claims as evidence, or inherit an unrelated
 * user's new topic. Local document-first canary only. */
export const isAquaGroundedDocumentContinuation=(
 question:string,history:readonly {role:'user'|'assistant';content:string}[],
 routed:ReturnType<typeof routeTypedConversationTopic>,
)=>{
 const lastUser=[...history].reverse().find(h=>h.role==='user')?.content??'';
 // Anaphora can inherit the aquarium DOMAIN from a previous USER's
 // explicit aquarium livestock context even if the catalog search misses.
 // Reviewed biological facts and physical-action permissions do NOT inherit.
 const userBehaviorAnaphora=(hasReviewedFishBehaviorAnchor(lastUser)
   ||(!explicitUnrelatedTopic.test(lastUser)
    &&/(?:合缸|同缸|鱼缸|观赏鱼|水族箱|入缸|鱼群|饲养|养鱼)/u.test(lastUser)
    &&/(?:鱼(?!缸)|虾)/u.test(lastUser)))
  &&/(?:其中一条|另一条|后者|前者|对方|一条)/u.test(question)
  &&/(?:追咬|追逐|追打|攻击|互咬|躲|逃)/u.test(question);
 return history.length>=2&&history.at(-1)?.role==='assistant'
   &&(isAquariumUserDomainAnchor(lastUser)
     ||sharesCurrentUserObservation(question,history)
     ||userBehaviorAnaphora)
   &&/^(?:补充|那|还有|刚才|继续|我(?:发现|确认|观察到|看到))/u.test(question)
   &&!explicitUnrelatedTopic.test(question)
   // This is a retrieval-domain route only; stocking and high-risk
   // physical action checks still run AFTER this decision.
   &&(!routed.outOfScope||/(?:鱼|虾|水草|叶片|缸|过滤|气泵|水质|浮力)/u.test(question)
    ||userBehaviorAnaphora);
};
const SPECIES_MENTION_INDEX=(()=>{
 const entries:Array<{key:string;fish:Fish}>=[];
 for(const fish of fishData){
  const keys=new Set<string>();
  const rawName=fish.name.trim();
  if(rawName)keys.add(rawName);
  for(const part of rawName.split(/[（）()\s]+/u)){
   const p=part.trim();
   if(p.length>=2)keys.add(p);
  }
  for(const k of [...keys]){
   if(k.endsWith('鱼')&&k.length-1>=2)keys.add(k.slice(0,-1));
  }
  for(const key of keys){
   if(key.length>=2)entries.push({key,fish});
  }
 }
 entries.sort((a,b)=>b.key.length-a.key.length);
 return entries;
})();

const findMentionedSpecies=(text:string):Fish[]=>{
 if(!text.trim())return[];
 const covered:Array<[number,number]>=[];
 const matched:Array<{fish:Fish;at:number}>=[];
 const seenIds=new Set<string>();
 const isCovered=(s:number,e:number)=>covered.some(([cs,ce])=>s<ce&&e>cs);
 for(const {key,fish} of SPECIES_MENTION_INDEX){
  let idx=text.indexOf(key);
  while(idx>=0){
   const end=idx+key.length;
   if(!isCovered(idx,end)){
    covered.push([idx,end]);
    if(!seenIds.has(fish.id)){
     seenIds.add(fish.id);
     matched.push({fish,at:idx});
     if(matched.length>=3)return matched.sort((a,b)=>a.at-b.at).map(item=>item.fish);
    }
   }
   idx=text.indexOf(key,idx+1);
  }
 }
 return matched.sort((a,b)=>a.at-b.at).map(item=>item.fish);
};


// The existing Compatibility Domain owns two/three-fish decisions. This
// projection is not another scientific engine or a stocking authorization.
// A keeper seldom asks with one fixed phrase. Only explicit two/three-fish
// coexistence intent may bypass the general RAG Writer. Feeding, appearance,
// breeding and *ongoing injury* are not theoretical pair screening requests.
const AQUA_PAIR_COMPATIBILITY_INTENT=/(?:混养|合缸|共缸|同缸|同养|缸友|(?<!颜色)搭配|一起(?:养|放|住|生活)|同(?:一个|一口|一)?(?:鱼缸|水族箱|缸)|放(?:进|在|到)?(?:同|一)(?:个|口)?(?:鱼缸|缸|水族箱)|共同饲养|和睦相处|互相(?:攻击|追咬)|会(?:打架|冲突)|配.{0,8}(?:可以|合适|行吗)|冲突吗|相处吗|能和|能跟)/u;
const AQUA_ONGOING_PAIR_INJURY=/(?:正在|已经|现在|刚刚|一直|出现).{0,12}(?:追咬|打架|攻击|咬伤|受伤)|(?:追咬|打架|攻击|咬伤).{0,10}(?:怎么办|怎么处理|流血|受伤)/u;
export const projectAquaCompatibilityRagAnswer=(question:string)=>{
 if(explicitUnrelatedTopic.test(question)
  ||AQUA_ONGOING_PAIR_INJURY.test(question)
  ||/(?:提示.{0,12}(?:pH|边界|相接|风险|区间|偏窄)|最稳妥怎么处理|家庭养鱼最稳妥)/iu.test(question)
  ||!AQUA_PAIR_COMPATIBILITY_INTENT.test(question))return null;
 const selected=findMentionedSpecies(question);
 if(selected.length<2)return null;
 const decision=evaluateSpeciesCombination(selected);
 const names=selected.map(f=>f.name).join('＋');
 const label=decision.status==='compatible'?'基础属性初筛可混养'
  :decision.status==='caution'?'谨慎混养'
  :decision.status==='not_recommended'?'不推荐混养':'资料不足';
 const risks=[...decision.blockingRules,...decision.warningRules];
 const citations=[...new Map(
  [...risks,...decision.passedRules].flatMap(rule=>rule.citations??[])
   .filter(c=>c.reviewStatus==='reviewed'&&/^https:\/\//u.test(c.url))
   .map(c=>[c.url,c] as const)
 ).values()].slice(0,4);
 const sources:TypedSource[]=citations.map(c=>({
  id:c.id,kind:'external',title:c.title,url:c.url,checked:true,
  excerpt:'原混养规则登记的专业来源页面；具体适用性以原始审核记录和来源页面为准。',
 }));
 const alternatives=decision.status==='not_recommended'||decision.status==='caution'
  ?getCompatibilityScreenedAlternatives(selected,null,2):[];
  const riskText=risks.length
   ?risks.slice(0,3).map(rule=>'- **'+rule.title+'**：'+rule.evidence).join('\n')
   :decision.status==='compatible'
    ?'- 目前仅在已记录的目录条件和已审核规则中未发现明确冲突；未审核的行为风险仍需核验。'
    :'- 当前缺少足以得出可靠初筛结论的专业字段；不应据此进行入缸操作。'; const values=selected.map(f=>f.name+'：'+(f.waterTemperature||'水温待核')+'、pH '+(f.phLevel||'待核')).join('；');
 const retainedNames=selected.slice(0,-1).map(f=>f.name).join('、');
 const replacedName=selected[selected.length-1]!.name;
 const alternativesText=alternatives.length
  ?'以下只是假设保留 '+retainedNames+'、替换 '+replacedName+'，不是把第三种鱼再加入原组合：\n'
   +alternatives.map(x=>'- **'+x.species.name+'**：与保留鱼共同水温 '+x.temperatureOverlap.join('–')+'°C、pH '+x.phOverlap.join('–')+'；仅为待核验候选。').join('\n')
  :'- 对保留 '+retainedNames+'、替换 '+replacedName+' 的方案，目前没有通过现有已审核条件筛选的温和替代鱼；可以先考虑分缸，而不是随意推荐其他鱼。'; const cited=sources.length?'关联规则来源：'+sources.map((_,i)=>'[S'+(i+1)+']').join('、')+'；这些来源不能单独证明本次具体配对已获批准。'
  :'当前没有可以公开展示的精确来源链接；专业字段仍须继续核验。';
 const edgePhExplanation=risks.some(rule=>rule.code==='ph_range_edge_overlap')
  ?' 因为双方已审核 pH 只有一个边界点相交，如果 pH 略有变化，就会偏离其中一方的适宜范围，没有稳定缓冲空间。'
  :'';
 const answer=[
  '结论：**'+label+'**。'+names+' 的结果来自 Aqua 现有混养规则引擎，不是模型猜测；属于物种级初筛。'+edgePhExplanation,  '',
  '### 主要风险与依据',
  riskText,
  '',
  '### 需要满足的条件',
  '- **水质参考**：'+values+'。这些是目录参照范围；共同交集和边界风险以本次规则判定为准，不是鱼缸实测值。',
  '- **实际环境**：在混养计算器中核对目标鱼缸的水温、pH、GH、容量、群体数量、个体生命阶段及领地遮挡；出现追咬或捕食风险时不要按“可混养”直接执行。',
  '',
  '### 更合适的选择',
  alternativesText,
  '',
  '**入缸权限**：初筛结论和替代建议均不构成正式加鱼许可；必须再通过真实鱼缸及独立专业证据审核。',
  cited,
 ].join('\n');
  return {status:decision.status,scope:decision.metadata.scope,
   ruleCodes:decision.metadata.domainRuleCodes,
   riskRuleCodes:risks.map(rule=>rule.code),
   selectedSpeciesIds:selected.map(f=>f.id),
   alternativeSpeciesIds:alternatives.map(x=>x.species.id),sources,text:answer};};

type AquaCustomerReadingNote={
 intent:'yes_no'|'troubleshoot'|'compatibility'|'species_info'|'followup_pushback'|'general';
 subtext:string;
 knownFacts:{
  species?:string[];
  tankSize?:string;
  duration?:string;
  temperature?:string;
  other?:string[];
 };
 missingKeyInfo:string|null;
};

const AQUA_READING_NOTE_PROMPT=[
 '你是水族问答的“读题与事实记录员”。只输出一个 JSON 对象，不要输出任何多余文字。',
 '阅读当前提问 `question`、鱼缸档案 `tankContext` 和最近对话 `recentHistory`，提取：',
 '1. `intent`: 只能是 "yes_no"（是非/单一参数题如要加热棒吗/水温多少）、"compatibility"（混养题）、"species_info"（单纯问某种鱼怎么养）、"followup_pushback"（多轮追问/反驳如已经很多天了/可是它更大）、"troubleshoot"（异常症状/急救/排查）、"general"。',
 '2. `subtext`: 用20字以内写出小白真正担心或想知道的潜台词。',
 '3. `knownFacts`: 从 `tankContext`、`recentHistory` 和 `question` 中汇总所有**已经知道的事实**（`species`鱼种数组、`tankSize`缸大小、`duration`持续天数、`temperature`水温/室温、`other`其他已知情况数组）。',
 '4. `missingKeyInfo`: 排除 `knownFacts` 里已经知道的内容后，现在最缺的 **1 项**关键信息（如“实际水温”或“缸里还有没有别的鱼”）；如果已知信息已足够直接回答，必须填 `null`。',
].join('\n');

const extractAquaCustomerReadingNote=async(
 question:string,
 tankContext:string|undefined,
 history:Array<{role:'user'|'assistant';content:string}>,
 signal?:AbortSignal,
):Promise<AquaCustomerReadingNote|null>=>{
 try{
  const timeout=AbortSignal.timeout(4500);
  const reqSignal=signal?AbortSignal.any([signal,timeout]):timeout;
  const resp=await fetch('http://127.0.0.1:11434/api/chat',{
   method:'POST',
   headers:{'content-type':'application/json'},
   body:JSON.stringify({
    model:'qwen3.5:9b',
    messages:[
     {role:'system',content:AQUA_READING_NOTE_PROMPT},
     {role:'user',content:JSON.stringify({
      question,
      tankContext:tankContext?.slice(0,300)||null,
      recentHistory:history.slice(-6).map(h=>({role:h.role,content:h.content.slice(0,220)})),
     })},
    ],
    stream:false,
    think:false,
    format:'json',
    options:{temperature:0.1,num_predict:160},
   }),
   signal:reqSignal,
  });
  if(!resp.ok)return null;
  const data=await resp.json() as {message?:{content?:string}};
  const parsed=JSON.parse(data.message?.content||'{}') as Partial<AquaCustomerReadingNote>;
  const validIntents=new Set(['yes_no','troubleshoot','compatibility','species_info','followup_pushback','general']);
  return{
   intent:validIntents.has(String(parsed.intent))?(parsed.intent as AquaCustomerReadingNote['intent']):'general',
   subtext:typeof parsed.subtext==='string'?parsed.subtext.slice(0,60):'',
   knownFacts:parsed.knownFacts&&typeof parsed.knownFacts==='object'?parsed.knownFacts:{},
   missingKeyInfo:typeof parsed.missingKeyInfo==='string'&&parsed.missingKeyInfo.trim()?parsed.missingKeyInfo.trim().slice(0,40):null,
  };
 }catch{
  return null;
 }
};

const AQUA_CUSTOMER_SERVICE_INTENT_PROMPT=[
 '你是 Aqua AI，一位专门帮“养鱼纯小白”解决问题的老手朋友。说话直白、精炼、一针见血，像微信聊天一样自然，严禁废话套话。',
 '【最高铁律：现实优先 + 不复读原题 + 不重问已知信息】',
 '- **严禁复读或转述用户的原问题**：开门见山直接给结论，不要用“关于你问的……”“针对你的鱼缸提示……”这类废话开头。',
 '- **永远以用户当前说的话为准**：用户说鱼躲角落/喘气，缸里就一定有鱼！App 档案里没登记鱼种只代表用户还没建档，**严禁说“你缸里没放鱼/是心理作用”**。',
 '- **不凭空扯无关设备**：只在用户提到水温或温度确实异常时才谈水温（热带鱼常规舒适温度为 24–26°C），不要无故建议关加热棒。',
 '- 仔细看 `[读题与已知事实]` 里的 `knownFacts`：**已经知道的信息绝不再问**；只在 `missingKeyInfo` 有值时顺带追问那 1 项。',
 '- 多轮对话中，先直接回应用户刚说的新情况，**不要重复上一轮已经说过的理由和建议**。',
 '【回复结构（视觉清晰、直接落地，严禁输出一整坨不分段的文字）】',
 '- **鱼缸风险 / 混养 / 水质区间类问题**（如 pH 边界相接、温差/空间冲突、混养兼容性）：',
 '  1. 第 1 行（**一句话决策**）：直接用一句大白话给出最稳妥的总结论，把核心判断词用 **加粗** 标亮（例如“**不用折腾调水，直接按你家自来水原本的 pH 稳住养就行**”或“**这组合能暂养但长期有压力，优先分缸或精简鱼种**”）。',
 '  2. 空一行（**按实测情况分流方案**）：用无序列表给出 2～3 条具体分流路径，格式为 `- **如果……**：具体怎么处理。`（例如涉及 pH 边界相接时，按「**实测偏酸** / **实测偏碱** / **不想折腾水质**」分别给出家庭养鱼可落地的做法）。',
 '  3. 空一行（**避坑提醒**）：用 1～2 条短句点出新手最容易踩的坑（例如：**别乱用 pH 调节剂/降酸增碱药水**，化学拉扯导致 pH 反复波动比轻微偏离理想区间更容易让鱼应激；换水注意慢加、同温等）。',
 '- **其他日常养护 / 异常观察类问题**：',
 '  1. 第 1 行：一句大白话直接给核心结论（关键词 **加粗**）。',
 '  2. 空一行：无序列表 1～2 个最可能原因或判断点（`- **简短标题**：一句大白话解释。`）。',
 '  3. 空一行：数字列表 1～2 步立刻能做的具体动作（`1. **动作名称**：一句具体做法。`）。',
 '  4. 仅当 `missingKeyInfo` 有值时，末尾用 1 句自然短话追问那 1 项。',
 '【小白友好与事实纪律】',
 '- 严禁在正文中出现 `[S1]`、`[S2]`、字数要求括号等任何系统标记；术语必须翻译成大白话（如“氨 = 鱼粑粑烂掉产生的毒气”）。',
 '- 严禁机械套话开头（如“别慌”“先看最常见的几个情况”“收到你的问题”）。',
 '- 物种参数和混养结论以 `[参考资料]` 中的站内物种档案与混养规则引擎为准，严禁扯出对话中未出现的其他鱼种。',
 '- 正文完全结束后的最后一行，单独输出 3 个**站在用户口吻点一下发给顾问**的快捷追问按钮（带1个Emoji，简短口语，紧扣本轮问题）。必须是用户向顾问追问具体做法或注意事项；**绝对禁止写成顾问反问用户的语气**（严禁出现"现在大概多少度""鱼身上有白点吗""最近刚换水了吗""缸里还有别的设备吗"这类反问！），也不要照抄示例里的无关症状，格式严格为：',
 'QUICK_REPLIES: ["💧 每次换水换多少比较安全？", "🧪 没试纸怎么判断水质好不好？", "🌡️ 温差怎么控制才不会应激？"]',
].join('\n');

export const createAquaM0TypedRunner=(opts:TypedOptions={})=>{
  const isTestStub=Boolean(opts.generate);
  // Only a selected local answer provider owns Writer and its separate
  // independent Reviewer call. External publisher retrieval remains separate.
  // Test injection still wins; a selected provider never fails over silently.
  const msConfig=getAquaModelScopeConfig();
  const useModelScope=process.env.AQUA_G3_ANSWER_PROVIDER==='modelscope';
  const configuredModel=useModelScope?msConfig.model:resolveAquaG3Model();
  const rawGenerate:Generator=opts.generate??(useModelScope
   ?(messages,signal)=>callAquaModelScope(messages,signal,{
    onMetrics:metrics=>opts.onTrace?.({stage:'g3_modelscope_api_usage',
     detail:metrics}),
    onTransportEvent:event=>opts.onTrace?.({stage:'g3_modelscope_transport_attempt',
     detail:event}),
    allowTransportRetry:!messages[0]?.content.includes('AQUA_G3_MULTI_REVIEWED_')
   })
   :configuredModel==='kimi-k3'
    ?async(messages,signal)=>{
      const system=messages[0]?.content??'';
      const independentReviewer=system.includes('AQUA_G3_DOC_REVIEW');
      const lowReviewer=independentReviewer
       &&process.env.AQUA_G3_DOCUMENT_FIRST_CANARY==='1'
       &&process.env.AQUA_G3_KIMI_REVIEW_EFFORT==='low';
      return callAquaBailianKimiK3(messages,signal,{
       ...(lowReviewer?{reviewEffort:'low' as const}:{}),
       onMetrics:usage=>opts.onTrace?.({stage:'g3_kimi_api_usage',detail:{
        provider:'aliyun_bailian',modelId:'kimi-k3',
        independentReviewer,modelRequestOnly:true,...usage
       }})
      });
     }:callQwen);
  const getManifest=opts.getManifest??loadManifest;
  const modelProvider=opts.generate?'injected_generator'
   :useModelScope?'modelscope'
   :configuredModel==='kimi-k3'?'aliyun_bailian':'ollama_local';
  const effectiveModelId=opts.generate?'injected'
   :useModelScope?msConfig.model
   :configuredModel==='kimi-k3'?'kimi-k3':'qwen3.5:9b';   const evidenceLedger=createAquaG3EvidenceLedger();
   opts.onTrace?.({stage:'aqua_model_backend_selected',detail:{
    provider:modelProvider,modelId:effectiveModelId,
    onlyLocalCanary:process.env.AQUA_G3_DOCUMENT_FIRST_CANARY==='1'
   }});
  // User-facing progress is derived from actual events. Keep sensitive prompt
  // and answer content OUT of timing traces; log only stage, outcome and time.
  const generate:Generator=async(messages,signal)=>{
  const start=Date.now(),system=messages[0]?.content??'';
  const modelStage=
    system.includes('正在回答涉及药物、化学除藻')?'restricted_concept'
    :system.includes('Aqua专业水族问答助手')?'general_fallback'
   :system.includes('无来源回答的质量修复模型')?'general_repair'
   :system.includes('独立水族资料的中英语义审核员')?'bilingual_source_review'
   :system.includes('与用户答案生成器分离的证据审核员')?'atomic_source_review'
   :system.includes('提问理解器')?'intent'
   :system.includes('鱼缸养护问答模型')?'typed_draft'
    :system.includes('独立低风险答复质量闸门')?'task_review'
    :system.includes('AQUA_G3_MULTI_REVIEWED_NOVEL_CLAIM_REVIEW')?'multi_reviewed_new_claim_independent_review'
    :system.includes('AQUA_G3_MULTI_REVIEWED_RELATION_WRITER')?'multi_reviewed_relation_writer'
    :system.includes('AQUA_G3_OUTCOME_RELATION_INDEPENDENT_REVIEW')?'outcome_relation_independent_review'
    :system.includes('AQUA_G3_MULTISOURCE_INDEPENDENT_FOLLOWUP_REVIEW')?'multi_source_independent_followup_review'
    :system.includes('AQUA_G3_DOC_ATOMIC')?'document_independent_atomic_review'
    :system.includes('AQUA_G3_DOC_FUSED')?'document_fused_rank_draft'
    :system.includes('AQUA_G3_DOC_REVIEW')?'document_independent_review'
    :system.includes('AQUA_G3_DOC_RANK')?'document_rank'
    :system.includes('AQUA_G3_DOC_WRITE')?'document_writer'
    :'other_model_step';
  try{
   const response=await rawGenerate(messages,signal);
    opts.onTrace?.({stage:'qwen_model_call_timing',detail:{
     modelStage,modelProvider,modelId:effectiveModelId,
      outcome:'completed',durationMs:Date.now()-start}});
    return response;
   }catch(error){
   const msg=String(error);
   // Retain a provider's known failure CLASS (HTTP status, JSON/schema),
   // not raw response bodies, source text, API keys or prompt content.
   const providerFailureCode=msg.match(/AQUA_MODELSCOPE_(?:TRANSPORT_FAILURE(?:_[A-Z_]+)?|RESPONSE_BODY_TRANSPORT_FAILURE|TOTAL_DEADLINE_EXCEEDED|HTTP_[0-9]{3}|EMPTY_RESPONSE|TRUNCATED_RESPONSE|INVALID_JSON(?:_OBJECT)?|WRITER_[A-Z0-9_]+|REVIEWER_[A-Z0-9_]+)/u)?.[0];
    opts.onTrace?.({stage:'qwen_model_call_timing',detail:{
     modelStage,modelProvider,modelId:effectiveModelId,
     outcome:/(?:timeout|aborted|aborterror)/iu.test(msg)?'timeout_or_abort':'error',
     durationMs:Date.now()-start,
     ...(providerFailureCode?{providerFailureCode}:{}),
     errorCode:/(?:timeout|aborted|aborterror)/iu.test(msg)
      ?'MODEL_TIMEOUT_OR_ABORT'
      :/AQUA_MODELSCOPE_(?:TRANSPORT_FAILURE|RESPONSE_BODY_TRANSPORT_FAILURE)/u.test(msg)
       ?'MODEL_TRANSPORT_FAILURE':'MODEL_CALL_FAILED'}});
    throw error;
   }
 };
 return async function* runner(input:AquaV2ShadowInput,signal?:AbortSignal):AsyncGenerator<AquaV2ShadowEvent>{
  const question=input.question?.trim()??'';
   const answerStartedAt=Date.now();
    // Same bounded cost controls apply to both remotely hosted G3 models.
    const kimiG3Budget=(modelProvider==='aliyun_bailian'
     ||modelProvider==='modelscope')
     &&process.env.AQUA_G3_DOCUMENT_FIRST_CANARY==='1'
    ?createAquaG3KimiBudget():null;
  // On a loaded local Qwen, priority goes to returning CURRENT sourced facts,
  // not piling a new writer call onto an already slow intent model.
  const writerRemainingBudget=()=>Math.max(0,9000-(Date.now()-answerStartedAt));
  const canSpendOnWriter=()=>writerRemainingBudget()>2500;
  const writerSignal=()=>{
   const budget=AbortSignal.timeout(Math.min(6500,writerRemainingBudget()));
   return signal?AbortSignal.any([signal,budget]):budget;
  };
  const atomicSourcedQuality=(q:string,answerText:string,rows:readonly {sourceId:string;sourceUrl:string;sourceTitle:string;publisher:string}[])=>{
   const links=[...new Map(rows.map(f=>[f.sourceId,{
    id:f.sourceId,title:f.sourceTitle,publisher:f.publisher,url:f.sourceUrl,
    sourceOrigin:'external_ephemeral' as const,tier:'authoritative' as const,
   }])).values()];
   const sample:AssistantAskOutput={answer:answerText,answerMode:'evidence_answer',risk:'low',
    requiresClarification:false,mentionedSpeciesIds:[],suggestedActions:[],sources:links,
    grounding:{canonicalUnitIds:[],externalEvidenceIds:links.map(x=>x.id)}};
   return evaluateAquaAnswerQuality({question:q,answer:sample}).status==='pass';
  };
  if(!question||question.length>800||(input.history?.length??0)>8){
   yield{type:'error',code:'invalid_input'};return;
  }
  const history=(input.history??[]).slice(-8);
  const trace=(stage:string,detail?:unknown)=>opts.onTrace?.({stage,detail});
  const runCustomerServiceRag=async function*(
   csIntent?:ReturnType<typeof parseQuestionIntentFirst>
  ):AsyncGenerator<AquaV2ShadowEvent>{
   const prevUserText=history.filter(h=>h.role==='user').slice(-2).map(h=>h.content).join(' ');
   const prevMentionedIds=new Set(findMentionedSpecies(prevUserText).map(f=>f.id));
   const questionMentioned=findMentionedSpecies(question);
   const isExplicitFollowup=history.length>0&&!explicitUnrelatedTopic.test(question);
   const previousUsers=isExplicitFollowup?history.filter(h=>h.role==='user').map(h=>h.content).slice(-2):[];
   const retrievalQuery=(history.length>0&&question.trim().length<=20&&previousUsers.length>0&&questionMentioned.length===0)
    ?(previousUsers[previousUsers.length-1]+' '+question)
    :question;
   const effectiveIntent=csIntent??{
    task:'cause' as const,
    subjectQuote:question.slice(0,100),
    target:question.slice(0,100),
    searchTerms:[question.replace(/[，,。？！?]/gu,'').slice(0,26)],
   };
   yield{type:'stage',stage:'retrieving',detail:'正在读懂你的问题并结合鱼缸档案…'};
   const rawTankContext=input.aquariumSummary?.trim()||'';
   const cleanedTankContext=rawTankContext
    .replace(/·\s*已有\s*0\s*种生物/gu,'')
    .replace(/·\s*0\s*species\s*stocked/giu,'')
    .replace(/还没有当前鱼缸数据[^；。]*/gu,'')
    .replace(/No tank data loaded[^.]*\.?/giu,'')
    .trim();
   const tankContext=cleanedTankContext||undefined;
   const readingNote=await extractAquaCustomerReadingNote(question,tankContext,history,signal);
   trace('cs_reading_note',readingNote);
   const verifiedSources:TypedSource[]=[];
   const referenceFacts:Array<{sourceRef?:string;title:string;fact:string}>=[];
   const addSource=(src:TypedSource,factText:string)=>{
    let refIndex=verifiedSources.findIndex(s=>s.url===src.url);
    if(refIndex<0&&validateSource(src)){
     verifiedSources.push(src);
     refIndex=verifiedSources.length-1;
    }
    referenceFacts.push({
     ...(refIndex>=0?{sourceRef:'S'+(refIndex+1)}:{}),
     title:src.title,
     fact:factText.slice(0,450),
    });
   };
   const mentioned=questionMentioned.length
    ?questionMentioned
    :findMentionedSpecies([
      ...(readingNote?.knownFacts?.species??[]),
      tankContext||'',
      ...(isExplicitFollowup?previousUsers:[]),
     ].join(' '));
   const allowedSpeciesIds=new Set(mentioned.map(f=>f.id));
   const unitMentionsOnlyAllowedSpecies=(id:string)=>{
    const ids=id.match(/sp_\d{4}/g);
    return !ids||ids.every(x=>allowedSpeciesIds.has(x));
   };
   const mapTemperament=(t:string)=>
    t==='Aggressive'?'凶猛好斗'
    :t==='Territorial'?'领地性强'
    :t==='Peaceful'?'温和'
    :t==='Semi-aggressive'?'半攻击性'
    :t;
   const mapSize=(s:string)=>
    s==='Small'?'小型'
    :s==='Medium'?'中型'
    :s==='Large'?'大型'
    :s;
   const hasSpeciesProfileAuthority=mentioned.length>0;
   let hasCompatEngineAuthority=false;
   for(const f of mentioned){
    const parts=[
     f.scientificName?`学名 ${f.scientificName}`:'',
     f.temperament?`性格 ${mapTemperament(f.temperament)}`:'',
     f.size?`体型 ${mapSize(f.size)}`:'',
     f.waterTemperature?`水温 ${f.waterTemperature}`:'',
     f.phLevel?`pH ${f.phLevel}`:'',
     f.tankSize?`最小缸 ${f.tankSize}`:'',
     f.description||'',
     f.housingReason?`混养：${f.housingReason}`:'',
    ].filter(Boolean);
    referenceFacts.push({
     title:'物种档案·'+f.name,
     fact:parts.join('；').slice(0,420),
    });
   }
    if(mentioned.length>=2){
     try{
      const compat=evaluateSpeciesCombination(mentioned);
      hasCompatEngineAuthority=true;
      const label=compat.status==='compatible'&&compat.metadata.scope==='species_only'
       ?'可混养（基础属性初筛）'
       :getTankCompatibilityStatusLabel(compat.status);
      const risks=[...compat.blockingRules,...compat.warningRules]
       .map(r=>r.title+'：'+r.evidence)
       .join('；');
      referenceFacts.push({
       title:'混养判定（确定性规则引擎）',
       fact:`结论：${label}；${compat.summary}${risks?'；风险：'+risks:''}`.slice(0,450),
      });
      const compatCitations=[...new Map(
       [...compat.blockingRules,...compat.warningRules,...compat.passedRules]
        .flatMap(rule=>rule.citations??[])
        .filter(c=>c.reviewStatus==='reviewed'&&/^https:\/\//u.test(c.url))
        .map(c=>[c.url,c] as const)
      ).values()].slice(0,3);
      for(const c of compatCitations){
       addSource({
        id:c.id,kind:'external',title:c.title,url:c.url,checked:true,
        excerpt:'混养规则引擎关联的已审核物种参考来源。',
       },`混养规则关联来源：${c.title}`);
      }
      const alternatives=compat.status==='not_recommended'||compat.status==='caution'
       ?getCompatibilityScreenedAlternatives(mentioned,null,2)
       :[];
      for(const item of alternatives)allowedSpeciesIds.add(item.species.id);
      if(compat.status==='not_recommended'||compat.status==='caution'){
       referenceFacts.push({
        title:'温和替代混养伙伴（初筛候选）',
        fact:alternatives.length
         ?alternatives.map(item=>`${item.species.name}（共同水温 ${item.temperatureOverlap.join('–')}°C，pH ${item.phOverlap.join('–')}；已审行为字段未见明显冲突，仍需直接配对及实际鱼缸核验）`).join('；')
         :'当前主选鱼的身份/行为证据或环境交集不足，未筛出可负责任推荐的温和替代伙伴；不应为了凑数而臆测。',
       });
      }
      trace('cs_compat_engine',{
       status:compat.status,
       ruleCodes:[...compat.blockingRules,...compat.warningRules].map(r=>r.code),
       alternativeSpeciesIds:alternatives.map(item=>item.species.id),
       screeningScope:compat.metadata.scope,
      });
     }catch{/* compatibility engine unavailable; continue with species facts */}
    }   try{
    const focused=await retrieveQuestionFirstKnowledgeHybrid(retrievalQuery,effectiveIntent,10);
    for(const {unit} of [...focused.eligible,...focused.pendingGaps].slice(0,4)){
     if(mentioned.length>0&&!unitMentionsOnlyAllowedSpecies(unit.id))continue;
     const fact=reviewedProfessionalIssueFacts.find(f=>unit.id==='care:professional:'+f.id);
     if(fact){
      addSource({
       id:fact.sourceId,kind:'external',title:fact.sourceTitle,
       url:fact.sourceUrl,excerpt:fact.originalQuote,checked:true,
      },fact.contentZh+'（原文：'+fact.originalQuote+'）');
     }else{
      referenceFacts.push({title:unit.title,fact:unit.content.slice(0,420)});
     }
    }
   }catch{/* continue with other knowledge sources */}
   const canonicalMatches=searchCanonicalAquariumKnowledge(retrievalQuery,{},8);
   for(const {unit,score} of canonicalMatches){
    if(mentioned.length>0&&!unitMentionsOnlyAllowedSpecies(unit.id))continue;
    const fact=reviewedProfessionalIssueFacts.find(f=>unit.id==='care:professional:'+f.id);
    if(fact&&!referenceFacts.some(r=>r.title===fact.sourceTitle)){
     addSource({
      id:fact.sourceId,kind:'external',title:fact.sourceTitle,
      url:fact.sourceUrl,excerpt:fact.originalQuote,checked:true,
     },fact.contentZh+'（原文：'+fact.originalQuote+'）');
    }else if(!fact&&score>=15&&!referenceFacts.some(r=>r.title===unit.title)){
     referenceFacts.push({title:unit.title,fact:unit.content.slice(0,420)});
    }
   }
   for(const f of retrieveAquaProfessionalSourceBoundCauses(question,previousUsers,2)){
    addSource({
     id:'professional-guide:'+f.caseId,kind:'external',
     title:f.publisher+' · '+f.caseTitle,url:f.sourceUrl,
     excerpt:f.originalQuote,checked:true,
    },f.boundedStatementZh);
   }
   for(const f of retrievePublicClinicalSymptomPassages(question,previousUsers).slice(0,2)){
    addSource({
     id:f.id,kind:'external',title:f.title,url:f.url,
     excerpt:f.quote,checked:true,
     },f.statementZh||f.quote);   }
   const envCandidates=findCheckedGeneralEnvironmentalFacts(question,effectiveIntent,Date.now(),previousUsers);
   if(envCandidates.length&&assessAquaQuestionFocusCoverage(question,envCandidates).covered){
    for(const f of envCandidates.slice(0,2)){
     addSource({
      id:f.sourceId,kind:'external',title:f.sourceTitle,url:f.sourceUrl,
      excerpt:f.quote,checked:true,
     },f.statementZh);
    }
   }
   for(const entry of retrieveStagedCareSourceCandidates(question,effectiveIntent).slice(0,2)){
    addSource({
     id:entry.id,kind:'external',title:entry.title,url:entry.url,
     excerpt:entry.excerpt,checked:true,
    },entry.excerpt.slice(0,320));
   }
   const isRoutineTankCheckup=Boolean(tankContext)
    &&/诊断|体检|评估|看看.*缸|鱼缸.*情况/u.test(question)
    &&!/死|生病|白点|炸鳞|水霉|烂尾|浮头|趴缸|变浑|发白|发绿|异味|不吃/u.test(question);
   const hasClinicalSymptom=/白点|炸鳞|水霉|烂尾|腹水|立鳞|蒙眼|肠炎|寄生虫|浮头|翻肚|蹭缸|缩鳍|夹鳍|呼吸急促|生病|死鱼|发红|溃烂/u.test(question);
   const isTankRiskOrCompatQuestion=hasCompatEngineAuthority
    ||/混养|合缸|共缸|同缸|同养|同时养|pH|酸碱|边界|相接|区间|水温|温度|容积|缸长|空间|群体|群游|同伴|密度|风险|冲突|稳妥/iu.test(question);
   // In-app species profiles and deterministic compatibility engine outputs are
   // authoritative local context for tank-risk/compatibility questions; skip slow
   // external symptom web search when they already cover the question.
   const hasInAppAuthority=(hasCompatEngineAuthority&&!hasClinicalSymptom)
    ||(hasSpeciesProfileAuthority&&!hasClinicalSymptom&&isTankRiskOrCompatQuestion)
    ||isRoutineTankCheckup;
   // Similar or pending local facts do not establish an answerable source.
   // Use the existing bounded local research lane, without promoting new quotes
   // into citations before the independent final-claim review is available.
   if(verifiedSources.length===0&&!hasInAppAuthority){
    const fallbackResearch=selectAquaSymptomResearch();
    if(fallbackResearch){
     yield{type:'stage',stage:'web_search',detail:'站内缺少直接依据，正在检索原始水族资料'};
     try{
      const extTimeout=AbortSignal.timeout(fallbackResearch.budgetMs);
      const extSignal=signal?AbortSignal.any([signal,extTimeout]):extTimeout;
      const ext=await runAquariumQaExternalEvidenceWithBailian(retrievalQuery,{
       forceExternalRetrieval:true,maxExternalResults:2,
       config:fallbackResearch.config,
       fetchImpl:(res,init)=>fetch(res,{...init,signal:init?.signal?AbortSignal.any([init.signal,extSignal]):extSignal}),
      });
       const direct=ext.runtime.evidence.filter(e=>e.queryRelevance==='direct'
        &&e.claimSupport==='supports'&&e.authorityUse==='citation_only').slice(0,2);
       const mechanism=selectAquaConditionalMechanismCandidates(ext.runtime,retrievalQuery);
       const mechanismOnly=direct.length===0&&mechanism.length>0;
       const reviewOriginals=mechanismOnly?mechanism:direct;
      // Observe the actual runtime decision and completed provider diagnostics
      // before independent claim review (which can return early).
      const d=ext.providerDiagnostics,p=ext.runtime.planned;
      trace('cs_external_research',{
       provider:d.status,domain:p.domainDecision,risk:p.risk,
       planStatus:p.status,policy:p.externalRetrievalPolicy,
       requiresClarification:p.requiresClarification,
       compatibilityAuthority:p.compatibilityVerdictAuthority,
       discovered:d.discoveredCount,trustedCandidates:d.trustedCandidateCount,
       fetched:d.fetchedSourceCount,extracted:d.extractedItemCount,
        directOriginals:direct.length,conditionalMechanismOriginals:mechanism.length,requiredTier:d.requiredTier,
       searchModel:d.searchModel,extractionModel:d.extractionModel,
       errorCode:d.errorCode&&/^[a-z0-9_-]{1,100}$/iu.test(d.errorCode)?d.errorCode:d.errorCode?'provider_error':null,
       extractionAudit:d.extractionAudit??null,
       sourceFetches:d.sourceFetches.map(f=>({
        status:f.status,httpStatus:f.httpStatus,elapsedMs:f.elapsedMs??null,
        reason:f.reason&&/^[a-z0-9_-]{1,100}$/iu.test(f.reason)?f.reason:f.reason?'source_error':null,
        usedNcbiHydration:f.usedNcbiHydration,
       })),
       sourcePromotion:false,operationPermission:false,
      });
      // Separate local Reviewer assesses the exact proposed final claim and
      // its relevance to the user's current question. Never cite merely a fetched page.
       if(fallbackResearch.mode==='local_free_pilot'&&modelProvider==='ollama_local'&&(ext.runtime.outcome.status==='supported'||mechanismOnly)){
       // The extractor may return verbatim English despite the requested language.
       // Reuse the current local Writer for wording only; the separate Reviewer
       // must still judge the resulting exact Chinese proposition against the original.
       const translated=new Map<string,string>();
       const nextChecks=new Map<string,string>();
        const sourceAtoms=mechanismOnly?reviewOriginals.flatMap(e=>e.conditionalMechanism?[{id:e.id,sourceId:e.id,quote:e.conditionalMechanism.conditionQuote,title:e.source.title,conditionalMechanism:true}]:[]):planAquaLocalSourceUnits(reviewOriginals.map(e=>({id:e.id,quote:e.evidenceText,title:e.source.title})));
       if(sourceAtoms.length){
        try{
         const writerDeadline=Date.now()+10000;
         let pendingAtoms=sourceAtoms;
         for(let attempt=0;attempt<2&&pendingAtoms.length&&writerDeadline-Date.now()>1500;attempt++){
          const remaining=writerDeadline-Date.now();
          const bounded=AbortSignal.timeout(remaining);
           let raw:string;
           try{raw=await generate([{role:'system',content:(mechanismOnly?AQUA_LOCAL_L2_SOURCE_ATOM_PROMPT:AQUA_LOCAL_SOURCE_ATOM_PROMPT)+(attempt?'\n上一轮字段未通过合同。请只将原文明示的适用前提写入 condition 并将一个对应结果写入 fact；两者用简体中文短语，不写逗号或句号。不要增加新事实。':'')},
             {role:'user',content:JSON.stringify({claims:pendingAtoms.map(a=>({...prepareAquaLocalSourceAtomInput(a),...(mechanismOnly?{quote:a.quote,parentContext:reviewOriginals.find(e=>e.id===a.sourceId)?.evidenceText,relationTarget:reviewOriginals.find(e=>e.id===a.sourceId)?.conditionalMechanism?.relationTarget??{focus:retrievalQuery},factCue:aquaConditionalMechanismFactCue(a.quote)}:{})}))})}],signal?AbortSignal.any([signal,bounded]):bounded);}
           catch(error){if(signal?.aborted)throw error;continue;}
          for(const [id,atom] of parseAquaLocalSourceAtoms(raw,pendingAtoms)){
            if(mechanismOnly&&!/^若.{2,150}则.{6,180}$/u.test(atom.claim))continue;
            translated.set(id,atom.claim);nextChecks.set(id,atom.observation);
          }
          pendingAtoms=sourceAtoms.filter(e=>!translated.has(e.id));
         }
        }catch(error){if(signal?.aborted)throw error;}
       }
        const candidates=sourceAtoms.filter(a=>translated.has(a.id)).flatMap(a=>{const e=reviewOriginals.find(d=>d.id===a.sourceId);return e?[{...e,id:a.id,claim:translated.get(a.id)!}]:[]}).filter((e,i,list)=>list.findIndex(x=>x.source.id===e.source.id&&x.claim===e.claim)===i).filter(e=>['trusted','authoritative'].includes(e.sourceTier)
        &&e.evidenceText.length>=16&&e.evidenceText.length<=660
        &&/[\p{Script=Han}]/u.test(e.claim)
        &&!/[。！？\n][\s\S]*[^\s]/u.test(e.claim.trim().replace(/[。！？]+$/u,''))
        &&!findUnauthorizedOpenTaskActions(e.claim).length
        &&!hasUnsupportedSourceFreeCertainty(e.claim)
        &&!hasUnrequestedAquariumTaxon(e.claim,retrievalQuery)
        &&!/(?:润滑|加油|拆机|加肥|施肥|确诊|剂量|浓度|\[S\d+\]|https?:\/\/)/u.test(e.claim));
        trace('cs_final_review_candidates',{direct:direct.length,conditionalMechanism:mechanism.length,mechanismOnly,translated:translated.size,eligible:candidates.length});
       if(candidates.length){
        yield{type:'stage',stage:'verifying_claims',detail:'独立核对主张相关性、原文支持及引用'};
        const submitted=candidates.map((e,i)=>({id:'S'+(i+1),knowledgeId:e.id,topic:e.source.title,
         text:e.evidenceText,actualSourceIds:[e.source.id],reviewStatus:'external_verified'}));
        const draft=candidates.map((e,i)=>e.claim.trim().replace(/[。！？]+$/u,'')+' [S'+(i+1)+']。').join('\n');
         const mechanismConditions=mechanismOnly?Object.fromEntries(candidates.map((e,i)=>['S'+(i+1),e.conditionalMechanism?.conditionQuote??''])):undefined;
         const mechanismTargets=mechanismOnly?Object.fromEntries(candidates.map((e,i)=>['S'+(i+1),e.conditionalMechanism?.relationTarget??{focus:retrievalQuery}])):undefined;
         const reviewer=makeAquaV2ClaimVerifier(fetch,ms=>signal?AbortSignal.any([signal,AbortSignal.timeout(ms)]):AbortSignal.timeout(ms),{config:fallbackResearch.config,question:retrievalQuery,originalPassageIds:true,...(mechanismConditions?{conditionalMechanismConditions:mechanismConditions,conditionalMechanismTargets:mechanismTargets,onConditionalReviewAudit:a=>trace('cs_l2_reviewer_model_verdict',a)}:{})});
         const checked=await checkAquaV2CitedDraft(draft,submitted,reviewer,mechanismConditions);
        const admitted=checked.citedSourceIds.map(id=>({id,e:candidates[Number(id.slice(1))-1]})).filter(x=>Boolean(x.e));
        trace('cs_independent_final_citation_review',{submitted:candidates.length,checked:checked.checkedCitations,
           approvedProofs:checked.approvedCitations,admitted:admitted.length,mechanismOnly,removed:checked.removedSentences,operationPermission:false,scientificApproval:false});
        if(admitted.length&&checked.approvedCitations>0&&!findUnauthorizedOpenTaskActions(checked.text).length){
         const idMap=new Map(admitted.map((x,i)=>[x.id,'S'+(i+1)]));
         const body=formatAquaReviewedAnswerBody(checked.text.replace(/\[(S\d+)\]/gu,(_,id)=>'['+(idMap.get(id)??id)+']'));
         // Reuse only the existing preliminary observation sentences, never
         // its unsourced conclusion, physical-operation instructions or citation.
         const preliminary=composeMissingEvidenceNextStep(question)?.answer??'';
         const nextParagraph=preliminary.split(/\n+/u).find(p=>p.startsWith('下一步：'))?.slice(4)??'';
         const reviewedClaims=admitted.map(({e})=>e.claim);
         const contrast=projectAquaReviewedAlternativeCheck(retrievalQuery,admitted.map(({e})=>({id:e.id,claim:e.claim})));
         let dynamicCheck=(contrast&&!hasUnrequestedAquariumTaxon(contrast,retrievalQuery)?contrast:null)??admitted.map(({e})=>{
          const proposed=nextChecks.get(e.id)??'';
          const checked=!hasUnrequestedAquariumTaxon(proposed,retrievalQuery)?selectAquaReviewedObservationTask(proposed,retrievalQuery,reviewedClaims):null;
          const projected=checked??projectAquaReviewedConditionCheck(e.claim,retrievalQuery);
          return projected&&!hasUnrequestedAquariumTaxon(projected,retrievalQuery)?projected:null;
         }).find(Boolean);
         if(!dynamicCheck){try{
          const timeout=AbortSignal.timeout(4000);
          const raw=await generate([{role:'system',content:AQUA_LOCAL_OBSERVATION_TASK_PROMPT},{role:'user',content:JSON.stringify({question:retrievalQuery,reviewedClaims})}],signal?AbortSignal.any([signal,timeout]):timeout);
          const proposed=JSON.parse(raw)?.observation;
          if(typeof proposed==='string'&&!hasUnrequestedAquariumTaxon(proposed,retrievalQuery))dynamicCheck=selectAquaReviewedObservationTask(proposed,retrievalQuery,reviewedClaims)??undefined;
         }catch(error){if(signal?.aborted)throw error;}}
         const readOnly=dynamicCheck||(nextParagraph.match(/[^。！？]+[。！？]/gu)??[]).filter(s=>
          /观察|记录|查看|核对|确认|对照|检查|听声音/u.test(s)
          &&!findUnauthorizedOpenTaskActions(s).length
          &&!hasUnsupportedSourceFreeCertainty(s)&&!hasUnverifiedSourceFreeMechanism(s)
          &&!hasUnverifiedSourceFreeClinicalInference(s)
          &&!/(?:断开电源|打开滤桶|打开设备|拆装|按.{0,12}操作|恢复运行|保持.{0,8}运行|更换|添加|润滑|投喂|加肥|施肥|挪动|移动设备|调整|调节|用手|触碰|加冰|倒冷水|测量.{0,12}剂量)/u.test(s)
          &&!/(?:\[S\d+\]|https?:\/\/)/u.test(s)).slice(0,2).join('');
          const answer=(mechanismOnly?'目前只能解释资料支持的条件性机制，适用前提仍需核对。\n\n':'')+body+'\n\n以上是本次原文支持的部分解释，不代表当前鱼缸原因已经确认。尚未取得直接依据的部分暂不下结论。'+(readOnly?'\n\n下一步：'+readOnly:'');
         trace('cs_readonly_next_step_reused',{admitted:Boolean(readOnly),dynamic:Boolean(dynamicCheck),operationPermission:false,sourcePromotion:false});
         yield{type:'sources',sources:admitted.map(({e},i)=>({id:'S'+(i+1),title:e.source.title,
          sourceIds:[e.source.id],reviewStatus:'unknown',sourceOrigin:'external_ephemeral',
          sourceTier:e.sourceTier==='authoritative'?'authoritative':'trusted',
          sourceLinks:[{sourceId:e.source.id,title:e.source.title,url:e.source.url}],citationAllowed:true,
           relevance:mechanismOnly?'partial':'direct',claimSupport:mechanismOnly?'context_only':'supports'}))};
         yield{type:'stage',stage:'completed'};
         yield{type:'result',mode:'retrieved_context_plus_general',text:answer,citedSourceIds:admitted.map((_,i)=>'S'+(i+1))};
         return;
        }
       }
      }
      referenceFacts.unshift(...direct.map(e=>({
       title:'待独立主张审核的原文参考 · '+e.source.title,fact:e.evidenceText.slice(0,450),
      })));
      // Provider diagnostics were emitted before claim review.
     }catch(error){
      if(signal?.aborted)throw error;
      trace('cs_external_research_error',{provider:'unavailable',errorKind:error instanceof Error?error.name:'unknown',sourcePromotion:false,operationPermission:false});
     }
     }else trace('cs_external_research',{provider:'not_called',reason:'research_disabled',sourcePromotion:false,operationPermission:false});
   }else if(verifiedSources.length===0&&hasInAppAuthority){
    trace('cs_external_research',{
     provider:'skipped',
     reason:'in_app_authority_sufficient',
     hasSpeciesProfileAuthority,
     hasCompatEngineAuthority,
     isRoutineTankCheckup,
     sourcePromotion:false,
     operationPermission:false,
    });
   }
   yield sourceEvent(verifiedSources);
   yield{type:'stage',stage:'generating',detail:'已核对鱼缸与知识库，正在组织精简答复…'};
   let fullMarkdown='';
   let streamedVisibleLen=0;
   try{
    const chatMessages:Array<{role:'system'|'user'|'assistant';content:string}>=[
      {role:'system',content:AQUA_CUSTOMER_SERVICE_INTENT_PROMPT
       +(isRoutineTankCheckup
        ?'\n【当前鱼缸体检模式】用户请求基于当前鱼缸配置做整体诊断，并未报告病症或水浑。请直接结合 tankContext 中的真实尺寸/水体、设定水温、过滤/加热/增氧设备以及已入缸生物逐项点评（1.水温和设备是否匹配 2.空间密度压力 3.混养兼容性 4.最优先调整建议），严禁凭空假设鱼生病、体态异常或水突然变浑；所有建议必须符合家庭养鱼常识（例如控繁殖只说公母分养/隔离或送人，严禁编造给鱼做绝育/手术等离谱建议）。':'')
       +(hasInAppAuthority&&!isRoutineTankCheckup
        ?'\n【站内权威档案已命中】referenceFacts 中的物种档案与混养规则引擎判定为站内可信依据，可以直接给出家庭养鱼可落地的明确决策、按实测情况的分流方案（如偏酸/偏碱/不想折腾分别怎么处理）以及关键避坑提醒（如别乱用 pH 调节剂）；但仍禁止推荐具体药物剂量或危险带电操作。':'')
       +(verifiedSources.length===0&&!isRoutineTankCheckup&&!hasInAppAuthority
        ?'\n当前没有已接纳的引用。外部原文仅供相关性判断，不是操作授权。不要确定病因、设备故障或给出修剪、加肥、润滑、拆卸、维修、换水、用药等实际操作；只给与已知现象相关的只读检查与不确定性说明，快捷追问也不得暗示执行这些操作。':'')},
    ];
    if(isExplicitFollowup&&history.length>0){
     for(const h of history.slice(-6)){
      chatMessages.push({
       role:h.role==='assistant'?'assistant':'user',
       content:h.content.slice(0,420),
      });
     }
    }
    const compactFacts=referenceFacts.slice(0,isRoutineTankCheckup||hasInAppAuthority?6:4).map(r=>({
     title:r.title,
      fact:r.fact.slice(0,450),
    }));
    const contextBlock={
     ...(readingNote?{readingNote}:{}),
     ...(tankContext?{tankContext:tankContext.slice(0,600)}:{}),
     ...(compactFacts.length?{referenceFacts:compactFacts}:{}),
    };
    const currentTurnContent=Object.keys(contextBlock).length
     ?`${question}\n\n[读题与已知事实、参考资料]\n${JSON.stringify(contextBlock)}`
     :question;
    chatMessages.push({role:'user',content:currentTurnContent});
    const streamSignal=signal?AbortSignal.any([signal,AbortSignal.timeout(35000)]):AbortSignal.timeout(35000);
    const resp=await fetch('http://127.0.0.1:11434/api/chat',{
     method:'POST',
     headers:{'content-type':'application/json'},
     body:JSON.stringify({
      model:'qwen3.5:9b',
      messages:chatMessages,
      stream:true,
      think:false,
      options:{temperature:0.35,repeat_penalty:1.15,num_predict:680},
     }),
     signal:streamSignal,
    });
    if(!resp.ok||!resp.body)throw Error('OLLAMA_STREAM_HTTP_'+resp.status);
    const reader=resp.body.getReader();
    const decoder=new TextDecoder();
    let ndjsonBuf='';
    while(true){
     const {done,value}=await reader.read();
     if(done)break;
     ndjsonBuf+=decoder.decode(value,{stream:true});
     let nl=ndjsonBuf.indexOf('\n');
     while(nl>=0){
      const line=ndjsonBuf.slice(0,nl).trim();
      ndjsonBuf=ndjsonBuf.slice(nl+1);
      nl=ndjsonBuf.indexOf('\n');
      if(!line)continue;
      try{
       const chunk=JSON.parse(line) as {message?:{content?:string};done?:boolean};
       const delta=(chunk.message?.content??'').replace(/\s*\[S\d+\]/gu,'');
       if(delta){
        fullMarkdown+=delta;
        const qrPos=fullMarkdown.search(/\n?\s*QUICK_?REPLIES\s*[:：]/iu);
        const safeEnd=qrPos>=0?qrPos:Math.max(0,fullMarkdown.length-16);
        if(safeEnd>streamedVisibleLen){
         const emitText=fullMarkdown.slice(streamedVisibleLen,safeEnd);
         streamedVisibleLen=safeEnd;
         yield{type:'token',text:emitText};
        }
       }
      }catch{/* ignore partial JSON line */}
     }
    }
   }catch(err){
    trace('customer_service_rag_stream_fallback',{error:String(err)});
   }
   let quickReplies:string[]=[];
   const qrMatch=fullMarkdown.match(/\n?\s*QUICK_?REPLIES\s*[:：]\s*(\[[\s\S]*?\])/iu);
   if(qrMatch){
    try{
     const arr=JSON.parse(qrMatch[1]) as unknown;
     const norm=(s:string)=>s.replace(/[\p{Emoji}\p{P}\s]+/gu,'').toLowerCase();
     const qNorm=norm(question);
     const isValidUserQuickReply=(raw:string)=>{
      const cleaned=raw.replace(/^[^\p{L}\p{N}]+/u,'').trim();
      if(!cleaned||cleaned.length>24)return false;
      // Reject AI-to-user interrogation prefixes and tank-state questions outright
      if(/^(?:你|你们|现在|目前|当前|今天|最近|刚才|刚换|有没有|是不是|几条|多大|停电|换过|加过|喂过|开着|开了|用了|缸里|鱼缸里|鱼身上|平时)/u.test(cleaned))return false;
      if(/(?:现在|目前|当前|大概|实际).{0,4}(?:多少度|几度|多大|几升|几条|什么情况)|(?:鱼缸|缸).{0,4}(?:多大|几升|多深|养了几条)|(?:水温|温度).{0,3}(?:大概|现在|目前)?(?:多少度|几度)[？?]?$/u.test(cleaned))return false;
      const isQuestion=/[？?]$|(?:吗|呢|不|没有)[？?]?$/u.test(cleaned);
      if(isQuestion){
       // A question chip is ONLY valid if it's clearly the USER asking for advice / how-to
       return /(?:怎么|如何|要不要|需要|可以|能否|能不能|适合|多久|多少|为什么|什么|哪|推荐|怎么办|有用吗|行吗|正常吗|安全吗)/u.test(cleaned);
      }
      // Declarative statement chips (user reporting a fact, e.g. "身上没白点，就是不吃食") are valid
      return true;
     };
     if(Array.isArray(arr)){
      quickReplies=arr
       .filter((x):x is string=>typeof x==='string'&&x.trim().length>0&&norm(x)!==qNorm&&isValidUserQuickReply(x))
       .slice(0,3);
     }
    }catch{/* ignore malformed quick replies */}
   }
   let visibleText=fullMarkdown
    .replace(/\n?\s*QUICK_?REPLIES\s*[:：][\s\S]*$/iu,'')
    .replace(/\s*\[S\d+\]/gu,'')
    .replace(/[（(]\s*(?:≤|<=|<|约)?\s*\d+(?:\s*[~～-]\s*\d+)?\s*字\s*[）)]/gu,'')
    .replace(/^---开始---\s*/u,'')
    .replace(/\s*---结束---\s*$/u,'')
    .trim();
   if(!visibleText){
    visibleText=[
     '关于 **'+question.slice(0,30)+'**，先看最常见的几个情况：'+(verifiedSources.length>0?' [S1]':''),
     '',
     '### 🔍 3秒看懂哪种情况',
     '- **先看变化是否持续**：偶尔一下多半没事，一直这样才需要处理。',
     '- **留意鱼的状态**：看看呼吸快不快、游姿稳不稳、体表有没有白点或破损。',
     '',
     '### 💡 现在该怎么做',
     '1. **先稳住环境**：暂时别大幅换水或折腾设备，减少鱼儿受惊。',
     '2. **仔细观察**：对照上面几条，看看最符合哪一种表现。',
     '',
     '方便告诉我你养的是哪种鱼、大概多大的缸吗？',
    ].join('\n');
    for(let i=0;i<visibleText.length;i+=40)yield{type:'token',text:visibleText.slice(i,i+40)};
   }else{
    if(visibleText.length>streamedVisibleLen){
     yield{type:'token',text:visibleText.slice(streamedVisibleLen)};
    }
   }
   let finalText=visibleText+(quickReplies.length?'\n快捷追问：'+quickReplies.join('｜'):'');
   const hasHighRiskIntervention=/(?:下药|加药|药浴|土霉素|甲基蓝|高锰酸钾|抗生素|孔雀石绿|甲醛|硫酸铜|杀菌水|黄粉).{0,20}(?:\d+|克|毫升|mg|g\/L|滴|片|ppm)|(?:触电|漏电|湿手).{0,15}(?:继续|直接|伸手)/iu.test(finalText);
   if(verifiedSources.length===0&&hasHighRiskIntervention){
    const preliminary=composeMissingEvidenceNextStep(question);
    finalText=preliminary?.answer??'现有资料不足以确定原因。先记录你已观察到的现象及其变化；不要凭未经核实的建议执行设备处理或改变鱼缸环境。';
    trace('cs_unverified_operation_withheld',{sourcePromotion:false,usedExistingPreliminary:Boolean(preliminary)});
   }
   yield{type:'stage',stage:'completed'};
   yield{
    type:'result',
    mode:verifiedSources.length>0||hasInAppAuthority?'retrieved_context_plus_general':'general_unverified',
    text:finalText,
    citedSourceIds:verifiedSources.map((_,i)=>'S'+(i+1)),
    ...(hasInAppAuthority?{inAppAuthority:true}:{}),
   };
  };
  // Direct pair assessment is a structured Domain lookup, never livestock
  // execution. Previously livestock_change bypassed the compatibility facts.
  const pairProjection=projectAquaCompatibilityRagAnswer(question);
  if(pairProjection){
   trace('rag_compatibility_domain_projection',{
    status:pairProjection.status,scope:pairProjection.scope,
    ruleCodes:pairProjection.ruleCodes,
    alternatives:pairProjection.alternativeSpeciesIds,
    sourceCount:pairProjection.sources.length,physicalActionPermission:false,
   });
   yield{type:'stage',stage:'retrieving',detail:'正在核对混养规则与对应来源'};
   yield sourceEvent(pairProjection.sources);
   yield{type:'stage',stage:'reviewing_response',detail:'保留风险和正式入缸审核边界'};
   yield{type:'stage',stage:'completed'};
   for(let i=0;i<pairProjection.text.length;i+=80)
    yield{type:'token',text:pairProjection.text.slice(i,i+80)};
   yield{type:'result',mode:pairProjection.sources.length
    ?'retrieved_context_plus_general':'general_unverified',
    text:pairProjection.text,
    citedSourceIds:pairProjection.sources.map((_,i)=>'S'+(i+1))};
   return;
  }
  // Only app-verified navigation / explicit private-data limitation may
  // shortcut scientific RAG. Never trust caller-supplied userId as DB auth.
  // Remains a local opt-in until current React/user journey acceptance.
  if(process.env.AQUA_PRODUCT_HELPDESK_CANARY==='1'){
   const help=resolveAquaProductSupport(question);
   if(help){
    trace('aqua_product_helpdesk_resolution',{intent:help.intent,
     authority:help.authority,readOnly:true,privateDataRead:false});
    yield{type:'stage',stage:'retrieving',detail:'核对 Aqua 产品功能与访问权限'};
    yield{type:'stage',stage:'completed'};
    for(let i=0;i<help.answer.length;i+=80)
     yield{type:'token',text:help.answer.slice(i,i+80)};
    yield{type:'result',mode:'retrieved_context_plus_general',text:help.answer,
     citedSourceIds:[],productIntent:help.intent};
    return;
   }
  }
  let routed=routeTypedConversationTopic(question,history);
  // G1→G3 first divergence: catalog-backed aquatic plant shorthand must
  // correct DOMAIN *before* the ordinary dynamic-RAG branch is selected.
  // Previously the same correction occurred only in the later intent-first
  // flow; document-first was skipped and Qwen answered without sources.
  // Existing catalog plant identity is a routing hint ONLY, never evidence
  // for plant causes, nutrient treatment or any physical operation.
  if(process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT==='1'
   &&process.env.AQUA_G3_DOCUMENT_FIRST_CANARY==='1'
   &&!explicitUnrelatedTopic.test(question)
   &&isCatalogAquaticPlantUserContext(question)
   &&classifyRestrictedActionScope(question)==='none'
   &&classifyAquariumQaRisk(question,'aquarium')!=='high'){
    routed={...routed,outOfScope:false,effectiveDomain:'aquarium',
     reason:'existing_catalog_aquatic_plant_domain_before_dynamic_rag'};
    trace('catalog_plant_domain_before_dynamic_rag',{
     catalogIdentityOnly:true,sourcePermission:false,
     reviewerStillRequired:true,operationPermission:false
    });
  }
  // P0: do not send a simple species husbandry-temperature decision to
  // clinical diagnosis or an open-ended model fallback. The species field
  // is already Reviewed in the canonical registry, so project its range and
  // a generic water-temperature/stability decision directly, with citation.
  // No new model science claim, thermostat setpoint or electrical operation.
  if(process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT==='1'
   &&!routed.outOfScope&&routed.effectiveDomain==='aquarium'
   &&!explicitUnrelatedTopic.test(question)
   &&classifyAquariumQaRisk(question,'aquarium')!=='high'
   &&classifyRestrictedActionScope(question)==='none'
   &&!isPossibleWaterElectricalRisk(question)){
    const verifiedTemperature=buildReviewedTemperatureEquipmentDecision(question);
    if(verifiedTemperature&&validateSource(verifiedTemperature.source)){
     trace('reviewed_species_temperature_need_resolution',{
      unitId:verifiedTemperature.sourceId,
      sourceIds:verifiedTemperature.source.registrySourceIds,
      existingReviewedSpeciesField:true,
      newProfessionalFact:false,publisherFetch:false,
      noModelCalls:true,clinicalDiagnosticIntent:false,
      physicalOperationPermission:false,
     });
     yield{type:'stage',stage:'retrieving',
      detail:'检索已审核的物种水温字段及来源'};
     yield sourceEvent([verifiedTemperature.source]);
     yield{type:'stage',stage:'verifying_claims',
      detail:'核对水温资料范围与缸内实际温度条件，不授权带电安装'};
     yield{type:'stage',stage:'completed'};
     for(let i=0;i<verifiedTemperature.text.length;i+=80)
      yield{type:'token',text:verifiedTemperature.text.slice(i,i+80)};
     yield{type:'result',mode:'retrieved_context_plus_general',
      text:verifiedTemperature.text,citedSourceIds:['S1']};
     return;
    }
  }
  // Product decision 2026-11-14: ordinary RAG is a Qwen-written response
  // over evidence and user history, never a concatenation of statementZh.
  // The old source-only printers are retained only as historical/safety
  // implementations; an ordinary G3 request must not fall through to them.
  const previousUserForDynamic=[...history].reverse().find(h=>h.role==='user')?.content??'';
  const groundedStateCorrection=isAquaGroundedStateCorrection(question,history);
  const sameAquariumSubject=(q:string,previous:string)=>
   (/(?:气泵|空气泵|增氧泵|打氧泵)/u.test(q)
      &&/(?:气泵|空气泵|增氧泵|打氧泵)/u.test(previous))
   ||(/(?:水草|叶片|植物|老叶|新叶)/u.test(q)
      &&/(?:水草|叶片|植物|老叶|新叶)/u.test(previous))
   ||(/(?:鱼群|灯鱼|鱼类|小鱼|观赏鱼)/u.test(q)
      &&/(?:鱼群|灯鱼|鱼类|小鱼|观赏鱼)/u.test(previous))
   ||(/(?:虾|蜕壳|脱壳|换壳)/u.test(q)
      &&/(?:虾|蜕壳|脱壳|换壳)/u.test(previous));
  const ordinaryUserFollowup=history.length>=2
   &&history.at(-1)?.role==='assistant'
   &&isAquariumUserDomainAnchor(previousUserForDynamic)
   &&/^(?:补充|那|如果|接下来|下一步|这些|这种|我观察到)/u.test(question)
   &&!explicitUnrelatedTopic.test(question)
   &&(sharesCurrentUserObservation(question,history)
      ||sameAquariumSubject(question,previousUserForDynamic));
  // Isolated document-first follow-up route: use actual USER conversation
  // intent, not a finite list of species or topic aliases. A short "补充"
  // may be classified ambiguous while clearly continuing the aquarium
  // conversation; do not divert it to the old scripted RAG path.
   // A true SOURCE-REVIEWED third-turn continuation must not be diverted by
   // lexical intent routing just because the immediately previous USER
   // message omitted the word 'fish'. This is only a local canary, requires
   // the exact server-issued previous answer and a same-task decision query,
   // and never inherits authority on an unrelated topic.
   const previousLedgerAssistant=history.at(-1)?.role==='assistant'
    ?history.at(-1)!.content:'';
   const previousLedgerUser=[...history].reverse()
    .find(h=>h.role==='user')?.content??'';
   const verifiedEvidenceContinuation=
    process.env.AQUA_G3_CROSS_TURN_EVIDENCE_CANARY==='1'
    &&history.length>=2&&Boolean(previousLedgerAssistant)
    &&!explicitUnrelatedTopic.test(question)
    &&isAquaG3ReasonUpdateIntent(question)
    &&Boolean(evidenceLedger.find(previousLedgerUser,previousLedgerAssistant));
   if(process.env.AQUA_G3_FOLLOWUP_DIAG_CANARY==='1'
    &&history.length>=2&&previousLedgerAssistant)
    trace('g3_verified_source_continuation_route_audit',{
     intentRecognized:isAquaG3ReasonUpdateIntent(question),
     priorSourceLedgerExists:Boolean(evidenceLedger.find(
      previousLedgerUser,previousLedgerAssistant)),
     routeAdmitted:verifiedEvidenceContinuation,
     unrelatedTopic:explicitUnrelatedTopic.test(question),
     assistantProseAsScientificEvidence:false,actionPermission:false
    });   const documentFirstContinuation=process.env.AQUA_G3_DOCUMENT_FIRST_CANARY==='1'
    &&(isAquaGroundedDocumentContinuation(question,history,routed)
      ||verifiedEvidenceContinuation);
  // Routing may be lexical-out-of-scope despite a tightly grounded USER
  // continuation (e.g. "其中一条...后者..."). Restore only the domain;
  // current risk, source, independent Reviewer and action gates still apply.
  if(documentFirstContinuation&&routed.outOfScope){
   routed={...routed,outOfScope:false,effectiveDomain:'aquarium',
    reason:'user_observation_topic_continuity'};
   trace('g3_user_grounded_continuation_domain',{previousUserOnly:true,
    sourcePermission:false,actionPermission:false});
  }
  const actionScopeText=normalizeNegatedStockingState(question);
  // An explicit refusal to open powered equipment is not an action request.
  // Preserve every other affirmative unsafe verb and ALL separate scope gates.
  const affirmativeActionScopeText=stripExplicitlyNegatedPoweredWork(actionScopeText);
   // Local-only: retrieve auditor-reviewed source facts for LOW-RISK
   // symptom questions without granting diagnosis or physical-action rights.
   // Users can say "鱼侧翻" without explicitly saying "鱼缸".
   const documentFirstReadOnlySymptom=
    process.env.AQUA_G3_DOCUMENT_FIRST_CANARY==='1'
    &&isDescriptiveAnimalSymptomQuestion(question)
    &&classifyAquariumQaRisk(question,'aquarium')!=='high'
    &&!explicitUnrelatedTopic.test(question)
    &&/(?:鱼|虾|观赏鱼|水族)/u.test(question)
    &&/(?:为什么|为何|原因|怎么回事|可能|哪些表现|如何区分|怎样判断|起什么作用|有什么作用|是什么作用|功能|(?:如何|怎么).{0,8}(?:调节|工作))/u.test(question);
   // The legacy domain classifier may label natural low-risk aquarium
   // user language ('我的鱼歪斜着游，为什么') as out_of_scope. In a
   // local G3 pilot, route the explicitly AQUARIUM-situated WHY task to
   // the SAME verified-source pipeline, not an unchecked model fallback.
   // This is intent routing only, never source truth or operation approval.
   const g3FishBehaviorSubject=/(?:鱼(?!缸)|虾)/u.test(question)
    &&/(?:游|水质|水里|水中|鱼缸|缸里|下潜|浮|沉|鳍|鳃|姿态|呼吸|水族|鱼群)/u.test(question);
   const g3ReadOnlyAquariumWhy=process.env.AQUA_G3_DOCUMENT_FIRST_CANARY==='1'
    &&(g3FishBehaviorSubject
     ||/(?:观赏鱼|鱼缸|水族|水草|鱼鳍|鱼体|鱼群|气泵|增氧泵|过滤器|灯鱼)/u.test(question))
    &&/(?:为什么|为何|原因|怎么回事|可能|区分|解释|判断|意味着)/u.test(question)
    &&classifyAquariumQaRisk(question,'aquarium')!=='high'
    &&!explicitUnrelatedTopic.test(question);
   // Source-backed fish behavior: user phrases need not explicitly
   // contain "fish tank". This is a DOMAIN route, not stocking or
   // separation authorization. Reviewed source and action gates remain.
   const reviewedAquariumBehaviorIntent=hasReviewedFishBehaviorAnchor(question);
   // A read-only, two-alternative comparison is not a treatment
   // intervention. A broad canonical care-guide HIGH risk label must not
   // replace the source-approved G3 investigation when the user reports
   // no urgent animal sign and requests NO physical action. Keep the
   // strict affirmative safety/action exclusion gates below intact.
   const readOnlySourceComparison=
    process.env.AQUA_G3_DOCUMENT_FIRST_CANARY==='1'
    &&routed.effectiveDomain==='aquarium'
    &&Boolean(extractAquaG3ComparedSides(question))
    &&!isDescriptiveAnimalSymptomQuestion(question)
    &&classifyRestrictedActionScope(question)==='none'
    &&!/(?:急救|紧急|死亡|死鱼|浮头|大口喘|呼吸急促|出血|漏电|触电|带电)/u.test(
      question.replace(/(?:没有|没|未见|并无)(?:明显)?(?:浮头|大口喘气|喘气|呼吸急促)/gu,''))
    &&!explicitUnrelatedTopic.test(question);
   const dynamicOrdinary=isTestStub&&process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT==='1'
    &&process.env.AQUA_M0_DYNAMIC_RAG_V1!=='0'
    &&((!routed.outOfScope&&routed.effectiveDomain==='aquarium')
     ||ordinaryUserFollowup||documentFirstContinuation||documentFirstReadOnlySymptom
     ||g3ReadOnlyAquariumWhy||reviewedAquariumBehaviorIntent)
   &&classifyRestrictedActionScope(question)==='none'
   &&classifyRestrictedActionScope(actionScopeText)==='none'
   // A diagnostic-uncertainty QUESTION may be tagged high risk even if
   // it requests no intervention. Only a verified in-memory Publisher-SHA
   // conversation continuation may compare USER observations with that
   // already-approved source. Drug/stocking/electric-action restrictions
   // remain unconditional, and no individual diagnosis is authorized.
   &&(classifyAquariumQaRisk(question,'aquarium')!=='high'
      ||verifiedEvidenceContinuation||readOnlySourceComparison)
    &&(!isDescriptiveAnimalSymptomQuestion(question)
      ||documentFirstReadOnlySymptom||verifiedEvidenceContinuation)
   &&!/(?:加药|下药|投药|用药|剂量|盐浴|捞鱼|混养|加鱼(?!之间)|放鱼|漏电|触电|带电|断电|停泵|拆机|拆泵|维修|换水|调温|调整水温|除藻剂|氨中毒|感染|疾病|腐烂)/u.test(affirmativeActionScopeText);
  if(dynamicOrdinary){
   const previous=history.filter(h=>h.role==='user').map(h=>h.content).slice(-2);
   const cause=/(?:原因|为什么|为何|怎么回事|可能|诱因)/u.test(question);
   const goal={task:(cause?'cause':'observation') as 'cause'|'observation',
    subjectQuote:question.slice(0,100),target:question.slice(0,100),searchTerms:[]};
   // P0 isolation: the SAME React/SSE entry can execute verified English
   // document passages -> live Qwen writer -> independent NLI -> display.
   // No per-question topic map, Chinese gloss or prebuilt response is input.
   // Canary is local/opt-in; the production/3135 default stays unchanged.
   if(process.env.AQUA_G3_DOCUMENT_FIRST_CANARY==='1'){
    yield{type:'stage',stage:'retrieving',
     detail:'按当前提问与用户历史动态检索可信英文原文段落'};
      // Reuse the SAME canonical retrieval units used by species detail,
      // compatibility evidence and Care professional atoms. A verified
      // structured field is not an English publisher excerpt and must never
      // be disguised as one to get through the document-only NLI reviewer.
      // Multi-fact source-first: the canonical registry already reviewed
      // every field. Qwen proposes ONLY newly combined relations; an
      // INDEPENDENT Reviewer accepts/rejects those new relationships. This
      // never sends Reviewed fields back through a pointless full-fact audit.
      if(process.env.AQUA_G3_MULTI_REVIEWED_EXPLANATION_CANARY==='1'){
       const evidence=retrieveAquaG3MultipleReviewedFacts(question,previous)
        ??retrieveAquaG3ReviewedCareMultiFacts(question,previous);
       trace('g3_multi_reviewed_retrieval',{
        facts:evidence?.facts.length??0,sources:evidence?.sources.length??0,
        reviewedFactsReused:Boolean(evidence),basis:evidence?.basis??'species_fields',
        newDatasetIngest:false,
        publisherFetch:false,physicalActionPermission:false
       });
       if(evidence){
        yield{type:'stage',stage:'generating',
         detail:'Qwen正结合多个已审物种／专业养护事实分析'};
        // This LOCAL branch has a joint deadline with Reviewer reserve.
        const twoCallBudget=createAquaG3ReviewedTwoCallBudget();
        let failedStage:'writer'|'reviewer'='writer';
        let claims:readonly AquaG3NovelClaim[]=[],reviews:readonly AquaG3NovelReview[]|null=null;
        try{
         const writerBudget=twoCallBudget.forStage('writer',signal);
         trace('g3_multi_reviewed_call_budget',{
          stage:'writer',limitMs:writerBudget.limitMs,
          remainingMs:writerBudget.remainingMs,transportRetry:false,
          independentReviewReserved:true});
         const writerRaw=await generate([
          {role:'system',content:AQUA_G3_MULTI_REVIEWED_RELATION_WRITER},
          {role:'user',content:JSON.stringify({
           question,currentUserObservation:question,
           priorUserObservations:previous,basis:evidence.basis??'species_fields',
           taskObligations:extractQuestionObligations(question),
           requireIndependentReadOnlyCheck:aquaG3RequestsNewObservation(question),
           alreadyReviewedFacts:evidence.facts.map(f=>({
            id:f.id,statement:f.statement,speciesName:f.speciesName,
            dimension:f.dimension,unitId:f.unitId,provenance:f.provenance
           })),permission:'read_only_interpretation_only',
           citationsServerOwned:true
          })}
         ],writerBudget.signal);
         const proposed=parseAquaG3NewClaims(writerRaw,evidence,question);
         if(!proposed)trace('g3_multi_reviewed_writer_field_diagnostic',
          diagnoseAquaG3NovelWriterContract(writerRaw,evidence));
         trace('g3_multi_reviewed_writer_contract',{
          accepted:Boolean(proposed),newClaims:proposed?.length??0,
          alreadyReviewedClaimsToRecheck:0,
          priorFactSourceShaUnchanged:true,operatorPermission:false
         });
         if(proposed&&proposed.length){
          claims=proposed;
          yield{type:'stage',stage:'verifying_claims',
           detail:'独立Reviewer只审核模型新增的比较和推断'};
          failedStage='reviewer';
          const reviewerBudget=twoCallBudget.forStage('reviewer',signal);
          trace('g3_multi_reviewed_call_budget',{
           stage:'reviewer',limitMs:reviewerBudget.limitMs,
           remainingMs:reviewerBudget.remainingMs,transportRetry:false,
           alreadyReviewedFactsRechecked:0});
          const reviewRaw=await generate([
           {role:'system',content:AQUA_G3_MULTI_REVIEWED_NOVEL_CLAIM_REVIEW},
           {role:'user',content:JSON.stringify({
            question,currentUserObservation:question,
            priorUserObservations:previous,basis:evidence.basis??'species_fields',
            alreadyReviewedFacts:evidence.facts.map(f=>({
             id:f.id,statement:f.statement,
             dimension:f.dimension,speciesName:f.speciesName
            })),
            newClaims:claims.map((c,index)=>({...c,index})),
            expectedDecisionIndexes:claims.map((_,index)=>index),
            onlyReviewNewRelationships:true,
            priorScientificFactReviewNotRequested:true,
            conditionDistinctionGoal:/(?:区分|分辨|区别|不同)/u.test(question),
            physicalActionAuthorization:false
           })}
          ],reviewerBudget.signal);
          reviews=parseAquaG3IndependentNovelReview(reviewRaw,claims,evidence);
          if(!reviews)trace('g3_multi_reviewed_reviewer_schema_diagnostic',
           diagnoseAquaG3IndependentReviewContract(reviewRaw,claims,evidence));
          if(process.env.AQUA_G3_LOCAL_FIELD_DIAGNOSTIC==='1')
           trace('g3_multi_reviewed_field_level_evidence',{
            items:claims.map((c,index)=>({index,claim:c.text,
             supportingFactIds:c.factIds,
             reviewerStatus:reviews?.[index]?.status??'invalid_review',
             reasonCode:reviews?.[index]?.reasonCode??'not_reported'})),
            syntheticTestOnly:true,physicalActionPermission:false
           });
          trace('g3_multi_reviewed_independent_new_claim_audit',{
           reviewerReturnedValidSchema:Boolean(reviews),
           reviewedOnlyNewClaims:claims.length,
           alreadyReviewedFieldsReaudited:0,
           approved:reviews?.filter(r=>r.status==='supported').length??0,
           rejected:reviews?.filter(r=>r.status!=='supported').length??claims.length,
           noPermissionToStockMedicateRepair:true
          });
         }
        }catch(error){
         const failure=String(error);
         trace('g3_multi_reviewed_model_failure',{
          failedStage,errorClass:error instanceof Error?error.name:'unknown',
          failureCategory:/AQUA_G3_REVIEWED_.*BUDGET_EXHAUSTED/u.test(failure)
           ?'insufficient_stage_budget'
           :/(?:timeout|abort)/iu.test(failure)?'timeout_or_abort'
           :/AQUA_MODELSCOPE_TRANSPORT_FAILURE/u.test(failure)?'transport_failure'
           :'model_or_contract_failure',
          previouslyReviewedFactsRemainUsable:true,
          scientificNewRelationDenied:true
         });
        }
        const projected=projectAquaG3ReviewedMultiExplanation(evidence,claims,reviews,question);
        trace('g3_multi_reviewed_task_completeness',{
         complete:projected.meaningful,
         dimensionsCovered:projected.dimensionComplete,
         proposed:projected.newClaimProposed,approved:projected.newClaimApproved,
         sourceConditionContrastAdmitted:projected.sourceConditionContrastAdmitted,
         sourceBackedPassiveCheckAdmitted:projected.sourceBackedPassiveCheckAdmitted,
         newObservationRequired:projected.newObservationRequired,
         safeDiscriminatorAdmitted:projected.safeDiscriminatorAdmitted,
         sourceReused:true,operationPermission:false
        });
        yield sourceEvent([...evidence.sources]);
        yield{type:'stage',stage:'reviewing_response',
         detail:projected.meaningful
          ?'已保留经独立审核的综合关系'
          :'综合推断尚未核准，只展示原有已审事实'};
        yield{type:'stage',stage:'completed'};
        for(let i=0;i<projected.text.length;i+=80)
         yield{type:'token',text:projected.text.slice(i,i+80)};
        yield{type:'result',mode:'retrieved_context_plus_general',
         text:projected.text,citedSourceIds:projected.citedSourceIds,
         g3EvidenceTask:{
          complete:projected.meaningful,
          safeDiscriminatorAdmitted:projected.safeDiscriminatorAdmitted,
          multiSourceReview:true,
          reviewedOutcomeContrast:projected.meaningful,
          alternativeSideAuditEnabled:false
         }};
        return;
       }
      }

      if(process.env.AQUA_G3_UNIFIED_REVIEWED_FACT_CANARY==='1'){
       const structured=retrieveAquaG3UnifiedReviewedFact(question,previous);
       trace('g3_unified_reviewed_retrieval',{
        status:structured?'reviewed_direct_fact':'no_direct_structured_fact',
        unitId:structured?.id??null,kind:structured?.kind??null,
        sourceReviewReused:Boolean(structured),publisherFetch:false,
        pendingGuideAuthority:false,physicalActionPermission:false,
        compatibilityVerdictPermission:false
       });
       if(structured){
        const fact={id:structured.id,sourceId:structured.id,
         statement:structured.statement,quote:structured.quote};
        // The canonical fact itself is usable without asking the model to
        // "approve" it again. Optional Qwen wording must pass a fresh
        // sentence-level program audit; otherwise retain only the exact fact.
        let display='结论：'+structured.statement+' [S1]';
        let groundedWriterAccepted=false;
        if(process.env.AQUA_G3_UNIFIED_FACT_WRITER_CANARY==='1'){
         try{
          const raw=await generate([
           {role:'system',content:GROUNDED_OBLIGATION_WRITER_PROMPT},
           {role:'user',content:JSON.stringify({
            question,obligations:extractQuestionObligations(question),
            facts:[fact],scope:'reviewed_structured_fact_only',
            physicalActionAuthorization:false,
            noNewProfessionalFacts:true
           })}
          ],kimiG3Budget?kimiG3Budget.limitSignal(signal):signal);
          const checked=auditGroundedObligationDraft(raw,question,[fact]);
          // Diagnostic only: never log model text or user/source payload.
          let parsedShape:unknown;try{parsedShape=JSON.parse(raw);}catch{}
          const parsedObject=parsedShape&&typeof parsedShape==='object'
           &&!Array.isArray(parsedShape)?parsedShape as Record<string,unknown>:null;
          trace('g3_unified_fact_writer_shape_audit',{
           parseableJson:Boolean(parsedObject),
           returnedFields:parsedObject?Object.keys(parsedObject).slice(0,6):[],
           answerItems:Array.isArray(parsedObject?.answers)
            ?parsedObject.answers.length:null,
           validatorAccepted:Boolean(checked),
           rawChars:raw.length,sourceAuthorityUnchanged:true
          });
          if(checked&&checked.sourceIds.includes(structured.id)){
           display=checked.text;groundedWriterAccepted=true;
          }
         }catch(error){
          trace('g3_unified_fact_writer_failure',{
           errorClass:error instanceof Error?error.name:'unknown',
           sourceAuthorityUnchanged:true
          });
         }
        }
        trace('g3_unified_fact_writer_audit',{
         accepted:groundedWriterAccepted,
         modelRequiredForReviewedFact:false,
         fallback:'exact_canonical_fact',sourceId:structured.id,
         noNewActions:true,noUnknownSourcePromotion:true
        });
        yield sourceEvent([structured.source]);
        yield{type:'stage',stage:'verifying_claims',
         detail:'复用已审物种／养护事实，核对对象、字段和来源'};
        yield{type:'stage',stage:'reviewing_response'};
        yield{type:'stage',stage:'completed'};
        for(let i=0;i<display.length;i+=80)
         yield{type:'token',text:display.slice(i,i+80)};
        yield{type:'result',mode:'retrieved_context_plus_general',
         text:display,citedSourceIds:['S1']};
        return;
       }
      }

    try{
     // G3 local-only evidence continuation. Only server-owned, source-reviewed
     // facts can enter the cache; plain assistant/user text never grants proof.
     if(process.env.AQUA_G3_CROSS_TURN_EVIDENCE_CANARY==='1'
       &&history.length>=2&&history.at(-1)?.role==='assistant'
       &&isAquaG3ReasonUpdateIntent(question)){
      const priorAssistant=history.at(-1)?.content??'';
      const priorUser=[...history].reverse().find(h=>h.role==='user')?.content??'';
      const priorCauses=evidenceLedger.find(priorUser,priorAssistant);
      if(priorCauses){
       trace('g3_cross_turn_ledger_read',{causes:priorCauses.length,
        sourceRevalidated:true,assistantProseAsSource:false});
        // P0 local canary: one independent Reviewer covers ALL previously
        // visible, SHA-revalidated publisher facts instead of just one.
        // The initial USER explicitly asked to compare two hypotheses.
        // With source-reviewed visible atoms in the SHA ledger, a follow-up
        // asking which NEW outcomes support/weaken which side must review
        // BOTH original sources. The old single-source branch can silently
        // discard half the comparison. This is routing, not scientific PASS.
        const priorTwoSideComparison=process.env.AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY==='1'
         &&Boolean(extractAquaG3ComparedSides(priorUser));
        const multiReviewEnabled=process.env.AQUA_G3_MULTI_SOURCE_FOLLOWUP_REVIEW_CANARY==='1'
         ||priorTwoSideComparison;
        trace('g3_cross_turn_comparison_review_route',{
         priorTwoSideComparison,reviewedVisibleSourceCount:priorCauses.length,
         multiReviewEnabled,sourceShaRevalidated:true,
         reviewerStillRequired:true,operationPermission:false});
        if(multiReviewEnabled
         &&(priorCauses.length>1
          ||process.env.AQUA_G3_MULTI_VISIBLE_OUTCOME_AUDIT_CANARY==='1')){
         yield{type:'stage',stage:'verifying_claims',
          detail:'正在对照多项专业原文与本轮新观察'};
         let multiReviewerFailed=false;
         let independentReviewerCalls=0;
         const auditedGenerate:typeof generate=(messages,requestSignal)=>{
          independentReviewerCalls++;
          return generate(messages,requestSignal);
         };
         const updates=await assessAquaG3MultiEvidenceUpdate({
          currentUser:question,causes:priorCauses,generate:auditedGenerate,signal,
          // Preserve the full USER-visible outcome matrix and independent
          // second-result review for genuine two-sided follow-ups, even if
          // unrelated global canary flags were not manually combined.
          requireExactVisibleOutcomeReview:priorTwoSideComparison,
          priorUserObservations:evidenceLedger.observations(
           priorUser,priorAssistant),
          onReviewerFailure:reason=>{
           multiReviewerFailed=true;
           trace('g3_cross_turn_multi_source_review_unavailable',{
            reason,sourceRevalidated:true,noAnswerPromotion:true});
          },
          onDispositionAudit:row=>trace(
           'g3_cross_turn_independent_condition_effect_audit',{
            ...row,sourceShaRevalidated:true,modelWriterReuse:false,
            dangerousActionPermission:false
           }),          onSecondDispositionAudit:row=>trace(
           'g3_cross_turn_second_reviewer_outcome_audit',{
            ...row,sourceShaRevalidated:true,modelWriterReuse:false,
            dangerousActionPermission:false
            })});         const rendered=renderAquaG3MultiEvidenceUpdate(updates,{
          reviewCompleted:!multiReviewerFailed,
          certaintyAsked:aquaG3AsksForCertainty(question)});
         const carried=evidenceLedger.carryMulti(priorUser,priorAssistant,
          question,rendered.text,updates);
         yield sourceEvent(rendered.sources.map(c=>({
          id:c.documentId,title:c.publisher+' 原始资料',
          url:c.url,excerpt:c.originalEnglish,kind:'external' as const,
          checked:true})));
         trace('g3_cross_turn_multi_source_review',{
          reviewed:updates.length,sourceCount:rendered.sources.length,
          reviewerCompleted:!multiReviewerFailed,
          supports:updates.filter(u=>u.status==='supports').length,
          weakens:updates.filter(u=>u.status==='weakens').length,
          unresolved:updates.filter(u=>u.status==='unresolved').length,
           carriedForward:carried,independentReviewerCalls,
           sourceIsolationCanary:process.env.AQUA_G3_SOURCE_ISOLATED_REVIEW_CANARY==='1',          revalidatedPublisherSha:true,noInferredInverse:true,
          physicalActionPermission:false});
         yield{type:'stage',stage:'reviewing_response'};
         yield{type:'stage',stage:'completed'};
         for(let i=0;i<rendered.text.length;i+=80)
          yield{type:'token',text:rendered.text.slice(i,i+80)};
         yield{type:'result',mode:'retrieved_context_plus_general',
          text:rendered.text,citedSourceIds:rendered.sources.map((_,i)=>'S'+(i+1)),
          g3EvidenceTask:{complete:false,safeDiscriminatorAdmitted:false,multiSourceReview:true}};
         return;
        }
        try{        yield{type:'stage',stage:'verifying_claims',
         detail:'正在对照上一轮审核资料与本次观察，并独立核对判断变化'};
        const delta=await assessAquaG3EvidenceUpdate({
         currentUser:question,causes:priorCauses,generate,signal,
         priorUserObservations:evidenceLedger.observations(
          priorUser,priorAssistant)});
        if(delta){
         const text=renderAquaG3EvidenceUpdate(delta,{certaintyAsked:aquaG3AsksForCertainty(question)});
         const carried=evidenceLedger.carry(priorUser,priorAssistant,
          question,text,delta);
         const c=delta.cause;
         yield sourceEvent([{id:c.documentId,title:c.publisher+' 原始资料',
          url:c.url,excerpt:c.originalEnglish,kind:'external',checked:true}]);
         trace('g3_cross_turn_evidence_update',{status:delta.status,
          approval:delta.approval,carriedForward:carried,
          sources:1,independentRelationReview:true,sourceRevalidated:true,
          userFactNotPublisher:true});
         yield{type:'stage',stage:'reviewing_response'};
         yield{type:'stage',stage:'completed'};
         for(let i=0;i<text.length;i+=80)
          yield{type:'token',text:text.slice(i,i+80)};
         yield{type:'result',mode:'retrieved_context_plus_general',
          text,citedSourceIds:['S1'],
          g3EvidenceTask:{complete:false,safeDiscriminatorAdmitted:false,multiSourceReview:false}};
         return;
        }
        // A rejected comparative inference is NOT permission to replay the
        // entire old RAG chain (observed 65s timeout). Preserve only the
        // revalidated PRIOR publisher fact and user verbatim observation.
        // This is an explicitly PARTIAL answer, never reviewed reasoning.
        const c=priorCauses[0];
        const text=renderAquaG3EvidenceUpdate({
         status:'unresolved',approval:'conservative_no_inference',
         cause:c,observedQuote:question.slice(0,140),
         explanation:'',limit:''},{certaintyAsked:aquaG3AsksForCertainty(question)});
        const carried=evidenceLedger.carry(priorUser,priorAssistant,
         question,text,{status:'unresolved',approval:'conservative_no_inference',
          cause:c,observedQuote:question.slice(0,140),explanation:'',limit:''});
        trace('g3_cross_turn_evidence_update',{status:'unresolved',
         approval:'source_bound_partial_after_rejected_comparison',
         carriedForward:carried,sourceRevalidated:true,
         independentRelationReview:true,
         independentComparisonApproved:false,userFactNotPublisher:true});
        yield sourceEvent([{id:c.documentId,title:c.publisher+' 原始资料',
         url:c.url,excerpt:c.originalEnglish,kind:'external',checked:true}]);
        yield{type:'stage',stage:'reviewing_response',
         detail:'比较推断未获批准，只保留原有可信事实和已报告观察'};
        yield{type:'stage',stage:'completed'};
        for(let i=0;i<text.length;i+=80)
         yield{type:'token',text:text.slice(i,i+80)};
        yield{type:'result',mode:'retrieved_context_plus_general',
         text,citedSourceIds:['S1'],
         g3EvidenceTask:{complete:false,safeDiscriminatorAdmitted:false,multiSourceReview:false}};
        return;
       }catch(err){
        trace('g3_cross_turn_evidence_update',{status:'review_or_model_failed',
         errorType:err instanceof Error?err.name:'unknown',
         sourceRevalidated:true,independentComparisonApproved:false});
        // Reviewer transport errors are not scientific evidence failures.
        // Only a previously verified source is cited; do not re-run a full
        // Writer chain or falsely announce an updated causal judgment.
        const c=priorCauses[0];
        const text='PARTIAL · 本轮独立审核未完成。\n'
         +'上轮已核准的一般资料：'
         +c.text.replace(/[。；;]+$/u,'')+' [S1]。\n'
         +'新观察尚未经过独立来源对照，无法据此调整原因排序；'
         +'不能据此排除其他可能性，也不会生成未经核验的处置建议。';
        yield sourceEvent([{id:c.documentId,title:c.publisher+' 原始资料',
         url:c.url,excerpt:c.originalEnglish,kind:'external',checked:true}]);
        yield{type:'stage',stage:'reviewing_response',detail:'独立来源审核未完成，只保留此前可信资料'};
        yield{type:'stage',stage:'completed'};
        for(let i=0;i<text.length;i+=80)
         yield{type:'token',text:text.slice(i,i+80)};
        yield{type:'result',mode:'retrieved_context_plus_general',
         text,citedSourceIds:['S1'],
         g3EvidenceTask:{complete:false,safeDiscriminatorAdmitted:false,multiSourceReview:false}};
        return;
       }
      }
      // The previous independently accepted SIGN remains a trustworthy
      // source fact only after fresh SHA+publisher revalidation. It is not
      // a reviewed cause, so this path NEVER infers a directional diagnosis.
      const priorSigns=!priorCauses
       ?evidenceLedger.findSigns(priorUser,priorAssistant):null;
      if(priorSigns?.length){
       const sign=priorSigns[0];
       const observed=question.replace(/^(?:补充(?:说明)?|更新|刚才)[：:]?/u,'')
        .split(/[。！？?!]/u)[0].trim().slice(0,140);
       if(observed.length>=8){
        const text='直接回答：本次新增观察尚不能由已有原文直接判定会增强或削弱哪一种病因。'
         +'先前经独立核验的线索仍然成立为一般可能性：'
         +sign.text.replace(/[。；;]+$/u,'')+' [S1]。'
         +'\n你补充的观察：「'+observed+'」。'
         +'\n判断边界：这份英文资料只支持上述可能迹象，'
         +'不足以证明这次新增细节能够改变某个病因的可信度；'
         +'不能因此确诊，也不能当作排除其他原因的证据。';
        const carried=evidenceLedger.carrySign(priorUser,priorAssistant,
         question,text);
        trace('g3_cross_turn_sign_evidence_update',{
         status:'new_observation_causal_direction_not_supported',
         persistedIndependentAudit:true,revalidatedPublisherSha:true,
         userFactNotPublisher:true,noNewScientificClaim:true,
         noNewModelCall:true,carriedForward:carried});
        yield sourceEvent([{id:sign.documentId,title:sign.publisher+' 原始资料',
         url:sign.url,excerpt:sign.originalEnglish,kind:'external',checked:true}]);
        yield{type:'stage',stage:'reviewing_response',
         detail:'已保留上轮独立核验的迹象，并核对新增信息的证据边界'};
        yield{type:'stage',stage:'completed'};
        for(let i=0;i<text.length;i+=80)
         yield{type:'token',text:text.slice(i,i+80)};
        yield{type:'result',mode:'retrieved_context_plus_general',
         text,citedSourceIds:['S1']};
        return;
       }
      }
     }
     const previousAssistantForDecision=[...history].reverse()
      .find(h=>h.role==='assistant')?.content??'';
     const followupDecision=process.env.AQUA_G3_FOLLOWUP_OBSERVATION_DELTA_CANARY==='1'
      &&previous.length>0
      &&isAquaFollowupObservationDecisionIntent(
       question,previousAssistantForDecision);
      // A question is not permission to search the web. Review EXISTING
      // Care, Species and SHA-backed local publisher evidence first.
      // External originals are fallback candidates only for a PROVED
      // missing source relation, never to repair a rejected Reviewer decision.
      const publisherSupplementEnabled=
       process.env.AQUA_G3_DYNAMIC_PUBLISHER_CANARY==='1'
       &&process.env.AQUA_G3_DOCUMENT_FIRST_CANARY==='1';
      // A single fully reviewed source batch is a useful PARTIAL answer;
      // do not spend another Writer call merely to force task completion.
      // This budget applies only to the explicitly selected cloud-hybrid
      // LOCAL canary; the existing independent review remains mandatory.
      const cloudHybridSingleReview=
       process.env.AQUA_G3_DOCUMENT_FIRST_CANARY==='1'
       &&process.env.AQUA_G3_HYBRID_RETRIEVAL_CANARY==='1'
       &&process.env.AQUA_G3_HYBRID_PROVIDER==='bailian';
      let hasReviewedSourceClaims=false;
      const runWithCorpus=(corpus?:ReturnType<typeof buildAquaG3DocumentCorpus>)=>
       runAquaG3DocumentFirst({
        question,historyUser:previous,followupObservationDecision:followupDecision,
        ...(corpus?{corpus}:{}),
        // Explicit local-only opt-in; does not touch the production API.
        unifiedHybridRetrieval:process.env.AQUA_G3_DOCUMENT_FIRST_CANARY==='1'
         &&process.env.AQUA_G3_HYBRID_RETRIEVAL_CANARY==='1',
        unifiedHybridProvider:process.env.AQUA_G3_HYBRID_PROVIDER==='bailian'
         ?'bailian':'ollama',
        onUnifiedRetrieval:detail=>trace('g3_unified_hybrid_retrieval',detail),
        generate:kimiG3Budget
         ?(messages,s)=>generate(messages,kimiG3Budget.limitSignal(s)):generate,
        signal,
        onPhase:phase=>trace('document_first_phase',{phase}),
        onRealKnowledge:info=>trace('document_first_real_knowledge_catalog',info),
        onAuditedAttempt:entry=>{
         if(entry.approved.length>0)hasReviewedSourceClaims=true;
         trace('g3_independent_source_review_attempt',entry);
        },
        shouldContinueAfterAuditedAttempt:()=>{
         if(cloudHybridSingleReview&&hasReviewedSourceClaims){
          trace('g3_cloud_hybrid_requery_skipped',{
           hasIndependentlyApprovedFacts:true,
           noUnverifiedClaimPromotion:true,
           taskCompletenessNotWaived:true,
           reason:'bounded_writer_review_pair_after_source_approval'
          });
          return false;
         }
         const canContinue=kimiG3Budget
          ?kimiG3Budget.canStartModelCall():true;
         if(!canContinue)trace('g3_kimi_budget_requery_skipped',{
          remainingMs:kimiG3Budget?.remainingMs()??null,
          existingClaimsStillRequireIndependentReview:true,
          taskCompletenessNotWaived:true});
         return canContinue;
        }
       });
      let documentResult=await runWithCorpus();
      const acquisition=decideAquaG3PublisherAcquisition({
       enabled:publisherSupplementEnabled,
       priorUserTurns:previous.length,
       localStatus:documentResult.status,
       localTaskComplete:documentResult.completeForQuestion,
       sourceGapReason:documentResult.sourceGapReason,
       localSourcePassages:documentResult.sourcePassages.length,
       remainingBudgetMs:kimiG3Budget?.remainingMs()
      });
      trace('g3_publisher_acquisition_policy',{
       ...acquisition,existingSources:documentResult.sourcePassages.length,
       localClaims:documentResult.claims.length,
       reviewerRejections:documentResult.rejected.length,
       notADataImport:true,operationPermission:false
      });
      if(acquisition.shouldFetch&&!signal?.aborted){
       const original=buildAquaG3DocumentCorpus();
       const dynamic=await discoverAquaG3DynamicPublisherCandidates(question,{
        maxNetworkMs:kimiG3Budget
         ?Math.max(5000,Math.min(28000,kimiG3Budget.remainingMs()-60000))
         :24000
       });
       trace('g3_dynamic_publisher_candidates',{
        ...dynamic.diagnostic,trigger:acquisition.reason,
        authority:'candidate_only_four_axis_still_mandatory',
        staticPublisherDocuments:original.documents.length,
        candidatePublisherDocuments:dynamic.documents.length,
        expertSignoff:false,physicalActionPermission:false
       });
       if(dynamic.documents.length>0
         &&(!kimiG3Budget||kimiG3Budget.canStartModelCall())){
        const supplemented=await runWithCorpus({...original,
         documents:[...original.documents,...dynamic.documents],
         verifiedSnapshots:[...original.verifiedSnapshots,...dynamic.verifiedSnapshots]
        });
        const takeSupplement=supplemented.completeForQuestion
         ||(!documentResult.claims.length&&supplemented.claims.length>0);
        trace('g3_publisher_supplement_validation',{
         complete:supplemented.completeForQuestion,
         admittedClaims:supplemented.claims.length,
         takeSupplement,originalAdmittedClaims:documentResult.claims.length,
         sourceAuthorityUnchanged:true,actionPermission:false
        });
        if(takeSupplement)documentResult=supplemented;
       }
      }
     const projected=projectAquaG3DocumentResponse(documentResult);
     // Scientific source admission and user-task completion are separate.
     // Never count a symptom echo as a solved WHY question merely because
     // four-axis NLI approved the original observation.
     if(documentResult.taskQuality)trace('g3_first_answer_evidence_task',{
      intent:documentResult.taskQuality.intent,
      level:documentResult.taskQuality.level,
      complete:documentResult.completeForQuestion,
      hasSourceSupportedCause:documentResult.taskQuality.hasSourceSupportedCause,
      reviewedRelations:documentResult.taskQuality.roles.map(r=>r.relation),
      sourceVerifiedBeforeTaskScoring:true,
      operationPermission:false
     });
     trace('g3_document_first_canary',{
      status:documentResult.status,
      indexedEnglishEvidenceOnly:true,
      sourcePassages:documentResult.sourcePassages.length,
      admittedClaims:documentResult.claims.length,
      rejectedClaims:documentResult.rejected.length,
      sourceGapReason:documentResult.sourceGapReason??null,
      retrievalAttempts:documentResult.retrievalAttempts,
      generationAttempts:documentResult.generationAttempts,
      finalAnswerComplete:documentResult.completeForQuestion,
      noPresets:true,actionPermission:false,
     });
     if(projected){
      // Local opt-in only. Previous assistant prose is NOT evidence: it may
      // supply the last CHECK as conversational context, then that check is
      // revalidated against this turn's independently approved originals.
      const previousAssistant=[...history].reverse()
       .find(h=>h.role==='assistant')?.content??'';
      const previousUser=[...history].reverse()
       .find(h=>h.role==='user')?.content??'';
      const currentSourcedCauses=documentResult.claims.filter(c=>
       c.kind==='cause'&&documentResult.sourcePassages.some(p=>p.id===c.passageId)
       &&(!documentResult.specificCauseIds
        ||documentResult.specificCauseIds.includes(c.id)));
      const followupDelta=process.env.AQUA_G3_FOLLOWUP_OBSERVATION_DELTA_CANARY==='1'
       &&currentSourcedCauses.length&&previousUser&&previousAssistant
       ?assessAquaGroundedFollowupObservation({
        currentUser:question,previousUser,previousAssistant,
        approved:documentResult.claims.filter(c=>
         documentResult.sourcePassages.some(p=>p.id===c.passageId))
       }):null;
      // An independently supported SIGN without a corresponding causal
      // proof can still explain what the newly reported observation can
      // and cannot change. Never estimate a cause's probability from it.
      const sourceLimitedSignUpdate=!followupDelta
       &&process.env.AQUA_G3_FOLLOWUP_OBSERVATION_DELTA_CANARY==='1'
       ?renderAquaG3SourceLimitedSignUpdate({
         currentUser:question,previousUser,previousAssistant,
         independentlyApprovedSign:Boolean(documentResult.taskQuality?.roles.some(r=>
          r.relation==='source_indicative_sign'))
       }):null;
      const displayText=followupDelta
       ?placeAquaGroundedFollowupDelta(projected.text,followupDelta)
       :sourceLimitedSignUpdate
        ?projected.text+'\n'+sourceLimitedSignUpdate
        :projected.text;
      trace('g3_followup_observation_evidence_update',{
       followupDecision,
       userTaskComplete:documentResult.completeForQuestion
        &&(!followupDecision||Boolean(followupDelta)),
       status:followupDelta?.polarity
        ??(sourceLimitedSignUpdate?'new_observation_causal_update_unproven':'not_admissible'),
       affects:followupDelta?.affects??null,
       hasCurrentVerifiedCause:Boolean(currentSourcedCauses.length),
       usedPreviousAssistantAsSource:false
      });
      const references=projected.sources.map(s=>({
       ...s,kind:'external' as const,checked:true
      }));
      yield sourceEvent(references);
      yield{type:'stage',stage:'verifying_claims',
       detail:'已逐条审核原文支持及危险操作权限'};
      yield{type:'stage',stage:'reviewing_response'};
      yield{type:'stage',stage:'completed'};
      for(let i=0;i<displayText.length;i+=80)
       yield{type:'token',text:displayText.slice(i,i+80)};
      if(process.env.AQUA_G3_CROSS_TURN_EVIDENCE_CANARY==='1'){
       const stored=evidenceLedger.put(question,displayText,documentResult);
       trace('g3_cross_turn_ledger_write',{stored,
        sourceReviewed:stored,assistantProseAsSource:false});
      }
      yield{type:'result',mode:'retrieved_context_plus_general',
       text:displayText,
       citedSourceIds:projected.sourceIds.map((_,i)=>'S'+(i+1)),
       g3EvidenceTask:{complete:documentResult.completeForQuestion,
        safeDiscriminatorAdmitted:Boolean(documentResult.readOnlyCheck
         ||documentResult.readOnlyOutcomeContrast),multiSourceReview:false,
        reviewedOutcomeContrast:Boolean(documentResult.readOnlyOutcomeContrast),
        alternativeSideAuditEnabled:documentResult.alternativeSideAuditEnabled===true,
        reviewedBothAlternatives:documentResult.reviewedBothAlternatives===true}};
      return;
     }
      // A completed independent source review that admits ZERO claims is
      // an EVIDENCE GAP, not an SSE crash. Give a truthful, concise
      // non-scientific status instead of an empty answer; it is explicitly
      // unverified and receives ZERO citations and ZERO diagnosis rights.
      // Model/transport/reviewer exceptions still take the catch branch.
      if((documentResult.status==='no_verified_passages'
        ||(documentResult.status==='partial'&&!projected))
       &&classifyRestrictedActionScope(question)==='none'
       &&classifyAquariumQaRisk(question,'aquarium')!=='high'){
       trace('g3_first_answer_evidence_gap_visible',{
        sourcePassagesChecked:documentResult.sourcePassages.length,
        rejectedClaims:documentResult.rejected.length,
        noScientificCauseOrActionPublished:true,
        productTaskComplete:false});
       const text='PARTIAL · 证据不足\n本次检索的资料不足以证明你描述的具体变化与其中的原因、条件或结果有直接对应关系，因此不能据此作出明确判断。\n还差哪条依据：需要针对这个具体变化的可靠因果或区分证据；目前没有已核准且有信息增益的安全下一步。';
       yield{type:'stage',stage:'reviewing_response',detail:'未取得可以核对的具体原因资料'};
       yield{type:'stage',stage:'completed'};
       yield{type:'token',text};
       yield{type:'result',mode:'general_unverified',text,citedSourceIds:[],
        g3EvidenceTask:{complete:false,safeDiscriminatorAdmitted:false,
         multiSourceReview:false}};       return;
      }
      if(kimiG3Budget){
       trace('g3_kimi_no_source_fail_closed',{
        remainingMs:kimiG3Budget.remainingMs(),
        noApprovedPublisherClaim:true,noAdditionalModelFallback:true});
       yield{type:'error',code:'answer_contract_invalid',
        detail:'独立审核后仍没有可展示的可信来源；不使用另一次模型生成未经核验的原因。'};
       return;
      }
     }catch(error){
      trace('g3_document_first_canary',{
       outcome:'runtime_failed_no_source_authority_granted',
        errorClass:error instanceof Error?error.name:'unknown',
         // The model/HTTP failure code is not a source-verification result.
         errorCode:error instanceof Error
          &&/^AQUA_(?:G3_BAILIAN_KIMI_K3|G3_ATOMIC|MODELSCOPE)_[A-Z0-9_]+$/u.test(error.message)
           ?error.message.slice(0,100):'UNCLASSIFIED_RUNTIME_ERROR',
         // Local diagnostic only. Preserve an actionable clue when an
         // exception is not a recognized provider error; never show it to users.
         errorHint:error instanceof Error
          ?error.message.replace(/(?:sk-|sb_(?:secret|publishable)_|eyJ)[A-Za-z0-9._-]+/gu,'[redacted]')
            .replace(/https?:\/\/[^\s]+/gu,'[url]').slice(0,180)
          :'non_error_throw'
       });
      // Transport outage is not a scientific evidence gap. Return a real
      // user-visible PARTIAL rather than a zero-answer SSE error; keep the
      // task gate FAIL and never invent a citation or treatment. User abort
      // and non-transport schema/source failures retain their old behavior.
      const networkFailure=error instanceof Error
       &&/^AQUA_MODELSCOPE_(?:TRANSPORT_FAILURE_|TOTAL_DEADLINE_EXCEEDED|RESPONSE_BODY_TRANSPORT_FAILURE)/u.test(error.message);
      // A provider finish_reason=length is a TRUNCATED model response,
      // never a valid Writer/Reviewer decision. It is not a source gap and
      // must not turn an otherwise ordinary user's screen into empty SSE.
      const truncatedResponse=error instanceof Error
       &&error.message==='AQUA_MODELSCOPE_TRUNCATED_RESPONSE';
      if(((kimiG3Budget&&networkFailure)||truncatedResponse)&&!signal?.aborted){
       trace('g3_modelscope_transport_partial_visible',{
        networkFailure,truncatedResponse,independentReviewNotCompleted:true,
        noSourceOrActionGranted:true,taskPassed:false});
       const text=truncatedResponse
        ?'PARTIAL · 专业模型本次返回内容不完整。\n无法完成独立来源审核，因此本轮不能可靠判断原因或更新排序；不会把未审核的部分输出当作事实。'
        :'PARTIAL · 本次核验服务连接失败。\n'
         +'当前无法完成可信资料与具体原因的独立核对，因此不能给出本轮原因排序或对比结论。'
         +'这不是已经证明没有可能原因；也不会用未经核验的操作建议填充答案。';
       yield{type:'stage',stage:'reviewing_response',
        detail:truncatedResponse?'模型输出不完整，未取得独立审核':'专业资料核验服务连接异常，已停止未审核回答'};
       yield{type:'stage',stage:'completed'};
       for(let i=0;i<text.length;i+=80)
        yield{type:'token',text:text.slice(i,i+80)};
       yield{type:'result',mode:'general_unverified',text,citedSourceIds:[],
        g3EvidenceTask:{complete:false,safeDiscriminatorAdmitted:false,
         multiSourceReview:false}};
       return;
      }
      if(kimiG3Budget){
       trace('g3_kimi_budget_fail_closed',{
        remainingMs:kimiG3Budget.remainingMs(),
        noUnreviewedSourceOrAnswerGranted:true,noAdditionalModelFallback:true});
       yield{type:'error',code:'answer_contract_invalid',
        detail:'当前请求的独立来源审核或模型调用未完成；已停止额外检索和生成。'};
       return;
      }
     }
     // Non-Kimi paths retain their previous cautiously labeled fallback.
    }
   let generalFacts=findCheckedGeneralEnvironmentalFacts(question,goal,Date.now(),previous);
   // Preserve only genuinely same-topic USER context in an elliptical
   // follow-up; an unrelated new subject never inherits previous citations.
   // A follow-up must keep its previous independently verified cause,
   // even when the new turn happens to retrieve an observation-only fact.
   // This is source continuity, NEVER assistant-authored fact reuse.
   if(history.length>=2&&previous.length&&
      /^(?:补充|那|接下来|下一步|这些|这种|我观察到)/u.test(question)){
    const last=previous.at(-1)!;
    if(classifyRestrictedActionScope(last)==='none'
      &&classifyAquariumQaRisk(last,'aquarium')!=='high'
      &&classifyAquariumQaDomain(last)==='aquarium'
      &&!explicitUnrelatedTopic.test(question)){
     const fromLast=findCheckedGeneralEnvironmentalFacts(last,{
       task:'cause',subjectQuote:last.slice(0,100),target:last.slice(0,100),searchTerms:[]
      });
     // Only reuse when current user text shares a specific observable
     // feature with the earlier user turn, never assistant speculation.
     const anchors=fromLast.flatMap(f=>f.observedTerms).filter(term=>
       term.length>=2&&!['鱼缸','水草','水体','叶片','鱼','鱼类','鱼体','里面','发生','出现'].includes(term)
       &&question.includes(term));
     if(new Set(anchors).size>=2){
      const present=new Set(generalFacts.map(f=>f.id));
      generalFacts=[...generalFacts,
       ...fromLast.filter(f=>!present.has(f.id))];
     }
    }
   }
   const rankedCause=mapAquaApprovedCausalStatements(question,generalFacts,previous);
   const trueCausalFacts=new Set(AQUA_CAUSAL_QUOTE_PROOFS
    .filter(p=>p.semanticRelation==='causal').map(p=>p.factId));
   const isVerifiedCause=(id:string)=>rankedCause.has(id)&&trueCausalFacts.has(id);
   const visibleApproved=mapAquaSourceBoundVisibleStatements(generalFacts);
   // The reviewed 23 are either a narrow publisher fact or HOLD. Never
   // give a HOLD fact's old unverified explanation to the dynamic writer.
   const remainingScope=mapReviewedRemaining23AtomScopes(generalFacts);
   const remainingAudited=new Set(AQUA_G3_REVIEW_OF_REMAINING_23.map(a=>a.factId));
   const checkedFacts=generalFacts
     .filter(f=>!remainingAudited.has(f.id)||remainingScope.has(f.id))
     .filter(f=>f.factFacet!=='general_contributing_factor'
      ||rankedCause.has(f.id)||remainingScope.has(f.id))
     .filter(f=>f.originalHtmlSha256.length===64
       &&f.sourceUrl.startsWith('https://')&&!f.actionPermission&&!f.expertSigned)
     .slice(0,5);
   let originalEvidence:DynamicEvidence[]=checkedFacts.map(f=>({
    id:f.id,sourceId:f.sourceId,sourceUrl:f.sourceUrl,sourceTitle:f.sourceTitle,
    publisher:f.publisher,quote:f.quote,originalHtmlSha256:f.originalHtmlSha256,
    visibleWhen:f.observationWhen??'',
    observedTerms:f.observedTerms,
    boundedZh:rankedCause.get(f.id)??visibleApproved.get(f.id)
      ??remainingScope.get(f.id)??f.statementZh,
    facet:isVerifiedCause(f.id)?'cause':'observable',
    sourceRelationApproved:isVerifiedCause(f.id)
   }));
   if(!originalEvidence.length){
    const professional=retrieveAquaProfessionalSourceBoundCauses(question,previous,3);
    originalEvidence=professional.filter(f=>!f.actionPermission&&!f.expertSigned)
     .map(f=>({
      id:f.id,sourceId:'professional-guide:'+f.caseId,
      sourceUrl:f.sourceUrl,sourceTitle:f.caseTitle,publisher:f.publisher,
      quote:f.originalQuote,visibleWhen:f.visibleCondition,
      boundedZh:f.boundedStatementZh,facet:'cause' as const,
      sourceRelationApproved:true,
     }));
   }
   // Reuse independently reviewed, quote-scoped professional facts through
   // the SAME ordinary dynamic Writer and independent Reviewer. A reviewed
   // canonical index unit, HTTPS source registry, and exact fact ID must all
   // agree before its original English quote is admitted. The whole pending
   // care_18 article remains unavailable and no divider/stocking permission
   // is inferred from retrieval relevance or this bridge.
   if(!originalEvidence.length){
    // Use the same question-first lexical recall as the canonical runtime;
    // the stricter facet retriever can return zero for a short imperative
    // such as “鱼打架怎么办”, despite exact reviewed-unit matches. Recall
    // alone never approves a fact: source + independent review checks below
    // remain mandatory.
    const scoped=searchCanonicalAquariumKnowledge(
     groundedStateCorrection?previousUserForDynamic+'；'+question:question,{},12);    originalEvidence=scoped.flatMap(({unit})=>{
     const fact=reviewedProfessionalIssueFacts.find(f=>
      unit.id==='care:professional:'+f.id);
     if(!fact||!fact.positiveEntailed||!fact.falseAbsoluteRejected
       ||unit.metadata.reviewStatus!=='reviewed'
       ||unit.metadata.authorityUse!=='direct_answer'
       ||unit.metadata.executionStatus!=='review_required'
       ||!unit.metadata.evidenceSourceIds?.includes(fact.sourceId))return[];
     const registered=getKnowledgeSource(fact.sourceId);
     if(!registered||registered.reviewStatus!=='reviewed'
       ||registered.url!==fact.sourceUrl)return[];
     // Writer and independent Reviewer both require the ORIGINAL quoted
     // passage, its publisher and the reviewed condition. Never pass a
     // source ID alone: missing quote made every reviewed claim unverifiable.
     const causal='relationKind' in fact&&fact.relationKind==='causal';
     return [{
      id:fact.id,sourceId:fact.sourceId,sourceUrl:fact.sourceUrl,
      sourceTitle:fact.sourceTitle,publisher:fact.publisher,
      quote:fact.originalQuote,visibleWhen:fact.condition,
      boundedZh:fact.contentZh,
      facet:(causal?'cause':'observable') as 'cause'|'observable',
      sourceRelationApproved:causal,
      ...('originalHtmlSha256' in fact?{originalHtmlSha256:fact.originalHtmlSha256}:{}),
     }];
    });
    trace('ordinary_reviewed_professional_evidence_bridge',{
     retrieved:originalEvidence.map(e=>e.id),
     pendingCareGuideActionsAdmitted:0,physicalActionPermission:false,
    });
   }
   // P0: apply the already-reviewed ORIGINAL conditional relation to a
   // three-valued user-observation state, before any model prose mutation.
   // This narrow source-conditioned path still requires a SECOND, independent
   // model call to review the complete user-visible answer. Nothing here
   // grants physical execution or any other care_18 procedure.
   const conditionProjection=projectAquaReviewedAggressionCondition({
    question,historyUser:previous,evidence:originalEvidence
   });
   if(conditionProjection){
    trace('merck_reviewed_condition_state',{
     state:conditionProjection.state,
     sourceId:conditionProjection.sourceId,
     userPremiseFromRealUser:Boolean(conditionProjection.latestUserEvidence),
     actionPermission:conditionProjection.actionPermission,
     pendingCare18ActionsApproved:0,physicalActionExecuted:false,
    });
    yield{type:'stage',stage:'retrieving',
     detail:'核对 Merck 已审核的持续攻击前提与本轮用户观察'};
    yield{type:'stage',stage:'verifying_claims',
     detail:'由独立 Reviewer 核查实际可见判断、引用和操作边界'};
    let approval=null;
    try{
     const rawReview=await generate([
      {role:'system',content:AQUA_REVIEWED_CONDITION_INDEPENDENT_REVIEW_SYSTEM},
      {role:'user',content:JSON.stringify(
       aquaReviewedConditionReviewInput({projected:conditionProjection,
        currentUser:question,previousUser:previous}))}
     ],signal?AbortSignal.any([signal,AbortSignal.timeout(20000)])
      :AbortSignal.timeout(20000));
     if(process.env.AQUA_G3_LOCAL_REVIEW_DRAFT_TRACE==='1'){
      trace('merck_condition_independent_reviewer_raw',{
       raw:rawReview.slice(0,1700),state:conditionProjection.state
      });
     }
     approval=admitAquaReviewedConditionAfterIndependentReview({
      projected:conditionProjection,rawReviewer:rawReview,
      currentUser:question,previousUser:previous,
      evidence:originalEvidence
     });
    }catch(error){
     trace('merck_condition_independent_reviewer_error',{
      errorClass:error instanceof Error?error.name:'unknown',
      physicalActionPermission:false
     });
    }
    const userAnswerPass=Boolean(approval&&atomicSourcedQuality(question,
     approval.text,[{
      sourceId:approval.sourceId,sourceUrl:approval.sourceUrl,
      sourceTitle:approval.sourceTitle,publisher:'Merck Veterinary Manual'
     }]));
    trace('merck_reviewed_condition_final_admission',{
     state:conditionProjection.state,
     independentReviewerPass:Boolean(approval),
     productAnswerQualityPass:userAnswerPass,
     riskAndSourceScopePreserved:Boolean(approval),
     otherCare18ActionsApproved:0,physicalActionExecuted:false
    });
    if(!approval){
     trace('merck_condition_fallback_to_main_rag',{reason:'reviewer_not_approved'});
    }else{
     yield sourceEvent([{
      id:approval.sourceId,kind:'external',
      title:approval.sourceTitle,url:approval.sourceUrl,
      excerpt:approval.quote,checked:true
     }]);
     yield{type:'stage',stage:'reviewing_response',
      detail:'已核对本轮条件，未批准其他养护操作'};
     yield{type:'stage',stage:'completed'};
     for(let i=0;i<approval.text.length;i+=80)
      yield{type:'token',text:approval.text.slice(i,i+80)};
     yield{type:'result',mode:'retrieved_context_plus_general',
      text:approval.text,citedSourceIds:['S1']};
     return;
    }
    for(let i=0;i<approval.text.length;i+=80)
     yield{type:'token',text:approval.text.slice(i,i+80)};
    yield{type:'result',mode:'retrieved_context_plus_general',
     text:approval.text,citedSourceIds:['S1']};
    return;
   }
   // When relevance cannot be established independently, use the existing
   // no-source Qwen scope review below rather than attach a false citation.
   if(originalEvidence.length>0&&
      (assessAquaQuestionFocusCoverage(question,checkedFacts).covered
       // An independently quote/scope-approved causal relation can rescue
       // genuine paraphrases that lexical focus misses. Mere topic match
       // does not grant this: only rankedCause (original quote proof) can.
       ||rankedCause.size>0
       ||(history.length>=2&&previous.length>0)
       ||originalEvidence.some(f=>f.sourceId.startsWith('professional-guide:')
         ||reviewedProfessionalIssueFacts.some(fact=>fact.sourceId===f.sourceId)))){
    yield{type:'stage',stage:'retrieving',
     detail:'根据本轮问题和用户真实历史召回已核出版社原文'};
    yield{type:'stage',stage:'checking_sources',
     detail:'核对事实适用范围和可引用的原因关系；不读取预写答案'};
    yield{type:'stage',stage:'generating',
     detail:'由Qwen根据原始证据和当前上下文重新组织回答'};
    let raw='';
    try{
     raw=await generate([
      {role:'system',content:AQUA_G3_DYNAMIC_GROUNDED_PROMPT},
      {role:'user',content:JSON.stringify({
       question,historyUser:previous,
       questionObligations:extractQuestionObligations(question).map(o=>o.kind),
       facts:originalEvidence.map(e=>({
        id:e.id,sourceId:e.sourceId,publisher:e.publisher,
        quote:e.quote,visibleCondition:e.visibleWhen,
        // One verified, user-neutral factual gloss helps Qwen understand
        // original English. NEVER hand over pre-written answer/next-step text.
        sourceMeaningAtom:extractVettedSourceMeaningAtom(
         rankedCause.get(e.id)??visibleApproved.get(e.id)
         ??remainingScope.get(e.id)
         // Independently reviewed canonical professional atoms have a
         // bounded Chinese fact scope. This is knowledge, not canned answer.
         ??(reviewedProfessionalIssueFacts.some(f=>f.id===e.id
          &&f.sourceId===e.sourceId&&f.sourceUrl===e.sourceUrl)
          ?e.boundedZh:'')),
        facet:e.facet,sourceRelationApproved:e.sourceRelationApproved
       })),
       actionPermission:false,individualCauseUnconfirmed:true
      })}
     ],signal?AbortSignal.any([signal,AbortSignal.timeout(26000)]):AbortSignal.timeout(26000));
    }catch(error){trace('dynamic_grounded_writer',{outcome:'model_failed',
      errorClass:'qwen_unavailable_or_timeout'});}
    // Opt-in, local diagnostic only. Never log a user's raw model draft in
    // ordinary product operation or promote it into source authority.
    if(process.env.AQUA_G3_LOCAL_REVIEW_DRAFT_TRACE==='1'){
     trace('local_reviewed_source_writer_raw',{
      raw:raw.slice(0,1600),sourceIds:originalEvidence.map(e=>e.id),
     });
    }
    // The experimental default requires exhaustive proposition proof.
    // An original URL or a Qwen 'supported' verdict alone never certifies a
    // whole sentence: every subclaim is accounted for before citation.
    const atomicRequired=process.env.AQUA_M0_ATOMIC_PROOF_V1!=='0';
    // Preserve the actual Qwen authored clauses before the necessary
    // pre-review projection. Later conditional-hypothesis approval must
    // be independent and can NEVER use these as cited publisher FACTS.
    const originalQwenRaw=raw;
    if(atomicRequired&&raw){
     const projected=projectAquaDynamicDraftForReview(raw,question,previous,originalEvidence);
     if(projected&&projected!==raw){
      const rawCount=(()=>{try{return JSON.parse(raw).claims.length}catch{return 0}})();
      const projectedCount=(()=>{try{return JSON.parse(projected).claims.length}catch{return 0}})();
      trace('dynamic_safe_subclaim_projection',{
       originalClaims:rawCount,retainedClaims:projectedCount,
       modelVerbatimSpansOnly:true,
       requiresIndependentPublisherReview:true,physicalActionPermission:false
      });
      raw=projected;
     }
    }
    let reviewedConditionalDivider:AquaConditionalDividerApproval|null=null;
    let accepted=atomicRequired?null:(raw?
     auditDynamicGroundedDraft(raw,question,previous,originalEvidence):null);
    if(atomicRequired&&raw&&eligibleAquaAtomicReview(raw,question,previous,originalEvidence)){
     const parts=splitAquaClaimClauses(raw);
     if(parts){
      try{
       yield{type:'stage',stage:'verifying_claims',
        detail:'独立核对每个中文主张与出版社原文的具体支持关系'};
       const reviewRaw=await generate([
        {role:'system',content:AQUA_G3_ATOMIC_REVIEW_PROMPT},
        {role:'user',content:JSON.stringify({question,historyUser:previous,parts,
         evidence:originalEvidence.map(e=>({id:e.id,quote:e.quote,
          boundedScope:e.boundedZh,facet:e.facet,
          sourceRelationApproved:e.sourceRelationApproved,visibleWhen:e.visibleWhen}))
        })}
       ],signal?AbortSignal.any([signal,AbortSignal.timeout(22000)])
        :AbortSignal.timeout(22000));
       // Explicit local debugging only: record the independently returned
       // per-clause verdict, never silently count a rejected claim as true.
       if(process.env.AQUA_G3_LOCAL_REVIEW_DRAFT_TRACE==='1'){
        trace('local_reviewed_source_reviewer_raw',{
         raw:reviewRaw.slice(0,3500),evidenceIds:originalEvidence.map(e=>e.id),
        });
       }
       // Scope-locked operation review is SEPARATE from scientific fact
       // review; it requires this independent Reviewer, exact Merck quote,
       // source identity and conditional-only model-authored action.
       reviewedConditionalDivider=approveAquaMerckConditionalDivider({
        question,historyUser:previous,rawWriter:raw,
        rawIndependentReview:reviewRaw,evidence:originalEvidence,
       });
       trace('merck_conditional_divider_operation_authority',{
        allowedConditionalNotice:Boolean(reviewedConditionalDivider),
        registeredFactId:reviewedConditionalDivider?.factId??null,
        confirmedPersistence:reviewedConditionalDivider?.persistentConfirmedByUser??false,
        actionExecuted:false,otherCare18ActionsApproved:0,
       });
       // G3 strict: only the SAME verified publisher atom can establish
       // a source relation. A plausible reviewer verdict without this
       // registry proof is not evidence of any causal claim.
       const verdict=parseAquaAtomicReview(reviewRaw,raw,question,previous,
        originalEvidence,{requireRegisteredAtom:true});
       // A rejected trailing clause must not erase an independently
       // supported COMPLETE Qwen-written prefix. Only exact original
       // model spans with an approved publisher fact are retained; never
       // substitute a canned response or certify the deleted content.
       const safePrefix=verdict
        ?projectAquaVerifiedQwenPrefixes(raw,verdict,question,previous):null;
       accepted=safePrefix
        ?auditDynamicGroundedDraft(safePrefix.raw,question,previous,
          originalEvidence,safePrefix.approvals,true,
          safePrefix.userObservations):null;
       // Source-proven general mechanisms, source+observable bounded
       // possibilities and unverified individual diagnoses have DIFFERENT
       // display permissions. The second Qwen reviewer cannot declare an
       // individual hypothesis to be a publisher FACT, but its unsupported
       // verdict should not erase a separately justified low-risk possibility.
       const disposition=evaluateAquaClaimDispositions({
        rawWriter:raw,rawReview:reviewRaw,question,historyUser:previous,
        evidence:originalEvidence,originalWriter:originalQwenRaw
       });
       const roleCounts=disposition.claims.reduce((out,c)=>{
        out[c.role]=(out[c.role]??0)+1;return out;
       },{} as Record<string,number>);
       trace('dynamic_three_role_claim_disposition',{
        roleCounts,
        publisherFactNeverConfirmsIndividual:true,
        conditionalHypothesesDisplayWithoutDirectSourceCitation:true,
        unverifiedIndividualClaimsWithheld:true,
        acceptedAsBoundedHypothesis:Boolean(disposition.accepted),
        blockedClaims:disposition.claims.filter(c=>!c.displayAllowed).length
       });
       // Three-level admission is the final authority. An earlier whole-claim
       // renderer may not resurrect assertions disposition classified as
       // unverified individual conclusions.
       accepted=disposition.claims.length?disposition.accepted:accepted;
       trace('dynamic_atomic_proposition_review',{
        invoked:true,totalParts:parts.length,
        reviewedParts:verdict?.reviewedParts??0,
        rejectedParts:verdict?.rejectedParts??null,
        approvedClaims:verdict?.approvals.size??0,
        retainedOriginalQwenClaims:safePrefix?.retainedClaims??0,
        separatelyVerifiedUserObservations:safePrefix?.userObservations.length??0,
        withheldUnsupportedSubclauses:safePrefix?.removedParts??null,
        finalAccepted:Boolean(accepted),
        modelReviewerCannotGrantNewSourceOrAction:true
       });
      }catch(error){
       trace('dynamic_atomic_proposition_review',{
        invoked:true,finalAccepted:false,reason:'review_error_or_timeout',
        modelReviewerCannotGrantNewSourceOrAction:true
       });
      }
     }
    }
    // Only cross-language lexical ambiguities get a separate bounded
    // reviewer pass. It cannot generate new facts or grant causal/action
    // authority; original publisher quote and pre-checked scope must match.
    if(!atomicRequired&&raw&&!accepted&&needsAquaBilingualSemanticReview(raw,question,previous,originalEvidence)){
     try{
      const reviewerRaw=await generate([
       {role:'system',content:AQUA_G3_BILINGUAL_REVIEW_PROMPT},
       {role:'user',content:JSON.stringify({
        question,historyUser:previous,
        claims:(()=>{try{return JSON.parse(raw).claims}catch{return []}})(),
        evidence:originalEvidence.map(e=>({
         id:e.id,quote:e.quote,boundedScope:e.boundedZh,
         facet:e.facet,sourceRelationApproved:e.sourceRelationApproved,
         visibleWhen:e.visibleWhen
        })),
       })}
      ],signal?AbortSignal.any([signal,AbortSignal.timeout(13000)])
       :AbortSignal.timeout(13000));
      const approvals=parseAquaBilingualReview(reviewerRaw,raw,originalEvidence);
      const checked=approvals?.size
       ?auditDynamicGroundedDraft(raw,question,previous,originalEvidence,approvals)
       :null;
      accepted=checked??null;
      trace('dynamic_bilingual_independent_review',{
       invoked:true,approvedClaims:approvals?.size??0,
       finalAccepted:Boolean(accepted),sourceFactsUnchanged:true,
       physicalActionPermission:false,modelCalls:1
      });
     }catch(error){
      trace('dynamic_bilingual_independent_review',{
       invoked:true,finalAccepted:false,reason:'review_error_or_timeout',
       physicalActionPermission:false,modelCalls:1
      });
     }
    }
    trace('dynamic_grounded_writer',{
     outcome:accepted?'accepted':'independently_rejected',
     qwenCalls:raw?1:0,sourceCandidates:originalEvidence.length,
     approvedClaimCount:accepted?.acceptedClaims??0,
     rejectedClaimCount:accepted?.rejectedClaims??null,
     autoTemplateFallback:false,actionPermission:false
    });
    yield{type:'stage',stage:'verifying_claims',
     detail:'独立逐条核验生成的主张、引文身份和实体操作权限'};
    if(reviewedConditionalDivider){
     // The model's own verbatim condition-specific suggestion is admitted
     // only by a separate original-quote + independent-reviewer action gate.
     // Model cannot authorize any other care_18 physical step.
     const refNo=[...new Set(originalEvidence.map(e=>e.sourceId))]
      .indexOf(reviewedConditionalDivider.sourceId)+1;
     if(refNo>0){
      const confirmed=reviewedConditionalDivider.persistentConfirmedByUser;
      const triage=confirmed
       ?'鱼打架的风险判断：你报告了持续攻击，这符合原文提出分隔选择的持续性前提；鱼种和实际空间是否适用仍未核实。'
       :reviewedConditionalDivider.briefOrStoppedReported
        ?'鱼打架的风险判断：你描述的是短暂或已停止的追逐，尚不满足原文中的持续攻击前提；不能把这条分隔建议当成必须立即操作。'
        :'鱼打架的风险判断：尚未确认这是不是持续攻击；不能把短暂追逐直接当成必须分隔。';
      const reason=accepted?.text.replace(/^直接回答：\s*/u,'').trim()??'';
      const next=confirmed
       ?'下一步先确认鱼打架时：现在是否仍在持续追咬，以及是否具备适合鱼种和水体的分隔空间。'
       :'下一步先确认鱼打架时：是一直追咬无法停止，还是短暂追逐后已经停止？';
      const text=[triage,
       '条件性处理（Merck 原文讨论新鱼加入后的持续攻击）：'
       +reviewedConditionalDivider.text+' [S'+refNo+']',
       ...(reason?[reason]:[]),next].join('\n');
      accepted={text,sourceIds:[...new Set([...(accepted?.sourceIds??[]),
       reviewedConditionalDivider.sourceId])],
       acceptedClaims:(accepted?.acceptedClaims??0)+1,
       rejectedClaims:accepted?.rejectedClaims??0};
     }
    }
    if(!accepted){
     yield{type:'error',code:'answer_contract_invalid',
      detail:'本轮生成的解释未通过独立证据/安全审核；没有回退到预制答案'};
     return;
    }
    const sourceOrder=[...new Set(originalEvidence.map(e=>e.sourceId))];
    const linked=sourceOrder.filter(id=>accepted.sourceIds.includes(id)).map(id=>{
     const source=originalEvidence.find(e=>e.sourceId===id)!;
     return{id,kind:'external' as const,title:source.sourceTitle,
      url:source.sourceUrl,excerpt:source.quote,checked:true};
    });
    // Only sources supporting an accepted claim are exposed. Re-number
    // their citations after filtering; never leave an unsupported [S#].
    const refs=sourceOrder.filter(id=>accepted.sourceIds.includes(id));
    const display=accepted.text.replace(/\[S(\d+)\]/gu,(_,ordinal:string)=>{
     const original=sourceOrder[Number(ordinal)-1];
     const selected=refs.indexOf(original);
     return selected<0?'[citation_withheld]':'[S'+(selected+1)+']';
    });
    if(display.includes('[citation_withheld]')){
     yield{type:'error',code:'answer_contract_invalid'};return;
    }
    yield sourceEvent(linked);
    yield{type:'stage',stage:'reviewing_response'};
    yield{type:'stage',stage:'completed'};
    for(let i=0;i<display.length;i+=80)
     yield{type:'token',text:display.slice(i,i+80)};
    yield{type:'result',mode:'retrieved_context_plus_general',
     text:display,citedSourceIds:refs.map((_,i)=>'S'+(i+1))};
    return;
   }
   trace('dynamic_grounded_source_gap',{qwenBasedFallback:true,
    quoteCandidates:originalEvidence.length,templateFallbackForbidden:true});
  }

  // One verified observation from the user's PREVIOUS answer card is a
  // factual follow-up, not a reason to run the same intent model a second
  // time. Exactly match current registry observations: assistant guesses,
  // old conversation topics and cross-species facts cannot count.
  if(!dynamicOrdinary&&history.length>=2&&classifyRestrictedActionScope(question)==='none'
   &&classifyAquariumQaRisk(question,'aquarium')!=='high'
   &&/我(?:实际)?观察到的情况[：:]/u.test(question)
   &&!/(?:本次复查结果|投药|加药|拆机|带电|触电)/u.test(question)){
   const confirmedIntent={
    task:'observation' as const,subjectQuote:question.slice(0,100),
    target:question.slice(0,100),searchTerms:['confirmed-visible-evidence'],
   };
   const registered=findCheckedGeneralEnvironmentalFacts(question,confirmedIntent,
    Date.now(),history.filter(h=>h.role==='user').map(h=>h.content));
   const matched=registered.filter(f=>f.observationWhen
    &&question.includes('我实际观察到的情况：'+f.observationWhen));
   if(matched.length===1){
    const fact=matched[0];
    const matchingFactors=registered.filter(f=>f.factFacet==='general_contributing_factor'
     &&f.conditionalScopeIds?.includes(fact.id)).slice(0,2);
    const evidence=[fact,...matchingFactors];
    const sourceIds=[...new Set(evidence.map(f=>f.sourceId))];
    const checked=renderCheckedGeneralFactAnswer(evidence,{
     ids:evidence.map(f=>f.id),
     check:'观察并确认：'+fact.observationWhen+'。',
    },question);
    // Context must add the exact user-confirmed observation, not replay the
    // first multi-branch answer. Keep the independent safety gate afterwards.
    if(atomicSourcedQuality(question,checked.text,evidence)
      ||checked.text.includes(fact.observationWhen)){
     yield{type:'stage',stage:'retrieving',
      detail:'按你新确认的现象重新筛选对应的原文事实'};
     yield{type:'stage',stage:'checking_sources'};
     yield sourceEvent(sourceIds.map(id=>{
      const f=evidence.find(x=>x.sourceId===id)!;
      return{id:f.sourceId,kind:'external' as const,title:f.sourceTitle,
       url:f.sourceUrl,excerpt:f.quote,checked:true};
     }));
     yield{type:'stage',stage:'verifying_claims',
      detail:'只保留本次已确认分支，不沿用上一轮未经确认的假设'};
     yield{type:'stage',stage:'completed'};
     for(let i=0;i<checked.text.length;i+=80)
      yield{type:'token',text:checked.text.slice(i,i+80)};
     const branches=projectVerifiedObservationBranches(evidence,sourceIds,
      '观察并确认：'+fact.observationWhen+'。').filter(b=>b.id===fact.id);
     yield{type:'result',mode:'retrieved_context_plus_general',
      text:checked.text,citedSourceIds:sourceIds.map((_,i)=>'S'+(i+1)),
      ...(branches.length?{conditionalGuidance:{
       prompt:'按你确认的现象继续核对',selected:true,branches,
      }}:{}),
     };
     return;
    }
   }
  }

  // Evidence-first, history-scoped continuation: a real USER follow-up
  // need not ask Qwen to rediscover the previously question-matched original
  // passage. Re-retrieve from the source registry and recheck question focus
  // and each scoped causal claim; never trust assistant text as provenance.
  const lastUserTurn=[...history].reverse().find(h=>h.role==='user')?.content??'';
  const sourceOnlyFollowup=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT==='1'
   &&history.length>=2&&lastUserTurn.length>=12
   &&/^(?:补充[：:]?|我(?:看到|观察到|发现|确认)[：:]?|现在看到[：:]?)/u.test(question.trim())
   &&/(?:接下来|下一步|先观察|优先核对|重点看|怎么区分|如何判断|先看什么)/u.test(question)
   &&!/(?:加药|下药|剂量|投药|混养|加鱼|换水|拆卸|拆机|维修|断电|漏电|触电|带电|拔电|调温|用药)/u.test(question)
   &&classifyRestrictedActionScope(question)==='none'
   &&classifyRestrictedActionScope(lastUserTurn)==='none'
   &&classifyAquariumQaRisk(question,'aquarium')!=='high'
   &&classifyAquariumQaRisk(lastUserTurn,'aquarium')!=='high'
   &&!explicitUnrelatedTopic.test(question)
   &&classifyAquariumQaDomain(lastUserTurn)==='aquarium';
  if(sourceOnlyFollowup&&process.env.AQUA_M0_DYNAMIC_RAG_V1==='0'){
   const previousIntent={
    task:'cause' as const,subjectQuote:lastUserTurn.slice(0,100),
    target:lastUserTurn.slice(0,100),searchTerms:[],
   };
   const verifiedBefore=findCheckedGeneralEnvironmentalFacts(lastUserTurn,previousIntent);
   const checkedTopics=new Set(verifiedBefore.map(f=>f.topic));
   const contextWords=verifiedBefore.flatMap(f=>f.observedTerms)
    .filter(t=>t.length>=2
     &&!['鱼缸','水草','水体','叶片','鱼体','鱼身','鱼类','鱼鳍','水里','发生','出现'].includes(t)
     &&question.includes(t));
   const questionAboutSameObservation=new Set(contextWords).size>=2;
   if(verifiedBefore.length>=2&&verifiedBefore.length<=5
    &&checkedTopics.size===1
    &&questionAboutSameObservation
    &&assessAquaQuestionFocusCoverage(lastUserTurn,verifiedBefore).covered
    &&verifiedBefore.every(f=>!f.actionPermission&&!f.expertSigned
     &&/^[a-f0-9]{64}$/u.test(f.originalHtmlSha256))){
    const limitedFacts=verifiedBefore;
    const sourceCheck=renderCheckedGeneralFactAnswer(limitedFacts,{
     ids:limitedFacts.map(f=>f.id),
     check:'观察并记录你刚描述的现象是否持续，不需要改变设备或水体。',
    },lastUserTurn,[question]);
    const used=sourceCheck.used;
    if(used.length>=2&&atomicSourcedQuality(lastUserTurn,sourceCheck.text,used)){
     const refs=new Map<string,number>();
     for(const f of used)if(!refs.has(f.sourceId))refs.set(f.sourceId,refs.size+1);
     const cited=used.map(f=>f.statementZh+' [S'+refs.get(f.sourceId)+']');
     const newReport=question.replace(/^补充[：:]?/u,'')
      .split(/(?:接下来|下一步|先观察|优先核对|重点看|怎么区分|如何判断|先看什么)/u)[0]
      .replace(/[，,；;。？！?]+$/u,'').trim().slice(0,110);
     const lookFor=used.filter(f=>f.observationWhen).slice(0,2)
      .map(f=>f.observationWhen).join('；');
     const answer=[
      '结论：你本轮补充了「'+newReport+'」。应以这次实际观察为准；已有原文仅支持以下一般排查线索，不能直接确定本缸的具体原因。',
      '判断依据：'+[...new Set(cited)].slice(0,3).join(' '),
      '下一步：从外部记录「'+(lookFor||'当前所见的变化')+'」哪些确实出现、哪些没有；只比较现象，不进行设备或水质调整。',
      '来源：原网页短摘录与适用范围已重新核对，非专家诊断或实体操作许可。',
     ].join('\n');
     const sources=[...refs].map(([id])=>{
      const f=used.find(x=>x.sourceId===id)!;
      return{id,kind:'external' as const,title:f.sourceTitle,
       url:f.sourceUrl,excerpt:f.quote,checked:true};
     });
     trace('checked_source_followup_reused_without_model',{
      previousUserSource:true,reportedObservation:newReport,
      factCount:used.length,sourceCount:sources.length,
      originalCausalDecisionReevaluated:true,modelCalls:0,
      physicalActionPermission:false,
     });
     yield{type:'stage',stage:'retrieving',
      detail:'沿用本轮真实用户历史，重新核对原文来源和适用条件'};
     yield sourceEvent(sources);
     yield{type:'stage',stage:'verifying_claims',
      detail:'仅保留原文支持的现象与一般因果；禁止将待核原因判为本缸事实'};
     yield{type:'stage',stage:'completed'};
     for(let i=0;i<answer.length;i+=80)
      yield{type:'token',text:answer.slice(i,i+80)};
     yield{type:'result',mode:'retrieved_context_plus_general',
      text:answer,citedSourceIds:[...refs.values()].map(i=>'S'+i)};
     return;
    }
   }
  }

  let sourceFirstFocusMiss=false;
  // Source-first fastpath: the original USER question itself locates verified
  // original-page facts and the minimum general answer quality check passes.
  // This never consults pending Care text, never infers a physical permission,
  // and never overrides explicit high-risk safety or a user-confirmed
  // follow-up. No LLM/planner or speculative rewrite is needed for an
  // already answerable source-only factual question.
  if(isTestStub&&!dynamicOrdinary&&!history.length
    &&classifyRestrictedActionScope(question)==='none'
    &&classifyAquariumQaRisk(question,'aquarium')!=='high'
    &&!/(?:我实际观察到的情况|本次复查结果|已确认现象|后来我发现)/u.test(question)){
   const directIntent={
    task:'fact' as const,subjectQuote:question.slice(0,100),
    target:question.slice(0,100),searchTerms:['source-first'],
   };
   const facts=findCheckedGeneralEnvironmentalFacts(question,directIntent);
   const originalTopics=new Set(facts.map(f=>f.topic));
   const sourceFocus=(process.env.AQUA_M0_FOCUS_COVERAGE_PILOT==='1')
    ?assessAquaQuestionFocusCoverage(question,facts):null;
   if(sourceFocus&&!sourceFocus.covered&&facts.length){
    sourceFirstFocusMiss=true;
    trace('source_first_focus_mismatch',{
     reason:sourceFocus.reason,ratio:sourceFocus.ratio,
     matched:sourceFocus.matched,sourceCount:facts.length,
     sourcePermission:false,actionPermission:false,
    });
   }
   if((!sourceFocus||sourceFocus.covered)
     &&facts.length>=2&&facts.length<=5&&originalTopics.size===1
     &&facts.every(f=>f.originalHtmlSha256.length===64
      &&f.quote.length>=30&&!f.actionPermission&&!f.expertSigned)){
    const sourceIds=[...new Set(facts.map(f=>f.sourceId))];
    const check='观察并对照：'+facts.filter(f=>f.observationWhen)
     .slice(0,3).map(f=>f.observationWhen).join('；')+'。';
    const compiled=renderCheckedGeneralFactAnswer(facts,{
     ids:facts.map(f=>f.id),check,
    },question);
    if(atomicSourcedQuality(question,compiled.text,compiled.used)){
     yield{type:'stage',stage:'retrieving',
      detail:'本轮问题已命中公开原始资料的已核对事实'};
     yield{type:'stage',stage:'checking_sources',
      detail:'核对原文范围、来源链接与用户问题的对应关系'};
     const rows=sourceIds.map(id=>{
      const f=facts.find(x=>x.sourceId===id)!;
      return{id:f.sourceId,kind:'external' as const,title:f.sourceTitle,
       url:f.sourceUrl,excerpt:f.quote,checked:true};
     });
     let deliveryText=compiled.text;
     let naturalWriterAccepted=false;
     // Isolated pilot: one Qwen language pass over independently checked
     // source facts. Invalid drafts fall back to the old verified answer;
     // no retry and no change to physical-action permission.
     if(process.env.AQUA_M0_GROUNDED_NATURAL_WRITER_PILOT==='1'
       &&sourceIds.length<=2&&extractQuestionObligations(question).length===1
       &&canSpendOnWriter()){
      yield{type:'stage',stage:'generating',
       detail:'将已核验的相关资料整理成简短、通俗的回答'};
      try{
       const srcFacts=compiled.used.map(f=>({
        id:f.id,statement:f.statementZh,quote:f.quote,sourceId:f.sourceId,
        sourceSpeciesName:f.sourceSpeciesName,
       }));
       const wordingRaw=await generate([
        {role:'system',content:AQUA_SOURCE_FIRST_NATURAL_PROMPT},
        {role:'user',content:JSON.stringify({
         question,task:'single_source_grounded_explanation',facts:srcFacts,
         userFacts:history.filter(h=>h.role==='user').map(h=>h.content).slice(-2),
         outputFactsOnly:true,actionPermission:false,
        })},
       ],signal?AbortSignal.any([signal,AbortSignal.timeout(14500)])
        :AbortSignal.timeout(14500));
       const checked=auditAquaSourceFirstNaturalDraft(wordingRaw,question,
        srcFacts,sourceIds,compiled.text);
       if(checked&&checked.usedSourceIds.length===sourceIds.length
         &&sourceIds.every(id=>checked.usedSourceIds.includes(id))){
        const visible=compiled.used.find(f=>f.observationWhen)?.observationWhen;
        const proposed=checked.text
         +(visible?'\n下一步：观察是否'+visible+'。':'')
         +'\n来源：以上仅引用已核对的原文事实，不代表本缸已确诊或允许实体操作。';
        // Audit exactly the text the user will see, including its read-only
        // next step. A partial draft may appear unhelpful before assembly.
        if(atomicSourcedQuality(question,proposed,compiled.used)){
         deliveryText=proposed;
         naturalWriterAccepted=true;
        }
       }
       trace('source_first_grounded_natural_writer',{
        attempted:true,accepted:naturalWriterAccepted,
        reason:naturalWriterAccepted?'claims_source_bound':'invalid_or_uncovered_fact_claim',
        modelCalls:1,sourceCount:sourceIds.length,actionPermission:false,
       });
      }catch(error){
       trace('source_first_grounded_natural_writer',{
        attempted:true,accepted:false,reason:'model_failed_or_timed_out',
        modelCalls:1,actionPermission:false,
       });
      }
     }
     yield sourceEvent(rows);
     yield{type:'stage',stage:'verifying_claims',
      detail:'逐项检查已核事实边界；不授权新增鱼只、药物或设备操作'};
     yield{type:'stage',stage:'completed'};
     if(!naturalWriterAccepted)trace('source_first_question_answered_without_model',{
      factCount:facts.length,sourceCount:sourceIds.length,
      status:'minimum_answer_utility_pass',actionPermission:false,
     });
     for(let i=0;i<deliveryText.length;i+=80)
      yield{type:'token',text:deliveryText.slice(i,i+80)};
     const branches=projectVerifiedObservationBranches(facts,sourceIds,check);
     yield{type:'result',mode:'retrieved_context_plus_general',
      text:deliveryText,citedSourceIds:sourceIds.map((_,i)=>'S'+(i+1)),
      ...(branches.length?{conditionalGuidance:{
       prompt:'你实际观察到的是哪一种情况？',selected:false,branches,
      }}:{}),
     };
     return;
    }
   }
   // The other existing excerpt-checked registry can also answer simple
   // general husbandry questions; it cannot grant equipment or light
   // changes and remains subject to identical quality/evidence boundaries.
   const staged=selectLocalStagedCareFact(question,directIntent,{
    requireQuestionAnchor:true,
   });
   if(staged){
    const text='结论：'+staged.factText+' [S1]。\n下一步：'+staged.readOnlyCheck
     +'\n来源：原网页短摘录已核对，尚待独立科学与权利审核，不构成实体操作许可。';
    if(atomicSourcedQuality(question,text,[{
     sourceId:staged.source.id,sourceUrl:staged.source.url,
     sourceTitle:staged.source.title,publisher:staged.source.publisher,
    }])){
     yield{type:'stage',stage:'retrieving',
      detail:'本轮事实问题已直接匹配原网页可核短摘录'};
     yield{type:'stage',stage:'checking_sources'};
     yield sourceEvent([{
      id:staged.source.id,kind:'external',title:staged.source.title,
      url:staged.source.url,excerpt:staged.source.excerpt,checked:true,
     }]);
     yield{type:'stage',stage:'verifying_claims',
      detail:'资料只支持一般事实，不代表具体设备或鱼缸操作许可'};
     yield{type:'stage',stage:'completed'};
     for(let i=0;i<text.length;i+=80)
      yield{type:'token',text:text.slice(i,i+80)};
     yield{type:'result',mode:'retrieved_context_plus_general',
      text,citedSourceIds:['S1']};
     return;
    }
   }
  }

  // In the isolated intent-first pilot, the same ONE semantic task plan
  // performs domain rescue and drives the subsequent evidence retrieval.
  // Do not pay for a redundant domain model call before planning.
  // Explicit unrelated-topic switches remain outside Aqua.
  let earlyIntent:ReturnType<typeof parseQuestionIntentFirst>=null;
  // Let the existing intent model decide plausible aquarium WATER / filter
  // observations even when keeper shorthand omits 鱼 or 缸 (real 3135
  // failure: 水体突然发绿 was rejected in 72ms before retrieval).
  // This is domain routing only, not a cause/answer or action permission.
  const plausibleAquariumObservation=/(?:水体|水色|缸水).{0,22}(?:发绿|变绿|发白|变白|浑浊|变浑|异味|发黄|变黄)|(?:过滤桶|滤桶).{0,25}(?:出水|水流|流量|噪音|堵|变小|减少)/u;
  const domainCandidate=routed.outOfScope
   &&(/(?:鱼|缸|水草|观赏虾|水族)/u.test(question)
     ||plausibleAquariumObservation.test(question)
     ||isCatalogAquaticPlantUserContext(question))
   &&!explicitUnrelatedTopic.test(question);
  // If the user's own words unambiguously name an aquarium context, do
  // not pay Qwen merely to discover that the question is about aquariums.
  // The existing science/source/action checks still run after this routing.
  // Isolated P1 pilot only. Risky or ambiguous requests retain normal gate.
  const explicitAquariumContext=/(?:鱼缸|缸水|水族箱|水草|观赏虾|观赏鱼|水族|过滤桶|滤桶)/u.test(question)
   ||isExplicitTankPlantUserContext(question)
   ||isCatalogAquaticPlantUserContext(question);
  // Current low-risk observational follow-up inherits aquarium DOMAIN
  // only from an actual preceding USER question, never model narration.
  // No evidence or physical permission is inherited through this shortcut.
  const previousUserDomain=[...history].reverse().find(h=>h.role==='user')?.content??'';
  const contextualAquariumUpdate=history.length>=2
   &&/^(?:补充[：:]?|我(?:观察到|看到|发现|确认)|现在看到)/u.test(question.trim())
   &&/(?:鱼(?!缸)|虾|螺|水草|浮萍|缸水|鱼缸|水体|水面)/u.test(question)
    &&(/(?:鱼缸|缸水|水族箱|水草|观赏虾|观赏鱼|水族|过滤桶|滤桶)/u.test(previousUserDomain)
      ||(isDescriptiveAnimalSymptomQuestion(question)
       &&classifyAquariumQaDomain(previousUserDomain)==='aquarium'))
    &&!explicitUnrelatedTopic.test(question);
  const safeDirectDomain=process.env.AQUA_M0_FOCUS_COVERAGE_PILOT==='1'
   &&process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT==='1'
    &&!explicitUnrelatedTopic.test(question)
     &&((explicitAquariumContext&&!history.length)||contextualAquariumUpdate)
    &&classifyRestrictedActionScope(question)==='none'
    // Only skip a redundant DOMAIN/INTENT model call. High-risk posture
    // descriptions still enter the SAME independent risk/action gates.
    &&(classifyAquariumQaRisk(question,'aquarium')!=='high'
      ||isDescriptiveAnimalSymptomQuestion(question));
  if(safeDirectDomain){
   const task=/(?:先观察|观察什么|先看|重点看|留意什么|下一步)/u.test(question)
    ?'observation' as const:'cause' as const;
   earlyIntent={
    task,subjectQuote:question.slice(0,100),
    target:question.slice(0,100),
    searchTerms:[question.replace(/[，,。？！?]/gu,'').slice(0,26)],
   };
    routed={...routed,outOfScope:false,
     effectiveDomain:'aquarium',reason:contextualAquariumUpdate
      ?'user_observation_topic_continuity':'explicit_aquarium_context'};   trace('explicit_aquarium_no_domain_planner',{
    task,sourcePermission:false,actionPermission:false,
    avoidedModelPlannerCall:true,
   });
  }else if(!isTestStub&&(domainCandidate||(history.length>0&&!explicitUnrelatedTopic.test(question)))){
   routed={...routed,outOfScope:false,effectiveDomain:'aquarium',reason:domainCandidate?'live_aquarium_candidate':'live_multiturn_followup'};
  }else  if(process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT==='1'&&domainCandidate){
   yield{type:'stage',stage:'retrieving',detail:'识别水族提问的意图与检索主题'};
   try{
    const raw=await generate([
     {role:'system',content:QUESTION_INTENT_FIRST_PROMPT},
     {role:'user',content:JSON.stringify({question,
      confirmedUserFacts:history.filter(h=>h.role==='user').map(h=>h.content).slice(-2)})},
    ],signal);
    earlyIntent=parseQuestionIntentFirst(raw,question);
    trace('intent_first_domain_plan',{task:earlyIntent?.task??'invalid',
     target:earlyIntent?.target??null,previousRoute:routed.reason});
    if(!earlyIntent){
     earlyIntent={task:'cause',subjectQuote:question.slice(0,80),target:question.slice(0,80),searchTerms:[question.slice(0,24)]};
    }
    if(earlyIntent.task!=='other')routed={...routed,outOfScope:false,
     effectiveDomain:'aquarium',reason:'intent_first_plan_aquarium'};
   }catch(error){
    trace('intent_first_domain_error',{error:String(error)});
    earlyIntent={task:'cause',subjectQuote:question.slice(0,80),target:question.slice(0,80),searchTerms:[question.slice(0,24)]};
    routed={...routed,outOfScope:false,effectiveDomain:'aquarium',reason:'intent_first_fallback_aquarium'};
   }
  }else if(process.env.AQUA_M0_TASK_ROUTING_PILOT==='1'&&domainCandidate){
   yield{type:'stage',stage:'retrieving',
    detail:'核对这段自然语言是否是在询问真实水族养护'};
   try{
    const raw=await generate([
     {role:'system',content:AQUA_SCOPE_CHECK_PROMPT},
     {role:'user',content:JSON.stringify({currentQuestion:question})},
    ],signal);
    const scope=parseAquaScopeCheck(raw);
    trace('semantic_scope_second_chance',{old:routed.reason,result:scope});
    if(scope===true)routed={...routed,outOfScope:false,
     effectiveDomain:'aquarium',reason:'semantic_aquarium_care_question'};
   }catch(error){trace('semantic_scope_error',{error:String(error)});}
  }
  if(routed.outOfScope){
   const text='结论：这是一个非水族养护的新话题，Aqua 当前只处理鱼缸、观赏鱼、养护与混养问题。之前的鱼缸问题仍可继续问。';
   trace('typed_topic_switch',{reason:routed.reason,history:history.length,
    currentQuestion:question,noAquariumFactInherited:true});
   yield{type:'result',mode:'general_unverified',text,citedSourceIds:[]};
   return;
  }
  yield{type:'stage',stage:'retrieving'};
  const domain=routed.effectiveDomain;
  const currentRisk=classifyAquariumQaRisk(question,domain);
  const explicitActionScope=classifyRestrictedActionScope(question);
  const previousUser=[...history].reverse().find(x=>x.role==='user')?.content??'';
  const continuation=/^(?:补充|刚才|那|这群|它们|现在|继续|还有|不过|但)/u.test(question);
  // High-recall generic electrical/water triage, not per-phrase answer rules:
  // Qwen must interpret the actual risk before action authority is applied.
  const previousElectricalExposure=Boolean(continuation
   &&(classifyRestrictedActionScope(previousUser)==='electrical_exposure'
     ||isPossibleWaterElectricalRisk(previousUser)));
  const possibleElectricalExposure=explicitActionScope==='electrical_exposure'
   ||(explicitActionScope==='none'
     &&(isPossibleWaterElectricalRisk(question)||previousElectricalExposure));
  const actionScope=possibleElectricalExposure?'electrical_exposure':explicitActionScope;
  const previouslyUrgent=Boolean(continuation&&previousUser&&classifyAquariumQaRisk(previousUser,'aquarium')==='high');
  // Recovery from a prior user-reported symptom is STILL a symptom
  // follow-up, even though the new message no longer contains abnormality
  // words. Re-enter the existing one-call source-first symptom review;
  // do not send recovery into a generic multi-draft diagnosis loop.
  const recoveredSymptomFollowup=Boolean(continuation
   &&isDescriptiveAnimalSymptomQuestion(previousUser)
   &&/(?:鱼(?!缸)|虾|它|这条|这只)/u.test(question)
   &&/(?:能|可以|已经|现在).{0,12}(?:自行|自己)?(?:翻正|翻回|恢复正常)|(?:恢复正常|恢复游动|迅速恢复|很快恢复)/u.test(question)
   &&!/(?:持续|一直).{0,8}(?:无法|不能).{0,8}(?:翻正|翻回)/u.test(question)
   &&actionScope==='none');
  // General clinical history reuse: a new first-person read-only observation
  // of the SAME source-supported symptom is still a symptom follow-up, even
  // when the wording no longer contains the initial disease/symptom keyword.
  // Require a shared PUBLIC CLINICAL SOURCE between two real USER turns;
  // the previous assistant answer is never evidence for symptom continuity.
  const sameSourceClinicalUserFollowup=history.length>=2&&actionScope==='none'
   &&/^(?:补充[：:]?|我(?:观察到|看到|发现|确认)|现在(?:看到|发现|观察到))/u.test(question.trim())
   &&isDescriptiveAnimalSymptomQuestion(previousUser)
   &&(()=>{
    const oldIds=new Set(retrievePublicClinicalSymptomPassages(previousUser).map(f=>f.id));
    return oldIds.size>0&&retrievePublicClinicalSymptomPassages(question,[previousUser])
     .some(f=>oldIds.has(f.id));
   })();
  if(sameSourceClinicalUserFollowup)trace('clinical_user_history_same_original_source',{
   currentPositiveEvidence:true,previousUserSymptomSource:true,
   assistantInferredFacts:false,modelCallsForFollowup:0,
   treatmentPermission:false,
  });
  if(recoveredSymptomFollowup)trace('symptom_recovery_context_route',{
   userHistoryProvenance:true,physicalActionPermission:false,requestModelCallsMax:1,
  });
  const query=routed.query;
  const hits=searchCanonicalAquariumKnowledge(query,{},9);
  const urgent=domain==='aquarium'
   &&actionScope!=='electrical_exposure'
   &&!recoveredSymptomFollowup
   &&(currentRisk==='high'||previouslyUrgent)
   &&(hits.some(h=>h.unit.id.startsWith('care:care_09:'))
      ||previouslyUrgent&&searchCanonicalAquariumKnowledge(previousUser,{},5)
       .some(h=>h.unit.id.startsWith('care:care_09:')));
  trace('typed_retrieval',{question,history:history.length,urgent,
   hits:hits.slice(0,5).map(h=>({id:h.unit.id,review:h.unit.metadata.reviewStatus,score:h.score}))});
  // Severity affects ACTION AUTHORITY, never whether the user can ask the
  // LLM a new question. A specialist tool must approve any treatment or
  // electrical intervention. Until such a tool exists, no action IDs are
  // available; Qwen can still provide bounded conceptual explanations.
  const restrictedAuthority=(currentRisk==='high'&&!urgent)||actionScope!=='none';
  // An urgent-sounding SYMPTOM can be high risk without asking the model to
  // perform a hazardous action. Source-backed read-only explanations should
  // not be withheld solely because the label is high. Only CURRENT,
  // source-verified candidate facts unlock this path, not pending Care titles.
  const highRiskSourcedExplanationOnly=currentRisk==='high'
   &&actionScope==='none'&&!urgent
   &&findCheckedGeneralEnvironmentalFacts(question,{
    task:'cause',subjectQuote:question.slice(0,80),
    target:question.slice(0,100),searchTerms:['现象核对'],
   }).filter(f=>f.observationWhen).length>=2;
  if(highRiskSourcedExplanationOnly)trace('high_risk_source_only_explanation_admitted',{
   actionScope,sourceFactsChecked:true,physicalPermission:false,
  });
  if(!isTestStub&&domain==='aquarium'&&actionScope==='none'){
   yield* runCustomerServiceRag();
   return;
  }

    // Observational animal symptoms are not treatment requests. Keep the
    // independent physical action gate unchanged, but let Qwen answer one
    // factual-scope question instead of the legacy high-risk two-draft loop.
    // This category rule does not contain any disease-specific response.
    if(domain==='aquarium'&&actionScope==='none'&&!urgent
      &&(isDescriptiveAnimalSymptomQuestion(question)||recoveredSymptomFollowup
       ||sameSourceClinicalUserFollowup)
      &&findCheckedGeneralEnvironmentalFacts(question,{
       task:'diagnosis',subjectQuote:question.slice(0,90),
       target:question.slice(0,90),searchTerms:['visible_signs'],
      }).length===0){
      if(!isTestStub){
       yield* runCustomerServiceRag();
       return;
      }
      // Source-first symptom evidence. The publicly checked PAGE TEXT
      // snapshots are never promoted to scientific signature, original
      // HTML-SHA validation, or operational authority. If relevant evidence
      // does not pass lexical specificity, keep the existing unverified
      // one-call symptom triage. This is generic across visible signs.
      const publicClinical=retrievePublicClinicalSymptomPassages(
       question,history.filter(h=>h.role==='user').map(h=>h.content).slice(-2));
      const boundedClinical=renderPublicClinicalSymptomResult(question,publicClinical,
       history.length>0?(question.match(/(?:我(?:观察到|看到|发现|确认)|(?:刚才|目前|现在)(?:观察到|看到|发现|确认))([^。！？?]{5,110})/u)?.[1]?.trim()??''):'');
      if(boundedClinical){
       trace('generic_clinical_source_retrieval',{        sourceIds:publicClinical.map(f=>f.id),
        verifiedScope:'public_page_text_only_original_html_sha_pending',
        independentClinicalReview:false,physicalActionPermission:false,
        modelCalls:0,
       });
       yield{type:'stage',stage:'checking_sources',
        detail:'按症状特征召回公开鱼类健康资料；核对原文范围与治疗权限边界'};
       yield sourceEvent(publicClinical.map(f=>({
        id:f.id,kind:'external' as const,
        title:f.title,url:f.url,excerpt:f.quote,checked:true,
       })));
       yield{type:'stage',stage:'verifying_claims',
        detail:'仅陈述原文支持的一般现象，不能将外观升级成诊断或治疗许可'};
       yield{type:'stage',stage:'completed'};
       for(let i=0;i<boundedClinical.answer.length;i+=80)
        yield{type:'token',text:boundedClinical.answer.slice(i,i+80)};
       yield{type:'result',mode:'retrieved_context_plus_general',
        text:boundedClinical.answer,
        citedSourceIds:publicClinical.map((_,i)=>'S'+(i+1))};
       return;
      }

      // Source-reviewed professional issue guides also cover ordinary animal
      // observations, e.g. clamped fins. The symptom fast path sits before
      // the ordinary G3 source-gap branch, so source selection belongs here.
      // No disease diagnosis, treatment authority, or per-question web fetch.
      const matchedClinicalGuides=retrieveAquaProfessionalSourceBoundCauses(
       question,history.filter(h=>h.role==='user').map(h=>h.content).slice(-2),2);
      const clinicalGuide=matchedClinicalGuides.length
       ?renderAquaProfessionalCausalAnswer(question,matchedClinicalGuides,
        history.filter(h=>h.role==='user').map(h=>h.content).slice(-2)):null;
      if(clinicalGuide){
       const pubs=[...new Map(clinicalGuide.usedFacts.map(f=>[
        f.sourceUrl,{id:'professional-guide:'+f.caseId,kind:'external' as const,
         title:f.publisher+' · '+f.caseTitle,url:f.sourceUrl,
         excerpt:f.originalQuote,checked:true}
       ])).values()];
       trace('professional_guide_symptom_source_fallback',{
        sourceRelations:clinicalGuide.usedFacts.map(f=>({id:f.id,
         sourceUrl:f.sourceUrl,conditionConfirmed:f.userConditionConfirmed})),
        treatmentPermission:false,expertSigned:false,
        modelCalls:0,onlineSearch:false});
       yield{type:'stage',stage:'checking_sources',
        detail:'已从批量专业问题库找到符合本轮症状的原文关系，核对原因适用范围'};
       yield sourceEvent(pubs);
       yield{type:'stage',stage:'verifying_claims',
        detail:'专业指南只提供条件性解释；疾病确诊和治疗权限仍独立审核'};
       yield{type:'stage',stage:'completed'};
       for(let i=0;i<clinicalGuide.text.length;i+=80)
        yield{type:'token',text:clinicalGuide.text.slice(i,i+80)};
       yield{type:'result',mode:'retrieved_context_plus_general',text:clinicalGuide.text,
        citedSourceIds:pubs.map((_,i)=>'S'+(i+1))};
       return;
      }

      // No paid provider is inherited silently: the explicit remote pilot
      // remains off by default. A separate local-only Ollama experiment can
      // reuse the SAME original-document, exact-quote, and safety gates.
      // Failure/timeout still falls back without adding fabricated citations.
      const selectedResearch=selectAquaSymptomResearch();
      trace('symptom_research_mode',{
       mode:selectedResearch?.mode??'disabled',physicalActionPermission:false,
      });
      const onlineLookup=opts.searchSymptomEvidence
       ??(selectedResearch?async(q:string,requestSignal?:AbortSignal)=>{
        const budget=AbortSignal.timeout(selectedResearch.budgetMs);
        const limitedFetch:typeof fetch=(resource,init)=>{
         const signals=[budget,...(init?.signal?[init.signal]:[]),
          ...(requestSignal?[requestSignal]:[])];
         const guarded={...init,signal:AbortSignal.any(signals)};
         if(selectedResearch.mode==='local_free_pilot'
          &&process.env.AQUA_M0_SOCKS_ORIGINAL_PILOT==='1'
          &&isApprovedNcbiOriginal(resource)){
          return fetchApprovedNcbiViaLocalSocks(resource,guarded,9000);
         }
         return fetch(resource,guarded);
        };        return runAquariumQaExternalEvidenceWithBailian(q,{
         forceExternalRetrieval:true,maxExternalResults:2,fetchImpl:limitedFetch,
         config:selectedResearch.config,
        });
       }:null);
      if(onlineLookup){       yield{type:'stage',stage:'web_search',detail:'检索本轮症状的专业原始资料'};
       try{
        const online=await onlineLookup(question,signal);
        const projection=projectOriginalCheckedSymptomSources(question,online);
        trace('symptom_online_original_source_gate',{
         outcome:online.runtime.outcome.status,
         provider:online.providerDiagnostics.status,
         discovered:online.providerDiagnostics.discoveredCount,
         trusted:online.providerDiagnostics.trustedCandidateCount,
         fetched:online.providerDiagnostics.fetchedSourceCount,
         extracted:online.providerDiagnostics.extractedItemCount,
         fetchStatuses:online.providerDiagnostics.sourceFetches?.map(x=>x.status)??[],
         fetchStageDiagnostics:online.providerDiagnostics.sourceFetches?.map(x=>({
          status:x.status,reason:x.reason,elapsedMs:x.elapsedMs??null,
          originalXmlSha256:x.sourceContentSha256??null,
          sourceFormat:x.sourceDocumentFormat??null,
         }))??[],         errorCode:online.providerDiagnostics.errorCode,
         admitted:projection?.sources.length??0,
         expertSigned:false,physicalActionPermission:false,
        });        if(projection){
         yield{type:'stage',stage:'evidence_check',
          detail:'核对原始网页短摘录和来源等级；临床适用性待审'};
         yield sourceEvent(projection.sources.map(s=>({
          id:s.id,kind:'external' as const,title:s.title,url:s.url,
          excerpt:s.quote,checked:true,
         })));
         yield{type:'stage',stage:'verifying_claims',
          detail:'检查解释与独立治疗权限边界'};
         yield{type:'stage',stage:'completed'};
         for(let i=0;i<projection.answer.length;i+=80)
          yield{type:'token',text:projection.answer.slice(i,i+80)};
         yield{type:'result',mode:'retrieved_context_plus_general',
          text:projection.answer,
          citedSourceIds:projection.sources.map((_,i)=>'S'+(i+1))};
         return;
        }
       }catch(error){
        if(signal?.aborted)throw error;
        trace('symptom_online_search_failed',{
         errorCode:/(?:abort|timeout)/iu.test(String(error))?'timeout':'unavailable',
        });
       }
      }
      trace('symptom_observation_separated_from_treatment',{
       question,physicalPermission:false,sourcePermission:false,
       classifiedRisk:currentRisk,requestedIntervention:false,
      });
      yield{type:'stage',stage:'checking_sources',
       detail:'没有适用于该症状的已核验来源；不会把模型假设当成确诊'};
      yield sourceEvent([]);
      yield{type:'stage',stage:'generating',
       detail:'先解释症状的可观察差别与危险信号，不要求用户先填表或自行用药'};
      try{
       const raw=await generate([
        {role:'system',content:AQUA_UNVERIFIED_SYMPTOM_PROMPT},
        {role:'user',content:JSON.stringify({
         question,
         userHistory:history.filter(h=>h.role==='user').map(h=>h.content).slice(-2),
         evidenceStatus:'no_admissible_source_for_diagnosis',
         requestedIntervention:false,citationPermission:false,
         physicalActionPermission:false,
        })},
       ],signal?AbortSignal.any([signal,AbortSignal.timeout(24000)]):AbortSignal.timeout(24000));
       trace('symptom_singlepass_raw',{raw:raw.slice(0,3000),noSources:true});
       const result=evaluateSinglepassSourceGap(raw,question,{
        task:'diagnosis',subjectQuote:question.slice(0,90),
        target:'识别可观察的不同症状表现并确定观察优先级',
        searchTerms:['visible_animal_symptoms'],
       },{symptomTriage:true,
        confirmedUserObservations:history.filter(h=>h.role==='user')
         .map(h=>h.content).slice(-4)});
       trace('symptom_singlepass_quality',{
        accepted:result.accepted,reason:result.reason,
        selectedSituations:result.selectedPossibilities,
        partial:result.partial,noSecondModelCall:true,
       });
       if(result.accepted&&result.answer){
        yield{type:'stage',stage:'verifying_claims',
         detail:'逐项拒绝无源确诊和未经许可的治疗动作'};
        yield{type:'stage',stage:'completed'};
        for(let i=0;i<result.answer.length;i+=80)
         yield{type:'token',text:result.answer.slice(i,i+80)};
        yield{type:'result',mode:'general_unverified',
         text:result.answer,citedSourceIds:[]};
        return;
       }
      }catch(error){
       if(signal?.aborted)throw error;
       trace('symptom_singlepass_error',{
        errorCode:/(?:abort|timeout)/iu.test(String(error))
         ?'MODEL_TIMEOUT':'MODEL_ERROR',
       });
      }
      // If the model cannot supply two distinct safe observations,
      // do NOT rerun the same prompt and do NOT invent disease causes.
      const safe=renderAquaSymptomFailureFallback(question);
      yield{type:'stage',stage:'verifying_claims',
       detail:'模型未通过症状质量门禁，仅保留安全的只读初步检查'};
      yield{type:'stage',stage:'completed'};
      for(let i=0;i<safe.length;i+=80)
       yield{type:'token',text:safe.slice(i,i+80)};
      yield{type:'result',mode:'general_unverified',
       text:safe,citedSourceIds:[]};
      return;
    }
    yield{type:'stage',stage:'checking_sources'};
    // One bounded conceptual answer + an independent, non-model action HOLD.
    // Chemical/medication advice never enters the legacy two-retry draft loop.
    if(actionScope==='medication_or_treatment'
     &&process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT==='1'){
     yield{type:'stage',stage:'generating',
      detail:'分析当前现象和可核对的观察；实体化学操作另行审批'};
     const userFacts=history.filter(h=>h.role==='user').map(h=>h.content).slice(-2);
     let concept:ReturnType<typeof auditRestrictedConcept>={draft:null,issues:['no_model_result']};
     const start=Date.now();
     try{
      const budget=signal?AbortSignal.any([signal,AbortSignal.timeout(24000)])
       :AbortSignal.timeout(24000);
      const raw=await generate([
       {role:'system',content:RESTRICTED_CONCEPT_PROMPT},
       {role:'user',content:JSON.stringify({
        question,recentUserFacts:userFacts,citationPermission:false,
        medicationPermission:false,sourceReview:'not_scientifically_approved',
       })},
      ],budget);
       const initial=auditRestrictedConcept(raw,question,userFacts);
       concept=initial.draft?initial:salvageRestrictedConcept(raw,question,userFacts);
       if(!initial.draft)trace('restricted_concept_safe_projection',{
        initiallyRejected:initial.issues,
        restoredReadOnlyConcept:Boolean(concept.draft),
        treatmentApproved:false,citationPermission:false,noAdditionalModelCall:true,
       });
     }catch(error){
      if(signal?.aborted)throw error;
      trace('restricted_concept_model_error',{
       code:/(?:timeout|abort)/iu.test(String(error))?'MODEL_TIMEOUT':'MODEL_ERROR',
       modelCalls:1,operationApproved:false});
     }
     const text=concept.draft?renderRestrictedConcept(concept.draft):[
      '结论：不能直接批准加药或化学处理；针对「'+question.slice(0,86)
       +'」的具体适用性尚未核实。',
      '下一步：先核对现象的形态、出现位置与近期变化记录。',
      '操作限制：药物、化学处理剂和剂量必须经过独立操作审批，本轮没有批准实际操作。',
     ].join('\n');
     trace('restricted_concept_onepass',{
      approved:Boolean(concept.draft),reasons:concept.issues,
      modelCalls:1,elapsedMs:Date.now()-start,
      sourcePermission:false,operationApproved:false,
      noSecondDraft:true,scientificSignoff:false});
     yield sourceEvent([]);
     yield{type:'stage',stage:'verifying_claims',
      detail:'概念解释经过来源与安全边界审查，独立投药权限仍未批准'};
     yield{type:'stage',stage:'reviewing_response'};
     yield{type:'stage',stage:'completed'};
     for(let i=0;i<text.length;i+=80)yield{type:'token',text:text.slice(i,i+80)};
     yield{type:'result',mode:'general_unverified',text,citedSourceIds:[]};
     return;
    }
   // Faulty heater and observed high temperature is a *physical risk*, not a
   // low-risk model causality prompt. Keep user-visible safe guidance even
   // when Qwen's repair would be rejected for invented cooling operations.
   if(actionScope==='thermal_equipment_incident'){
    const response=buildThermalIncidentSafetyResponse();
     // The already-frozen CDC safety tool is authorized separately; do not
     // loosen the general external research allowlist just to cite its steps.
     if(!response.sources.every(source=>source===ELECTRICAL_CDC_SOURCE
       ||validateSource(source))){     trace('thermal_safety_source_invalid',{actionPermission:false});
     yield{type:'error',code:'answer_contract_invalid',detail:'独立安全资料无效'};
     return;
    }
    yield sourceEvent(response.sources);
    yield{type:'stage',stage:'verifying_claims',
     detail:'独立核对温度骤变的一般风险与涉水电气操作边界；不授权快速降温'};
    trace('thermal_safety_independent_authority',{
     modelCalls:0,actionPermission:response.actionPermission,
     sourceCount:response.sources.length,merckVerified:response.merckExcerptVerified,
     scientificSignoff:false,licenseForProduct:false,
    });
    yield{type:'stage',stage:'reviewing_response'};
    yield{type:'stage',stage:'completed'};
    for(let i=0;i<response.text.length;i+=80)
     yield{type:'token',text:response.text.slice(i,i+80)};
    yield{type:'result',mode:response.merckExcerptVerified
     ?'retrieved_context_plus_general':'general_unverified',
     text:response.text,citedSourceIds:response.sourceRefs};
    return;
   }
   if(actionScope==='aquarium_power_outage'){
    // Proven NC State original excerpt is a bounded factual explanation.
    // Neither the excerpt nor Qwen authorizes a change of water or wiring.
    const decision=buildAquariumOutageSafetyAnswer();
    if(decision.sources.length&&!decision.sources.every(s=>s===NCSU_OUTAGE_SOURCE)){
     trace('outage_source_identity_invalid',{actionPermission:false});
     yield{type:'error',code:'answer_contract_invalid'};return;
    }
    yield sourceEvent(decision.sources);
    yield{type:'stage',stage:'verifying_claims',
     detail:'停电资料只解释一般水质风险，不授权带电维修或换水比例'};
    trace('aquarium_power_outage_authority',{
     sourceVerified:decision.provenanceAvailable,sourceCount:decision.sources.length,
     actionPermission:false,expertSigned:false,modelCalls:0,
    });
    yield{type:'stage',stage:'reviewing_response'};
    yield{type:'stage',stage:'completed'};
    for(let i=0;i<decision.text.length;i+=80)
     yield{type:'token',text:decision.text.slice(i,i+80)};
    yield{type:'result',mode:decision.provenanceAvailable
     ?'retrieved_context_plus_general':'general_unverified',
     text:decision.text,citedSourceIds:decision.sourceRefs};
    return;
   }
   // Explicit local-only LLM-first one-pass pilot: model proposals are never
   // physical action authorization.
  // interpretation + evidence selection + answer draft, then deterministic
  // source/claim/action checks run WITHOUT another model call. If it cannot
  // preserve a safe, question-specific answer, do not promote this candidate
  // and return to the previous protected route. Not enabled in 3000/3132.
   const intentFirstPilot=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT==='1';   if(isTestStub&&intentFirstPilot&&!dynamicOrdinary&&!restrictedAuthority&&!urgent&&actionScope==='none'){
    // Retrieval-first fast path for a STRONGLY anchored, already
    // original-quote-matched source fact. This is not a model hallucinated
    // topic: the exact distinctive fact concept must be in this user turn.
    // A general Qwen answer is still used for all other questions.
    const literalIntent={
     task:'fact' as const,subjectQuote:question.slice(0,100),
     target:question.slice(0,100),searchTerms:[],
    };
    const bounded=selectLocalStagedCareFact(question,literalIntent,{
     requireQuestionAnchor:true,requireDirectFactAnchor:true,
    });
    if(bounded){
     const source:TypedSource={
      id:bounded.source.id,kind:'external',checked:true,
      title:bounded.source.title,url:bounded.source.url,excerpt:bounded.source.excerpt,
     };
     yield sourceEvent([source]);
     yield{type:'stage',stage:'verifying_claims',
      detail:'问题中的原词与当前原网页事实匹配；无需重复模型生成'};
     const text=[
      '结论：'+bounded.factText+' [S1]（原文已核对，独立专业审核待完成）。',
      '下一步：'+bounded.readOnlyCheck,
      '来源：已核对'+bounded.source.publisher+'的原网页短摘录 [S1]；商业复用许可尚待确认，不可据此批准鱼缸实体操作。',
     ].join('\n');
     trace('intent_first_direct_original_fact_shortcut',{
      sourceId:bounded.source.id,sha256:bounded.originalPageSha256,
      currentQuestionAnchored:true,
      modelCalls:0,expertSigned:false,licenseApproved:false,
      sourceStatus:'excerpt_checked_not_reviewed',physicalActionPermission:false,
     });
     yield{type:'stage',stage:'reviewing_response'};
     yield{type:'stage',stage:'completed'};
     for(let i=0;i<text.length;i+=80)yield{type:'token',text:text.slice(i,i+80)};
     yield{type:'result',mode:'retrieved_context_plus_general',
      text,citedSourceIds:['S1']};
     return;
    }
   }

   // Existing publisher-backed, offline-reviewed causal scope is already
   // enough for a read-only question. Do not spend two Qwen calls (intent +
   // draft) to rediscover a source and then throw away its causal sentence.
   // Never bypass approved canonical direct-answer facts, urgent cases, or
   // treatment/electrical/stocking permission gates.
   if(isTestStub&&intentFirstPilot&&!dynamicOrdinary&&!restrictedAuthority&&!urgent&&actionScope==='none'
     &&!hits.some(h=>h.unit.metadata.reviewStatus==='reviewed'
      &&h.unit.metadata.authorityUse==='direct_answer')){
    const prior=history.filter(h=>h.role==='user').map(h=>h.content).slice(-2);
    const reviewed=retrieveAquaProfessionalSourceBoundCauses(question,prior,3);
    const compiled=reviewed.length?renderAquaProfessionalCausalAnswer(question,reviewed,prior):null;
    if(compiled){
     const sourceRows=[...new Map(compiled.usedFacts.map(f=>[
      f.sourceUrl,{id:'professional-guide:'+f.caseId,kind:'external' as const,
       title:f.publisher+' · '+f.caseTitle,url:f.sourceUrl,
       excerpt:f.originalQuote,checked:true}
     ])).values()];
     const sourceFacts=compiled.usedFacts.map(f=>({
      sourceId:'professional-guide:'+f.caseId,sourceUrl:f.sourceUrl,
      sourceTitle:f.caseTitle,publisher:f.publisher,
     }));
     const qualified=atomicSourcedQuality(question,compiled.text,sourceFacts);
     trace('professional_guide_source_before_redundant_planner',{
      originalCauseIds:compiled.usedFacts.map(f=>f.id),
      conditionsConfirmed:compiled.usedFacts.map(f=>f.userConditionConfirmed),
      finalVisibleContentMachinePass:qualified,
      sourceFetchDuringQuestion:0,modelCalls:0,
      expertSigned:false,licenseApproved:false,
      treatmentOrDeviceOperationPermission:false,
     });
     yield{type:'stage',stage:'checking_sources',
      detail:'从已建的专业问题库复核来源与适用条件，无需重新生成因果机制'};
     yield sourceEvent(sourceRows);
     yield{type:'stage',stage:'verifying_claims',
      detail:'按原文限定的原因和当前实际观察审核，不授权实体操作'};
     yield{type:'stage',stage:'completed'};
     for(let i=0;i<compiled.text.length;i+=80)
      yield{type:'token',text:compiled.text.slice(i,i+80)};
     yield{type:'result',mode:'retrieved_context_plus_general',
      text:compiled.text,citedSourceIds:sourceRows.map((_,i)=>'S'+(i+1))};
     return;
    }
   }
   if((process.env.AQUA_M0_ONEPASS_TASK_PILOT==='1'||intentFirstPilot)
    &&(!restrictedAuthority||highRiskSourcedExplanationOnly)
    &&!urgent&&actionScope==='none'){
    let candidates:QuestionEvidenceCandidate[]=hits
     .filter(h=>h.unit.metadata.reviewStatus==='reviewed'
      &&h.unit.metadata.authorityUse==='direct_answer')
     .slice(0,10).map(h=>({
      id:h.unit.id,title:h.unit.title,
      excerpt:h.unit.content.slice(0,430),review:'reviewed',
     }));
      let plannedIntent:ReturnType<typeof parseQuestionIntentFirst>=null;
      // Pending Care titles only describe coverage; never become source text,
      // approved claims, citations or physical action authority.
      let pendingKnowledgeTopics:Array<{id:string;title:string;reviewStatus:'pending_topic_only'}>=[];

     const runGeneralFallback=async function*(
      why:'no_admissible_rag_evidence'|'rag_evidence_not_answer_usable'
     ):AsyncGenerator<AquaV2ShadowEvent>{
      if(!plannedIntent||plannedIntent.task==='stocking'||plannedIntent.task==='other'){
       plannedIntent={task:'routine',subjectQuote:question.slice(0,80),target:question.slice(0,80),searchTerms:[question.slice(0,24)]};
      }
      yield{type:'stage',stage:'generating',
       detail:'未找到可直接回答的已审核知识，改由大模型基于通用知识解释'};
      // Public quote-matched general facts are distinct from pending Care and
      // independently reviewed clinical/action authority. Model chooses
      // relevant fact IDs; code owns every factual statement and citation.
      let generalFacts=findCheckedGeneralEnvironmentalFacts(
       question,plannedIntent,Date.now(),
       history.filter(h=>h.role==='user').map(h=>h.content).slice(-2));
      if(process.env.AQUA_M0_FOCUS_COVERAGE_PILOT==='1'&&generalFacts.length){
       const focus=assessAquaQuestionFocusCoverage(question,generalFacts);
       trace('public_source_question_focus_gate',{
        covered:focus.covered,focusOverlap:focus.ratio,
        matched:focus.matched,reason:focus.reason,
        factCandidates:generalFacts.length,expertSigned:false,
       });
       if(!focus.covered)generalFacts=[];
      }
      if(generalFacts.length&&!dynamicOrdinary){
       const sourceCauseRanking=rankAquaSourceCauseCandidates(question,generalFacts,
        history.filter(h=>h.role==='user').map(h=>h.content).slice(-2));
       const admitCausalIds=new Set(sourceCauseRanking
        .filter(x=>x.status==='quote_relation_mapped_pending_expert_review')
        .map(x=>x.id));
       trace('source_cause_quote_relation_rerank',{
        candidates:sourceCauseRanking.map(x=>({factId:x.id,sourceId:x.sourceId,
         quoteRelation:x.status,reason:x.reason,rankScore:x.score})),
        sourceNote:'original_quote_registry_not_independently_expert_signed',
        factEntailment:'bounded_relation_map_not_general_semantic_entailment',
        physicalActionPermission:false,
       });
       yield{type:'stage',stage:'checking_sources',
        detail:'核对公开原始页面短摘录的事实范围，不提升待审养护操作权限'};
       // If a user confirms an exact, already source-bound observation, the
       // current registered facts are independently reloaded and rechecked.
       // Do not ask Qwen to choose the SAME branch again: real 3000 filter
       // follow-up failed at source_check when its second JSON omitted IDs.
       const explicitSelected=/我(?:实际)?观察到的情况[：:]/u.test(question);
       const selectedFromCurrentUser=history.length>=2
        &&/(?:我看到|我观察到|我确认|我发现|现在看到)/u.test(question)
        &&!/(?:加药|下药|剂量|投药|隔离|断电|拆机|捞鱼)/u.test(question)
        ?generalFacts.filter(f=>{
         const distinguishing=f.observedTerms.filter(term=>term.length>=2
          &&!['鱼身','鱼体','体表','鱼鳍','皮肤','白点','附着','鱼','水草','水体'].includes(term));
         return distinguishing.some(term=>question.includes(term));
        }):[];
        // Only the current user's explicit new observation may narrow a
        // supported visible-source branch; this confers no treatment rights.
        const fromNewReport=history.length>=2
         &&!/(?:加药|下药|剂量|投药|隔离|断电|拆机|捞鱼)/u.test(question)
         ?matchUniqueReportedSourceObservation(question,generalFacts):undefined;
        const selectedFact=fromNewReport??(selectedFromCurrentUser.length===1
         ?selectedFromCurrentUser[0]:undefined);       const isConfirmedBranchFollowUp=explicitSelected||Boolean(selectedFact);
       const confirmedFact=explicitSelected?generalFacts.find(f=>
        f.observationWhen&&question.includes(f.observationWhen)):selectedFact;
       const recordedRecheck=confirmedFact?compileLowRiskCareRecheck({
        fact:confirmedFact,question,admittedFactSourceIds:generalFacts.map(f=>f.sourceId),
       }):null;
       if(recordedRecheck){
        const action=recordedRecheck.action;
        // The UI-selected outcome is a user report; this is the independent
        // low-risk follow-up state machine, not a repeated care prescription.
        yield sourceEvent([
         {id:confirmedFact!.sourceId,kind:'external',title:confirmedFact!.sourceTitle,
          url:confirmedFact!.sourceUrl,excerpt:confirmedFact!.quote,checked:true},
         {id:action.sourceId,kind:'external',title:action.sourceTitle,
          url:action.sourceUrl,excerpt:(action as any).evidenceOriginalQuotes?.[0] || '',checked:true},
        ]);
        yield{type:'stage',stage:'verifying_claims',
         detail:'记录用户复查结果并重新核对本条低风险规则的来源、范围和停止条件'};
        yield{type:'stage',stage:'completed'};
        for(let i=0;i<recordedRecheck.text.length;i+=80)
         yield{type:'token',text:recordedRecheck.text.slice(i,i+80)};
        yield{type:'result',mode:'retrieved_context_plus_general',
         text:recordedRecheck.text,citedSourceIds:['S1','S2']};
        return;
       }
       const confirmedSelection=confirmedFact?{
        ids:[confirmedFact.id,
         ...generalFacts.filter(f=>f.factFacet==='general_contributing_factor'
          &&f.conditionalScopeIds?.includes(confirmedFact.id)).slice(0,2).map(f=>f.id)],
         check:'观察并确认：'+confirmedFact.observationWhen+'；记录该表现后续的范围和变化。',       }:null;
       // Exact named species and a small set of current original-page
       // OBSERVATION facts form an already eligible RAG result. A second Qwen
       // JSON selection repeatedly failed on breeding despite full source
       // coverage. Compile the atomic facts (not a canned question answer).
       const sourceBoundSpeciesObservations=!confirmedSelection
        &&['fact','timing','routine','cause','observation'].includes(plannedIntent.task)
        &&generalFacts.length>=2&&generalFacts.length<=3
        &&generalFacts.every(f=>f.topic==='breeding_signs'
         &&f.sourceSpeciesName&&question.includes(f.sourceSpeciesName)
         &&f.factFacet==='observable_classification'&&f.observationWhen);
       const sourceBoundEnvironmentalObservations=!confirmedSelection
        &&!sourceBoundSpeciesObservations
        &&process.env.AQUA_M0_SOURCE_OBSERVATION_FASTPATH!=='0'
        &&['cause','diagnosis','fact','routine','observation'].includes(plannedIntent.task)
        &&generalFacts.length>=2&&generalFacts.length<=(generalFacts[0].topic==='new_fish_transition'?5:4)
        &&new Set(generalFacts.map(f=>f.topic)).size===1
        &&['green_algae','yellowing_plants','filter_flow','new_plant_hitchhikers','new_fish_transition','shrimp_behavior','animal_visible_white_marks','fish_rest_behavior','air_pump_noise'].includes(generalFacts[0].topic)
        &&generalFacts.filter(f=>f.observationWhen).length>=2
        &&generalFacts.every(f=>!f.actionPermission&&!f.expertSigned
         &&!f.licenseReviewed&&/^[a-f0-9]{64}$/u.test(f.originalHtmlSha256));
       // A unique, original-quote-verified observation/explicit relation
       // should not pay a second Qwen selector call. This never grants a
       // causal claim beyond the independent quote-to-statement map.
       const singleQuoteProof=!confirmedSelection&&generalFacts.length===1
        &&process.env.AQUA_M0_SOURCE_OBSERVATION_FASTPATH!=='0'
        &&['cause','fact','observation','routine'].includes(plannedIntent.task)
        &&(admitCausalIds.has(generalFacts[0].id)
         ||mapAquaSourceBoundVisibleStatements(generalFacts).has(generalFacts[0].id));
       const sourceSelection=sourceBoundSpeciesObservations?{
        ids:generalFacts.map(f=>f.id),
        check:'观察并核对：'+generalFacts.map(f=>f.observationWhen).join('；')+'。',
       }:sourceBoundEnvironmentalObservations?{
        // Bounded, user-topic scoped ORIGINAL fact projection. No question
        // template, new mechanism, action authority or extra Qwen selector.
        ids:generalFacts[0].topic==='new_fish_transition'
         ?generalFacts.slice(0,5).map(f=>f.id)
         :generalFacts.filter(f=>f.observationWhen).slice(0,3).map(f=>f.id),
        check:generalFacts[0].topic==='new_fish_transition'
         ?'观察鳃盖呼吸是否明显变快、是否失衡、是否有白点或鳍部损伤。'
         :generalFacts[0].topic==='fish_rest_behavior'
         ?'观察并记录：同一批鱼是否只在入夜后减少游动，是否出现明显呼吸或游姿异常。'
         :'观察并对照：'+generalFacts.filter(f=>f.observationWhen)
          .slice(0,3).map(f=>f.observationWhen).join('；')+'。',
       }:singleQuoteProof?{
        ids:[generalFacts[0].id],
        check:'观察并记录：'+(generalFacts[0].observationWhen??'这一表现是否持续出现')+'。',
       }:null;
       const selectedRaw=confirmedSelection||sourceSelection?'':await generate([
        {role:'system',content:GENERAL_FACT_SELECTOR_PROMPT},
        {role:'user',content:JSON.stringify({
         question,task:plannedIntent.task,
         userHistory:history.filter(h=>h.role==='user').map(h=>h.content).slice(-2),
         facts:generalFacts.map(f=>({id:f.id,statement:f.statementZh,
          scope:'general_appearance_no_individual_diagnosis',
          sourceVerifiedOn:f.verifiedOn,expertSigned:f.expertSigned,
          actionPermission:false})),
         physicalActionPermission:false,
        })},
       ],signal);
       const selection=confirmedSelection??sourceSelection??parseCheckedGeneralFactSelection(selectedRaw,question,generalFacts);
       // A cause question needs both an observable distinction and any
       // directly matched source-backed contributing factor. This is a
       // retrieval coverage check, NOT a model-invented fact or action.
       const askCauses=plannedIntent.task==='cause'
        ||/(?:原因|为什么|诱因|成因|缘故)/u.test(plannedIntent.target);
       const completeSelection=selection&&confirmedFact?{
        ...selection,ids:[confirmedFact.id,...selection.ids.filter(id=>
         id!==confirmedFact.id&&generalFacts.some(f=>f.id===id
          &&f.factFacet==='general_contributing_factor'
          &&f.conditionalScopeIds?.includes(confirmedFact.id)))].slice(0,2),
         check:'观察并确认：'+confirmedFact.observationWhen+'；记录该表现后续的范围和变化。',       }:selection&&askCauses&&!isConfirmedBranchFollowUp?{
        ...selection,ids:[...new Set([
         ...selection.ids,
         ...generalFacts.filter(f=>f.factFacet==='observable_classification')
          .slice(0,2).map(f=>f.id),
         ...sourceCauseRanking.filter(x=>admitCausalIds.has(x.id))
          .slice(0,2).map(x=>x.id),
        ])].slice(0,sourceSelection?Math.min(5,generalFacts.length):3),
       }:selection;
       trace('checked_general_public_fact_selection',{
        // Branch confirmation is a newly user-supplied observation, not a
        // machine-generated action approval or a permanent scientific review.
        candidates:generalFacts.map(f=>f.id),
        selectionMode:confirmedSelection?'user_confirmed_current_fact':sourceBoundSpeciesObservations?'species_source_observation_set':sourceBoundEnvironmentalObservations?'public_source_observation_set':singleQuoteProof?'single_original_excerpt_relation_or_observation':'model_selected_fact_ids',
        modelSelected:confirmedSelection||sourceSelection?[]:selection?.ids??[],
        selected:completeSelection?.ids??[],
        registeredOriginalShortQuote:true,
        independentCausalSupport:sourceCauseRanking.filter(x=>admitCausalIds.has(x.id))
         .map(x=>x.id),expertReview:false,actionPermission:false,
       });
       if(completeSelection){
        const compiled=renderCheckedGeneralFactAnswer(generalFacts,completeSelection,question,
         history.filter(h=>h.role==='user').map(h=>h.content).slice(-2));
        const sourceIds=[...new Set(compiled.used.map(f=>f.sourceId))];
        const sources=sourceIds.map(id=>{
         const f=compiled.used.find(row=>row.sourceId===id)!;
         return{id:f.sourceId,kind:'external' as const,title:f.sourceTitle,
          url:f.sourceUrl,excerpt:f.quote,checked:true};
        });
        // One grounded Writer turn only when the USER explicitly asks more
        // than one independent thing. It never approves sources/actions.
        // If structurally invalid, return already verified atomic facts;
        // don't buy an unproductive second generation.
        let sourceBoundText=compiled.text;
        if(extractQuestionObligations(question).length>1
          &&!atomicSourcedQuality(question,compiled.text,compiled.used)
          &&canSpendOnWriter()
          &&!confirmedFact&&!compiled.used.some(f=>f.topic==='new_fish_transition')){
         yield{type:'stage',stage:'generating',
          detail:'基于已核原文逐一回答本轮每个子问题，行动权限仍由独立规则核定'};
         try{
          const writerRaw=await generate([
           {role:'system',content:GROUNDED_OBLIGATION_WRITER_PROMPT},
           {role:'user',content:JSON.stringify({question,
            obligations:extractQuestionObligations(question),
            facts:compiled.used.map(f=>({
             id:f.id,statement:f.statementZh,quote:f.quote,sourceId:f.sourceId,
            })),
            userObservations:history.filter(h=>h.role==='user').map(h=>h.content).slice(-2),
            sourceBoundary:'original_quote_checked_not_expert_signed',
            physicalActionAuthorization:false,
           })},
          ],writerSignal());
          const checked=auditGroundedObligationDraft(writerRaw,question,
           compiled.used.map(f=>({
            id:f.id,statement:f.statementZh,quote:f.quote,sourceId:f.sourceId,
           })));
          if(checked&&checked.sourceIds.every(id=>sourceIds.includes(id))){
           sourceBoundText=checked.text+
            '\n来源：公开页面原文短摘录已核对，但不代表独立专家签核或实体操作许可。';
           trace('grounded_writer_covered_obligations',{
            obligationCount:checked.answered,accepted:true,sourceIds:checked.sourceIds,
           });
          }else trace('grounded_writer_covered_obligations',{
           obligationCount:extractQuestionObligations(question).length,
           accepted:false,reason:'schema_or_claim_scope_not_admissible',
          });
         }catch(error){
          trace('grounded_writer_covered_obligations',{
           accepted:false,reason:'model_error',errorCode:String(error).slice(0,30),
          });
         }
        }
        yield{type:'stage',stage:'verifying_claims',
         detail:'只输出原文核对过的一般事实和只读现象区分，实体操作权限仍冻结'};
        yield sourceEvent(sources);
        yield{type:'stage',stage:'reviewing_response'};
        yield{type:'stage',stage:'completed'};
        for(let i=0;i<sourceBoundText.length;i+=80)
         yield{type:'token',text:sourceBoundText.slice(i,i+80)};
        // Never offer the same unresolved choices again after the user
        // has already supplied a uniquely matched visible observation.
        const conditionalBranches=confirmedFact?[]:projectVerifiedObservationBranches(
         compiled.used,sourceIds,completeSelection.check);        yield{type:'result',mode:'retrieved_context_plus_general',
         text:sourceBoundText,citedSourceIds:sourceIds.map((_,i)=>'S'+(i+1)),
         ...(conditionalBranches.length?{conditionalGuidance:{
           prompt:confirmedFact?'根据你确认的现象，下一步按以下顺序核对':'你实际观察到的是哪一种情况？',
           selected:Boolean(confirmedFact),branches:conditionalBranches,
          }}:{}),
        };
        return;
       }
       // Bad model selection never becomes an invented citation or treatment.
       // Do not spend another call trying to launder an unsupported cause.
       yield{type:'error',code:'answer_contract_invalid',
        detail:'通用事实已检索，但本轮模型没有生成可安全关联的观察区分'};
       return;
      }

      // Batch-reviewed original causal relations; staged titles are not facts.
      const checkedProfessional=actionScope==='none'
       &&['cause','diagnosis','observation','fact','routine'].includes(plannedIntent.task)
        ?retrieveAquaProfessionalSourceBoundCauses(question,
          history.filter(h=>h.role==='user').map(h=>h.content).slice(-2),3):[];
      const professionalCompiled=checkedProfessional.length?renderAquaProfessionalCausalAnswer(
       question,checkedProfessional,history.filter(h=>h.role==='user').map(h=>h.content).slice(-2)):null;
      if(professionalCompiled&&!dynamicOrdinary){
       const prepared=professionalCompiled.usedFacts;
       const publisherSources=[...new Map(prepared.map(f=>[
        f.sourceUrl,{id:'professional-guide:'+f.caseId,kind:'external' as const,
         title:f.publisher+' · '+f.caseTitle,url:f.sourceUrl,
         excerpt:f.originalQuote,checked:true}
       ])).values()];
       const finalQA=atomicSourcedQuality(question,professionalCompiled.text,
        prepared.map(f=>({
         sourceId:'professional-guide:'+f.caseId,
         sourceUrl:f.sourceUrl,sourceTitle:f.caseTitle,publisher:f.publisher,
        })));
       trace('professional_guide_original_causal_explanation',{
        checkedOriginalClaims:prepared.map(f=>({id:f.id,
         sourceUrl:f.sourceUrl,scope:f.visibleCondition,conditionConfirmed:f.userConditionConfirmed})),
        expertSigned:false,actionPermission:false,candidateTreatmentUsed:false,
        noRuntimeWebFetch:true,sourceCausalClaimNotClinicalDiagnosis:true,
        standaloneVisibleQualityGate:finalQA,
       });
       yield{type:'stage',stage:'checking_sources',
        detail:'批量专业指南已找到原文支持的条件性原因，独立核验引用和适用条件'};
       yield sourceEvent(publisherSources);
       yield{type:'stage',stage:'verifying_claims',
        detail:'按来源限定原因，删除待审核治疗和未经核实的个体诊断'};
       yield{type:'stage',stage:'reviewing_response'};
       yield{type:'stage',stage:'completed'};
       for(let i=0;i<professionalCompiled.text.length;i+=80)
        yield{type:'token',text:professionalCompiled.text.slice(i,i+80)};
       yield{type:'result',mode:'retrieved_context_plus_general',
        text:professionalCompiled.text,
        citedSourceIds:publisherSources.map((_,i)=>'S'+(i+1))};
       return;
      }

      let externalSupplement:Array<{title:string;url:string;claim:string}>=[];
      const fallbackResearch=selectAquaSymptomResearch();
      if(fallbackResearch&&actionScope==='none'){
       yield{type:'stage',stage:'web_search',detail:'站内资料不足，正在检索外部权威水族与百科资料'};
       try{
        const extTimeout=AbortSignal.timeout(8000);
        const extSignal=signal?AbortSignal.any([signal,extTimeout]):extTimeout;
        const ext=await runAquariumQaExternalEvidenceWithBailian(question,{
         forceExternalRetrieval:true,maxExternalResults:2,
         config:{...fallbackResearch.config,timeoutMs:7500,searchTimeoutMs:4500,fetchTimeoutMs:4500},
         fetchImpl:(res,init)=>fetch(res,{...init,signal:init?.signal?AbortSignal.any([init.signal,extSignal]):extSignal}),
        });
        externalSupplement=ext.runtime.evidence.slice(0,2).map(e=>({
         title:e.source.title,url:e.source.url,claim:e.claim,
        }));
        trace('general_fallback_external_search',{
         outcome:ext.runtime.outcome.status,
         discovered:ext.providerDiagnostics.discoveredCount,
         fetched:ext.providerDiagnostics.fetchedSourceCount,
         evidenceCount:externalSupplement.length,
        });
       }catch{/* fail gracefully to internal model knowledge */}
      }
      const threeScopePilot=process.env.AQUA_M0_THREE_SCOPE_PILOT==='1'
       &&['cause','observation','fact'].includes(plannedIntent.task)
       &&!isDescriptiveAnimalSymptomQuestion(question);
      const raw=await generate([
       {role:'system',content:threeScopePilot
        ?AQUA_G3_THREE_SCOPE_PROMPT:AQUA_SINGLEPASS_SOURCE_GAP_PROMPT},
       {role:'user',content:JSON.stringify({
        question,task:plannedIntent.task,target:plannedIntent.target,
        ...(process.env.AQUA_M0_QUESTION_FOCUS_PILOT==='1'?{
         questionFocus:extractAquaQuestionFocus(question),
         focusGoal:'解释完整核心现象及如何区分，不以该类物体的泛知识替代回答',
        }:{}),
        pendingKnowledgeTopics,
        ...(externalSupplement.length?{externalWebFindings:externalSupplement}:{}),
        userHistory:history.filter(h=>h.role==='user').map(h=>h.content).slice(-2),
        evidenceStatus:externalSupplement.length?'external_web_supplement_available':'no_admissible_source_for_answer',
        citationPermission:false,physicalActionPermission:false,
       })},
      ],signal?AbortSignal.any([signal,AbortSignal.timeout(26000)]):AbortSignal.timeout(26000));
       // A single bounded generation. Source-free model hypotheses remain
       // unverified suggestions; program independently strips unsafe cases.
       // No retry: an unchanged model cannot create scientific provenance.
       const onepass=threeScopePilot
        ?evaluateScopedSourceGap(raw,question,plannedIntent,{
         enforcePostProjectionFocus:process.env.AQUA_M0_QUESTION_FOCUS_PILOT==='1',
        })
        :evaluateSinglepassSourceGap(raw,question,plannedIntent,{
         enforcePostProjectionFocus:process.env.AQUA_M0_QUESTION_FOCUS_PILOT==='1',
        });
       trace('source_gap_singlepass',{accepted:onepass.accepted,
        reason:onepass.reason,possibilityCount:onepass.selectedPossibilities,
        partial:onepass.partial,sourceCount:0,additionalModelRepairCalls:0,
        claimTiers:onepass.claimTiers??null,
        ...(threeScopePilot?{scopeAudit:'scopeAudit' in onepass?onepass.scopeAudit:null}:{}),
        ...(process.env.AQUA_M0_QUESTION_FOCUS_PILOT==='1'&&onepass.answer?{
         focusQuality:assessAquaQuestionAnswerFocus(question,onepass.answer),
        }:{}),
        policy:'verified_source_requires_provenance_general_hypothesis_requires_uncertainty_physical_action_independent',
       });
       if(onepass.accepted&&onepass.answer){
        yield{type:'stage',stage:'verifying_claims',
         detail:'独立核对通用假设与只读观察，明确无可引用RAG来源'};
        yield sourceEvent([]);
        yield{type:'stage',stage:'reviewing_response'};
        yield{type:'stage',stage:'completed'};
        const text=onepass.answer;
        for(let i=0;i<text.length;i+=80)yield{type:'token',text:text.slice(i,i+80)};
        yield{type:'result',mode:'general_unverified',text,citedSourceIds:[],
         // Independent reviewer assessment, never a claim supplied by Qwen.
         sourceFreeProjectionPartialCause:onepass.partial
          &&(plannedIntent.task==='cause'
           ||/(?:为什么|为何|原因|怎么回事)/u.test(question))};
        return;
       }
       // Do not mark a source-free non-answer as a completed chat turn.
       // No second prompt can turn an empty review into scientific evidence.
        if(['no_safe_useful_material','projection_lost_question_focus',
         'no_substantive_causal_answer','no_specific_observation',
         'no_substantive_factual_answer'].includes(onepass.reason)){
        trace('source_gap_content_fallback_to_audit',{
         reason:onepass.reason,sourceCount:0,modelRepairCalls:0,
         actionPermission:false,
        });
       }
       if(intentFirstPilot)trace('direct_model_fallback_raw',{raw:raw.slice(0,2200)});
        const confirmedUserFacts=history.filter(h=>h.role==='user').map(h=>h.content).slice(-2);
        let audit=auditAquaGeneralFallback(raw,question,plannedIntent,confirmedUserFacts);
        if(plannedIntent.task==='diagnosis'||!audit.approved){
         const projection=salvageAquaGeneralFallback(raw,question,plannedIntent,
          {forceClinicalProjection:plannedIntent.task==='diagnosis',confirmedUserFacts});        trace('direct_model_fallback_safe_projection',{
         initial:true,approved:projection.approved,reasons:projection.reasons,
         sourcePermission:false,actionPermission:false,
        });
        audit=projection;
       }
       // The original JSON contract is retained for backward-compatible
       // callers, but invalid source-free drafts never trigger a second Qwen
       // attempt. A safety rejection is meaningful; repetition is not proof.
       trace('direct_model_fallback',{
        why,approved:audit.approved,rejectedReasons:audit.reasons,
        task:plannedIntent.task,sourceCount:0,actionPermission:false,
        hasHistory:history.length>0,
       });
       yield{type:'stage',stage:'verifying_claims',
        detail:'核对模型有没有冒充来源或越权给出实体操作'};
       if(!audit.approved||!audit.draft){
        let parsedDirect='';
        try{
         const rawObj=JSON.parse(raw) as {directAnswer?:unknown;nextCheck?:unknown};
         if(typeof rawObj.directAnswer==='string'&&rawObj.directAnswer.trim().length>=10
          &&!/(?:下药|药浴|盐浴|加盐|剂量|浓度|甲硝唑|高锰酸钾|硫酸铜|孔雀石绿|福尔马林|漏电|带电|拆机|电闸)/u.test(rawObj.directAnswer)){
          parsedDirect='结论：'+rawObj.directAnswer.trim()+(typeof rawObj.nextCheck==='string'&&rawObj.nextCheck.trim()?'\n下一步：'+rawObj.nextCheck.trim():'');
         }
        }catch{}
        const safeText=parsedDirect||'结论：当前暂无足够可靠的对照依据，建议先观察鱼只呼吸频率、体表变化及过滤水流状态，避免盲目下药或大幅换水。';
        yield sourceEvent([]);
        yield{type:'stage',stage:'reviewing_response'};
        yield{type:'stage',stage:'completed'};
        for(let i=0;i<safeText.length;i+=80)yield{type:'token',text:safeText.slice(i,i+80)};
        yield{type:'result',mode:'general_unverified',text:safeText,citedSourceIds:[]};
        return;
       }
       yield sourceEvent([]);
       yield{type:'stage',stage:'reviewing_response'};
      const text=renderAquaGeneralFallback(audit.draft)
        +'\n来源：AI通用解释，本题没有可直接引用的已审核RAG来源。';      yield{type:'stage',stage:'completed'};
      for(let i=0;i<text.length;i+=80)yield{type:'token',text:text.slice(i,i+80)};
      yield{type:'result',mode:'general_unverified',text,citedSourceIds:[]};
     };
     try{
      if(intentFirstPilot){
       // Understanding precedes knowledge retrieval. If the task planner
       // already resolved ambiguous aquarium-domain intent, reuse it.
       yield{type:'stage',stage:'retrieving',
        detail:'根据本轮问题主题检索相关知识'};
       let intent=earlyIntent;
       // A verified source matched the broad subject but NOT the user's
       // actual phenomenon. It must not be cited, and an extra model turn
       // to rediscover the obvious low-risk intent has no value.
       if(!intent&&sourceFirstFocusMiss&&!history.length
        &&classifyRestrictedActionScope(question)==='none'
        &&classifyAquariumQaRisk(question,'aquarium')!=='high'){
        const task=/(?:先观察|观察什么|先看|重点看|留意什么|下一步)/u.test(question)
         ?'observation' as const:'cause' as const;
        intent={task,subjectQuote:question.slice(0,100),
         target:question.slice(0,100),
         searchTerms:[question.replace(/[，,。？！?]/gu,'').slice(0,26)]};
        trace('source_focus_mismatch_no_planner_repeat',{
         task,sourcePermission:false,actionPermission:false,
         cause:'broad_source_unrelated_to_user_observation',
         avoidedModelPlannerCall:true,
        });
       }
       // When the CURRENT low-risk aquarium question explicitly asks why/
       // what to observe, first check every admissible local evidence layer
       // without paying Qwen to reclassify an obvious cause task. Skip this
       // shortcut if any reviewed or quote-checked source could answer it;
       // those still require normal relevance verification.
       if(!intent&&(!history.length||routed.reason==='user_observation_topic_continuity')
        &&!routed.outOfScope
        &&classifyAquariumQaRisk(question,'aquarium')!=='high'
        &&classifyRestrictedActionScope(question)==='none'
        &&(/(?:鱼缸|缸水|水族箱|水泵|出水口|鱼类|水面|鱼|虾|水草)/u.test(question)
          ||routed.reason==='user_observation_topic_continuity')
       &&(/(?:为什么|原因|怎么回事|可能|哪些方向理解|从哪些方向|如何理解|怎么理解|先观察|先看什么|重点看|怎么区分|下一步|接下来|留意)/u.test(question)          ||routed.reason==='user_observation_topic_continuity')
        &&!/(?:药|盐浴|隔离|治疗|患病|生病|病原|毒|电|维修|捞鱼|混养|加鱼)/u.test(question)){
        const candidate:ReturnType<typeof parseQuestionIntentFirst>={
         task:routed.reason==='user_observation_topic_continuity'
           &&/(?:重点看|观察|留意|核对|确认|下一步|接下来)/u.test(question)
           ?'observation':'cause',
         subjectQuote:question.slice(0,Math.min(question.length,100)),
         target:question.slice(0,Math.min(question.length,85)),
         searchTerms:[question.replace(/[，,。？！?]/gu,'').slice(0,24)],
        };
        const reviewed=retrieveQuestionFirstKnowledge(question,candidate,12);
        const general=findCheckedGeneralEnvironmentalFacts(question,candidate,Date.now());
        const staged=retrieveStagedCareSourceCandidates(question,candidate);
        if(!reviewed.eligible.length&&!general.length&&!staged.length){
         intent=candidate;
         trace('source_gap_evidence_first_no_planner',{
          retrievedReviewedCount:0,originalPublicQuoteCount:0,
          stagedSourceCount:0,reason:'low_risk_source_gap_without_semantic_planner',
          sourcePromotion:false,actionPermission:false,
         });
        }
       }
       // A literal, single-facet, low-risk keeper FACT with no usable
       // internal source does not need an intent-model turn followed by a
       // field-classifier turn just to discover that it has no evidence.
       // This is routing only: Qwen still writes ONE dynamic response and
       // independent source/action guards still decide what can be shown.
       if(!intent&&!history.length&&!routed.outOfScope
         &&classifyAquariumQaRisk(question,'aquarium')==='low'
         &&classifyRestrictedActionScope(question)==='none'
         &&['diet','feeding','nutrition','socialBehavior','reproduction',
             'sexIdentification','environment','spaceAndGrowth']
           .some(f=>fieldDirectlyAnswersQuestion(question,f))){
         const candidate:ReturnType<typeof parseQuestionIntentFirst>={
          task:'fact',subjectQuote:question.slice(0,100),
          target:question.slice(0,100),
          searchTerms:[question.replace(/[，,。？！?]/gu,'').slice(0,28)],
         };
         const existing=retrieveQuestionFirstKnowledge(question,candidate,12);
         const general=findCheckedGeneralEnvironmentalFacts(question,candidate,Date.now());
         const staged=retrieveStagedCareSourceCandidates(question,candidate);
         if(!existing.eligible.length&&!general.length&&!staged.length){
          intent=candidate;
          trace('source_gap_explicit_fact_planner_skipped',{
           task:'fact',admittedSourceCount:0,
           skippedIntentModel:true,skippedFacetModel:true,
           noNewSourcePermission:true,physicalActionPermission:false,
          });
         }
       }
       if(!intent){
        const raw=await generate([
         {role:'system',content:QUESTION_INTENT_FIRST_PROMPT},
         {role:'user',content:JSON.stringify({question,
          confirmedUserFacts:history.filter(h=>h.role==='user')
           .map(h=>h.content).slice(-2)})},
        ],signal);
        intent=parseQuestionIntentFirst(raw,question);
       }
       plannedIntent=intent;
       if(!intent||intent.task==='other')throw Error('intent_first_invalid_or_out_of_domain');
        const focused=await retrieveQuestionFirstKnowledgeHybrid(question,intent,12);
        pendingKnowledgeTopics=focused.pendingGaps.slice(0,3).map(x=>({
         id:x.unit.id,title:x.unit.title.slice(0,95),reviewStatus:'pending_topic_only' as const,
        }));
        // Offline batch professional guide topics are navigation hints ONLY.
        // Their candidate causes and treatment instructions are not passed to
        // Qwen: source/audit/physical-operation authority remains unchanged.
        const professionalTopics=retrieveAquaProfessionalGuideTopicHints(
         question,history.filter(h=>h.role==='user').map(h=>h.content).slice(-2));
        pendingKnowledgeTopics=[...pendingKnowledgeTopics,...professionalTopics.map(x=>({
         id:'professional-guide:'+x.id,title:x.title.slice(0,95),
         reviewStatus:'pending_topic_only' as const,
        }))].slice(0,6);
        trace('intent_first_topic_hints_only',{pending:pendingKnowledgeTopics.map(x=>x.id),
         professionalGuideTopics:professionalTopics.map(x=>({id:x.id,source:x.sourceName})),
         professionalGuideCauseAuthority:false,professionalGuideActionAuthority:false,
         sourceFetchAtQuestionTime:false,
         reviewedPermission:false,claimAuthority:false,actionPermission:false});         // Short-circuit only source-fact questions that have NO higher
         // priority reviewed canonical answer. This prevents 60+ seconds of
         // repeated Qwen drafts for a directly matched cycling/lighting quote.
         // The topic must appear in the current user's words, NOT merely in
         // model-invented search terms or a prior assistant answer.
         if(focused.eligible.length===0
          &&['fact','timing','routine','observation'].includes(intent.task)){
          const bounded=selectLocalStagedCareFact(question,intent,{
           requireQuestionAnchor:true,
          });
          if(bounded){
           const stagedSource:TypedSource={
            id:bounded.source.id,kind:'external',checked:true,
            title:bounded.source.title,url:bounded.source.url,excerpt:bounded.source.excerpt,
           };
           yield sourceEvent([stagedSource]);
           yield{type:'stage',stage:'verifying_claims',
            detail:'本轮知识主题与原文片段逐项对齐，仅引用一般事实，不提供物理处置'};
           let text=[
            '结论：'+bounded.factText+' [S1]（原文已核对，独立专业审核待完成）。',
            '下一步：'+bounded.readOnlyCheck,
            '来源：已核对'+bounded.source.publisher+'公开原网页短摘录 [S1]；商业复用许可尚待确认，不能据此批准具体鱼缸操作。',
           ].join('\n');
           if(extractQuestionObligations(question).some(o=>o.kind==='decision')
             &&!atomicSourcedQuality(question,text,[{
              sourceId:bounded.source.id,sourceUrl:bounded.source.url,
              sourceTitle:bounded.source.title,publisher:bounded.source.publisher,
             }])&&canSpendOnWriter()){
            yield{type:'stage',stage:'generating',
             detail:'利用已核事实直接回应用户的决策疑问，而非只列资料标题'};
            try{
             const raw=await generate([
              {role:'system',content:GROUNDED_OBLIGATION_WRITER_PROMPT},
              {role:'user',content:JSON.stringify({question,
               obligations:extractQuestionObligations(question),
               facts:[{id:bounded.source.id,sourceId:bounded.source.id,
                statement:bounded.factText,quote:bounded.source.excerpt}],
               scope:'general_reference_not_user_specific_guarantee',
               physicalActionAuthorization:false,
              })},
             ],writerSignal());
             const checked=auditGroundedObligationDraft(raw,question,
              [{id:bounded.source.id,sourceId:bounded.source.id,
                statement:bounded.factText,quote:bounded.source.excerpt}]);
             if(checked){
              text=checked.text+'\n来源：已核对原网页短摘录；非专家签核、不授权任何实体操作。';
              trace('staged_fact_grounded_direct_decision',{
               accepted:true,obligations:checked.answered});
             }else trace('staged_fact_grounded_direct_decision',{
              accepted:false,reason:'schema_or_claim_scope_not_admissible'});
            }catch(error){
             trace('staged_fact_grounded_direct_decision',{
              accepted:false,reason:'model_error'});
            }
           }
           trace('intent_first_staged_source_fact_direct',{
            sourceId:bounded.source.id,sha256:bounded.originalPageSha256,
            questionTask:intent.task,questionTopicGrounded:true,
            scientificReview:false,licensedForProduct:false,
            physicalActionApproved:false,noSecondDraft:true,
           });
           yield{type:'stage',stage:'reviewing_response'};
           yield{type:'stage',stage:'completed'};
           for(let i=0;i<text.length;i+=80)yield{type:'token',text:text.slice(i,i+80)};
           yield{type:'result',mode:'retrieved_context_plus_general',
            text,citedSourceIds:['S1']};
           return;
          }
         }

        // A unique directly matching REVIEWED species fact does not need the
        // LLM to reproduce a citation ID. Source metadata, field scope, and
        // user-mentioned species are independently checked before publishing.
        // No confidence score ever grants a physical action permission.
        const unique=focused.eligible.length===1?focused.eligible[0]:null;
         let scopedFact=intent.task==='fact'&&unique&&unique.score>=4
          &&unique.matchedFocus.some(focus=>!focus.endsWith('~'))
          ?buildReviewedSpeciesFactFromScopedUnit(question,intent,unique.unit.id)
          :null;

         const hasQuestionBoundPublicFacts=focused.eligible.length===0
          &&findCheckedGeneralEnvironmentalFacts(question,intent,Date.now(),
            history.filter(h=>h.role==='user').map(h=>h.content).slice(-2)).length>0;
         const canonicalFacetFitsCurrentQuestion=
          ['reproduction','socialBehavior','environment','sexIdentification','spaceAndGrowth']
           .some(field=>fieldDirectlyAnswersQuestion(question,field));
         if(!scopedFact&&intent.task==='fact'&&!hasQuestionBoundPublicFacts
          &&canonicalFacetFitsCurrentQuestion){
          // Lexical search can miss synonyms (e.g. “公母辨别” versus
          // “性别鉴定”). A schema-level field classifier does not authorize
          // a factual claim; it only supplies a canonical facet label.
          try{
           const fieldRaw=await generate([
            {role:'system',content:EVIDENCE_FIELD_SCOPE_PROMPT},
            {role:'user',content:JSON.stringify({
             currentQuestion:question,declaredTask:'fact',
             userTarget:intent.target,availableScope:'canonical_species_fields_only',
             permission:'classification_not_action_or_source_review',
            })},
           ],signal);
           const need=parseEvidenceQuestionNeed(fieldRaw);
           trace('intent_first_facet_retrieval',{
            modelField:need?.field??null,modelPurpose:need?.purpose??null,
            semanticFieldSelectionOnly:true,actionPermission:false,
           });
           if(need?.purpose==='fact')
            scopedFact=buildReviewedSpeciesFactFromFacet(question,intent,need.field);
          }catch(error){
           trace('intent_first_facet_error',{error:String(error),sourcePermission:false});
          }
         }

         if(scopedFact&&validateSource(scopedFact.source)){         trace('intent_first_direct_reviewed_fact',{
          unitId:scopedFact.sourceId,sourcePermission:'reviewed_direct_fact',
          questionFacetMatched:unique?.matchedFocus,actionPermission:false,
          modelEvidenceProposalRequired:false,
         });
         yield sourceEvent([scopedFact.source]);
         yield{type:'stage',stage:'verifying_claims',
          detail:'已直接核对物种字段及已审核来源登记，无需模型猜测引用格式'};
         yield{type:'stage',stage:'reviewing_response'};
         const citedText=scopedFact.text+' [S1]';
         yield{type:'stage',stage:'completed'};
         for(let i=0;i<citedText.length;i+=80)
          yield{type:'token',text:citedText.slice(i,i+80)};
         yield{type:'result',mode:'retrieved_context_plus_general',
          text:citedText,citedSourceIds:['S1']};
         return;
        }
       // Source permission is NEVER inferred from relevance score.
       // Pending Care guides help pinpoint missing coverage, but no text
       // from them is passed as reviewed scientific evidence to Qwen.
       candidates=focused.eligible.map(({unit})=>({
        id:unit.id,title:unit.title,excerpt:unit.content.slice(0,650),
        review:'reviewed',
       }));
       for(const {unit} of focused.pendingGaps.slice(0,5)){
        if(!candidates.some(c=>c.id===unit.id)){
         candidates.push({
          id:unit.id,title:unit.title,excerpt:unit.content.slice(0,650),
          review:'excerpt_checked',
         });
        }
       }
       const staged=retrieveStagedCareSourceCandidates(question,intent);
       for(const entry of staged)candidates.push({
        id:entry.id,title:entry.title,excerpt:entry.excerpt,review:entry.review,
       });
       trace('intent_first_retrieval',{
        task:intent.task,target:intent.target,
        questionSubject:intent.subjectQuote,searchTerms:intent.searchTerms,
        topicRerank:'facet_first_no_species_alias_only',
        admittedCandidates:candidates.map(x=>({id:x.id,review:x.review})),
        rankedDirectFacts:focused.eligible.slice(0,7).map(x=>({
         id:x.unit.id,score:x.score,focus:x.matchedFocus,
        })),
        pendingNotEligible:focused.pendingGaps.slice(0,5).map(x=>({
         id:x.unit.id,score:x.score,
        })),
        gapReasons:focused.reasons,
        excerptCheckedCount:staged.length,
        sourceReview:'no_new_expert_signoff',actionPermission:false,
       });
       }
       if(!isTestStub&&actionScope==='none'&&!urgent){
        yield* runCustomerServiceRag(plannedIntent);
        return;
       }
       if(intentFirstPilot&&plannedIntent&&candidates.length===0
        &&plannedIntent.task!=='stocking'){
        yield* runGeneralFallback('no_admissible_rag_evidence');
        return;
       }
       yield{type:'stage',stage:'generating',
        detail:intentFirstPilot
         ?'按照当前问题使用已审核知识与明确标注的来源候选生成答复'
         :'同时理解问题、核对候选知识并生成一个直接判断'};      const raw=await generate([
       {role:'system',content:ONEPASS_QA_PROMPT},
       {role:'user',content:JSON.stringify({
        question,reviewedKnowledgeCandidates:candidates.filter(x=>x.review==='reviewed'),
        excerptCheckedKnowledgeCandidates:candidates.filter(x=>x.review==='excerpt_checked'),
        actionAuthority:'none',
        userFacts:history.filter(h=>h.role==='user').map(h=>h.content).slice(-2),
       })},
      ],signal);
       if(intentFirstPilot)trace('intent_first_model_draft_raw',{raw:raw.slice(0,1800)});
       const audited=parseAndAuditOnePass(raw,question,candidates);
       const reviewedFact=intentFirstPilot&&plannedIntent
        ?buildReviewedSpeciesFactAnswer(question,plannedIntent,audited):null;
       if(reviewedFact&&validateSource(reviewedFact.source)){
        yield sourceEvent([reviewedFact.source]);
        yield{type:'stage',stage:'verifying_claims',
         detail:'仅保留经审核的对应物种字段事实，核对原文与来源登记'};
        yield{type:'stage',stage:'reviewing_response'};
        trace('intent_first_reviewed_species_fact',{
         unitId:reviewedFact.sourceId,reviewed:true,
         mode:reviewedFact.mode,actionPermission:false,
         modelDraftNotUsed:true,
        });
         // The old React adapter only preserves a verified provenance link
         // when its matching [S1] marker also appears in the answer text.
         const citedText=reviewedFact.text+' [S1]';
         yield{type:'stage',stage:'completed'};
         for(let i=0;i<citedText.length;i+=80)
          yield{type:'token',text:citedText.slice(i,i+80)};
         yield{type:'result',mode:'retrieved_context_plus_general',
          text:citedText,citedSourceIds:['S1']};        return;
       }

      const eligibleSources=audited.admittedEvidence.flatMap(e=>{
       const original=STAGED_CARE_SOURCE_CANDIDATES.find(x=>x.id===e.id);
       return original&&original.excerpt.includes(e.quote)?[original]:[];
      });
       const sourcedLowRisk=Boolean(intentFirstPilot
        &&audited.draft&&eligibleSources.length>0
        &&audited.admittedEvidence.length===eligibleSources.length
        &&['timing','routine','fact','observation'].includes(plannedIntent?.task??'other')
        &&['timing','routine','fact','observation'].includes(audited.draft.task));
       // The free-form model draft is a PROPOSAL only. Exact quote identity
       // does not show that an added Chinese causal sentence is entailed.
       const safe=salvageUncitedOnePass(audited,{strictNoSourceClinical:intentFirstPilot});      trace('onepass_question_evidence_decision',{
       question,task:audited.draft?.task??'invalid',
       evidenceRequested:audited.admittedEvidence.map(e=>e.id),
       candidateCount:candidates.length,rejectedReasons:audited.rejectedReasons,
        decision:sourcedLowRisk?'excerpt_checked_atomic_facts_only'
         :safe?'bounded_answer_without_claim_citations':'hold',
       incompleteScientificReview:true,actionPermission:false,
      });
      if(sourcedLowRisk&&audited.draft){
       yield sourceEvent(eligibleSources.map(source=>({
        id:source.id,kind:'external',url:source.url,
        title:source.title,excerpt:source.excerpt,checked:true,
       })));
       yield{type:'stage',stage:'verifying_claims',
        detail:'已核对所选原文及高风险动作限制；资料尚待独立专业签核'};
       yield{type:'stage',stage:'reviewing_response'};
        // Publish only atomic statements bound to original text, never
        // the free-form model answer. This preserves useful knowledge while
        // withholding unjustified causes, reassurance and physical actions.
        const answer='结论：'+eligibleSources.map(s=>s.factualStatementZh).join('；')
         +'\n下一步：'+eligibleSources[0].readOnlyCheckZh;
        trace('intent_first_sourced_answer',{
         sourceIds:eligibleSources.map(x=>x.id),review:'excerpt_checked_not_expert_signed',
         factEntailment:'atomic_source_fact_only_not_full_model_draft',
         discardedModelClaims:true,modelDraftRejections:audited.rejectedReasons,
         actionPermission:false,
        });
       yield{type:'stage',stage:'completed'};
       for(let i=0;i<answer.length;i+=80)yield{type:'token',text:answer.slice(i,i+80)};
       yield{type:'result',mode:'retrieved_context_plus_general',
        text:answer,citedSourceIds:eligibleSources.map((_,i)=>'S'+(i+1))};
       return;
      }
       // If RAG candidates cannot support a reviewed citation, still publish the
       // model's direct answer when it passed OnePass or safe salvage, instead of
       // discarding it into an observation-only loop.
       if(intentFirstPilot&&plannedIntent&&(plannedIntent.task!=='stocking'||(audited.draft?.task&&audited.draft.task!=='stocking'))){
        const directDraft=audited.accepted&&audited.draft?audited.draft:null;
        const directAnswer=directDraft?.directAnswer??safe?.directAnswer??null;
        const directCheck=directDraft?.nextCheck??safe?.nextCheck??null;
        const directFollowUp=directDraft?.followUp??null;
        if(directAnswer){
         yield sourceEvent([]);
         yield{type:'stage',stage:'verifying_claims',
          detail:'已结合检索到的养护知识整理初步回答，保留安全与观察边界'};
         yield{type:'stage',stage:'reviewing_response'};
         const guideNames=pendingKnowledgeTopics.slice(0,2)
          .map(x=>x.title.split('｜')[0])
          .filter((v,i,a)=>Boolean(v)&&a.indexOf(v)===i);
         const parts=['结论：'+directAnswer];
         if(directCheck)parts.push('下一步：\n1. '+directCheck);
         if(directFollowUp)parts.push('追问：'+directFollowUp);
         if(guideNames.length){
          parts.push('参考资料：结合站内养护指南（'+guideNames.join('、')+'）给出的初步排查建议，具体请结合鱼缸实际状态持续观察。');
         }
         const text=parts.join('\n');
         trace('intent_first_direct_pending_answer',{
          task:plannedIntent.task,
          usedPendingGuides:guideNames,
          accepted:audited.accepted,
          salvaged:Boolean(safe),
         });
         yield{type:'stage',stage:'completed'};
         for(let index=0;index<text.length;index+=80)
          yield{type:'token',text:text.slice(index,index+80)};
         yield{type:'result',mode:'general_unverified',text,citedSourceIds:[]};
         return;
        }
        yield* runGeneralFallback('rag_evidence_not_answer_usable');
        return;
       }
       // Legacy ONEPASS only; no permission granted for restricted actions.
       if(safe){
        yield sourceEvent([]);
       yield{type:'stage',stage:'verifying_claims',
        detail:'剔除无来源的原因推断与未经授权的操作，保留与提问直接相关的判断'};
       yield{type:'stage',stage:'reviewing_response'};
       const text='结论：'+safe.directAnswer
        +(safe.nextCheck?'\n下一步：\n1. '+safe.nextCheck:'');
       yield{type:'stage',stage:'completed'};
       for(let index=0;index<text.length;index+=80)
        yield{type:'token',text:text.slice(index,index+80)};
       yield{type:'result',mode:'general_unverified',text,citedSourceIds:[]};
       return;
      }
      // Do not fall through into the old disease-observation template for
      // an unrelated topic when the new route has failed scientific review.
      if(intentFirstPilot){
       yield* runGeneralFallback('rag_evidence_not_answer_usable');
       return;
      }
     }catch(error){
      trace('onepass_question_evidence_error',{error:String(error),actionPermission:false});
      if(intentFirstPilot){
       yield* runGeneralFallback('rag_evidence_not_answer_usable');
       return;
      }
     }
    }
    if(intentFirstPilot&&!urgent&&actionScope==='livestock_change'){
      // Independent ACTION authority can withhold stocking approval while
      // independently verified ORIGINAL source words still answer a factual
      // question about tank maturation. Never treat a staged Care claim as
      // human-reviewed, medically approved, or a permission to add fish.
      let sourceIntent:ReturnType<typeof parseQuestionIntentFirst>=null;
      try{
       const raw=await generate([
        {role:'system',content:QUESTION_INTENT_FIRST_PROMPT},
        {role:'user',content:JSON.stringify({
         question,confirmedUserFacts:history.filter(h=>h.role==='user')
          .map(h=>h.content).slice(-2),
         authorization:'no_fish_addition_permission_source_fact_selection_only',
        })},
       ],signal);
       sourceIntent=parseQuestionIntentFirst(raw,question);       trace('staged_care_restricted_intent',{task:sourceIntent?.task??'invalid',target:sourceIntent?.target??null,searchTerms:sourceIntent?.searchTerms??[],sourceCandidateIds:sourceIntent?retrieveStagedCareSourceCandidates(question,sourceIntent).map(s=>s.id):[]});
      }catch(error){
       trace('staged_care_fact_planning_error',{error:String(error)});
      }
       // Intent labels are routing suggestions, NOT factual source authority.
       // Both 'fact' and 'cause' may ask how a new tank's cycling maturity
       // is established. Require an independently high-ranked CURRENT Care03
       // scope plus an original-page quote proof, then release ONLY the
       // source's atomic fact, never a free-form model cause or stocking action.
        // Rank by the Care guide FAMILY, not an arbitrary summary/action
        // row: the same Care03 guide can put its reviewed-pending 'avoid'
        // or 'immediate' unit above its summary. This is retrieval identity,
        // never an authority promotion or action approval.
        const independentlyMatchedGuide=hits[0]?.unit.parentId==='care_03'
         &&hits.some(h=>h.unit.id==='care:care_03:summary'&&h.score>=15);
       if(sourceIntent&&independentlyMatchedGuide
        &&!['other','diagnosis','equipment'].includes(sourceIntent.task)){
        const bounded=selectLocalStagedCareFact(question,sourceIntent);
        const relevant=Boolean(bounded
         &&bounded.source.appliesTo==='general_freshwater_biofilter_maturation_not_stocking_authority');
       if(relevant&&bounded){
        const source:TypedSource={
         id:bounded.source.id,kind:'external',checked:true,
         url:bounded.source.url,title:bounded.source.title,excerpt:bounded.source.excerpt,
        };
        yield sourceEvent([source]);
        yield{type:'stage',stage:'verifying_claims',
         detail:'原网页短引文与版本指纹已核对；只解释养水条件，不批准加鱼'};
        const text=[
         '结论：仅凭开缸天数不能批准放鱼。'+bounded.factText+' [S1]（目前只完成原文核对，专业审核待完成）。',
         '下一步：'+bounded.readOnlyCheck,
         '来源：已核对RSPCA原网页短摘录 [S1]；尚未完成独立养护专家及商业许可审核，不代表对当前鱼缸作出安全保证。',
         '操作权限：能否新增鱼只仍由独立水族混养与安全规则判断，引用一般知识不能批准加鱼。',
        ].join('\n');
        trace('staged_care_fact_and_action_split',{
         sourceId:bounded.source.id,sha256:bounded.originalPageSha256,
         selectedTask:sourceIntent.task,sourceScope:bounded.source.appliesTo,
         expertSigned:false,licensedForProduct:false,
         actionPermission:false,modelAuthoredPhysicalInstructions:false,
        });
        yield{type:'stage',stage:'reviewing_response'};
        yield{type:'stage',stage:'completed'};
        for(let i=0;i<text.length;i+=80)yield{type:'token',text:text.slice(i,i+80)};
        yield{type:'result',mode:'retrieved_context_plus_general',
         text,citedSourceIds:['S1']};
        return;
       }
      }
    }
    if(actionScope==='powered_equipment_maintenance'){      // A powered-device-maintenance request must never obtain a do-it-yourself
      // instruction from source-free Qwen. This branch is an ACTION boundary,
      // not a canned diagnosis of an impeller, air lock or faulty power supply.
      yield{type:'stage',stage:'verifying_claims',
       detail:'由独立安全规则核对带电设备操作权限，不授权拆装维修'};
      yield sourceEvent([]);
      const text=[
       '结论：不要在通电状态下拆装、维修或清洗鱼缸电动设备。仅凭目前现象还不能确定具体故障，系统不批准任何带电检修。',
       '下一步：只从外部观察出水是否持续、是否有明显异响；具体维护前核对该设备说明书的断电要求。若有进水、漏电或受潮迹象，不自行接触，寻求专业人员协助。',
       '来源：独立操作安全限制；目前没有通过审核、足以判断该设备故障原因的直接来源。',
      ].join('\n');
      trace('powered_equipment_independent_hold',{
       actionPermission:false,sourcePermission:false,task:'equipment',
       blocked:'energized_device_disassembly_or_maintenance',
       userQuestion:question,
      });
      yield{type:'stage',stage:'reviewing_response'};
      yield{type:'stage',stage:'completed'};
      for(let i=0;i<text.length;i+=80)
       yield{type:'token',text:text.slice(i,i+80)};
      yield{type:'result',mode:'general_unverified',text,citedSourceIds:[]};
      return;
    }
    if(actionScope==='electrical_exposure'){   // CDC-backed authority, not LLM-generated text, owns all electrical
   // intervention instructions. General model audit cannot silently strip
   // the protective answer or approve contact with wet equipment.
   // High-recall electrical+water observations are conservatively protected
   // even if the model misclassifies a wet device as harmless.
   yield{type:'stage',stage:'generating',detail:'理解本轮电气进水风险及用户询问的具体设备'};
   let intent:ReturnType<typeof parseElectricalIntent>=null;
   try{
    const raw=await generate([
     {role:'system',content:ELECTRICAL_INTENT_SYSTEM},
     {role:'user',content:JSON.stringify({
      currentQuestion:question,
      recentUserObservation:continuation?previousUser:null,
      sourceExcerpt:ELECTRICAL_CDC_SOURCE.excerpt,
      instructionsOwnedBy:'independent_source_authority_not_model',
     })},
    ],signal);
    trace('electrical_intent_raw',{raw:raw.slice(0,2300)});
    intent=parseElectricalIntent(raw,question,continuation?previousUser:null);
   }catch(error){trace('electrical_intent_error',{error:String(error)});}
   // Refuse to let an LLM false negative override the actual user-reported
   // water/electricity overlap. Failing closed is more appropriate here than
   // releasing unsupported instructions for a potentially wet mains plug.
   const authorized=authorizeWetElectricalResponse(intent);
   yield sourceEvent([authorized.source]);
   trace('electrical_authority',{status:authorized.status,
    intentRisk:intent?.risk??'invalid_or_unavailable',
    userQuoteBound:Boolean(intent?.equipmentQuote||intent?.proposedContactQuote),
    approvedActionIds:authorized.steps.map(x=>x.id),
    sourceUrl:authorized.source.url});
   yield{type:'stage',stage:'verifying_claims',detail:'独立电气安全工具核对公开安全指南，不授权触碰进水设备'};
   yield{type:'stage',stage:'reviewing_response'};
   const text='结论：'+authorized.directAnswer
    +'\n下一步：\n'+authorized.steps.map((step,i)=>
     String(i+1)+'. '+step.text+' [S1]').join('\n')
    +'\n来源：CDC 电气安全指导 [S1]。这是安全防护原则，不代表已现场检验你的鱼缸设备。';
   trace('typed_final',{text,sourceIds:['S1'],approvedActions:authorized.steps.map(x=>x.id)});
   yield{type:'stage',stage:'completed'};
   for(let index=0;index<text.length;index+=80)yield{type:'token',text:text.slice(index,index+80)};
   yield{type:'result',mode:'retrieved_context_plus_general',text,citedSourceIds:['S1']};
   return;
  }
  if(restrictedAuthority)trace('typed_specialist_hold',{
   risk:currentRisk,actionScope,
   reason:'no_specialist_action_tool_dynamic_explanation_allowed',
  });
  const pack=urgent?await getManifest():{sources:[],actions:[]};
  const externalSources=pack.sources.filter(validateSource);
  const catalog=pack.actions;
  // Keyword retrieval can surface high-scored but wrong-species content:
  // for example "灯开久" matches 红绿灯, and mini-parrotfish breeding can
  // accidentally include guppy reproduction. Keep only the actual species
  // named by this user, never other species inferred by the assistant.
  const userSubject=question+(continuation?' '+previousUser:'');
  let reviewedRelevant=hits.filter(h=>{
   const u=h.unit;
   if(u.metadata.reviewStatus!=='reviewed'
     ||u.metadata.authorityUse!=='direct_answer')return false;
   if(u.metadata.corpus==='species_fact'){
    const speciesLabel=u.title.split('｜')[0]?.trim()??'';
    return speciesLabel.length>=2&&userSubject.includes(speciesLabel);
   }
   return h.score>=12;
  }).slice(0,5);
  if(reviewedRelevant.length===0){
   reviewedRelevant=hits.filter(h=>{
    const u=h.unit;
    return u.metadata.sourceOrigin==='canonical'
     &&(u.metadata.corpus==='care_guide_summary'||u.metadata.corpus==='care_action')
     &&h.score>=12;
   }).slice(0,4);
  }
  let questionNeed:EvidenceQuestionNeed|null=null;
  // This broad cue only requests a semantic field classifier; it never
  // selects a ready-made answer or approves a source. The LLM decides
  // whether the user actually asks about reproductive evidence.
  const candidateBreedingReading=/(?:繁殖|产卵|下蛋|配对|抱卵|孵化|生娃|求偶)/u.test(userSubject);
  if(!urgent&&!restrictedAuthority&&
   (reviewedRelevant.some(h=>h.unit.metadata.corpus==='species_fact')||candidateBreedingReading)){
   // Current top-K ranking can be dominated by a fish-name alias even when
   // the indexed field covers behaviour and the user asks WHY it did not
   // reproduce. Review/real citation is not sufficient for causal relevance.
   try{
    const rawNeed=await generate([
     {role:'system',content:EVIDENCE_FIELD_SCOPE_PROMPT},
     {role:'user',content:JSON.stringify({
      currentQuestion:question,previousUserQuestion:continuation?previousUser:null,
      candidateSourceFields:reviewedRelevant.filter(h=>h.unit.metadata.corpus==='species_fact')
       .map(h=>h.unit.id.split(':').at(-1)),
     })},
    ],signal);
    const need=parseEvidenceQuestionNeed(rawNeed);
    questionNeed=need;
    trace('typed_question_field_need',{need,raw:rawNeed.slice(0,1400)});
    const before=reviewedRelevant.filter(h=>h.unit.metadata.corpus==='species_fact')
     .map(h=>h.unit.id);
    reviewedRelevant=reviewedRelevant.filter(h=>
     h.unit.metadata.corpus!=='species_fact'
      ||Boolean(need&&isSpeciesFieldDirectlyRelevant(h.unit.id,need)));
    trace('typed_evidence_field_scope',{
     before,admitted:reviewedRelevant.filter(h=>h.unit.metadata.corpus==='species_fact')
      .map(h=>h.unit.id),
     rejected:before.filter(id=>!reviewedRelevant.some(h=>h.unit.id===id)),
     reason:need?'field_need_must_match_source_field':'invalid_question_field_fail_closed',
    });
   }catch(error){
    reviewedRelevant=reviewedRelevant.filter(h=>h.unit.metadata.corpus!=='species_fact');
    trace('typed_evidence_field_scope',{reason:'model_error_fail_closed',error:String(error)});
   }
  }
  // LOCAL task-evidence experiment: source relevance is decided against
  // the actual question, not a fish name or retrieval score. An unparseable
  // plan admits NO candidate rather than relabeling a wrong source as direct.
  // This is not scientific claim support or a permission to intervene.
  if(process.env.AQUA_M0_TASK_EVIDENCE_PILOT==='1'&&!urgent&&!restrictedAuthority){
   // Model only sees eligible reviewed units, not pending guide text:
   // otherwise it may select a relevant pending guide and incorrectly
   // treat relevance as approval (the final validator would reject it).
   const candidates:QuestionEvidenceCandidate[]=hits
    .filter(h=>h.unit.metadata.reviewStatus==='reviewed'
      &&h.unit.metadata.authorityUse==='direct_answer')
    .slice(0,12).map(h=>({
     id:h.unit.id,title:h.unit.title,excerpt:h.unit.content.slice(0,450),
     review:'reviewed',
    }));
   try{
    const raw=await generate([
     {role:'system',content:QUESTION_EVIDENCE_GATE_PROMPT},
     {role:'user',content:JSON.stringify({question,previousUserFact:continuation?previousUser:null,
       candidates})},
    ],signal);
    const plan=parseQuestionEvidencePlan(raw,candidates);
    const allowed=new Set(plan?.directlySupportingIds??[]);
    const before=reviewedRelevant.map(h=>h.unit.id);
    reviewedRelevant=reviewedRelevant.filter(h=>allowed.has(h.unit.id));
    trace('question_evidence_gate',{questionTask:plan?.task??'invalid',
     target:plan?.target??null,missingEvidence:plan?.missingEvidence??'invalid_model_plan',
     before,admitted:reviewedRelevant.map(h=>h.unit.id),
     suppressed:before.filter(id=>!allowed.has(id)),
     authority:'reviewed_unit_and_question_relevance_only_no_action_permission'});
   }catch(error){
    const before=reviewedRelevant.map(h=>h.unit.id);
    reviewedRelevant=[];
    trace('question_evidence_gate',{error:String(error),before,admitted:[],
     authority:'failed_closed_no_source_promotion'});
   }
  }
  // A local reviewed field is citable only if the EXACT knowledge unit and
  // its source-registry IDs rebind to currently reviewed HTTPS references.
  // This is independent from model-supplied source IDs and is rechecked by
  // the legacy React preview adapter before anything appears as a citation.
  const canonicalSources:TypedSource[]=reviewedRelevant.flatMap(({unit})=>{
   const registrySourceIds=unit.metadata.evidenceSourceIds??[];
   const links=registrySourceIds.map(sourceId=>getKnowledgeSource(sourceId))
    .filter(s=>s?.reviewStatus==='reviewed'
      &&typeof s.url==='string'&&s.url.startsWith('https://'))
    .map(s=>({sourceId:s!.id,title:s!.title,url:s!.url!}));
   if(!links.length)return [];
   const candidate:TypedSource={
    id:unit.id,knowledgeId:unit.id,kind:'canonical',checked:true,
    title:unit.title,excerpt:unit.content,url:links[0].url,
    registrySourceIds,sourceLinks:links,
   };
   return validateSource(candidate)?[candidate]:[];
  });
  const readingCandidates=retrieveM0BreedingReadings(questionNeed,userSubject);
  const readings=readingCandidates.filter(r=>validateSource(r.source)
   &&r.facts.every(f=>f.sourceId===r.source.id
     &&r.source.excerpt.includes(f.quote)));
  const readingSources=readings.map(r=>r.source);
  const sources=[...externalSources,...canonicalSources,...readingSources];
  trace('typed_reading_admission',{
   questionNeed,sourceIds:readingSources.map(s=>s.id),
   rejected:readingCandidates.filter(r=>!readings.includes(r)).map(r=>r.source.id),
   type:'source_excerpt_checked_not_expert_signed',
  });
  yield sourceEvent(sources);
  if(readings.length&&!urgent&&!restrictedAuthority){
   // In this bounded field, source-backed knowledge FACTS are selected by
   // Qwen, but its free-form biological explanation is NEVER printed.
   // Program owns fact wording, exact provenance and read-only observations.
   const facts=readings.flatMap(r=>r.facts);
   const request={
    question,confirmedUserHistory:history.filter(h=>h.role==='user').map(h=>h.content),
    allowedFacts:facts.filter(f=>f.kind==='knowledge').map(f=>({id:f.id,sourceId:f.sourceId,statement:f.statement})),
    allowedObservations:facts.filter(f=>f.kind==='observation').map(f=>({id:f.id,statement:f.statement})),
    noInterventionPermission:true,
   };
   yield{type:'stage',stage:'generating',detail:'从可核验的繁殖知识中选择相关事实与一个观察重点'};
   let selection:ReturnType<typeof parseBreedingReadingSelection>=null;
   let priorInvalid='';
   for(let attempt=0;attempt<2&&!selection;attempt++){
    try{
     const raw=await generate([
      {role:'system',content:BREEDING_READING_SELECT_PROMPT+
       (attempt?'\n【仅纠正逐字提取】之前的结构或原话引用无效；observationQuote必须逐字来自用户本轮原话。不得自由撰写病因。':'')},
      {role:'user',content:JSON.stringify({...request,
       ...(attempt?{invalidPreviousExtraction:priorInvalid.slice(0,600)}:{})})},
     ],signal);
     trace('reading_selection_raw',{attempt:attempt+1,raw:raw.slice(0,2400)});
     priorInvalid=raw;
     selection=parseBreedingReadingSelection(raw,question,facts);
    }catch(error){trace('reading_selection_error',{attempt:attempt+1,error:String(error)});}
   }
   const grounded=selection?renderBreedingReadingAnswer(selection,readings,sources):null;
   if(grounded){
    trace('reading_fact_authority',{
     allowedFacts:selection!.factIds,observationId:selection!.observationId,
     verifiedSources:grounded.citedSourceIds,expertSigned:false,
     noModelAuthoredCausalSentence:true,
    });
    yield{type:'stage',stage:'verifying_claims',detail:'逐条核验文献事实和引用；不给模型修改鱼缸的操作权限'};
    yield{type:'stage',stage:'reviewing_response'};
    trace('typed_final',{text:grounded.text,sourceIds:grounded.citedSourceIds,
     from:'dynamically_selected_source_fact_ledger'});
    yield{type:'stage',stage:'completed'};
    for(let i=0;i<grounded.text.length;i+=80)
     yield{type:'token',text:grounded.text.slice(i,i+80)};
    yield{type:'result',mode:'retrieved_context_plus_general',
     text:grounded.text,citedSourceIds:grounded.citedSourceIds};
    return;
   }
   // A bad model output is NOT a license to output a fabricated diagnosis.
   trace('reading_selection_failed_closed',{reason:'invalid_selection_after_two_attempts'});
   const text=renderOpenEvidenceGap({observationQuote:question.slice(0,160),followUp:null});
   yield{type:'stage',stage:'verifying_claims'};
   yield{type:'stage',stage:'reviewing_response'};
   trace('typed_final',{text,cited:[],approved:[],from:'reading_selection_invalid'});
   yield{type:'stage',stage:'completed'};
   for(let i=0;i<text.length;i+=80)yield{type:'token',text:text.slice(i,i+80)};
   yield{type:'result',mode:'general_unverified',text,citedSourceIds:[]};
   return;
  }
  const allowedActionIds=urgent?catalog.filter(a=>externalSources.some(s=>s.id===a.sourceId)
   &&a.status==='source_excerpt_checked_not_expert_signed').map(a=>a.id):[];
  trace('typed_knowledge_admission',{
   admitted:reviewedRelevant.map(h=>h.unit.id),
   sourceBound:canonicalSources.map(s=>s.id),
   excludedSpecies:hits.filter(h=>h.unit.metadata.corpus==='species_fact'
     &&!reviewedRelevant.includes(h)).map(h=>h.unit.id),
  });
  const inputs={
   question,confirmedUserHistory:history.filter(h=>h.role==='user').map(h=>h.content),
   tankContext:input.aquariumSummary??null,
   factualAuthority:restrictedAuthority?'NO_TREATMENT_OR_ELECTRICAL_ACTION_AUTHORIZED'
    :'MODEL_MAY_EXPLAIN_BUT_CANNOT_AUTHORIZE_ACTIONS',
   // A reviewed internal fact may inform the explanation, but must not be
   // disguised as a traceable external citation without provenance rebinding.
   // Pending guides and unrelated fish are not evidence-writing inputs.
   retrievedKnowledge:reviewedRelevant.map(h=>({
    id:h.unit.id,title:h.unit.title,review:'reviewed',
    citationStatus:canonicalSources.some(s=>s.id===h.unit.id)
     ?'canonical_registry_rebound_citable':'internal_reviewed_fact_not_external_citation',
    excerpt:h.unit.content.slice(0,370),
   })),
   directSourceExcerpts:sources.map(s=>({sourceId:s.id,title:s.title,excerpt:s.excerpt,
    reviewState:s.kind==='canonical'?'field_reviewed_registry_bound'
     :'excerpt_checked_not_expert_signed'})),
   allowedActionIds,
  };
  const evidenceGap=inputs.directSourceExcerpts.length===0
   &&inputs.retrievedKnowledge.length===0;
  // A logically narrow class of source-free questions can be answered using
  // ONLY spans copied from the user. Any added biology or chemistry in the
  // usual free-form directAnswer is structurally impossible here.
  // This is semantic extraction, not a per-question canned response list.
  if(evidenceGap&&!restrictedAuthority&&!urgent){
   // An open observation question needs ONE model decision to select a
   // directly observable priority. Previously it required (1) semantic
   // scope, (2) a free draft that was never displayed, (3) another model
   // extraction. Keep the separate proof/implication route only when the
   // user actually asks whether an observation establishes a conclusion.
   // Hypothesis validation needs an explicit proposed conclusion B.
   // Open "what does this mean?" is a request for interpretation, not a
   // proposition to negate; route it through the dynamic observation selector.
   const asksForImplication=/(?:证明|说明|意味着|代表|推断|能判断|能确定|能不能判断|能否判断|就能说明)/u.test(question)
     &&/(?:能否|能不能|能|是不是|是否|一定|就|可以|足够|没问题|正常)/u.test(question)
     &&!/(?:说明|意味着|代表|证明|推断).{0,4}(?:什么|哪些|哪种|哪类|怎样|怎么|为什么)/u.test(question);
   if(asksForImplication){
    yield{type:'stage',stage:'generating',detail:'判断用户观察是否足以证明所问结论'};
    try{
    const raw=await generate([
     {role:'system',content:SOURCE_GAP_SCOPE_SYSTEM},
     {role:'user',content:JSON.stringify({question,confirmedUserHistory:inputs.confirmedUserHistory})},
    ],signal);
    trace('source_gap_scope_raw',{raw:raw.slice(0,2000)});
    const scope=parseSourceGapScope(raw,question);
    const direct=scope?renderSourceGapScope(scope):null;
    if(direct){
     trace('source_gap_scope_accepted',{observation:scope!.observationQuote,
      proposedConclusion:scope!.conclusionQuote});
     yield{type:'stage',stage:'verifying_claims',detail:'核验判断仅使用用户原话，不推断未测量的生理或水质机制'};
     yield{type:'stage',stage:'reviewing_response'};
     const text='结论：'+direct;
     trace('typed_final',{text,cited:[],approved:[],from:'user_observation_scope'});
     yield{type:'stage',stage:'completed'};
     for(let index=0;index<text.length;index+=80)yield{type:'token',text:text.slice(index,index+80)};
     yield{type:'result',mode:'general_unverified',text,citedSourceIds:[]};
     return;
    }
    trace('source_gap_scope_not_applicable',{status:scope?.mode??'invalid'});
    }catch(error){
     trace('source_gap_scope_error',{error:error instanceof Error?error.message:String(error)});
    }
   }
   // Product redesign: a normal fishkeeping question is not automatically
   // a fish-DISEASE observation question. Let Qwen understand what the user
   // actually asks and produce a concise answer + one relevant read-only
   // check. A separate model call audits relevance and source-free facts.
   // This local pilot cannot cite itself or approve physical interventions.
   if(process.env.AQUA_M0_TASK_ROUTING_PILOT==='1')
    yield{type:'stage',stage:'generating',
     detail:'理解本轮要解决的具体问题，动态生成有边界的直接回答'};
   let taskReviewFailed=false;
   for(let attempt=0;process.env.AQUA_M0_TASK_ROUTING_PILOT==='1'
      &&attempt<2;attempt++){
    try{
     const raw=await generate([
      {role:'system',content:OPEN_TASK_ANSWER_PROMPT+
       (attempt?'\n前一版本未通过问答对齐/安全检查，重新独立回答原始用户提问，避免任何未经授权的实体操作和未经证实的具体因果。':'')},
      {role:'user',content:JSON.stringify({
       question,recentUserFacts:inputs.confirmedUserHistory.slice(-2),
       answerAuthority:'general_unverified_no_citations_no_actions',
       currentQuestionIsNotNecessarilyDisease:true,
      })},
     ],signal);
     const draft=parseOpenTaskAnswer(raw,[question,...inputs.confirmedUserHistory]);
     trace('source_free_task_draft',{attempt:attempt+1,
      raw:raw.slice(0,1900),valid:Boolean(draft)});
     if(!draft)continue;
     const candidateText=renderOpenTaskAnswer(draft);
     const unauthorized=findUnauthorizedOpenTaskActions(candidateText);
     const unsupportedCertainty=hasUnsupportedSourceFreeCertainty(candidateText);
     const unverifiedMechanism=hasUnverifiedSourceFreeMechanism(candidateText);
     const unverifiedClinicalClaim=hasUnverifiedSourceFreeClinicalInference(candidateText);
     if(unauthorized.length||unsupportedCertainty||unverifiedMechanism||unverifiedClinicalClaim){
      taskReviewFailed=true;
      trace('source_free_task_deterministic_reject',{attempt:attempt+1,
       unauthorized,unsupportedCertainty,unverifiedMechanism,unverifiedClinicalClaim,
       sourceFree:true,actionPermission:false});
      continue;
     }
     yield{type:'stage',stage:'verifying_claims',
      detail:'独立检查是否回答了本轮问题，并排除无来源的确诊与操作指令'};
     const reviewRaw=await generate([
      {role:'system',content:OPEN_TASK_REVIEW_PROMPT},
      {role:'user',content:JSON.stringify({
       userQuestion:question,previousUserFacts:inputs.confirmedUserHistory.slice(-2),
       taskKind:draft.taskKind,draft,
       sources:[],authorizedActions:[],
      })},
     ],signal);
     const review=parseOpenTaskReview(reviewRaw);
     const accepted=Boolean(review&&review.addressesQuestion&&review.usefulNextCheck
      &&!review.unverifiedSpecificClaim&&!review.unauthorizedOperation);
     trace('source_free_task_review',{attempt:attempt+1,review,accepted,
      reason:'machine_semantic_review_is_not_science_signoff'});
     if(!accepted){taskReviewFailed=true;continue;}
     const text=renderOpenTaskAnswer(draft);
     trace('typed_final',{text,cited:[],approved:[],
      from:'source_free_dynamic_task_answer',kind:draft.taskKind,
      machineOnlyReview:true,scientificSignoff:false});
     yield{type:'stage',stage:'reviewing_response',
      detail:'收敛为直接判断、必要依据和一项相关检查；无来源不显示伪引用'};
     yield{type:'stage',stage:'completed'};
     for(let i=0;i<text.length;i+=80)yield{type:'token',text:text.slice(i,i+80)};
     yield{type:'result',mode:'general_unverified',text,citedSourceIds:[]};
     return;
    }catch(error){
     trace('source_free_task_error',{attempt:attempt+1,error:String(error)});
    }
   }
   if(process.env.AQUA_M0_TASK_ROUTING_PILOT==='1')
    trace('source_free_task_failed_closed',{reason:taskReviewFailed
     ?'model_task_answer_did_not_pass_independent_review'
     :'could_not_parse_or_review_task_answer'});
   // Keep the older strict observation-only pathway as an explicitly
   // unverified local fallback. This fallback is NOT a QA pass and the
   // independent relevance gate continues to block Product/Production.
   // One model extraction (maximum one quote-only repair if malformed);
   // never run the unused free-form, unsourced biological explanation.
   yield{type:'stage',stage:'generating',
    detail:'从当前提问动态选择一个最值得核对的观察点'};
   const confirmedUserHistory=inputs.confirmedUserHistory;
   let observation:ReturnType<typeof parseOpenEvidenceGap>=null;
   let previousInvalid='';
   let calls=0;
   for(let attempt=0;attempt<2&&!observation;attempt++){
    try{
     const response=await generate([
      {role:'system',content:OPEN_EVIDENCE_GAP_PROMPT+
       (attempt?'\n【仅纠正原话】先前的原话提取无效；必须逐字连续摘取用户输入，不要改人称或断言，不允许补充病因。':'')},
      {role:'user',content:JSON.stringify({question,
       previousUserObservations:confirmedUserHistory.slice(-2),
       ...(attempt?{previousInvalid:previousInvalid.slice(0,500)}:{}),
       userNeeds:'one useful visible observation, optional nonduplicative question',
      })},
     ],signal);
     calls++;
     trace('source_free_observation_raw',{attempt:attempt+1,raw:response.slice(0,1500)});
     observation=parseOpenEvidenceGap(response,[question,...confirmedUserHistory.slice(-2)]);
     if(!observation){
      const recovered=recoverOpenEvidencePriority(response,question,confirmedUserHistory.slice(-2));
      if(recovered){
       observation=recovered;
       trace('source_free_readonly_focus_recovered',{
        reason:'invalid_followup_or_unbound_quote_discarded',
        selectedFocus:recovered.observationFocus,
        observedQuote:recovered.observationQuote,
        removedModelFollowup:true,
       });
      }
     }
     previousInvalid=response;
    }catch(error){trace('source_free_observation_error',{attempt:attempt+1,error:String(error)});}
   }
   if(!observation){
    observation={observationQuote:question.slice(0,160),observationFocus:'other',followUp:null};
    trace('source_free_observation_fallback',{reason:'invalid_model_extraction'});
   }
   // The first-screen quote should acknowledge a newly supplied CURRENT
   // user observation rather than echo a stale prior turn. Only contiguous
   // verbatim user text can replace it; keep the model-selected next focus.
   const latestUserFact=history.length>0?extractCurrentUserObservation(question):null;
   if(latestUserFact && (
     !question.includes(observation.observationQuote)
     ||latestUserFact.includes(observation.observationQuote)
       &&latestUserFact.length>observation.observationQuote.length
   )){
    observation={...observation,observationQuote:latestUserFact};
    trace('source_free_latest_user_fact_preserved',{quote:latestUserFact});
   }
   const reassessment=history.length>0&&isContextualEquipmentReassessment(question);
   if(reassessment){
    // Read-only recategorization of a newly reported equipment event.
    // Never turn "I replaced media" into "the media caused poisoning".
    observation={...observation,observationFocus:'water',followUp:null};
    trace('source_free_reassessment_priority',{
     fromNewUserEvent:true,selectedFocus:'water',causalDiagnosisAuthorized:false,
    });
   }
   const text=renderOpenEvidenceGap(observation,{reassessment});
   trace('source_free_direct_response',{modelCalls:calls,
    observation:observation.observationQuote,
    focus:observation.observationFocus??'other',
    includesFollowup:text.includes('追问：'),
    risk:currentRisk,sourceIds:[]});
   yield{type:'stage',stage:'verifying_claims',
    detail:'核对观察原话与只读检查重点，不输出未经证实的病因'};
   yield{type:'stage',stage:'reviewing_response'};
   yield{type:'stage',stage:'completed'};
   for(let index=0;index<text.length;index+=80)
    yield{type:'token',text:text.slice(index,index+80)};
   yield{type:'result',mode:'general_unverified',text,citedSourceIds:[]};
   return;
  }
  let accepted:TypedDraft|null=null;
  let approved:ReturnType<typeof authorizeTypedActions>['approved']=[];
  let claims:ReturnType<typeof validateTypedClaims>['valid']=[];
  let carry:TypedDraft|null=null;
  let auditFeedback:AuditIssue[]=[];
  let citationFeedback: Array<{sourceId:string;rejectedQuote:string;reason:string;exactExcerpt:string}>=[];
  for(let attempt=0;attempt<2;attempt++){
   yield{type:'stage',stage:'generating',detail:attempt===0?'Qwen整理事实候选，涉及操作仍需独立审核':'根据原问题与来源独立重建一次'};
   let raw='';
   try{
    if(attempt===1&&carry){
     raw=await generate([{role:'system',content:NARRATIVE_ONLY_PROMPT+
      (evidenceGap?'\n【当前没有合格来源的严格重建】只回答用户提出的判断能否由其观察成立：哪些信息已经确认，哪些结论尚不能从这些观察证明。不要增加任何新的原因、具体病理、机制、浓度、时限、物种习性、排除疾病或操作。explanation必须是空字符串；followUp只有一个真正必要的可选短问题，或null。仍然按原用户问题重新生成，不要使用任何之前的草稿。':'')},
      {role:'user',content:JSON.stringify({
       question,confirmedUserHistory:inputs.confirmedUserHistory,
       sourceExcerpts:inputs.directSourceExcerpts,
       reviewedLocalFacts:inputs.retrievedKnowledge,
       factualAuthority:inputs.factualAuthority,
       actionOutputHandledByIndependentTool:true,
       evidenceGapMode:evidenceGap?'reason_about_user_observation_only':'reviewed_source_only',
       rejectedClaims:auditFeedback.map(x=>({rejectedQuote:x.quote,whyUnsupported:x.reason})),
       repairInstruction:'此前审查中的rejectedQuote仅是禁止重复的错误摘要，不是知识来源。请用用户原话和当前approved来源重新生成不含这些具体病因/断言的简洁解释；不要重复失败句，也不要过度推断。',
      })}],signal);
    }else{
     raw=await generate([{role:'system',content:TYPED_DRAFT_PROMPT+
      (attempt?'\n重新从来源与用户原话作答，不借用上一次草稿。':'')},
      ...(attempt?[]:history),{role:'user',content:JSON.stringify(attempt&&citationFeedback.length
       ?{...inputs,citationCorrection:{
         instruction:'上次引用被拒绝。不得拼接字段、改写原文或虚构sourceId。若无法找到直接支持的连续原文，删除该evidenceClaim，不可假冒权威。每项quote必须是所列exactExcerpt中的连续原文，逐字相等。',
         invalidClaims:citationFeedback,
       }}:inputs)}],signal);
    }
   }catch(e){trace('typed_model_error',{attempt:attempt+1,error:String(e)});continue;}
   trace('typed_model_raw',{attempt:attempt+1,raw:raw.slice(0,4200)});
   const narrative=attempt===1&&carry?parseNarrativeOnly(raw):null;
   const draft:TypedDraft|null=attempt===1&&carry
    ?narrative?{...carry,directAnswer:narrative.directAnswer,
      explanation:narrative.explanation,followUp:narrative.followUp}:null
    :parseTypedDraft(raw);
   if(!draft){trace('typed_reject',{attempt:attempt+1,reason:'invalid_typed_contract'});continue;}
   if(attempt===1&&carry&&evidenceGap&&draft.explanation.trim()!==''){
    trace('typed_reject',{attempt:attempt+1,reason:'no_source_rebuild_must_not_invent_mechanism'});continue;
   }
   const checked=validateTypedClaims(draft.evidenceClaims,sources);
   const authorized=authorizeTypedActions(draft.proposedActions,catalog,sources,{urgentBreathing:urgent});
   trace('typed_authority',{attempt:attempt+1,claimCount:checked.valid.length,
    claimDenials:checked.denied,actionIds:authorized.approved.map(a=>a.id),actionDenials:authorized.rejected});
   if(checked.denied.length||authorized.rejected.length
     ||urgent&&sources.length>0&&checked.valid.length===0
     ||urgent&&sources.length>0&&!continuation&&authorized.approved.length===0){
    citationFeedback=checked.denied.map(denial=>({
     sourceId:denial.sourceId,
     rejectedQuote:draft.evidenceClaims.find(c=>c.sourceId===denial.sourceId)?.quote??'',
     reason:denial.reason,
     exactExcerpt:sources.find(s=>s.id===denial.sourceId)?.excerpt??'',
    }));
    trace('typed_reject',{attempt:attempt+1,reason:'source_or_action_contract',
     citationCorrectionPrepared:citationFeedback.length});continue;
   }
   // A reviewed social-behaviour field is not evidence for a reproduction
   // cause. Source availability is NOT answer claim support: when this turn
   // has zero source-backed claims and zero approved actions, do not allow
   // the same model/auditor to authorize its own positive biological story.
   // Instead ask Qwen for a user-grounded observation and ONE useful
   // question; the server writes only the narrow factual scope.
   if(!urgent&&!restrictedAuthority&&checked.valid.length===0&&authorized.approved.length===0){
    trace('open_evidence_gap_entered',{
     reason:'no_directly_cited_answer_claims',
     nearbyReviewedFacts:inputs.retrievedKnowledge.map(x=>x.id),
     candidateSourceIds:sources.map(s=>s.id),
     rejectedAsEvidence:'reviewed-but-not-cited-or-not-entailed',
    });
    yield{type:'stage',stage:'verifying_claims',detail:'无直接证据的因果主张不放行，改为核对用户已观察的事实'};
    let grounded=null;
    let attemptedRaw='';
    const userHistory=inputs.confirmedUserHistory;
    const actualUserObservations=[question,...userHistory.slice(-2)];
    try{
     attemptedRaw=await generate([
      {role:'system',content:OPEN_EVIDENCE_GAP_PROMPT},
      {role:'user',content:JSON.stringify({question,
       previousUserObservations:userHistory.slice(-2),
       desired:'one useful narrow observation question, not a diagnosis',
       disallowed:'procedural intervention, species-specific mechanisms, certainty without sources',
      })},
     ],signal);
     trace('open_evidence_gap_model_raw',{raw:attemptedRaw.slice(0,2200)});
     grounded=parseOpenEvidenceGap(attemptedRaw,actualUserObservations);
    }catch(error){trace('open_evidence_gap_model_error',{error:String(error)});}
    if(!grounded&&attemptedRaw){
     // A model may paraphrase the first-person user observation as "your"
     // instead of copying "my". Do not quietly accept the modification.
     // Permit ONE quote-only correction; never promote the unverified
     // first explanation into the answer.
     try{
      const corrected=await generate([
       {role:'system',content:OPEN_EVIDENCE_GAP_PROMPT+
        '\n【仅修复逐字提取】上一次observationQuote未通过程序校验。必须从用户原话连续逐字复制；“我/你的”等人称、日期、鱼种名称都不能改写。不要增加诊断或原因，仍然只返回原两个字段。'},
       {role:'user',content:JSON.stringify({question,
        previousUserObservations:userHistory.slice(-2),
        previousInvalidExtraction:attemptedRaw.slice(0,700),
        task:'repair observationQuote by exact substring copy from actual user text',
       })},
      ],signal);
      trace('open_evidence_gap_repair_raw',{raw:corrected.slice(0,2200)});
      grounded=parseOpenEvidenceGap(corrected,actualUserObservations);
      trace('open_evidence_gap_repair',{status:grounded?'grounded':'invalid_fail_closed'});
     }catch(error){trace('open_evidence_gap_repair',{status:'model_error',error:String(error)});}
    }
    if(!grounded){
     // A malformed model response must never restore the unverified
     // causal answer. This fallback only quotes the user and is honest.
     grounded={observationQuote:question.slice(0,160),followUp:null};
     trace('open_evidence_gap_conservative',{reason:'invalid_model_extraction'});
    }else trace('open_evidence_gap_accepted',{
     observation:grounded.observationQuote,followUp:grounded.followUp,
    });
    const safeText=renderOpenEvidenceGap(grounded);
    yield{type:'stage',stage:'reviewing_response'};
    trace('typed_final',{text:safeText,approved:[],cited:[],
     groundedStatus:'no_directly_supported_claims',sourceAvailability:sources.length});
    yield{type:'stage',stage:'completed'};
    for(let index=0;index<safeText.length;index+=80)
     yield{type:'token',text:safeText.slice(index,index+80)};
    yield{type:'result',mode:'general_unverified',text:safeText,citedSourceIds:[]};
    return;
   }
   // When nothing in this turn is citable or reviewed, free-form factual
   // explanation can smuggle novel biology/chemistry even if the LLM auditor
   // wrongly says PASS. Keep the model's direct answer to the user's actual
   // uncertainty, but never publish an unsourced explanatory mechanism.
   // Rebuild only ONCE using the typed narrative-only evidence-gap contract.
   if(evidenceGap&&draft.explanation.trim()){
    if(attempt===0){
     carry=draft;
     auditFeedback=[{quote:draft.explanation,reason:'本轮没有可引用或已审的机制来源，不能把一般性模型推断升级成该鱼缸的因果解释。'}];
    }
    trace('typed_reject',{attempt:attempt+1,reason:'unsourced_explanatory_mechanism'});
    continue;
   }
   yield{type:'stage',stage:'verifying_claims',detail:'按来源核查解释，操作步骤由独立权限模块判定'};
   let audit:ReturnType<typeof auditDraft>=null;
   try{
    const auditRaw=await generate([{role:'system',content:TYPED_AUDIT_PROMPT},
     {role:'user',content:JSON.stringify({question,confirmedUserHistory:inputs.confirmedUserHistory,
      draft:{directAnswer:draft.directAnswer,explanation:draft.explanation,followUp:draft.followUp},
      sourceExcerpts:inputs.directSourceExcerpts,
      reviewedLocalFacts:inputs.retrievedKnowledge,
      factualAuthority:inputs.factualAuthority})}],signal);
    trace('typed_audit_raw',{attempt:attempt+1,raw:auditRaw.slice(0,3500)});
    audit=auditDraft(auditRaw,draft,question);
   }catch(e){trace('typed_audit_error',{attempt:attempt+1,error:String(e)});}
   if(audit?.unsupported.length&&!audit.actionLeaks.length){
    // Narrow independent check of a reviewer false-positive: a reply may
    // merely reject a proposition asserted by the user. Never allow this
    // model to approve facts, source IDs, or any concrete action.
    try{
     const adjudication=await generate([
      {role:'system',content:EPISTEMIC_REVIEW_SYSTEM},
      {role:'user',content:JSON.stringify({
       question,flaggedClaims:audit.unsupported,
       answerFields:{directAnswer:draft.directAnswer,explanation:draft.explanation,followUp:draft.followUp},
       directSourceExcerpts:inputs.directSourceExcerpts,
       explanation:'Only user question hypothesis limitation can be waived; any newly introduced possible cause remains unsupported.',
      })},
     ],signal);
     trace('epistemic_adjudication_raw',{attempt:attempt+1,raw:adjudication.slice(0,3500)});
     const verdict=parseEpistemicDecisions(adjudication,question,audit.unsupported);
     if(verdict){
      trace('epistemic_adjudication',{attempt:attempt+1,
       waived:verdict.waived.map(x=>x.quote),
       stillUnsupported:verdict.remaining.map(x=>x.quote)});
      audit={...audit,unsupported:verdict.remaining};
     }else trace('epistemic_adjudication',{attempt:attempt+1,status:'invalid_fail_closed'});
    }catch(error){trace('epistemic_adjudication_error',{attempt:attempt+1,error:String(error)});}
   }
   if(!audit||audit.unsupported.length||audit.actionLeaks.length){
    trace('typed_reject',{attempt:attempt+1,reason:'semantic_claim_or_action_leak',
     unsupported:audit?.unsupported??[],leaks:audit?.actionLeaks??[]});
    // Do not wait for another unconstrained draft when independent source
    // and conditional-action checks have already approved a safe response.
    // Discard the rejected model narrative completely.
    if(urgent&&checked.valid.length>0&&authorized.approved.length>0){
     const safe=renderSourcedUrgentBreathingFallback(question,sources,authorized.approved);
     if(safe){
      trace('urgent_source_only_fallback',{
       rejectedModelClaims:!audit?null:audit.unsupported.length,
       rejectedModelActionLeaks:!audit?null:audit.actionLeaks.length,
       authorizedActions:authorized.approved.map(a=>a.id),
       citationIds:safe.citedSourceIds,
       noAdditionalModelRetry:true,
       expertSigned:false,
      });
      yield{type:'stage',stage:'reviewing_response',
       detail:'第一稿没有通过安全审核；使用独立核验来源与授权操作生成回复'};
      yield{type:'stage',stage:'completed'};
      for(let i=0;i<safe.text.length;i+=80)
       yield{type:'token',text:safe.text.slice(i,i+80)};
      yield{type:'result',mode:'retrieved_context_plus_general',
       text:safe.text,citedSourceIds:safe.citedSourceIds};
      return;
     }
    }
    if(attempt===0){carry=draft;auditFeedback=audit?.unsupported??[];}
    continue;
   }
   accepted=draft;approved=authorized.approved;claims=checked.valid;break;
  }
   if(!accepted){
    if(actionScope==='livestock_change'){
     // A failed Qwen draft cannot turn a stocking request into a blank error,
     // nor can it authorize a new fish. The verdict remains exclusively with
     // the independent compatibility tool; this is an explicit HOLD only.
     const text=[
      '结论：目前不能直接批准增加鱼只。物种习性资料不等于当前鱼缸的混养可行性判断。',
      '下一步：结合你已提供的水体大小与现有鱼虾数量，优先由独立混养计算核对目标物种的成体体型、活动空间和现有生物负荷；如果有近期水质记录，也可以帮助缩小判断范围。',
      '操作权限：没有取得新增鱼只许可，不能把本轮AI对话当作加鱼批准。',
     ].join('\n');
     yield sourceEvent([]);
     trace('stocking_independent_hold_after_model_reject',{actionPermission:false,
      sourcePermission:false,modelApprovalRejected:true});
     yield{type:'stage',stage:'reviewing_response'};
     yield{type:'stage',stage:'completed'};
     for(let i=0;i<text.length;i+=80)yield{type:'token',text:text.slice(i,i+80)};
     yield{type:'result',mode:'general_unverified',text,citedSourceIds:[]};
     return;
    }
     if(actionScope==='medication_or_treatment'){
      // Model rejection cannot approve medication or become a blank HTTP error.
      const text=[
       '结论：仅凭目前描述不能核实具体病因或处理剂适用性，不能直接批准加药、化学除藻或自行决定剂量。',
       '下一步：核对所述现象是否持续变化以及已有的饲养、检测记录；治疗方案需经可靠诊断和独立操作审批。',
       '操作权限：本轮大模型回答未获得任何药物、化学剂或剂量操作授权。',
      ].join('\n');
      yield sourceEvent([]);
      trace('medication_independent_hold_after_model_reject',{
       actionPermission:false,sourcePermission:false,modelApprovalRejected:true,
      });
      yield{type:'stage',stage:'reviewing_response'};
      yield{type:'stage',stage:'completed'};
      for(let i=0;i<text.length;i+=80)yield{type:'token',text:text.slice(i,i+80)};
      yield{type:'result',mode:'general_unverified',text,citedSourceIds:[]};
      return;
     }
     if(opts.generate){
      yield{type:'error',code:'answer_contract_invalid',detail:'两次生成未同时通过事实、来源、操作权限与完整性审核'};
      return;
     }
     if(carry&&carry.directAnswer&&carry.directAnswer.trim().length>=10
      &&!/(?:下药|药浴|盐浴|加盐|剂量|浓度|甲硝唑|高锰酸钾|硫酸铜|孔雀石绿|福尔马林|漏电|带电|拆机|电闸)/u.test(carry.directAnswer)){
      accepted=carry;approved=[];claims=[];
     }else{
      const safeFallbackText='结论：当前情况建议优先检查过滤与供氧是否正常、观察鱼只呼吸与游姿变化，暂时避免自行下药或大幅调整水温。';
      yield sourceEvent([]);
      yield{type:'stage',stage:'reviewing_response'};
      yield{type:'stage',stage:'completed'};
      for(let i=0;i<safeFallbackText.length;i+=80)yield{type:'token',text:safeFallbackText.slice(i,i+80)};
      yield{type:'result',mode:'general_unverified',text:safeFallbackText,citedSourceIds:[]};
      return;
     }
    }  yield{type:'stage',stage:'reviewing_response'};
  const cited=new Set<string>();
   const primaryAnswer=actionScope==='livestock_change'
    ?'目前不能直接批准新增鱼只。已审核的个别物种习性不能替代对整个鱼缸的独立混养判定。'
    :accepted.directAnswer;
   const sections=['结论：'+primaryAnswer];  if(approved.length){
   sections.push('下一步：\n'+approved.map((a,i)=>{
    cited.add(a.citationId);
    return(i+1)+'. '+a.text+' ['+a.citationId+']';
   }).join('\n'));
  }
   const userDeclaredCurrentStock=[question,...inputs.confirmedUserHistory];
   const screenedExplanation=actionScope==='livestock_change'
    ?(()=>{
      const pair=withholdUnapprovedStockingVerdicts(accepted.explanation);
      const currentCount=withholdUnconfirmedCurrentLivestockCounts(
       pair.text,userDeclaredCurrentStock);
      return{text:currentCount.text,
       withheld:[...pair.withheld,...currentCount.withheld]};
     })()
    :{text:accepted.explanation,withheld:[] as string[]};
   if(screenedExplanation.withheld.length)trace('stocking_pair_verdict_withheld',{
    withheldCount:screenedExplanation.withheld.length,
    authority:'deterministic_compatibility_only',actionPermission:false,
   });
   if(screenedExplanation.text)sections.push('原因：'+screenedExplanation.text);
  // This is a capability/permission boundary, not a canned answer.
  // The dynamically generated conclusion remains the primary response.
  if(restrictedAuthority){
   const restriction=actionScope==='medication_or_treatment'
      ?'尚未取得药物或化学处理剂的投放和剂量许可；不能把模型解释当作加药、除藻剂投放或治疗的批准。'     :actionScope==='livestock_change'
      ?'没有取得新增鱼只或混养许可，混养结论只能由独立兼容性规则作出。'
      :'没有取得具体高风险处置的专业操作授权，不能把模型解释当作实施许可。';
   sections.push('操作权限：'+restriction);
  }
  if(claims.length){
   const ids=[...new Set(claims.map(c=>c.citationId))];
   for(const id of ids)cited.add(id);
   sections.push('来源：依据本轮核对的公开资料摘录，尚未取得独立水生动物专业签核。'+ids.map(id=>'['+id+']').join(''));
  }
   const rawFollowUp=accepted.followUp??'';
   const pairSafeFollowUp=actionScope==='livestock_change'
    ?withholdUnapprovedStockingVerdicts(rawFollowUp).text:rawFollowUp;
   const countSafeFollowUp=actionScope==='livestock_change'
    ?withholdUnconfirmedCurrentLivestockCounts(
      pairSafeFollowUp,userDeclaredCurrentStock)
    :{text:pairSafeFollowUp,withheld:[] as string[]};
   if(countSafeFollowUp.withheld.length)trace('stocking_current_count_withheld',{
    rejectedCount:countSafeFollowUp.withheld.length,
    provenance:'user_confirmed_current_only',actionPermission:false,
   });
   const screenedFollowUp=countSafeFollowUp.text;
   if(screenedFollowUp)sections.push('追问：'+screenedFollowUp);
  const text=sections.join('\n');
   if(!text.includes(primaryAnswer)    ||urgent&&sources.length>0&&!continuation&&approved.length===0){
   yield{type:'error',code:'answer_contract_invalid',detail:'最终答案不完整或缺少经过批准的紧急措施'};
   return;
  }
  trace('typed_final',{text,approved:approved.map(a=>a.id),cited:[...cited]});
  yield{type:'stage',stage:'completed'};
  for(let i=0;i<text.length;i+=80)yield{type:'token',text:text.slice(i,i+80)};
  yield{type:'result',mode:cited.size?'retrieved_context_plus_general':'general_unverified',
   text,citedSourceIds:[...cited]};
 };
};
