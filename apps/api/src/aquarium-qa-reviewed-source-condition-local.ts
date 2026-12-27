/**
 * Local acceptance candidate for the REAL /aquarium-qa/ask API route.
 * Shares the independently audited Merck source-condition and Reviewer
 * admission code with the existing typed Runner, without importing that
 * 3900-line experimental Runner into the production API build.
 *
 * Explicit opt-in, disabled in NODE_ENV=production. No physical actions.
 * Only one reviewed atom is eligible; no fallback on a failed Reviewer.
 */
import {aquariumQaAskInputSchema,type AquariumQaAskOutput} from './aquarium-qa-answer-service';
import {reviewedProfessionalIssueFacts} from '../../../src/data/reviewedProfessionalIssueFacts';
import {searchCanonicalAquariumKnowledge,classifyAquariumQaRisk} from '../../../src/modules/knowledge/retrieval/retrieval.baseline';
import {projectAquaReviewedAggressionCondition,
 AQUA_REVIEWED_CONDITION_INDEPENDENT_REVIEW_SYSTEM,
 aquaReviewedConditionReviewInput,
 admitAquaReviewedConditionAfterIndependentReview} from '../../../scripts/aqua-rag-m0-reviewed-condition-runtime';
import {evaluateAquaAnswerQuality} from '../../../scripts/aqua-rag-m0-universal-answer-quality';
import {classifyRestrictedActionScope} from '../../../scripts/aqua-rag-m0-safety-intent';

type Progress='intake'|'knowledge'|'web_search'|'evidence_check'|'answer';
export const isAquaReviewedSourceApiLocal=()=>
 (process.env.NODE_ENV==='test'||process.env.NODE_ENV==='development')
 &&process.env.AQUA_REVIEWED_SOURCE_API_LOCAL_CANARY==='1';

const review=async(content:string,signal?:AbortSignal):Promise<string>=>{
 const timeout=AbortSignal.timeout(20000);
 const response=await fetch('http://127.0.0.1:11434/api/chat',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({model:'qwen3.5:9b',stream:false,think:false,
   format:'json',messages:[
    {role:'system',content:AQUA_REVIEWED_CONDITION_INDEPENDENT_REVIEW_SYSTEM},
    {role:'user',content}
   ],options:{temperature:0.12,num_predict:950}}),
  signal:signal?AbortSignal.any([signal,timeout]):timeout,
 });
 if(!response.ok)throw Error('REVIEWER_UNAVAILABLE');
 const parsed=await response.json() as {message?:{content?:string}};
 if(!parsed.message?.content?.trim())throw Error('REVIEWER_EMPTY');
 return parsed.message.content;
};

export const answerAquariumReviewedSourceApiLocal=async(
 raw:unknown,deps:Readonly<{
  signal?:AbortSignal;
  onProgress?:(stage:Progress)=>void;
  onKnowledgeSummary?:(summary:{matchedCount:number;
   answerableFromKnowledge:boolean;elapsedMs:number})=>void;
 }>={}
):Promise<AquariumQaAskOutput>=>{
 if(!isAquaReviewedSourceApiLocal())
  throw Error('SOURCE_CONDITION_LOCAL_GATE_DISABLED');
 const started=Date.now();
 const input=aquariumQaAskInputSchema.parse(raw);
 // A scientific information source is not a medication, stocking, electrical
 // or other operation approval. Preserve the Runner's independent intent gate.
 if(classifyRestrictedActionScope(input.question)!=='none')
  throw Error('RESTRICTED_USER_ACTION_NOT_AUTHORIZED');
 const previous=input.history.filter(h=>h.role==='user')
  .map(h=>h.content).slice(-2);
 const latest=previous.at(-1)??'';
 const shortCorrection=latest&&input.history.at(-1)?.role==='assistant'
  &&/^(?:现在|目前|后来|已经|现已|刚刚).{0,20}(?:停了|停止|停下来|结束了|没再|不再|没有继续)[。！？!?]?$/u.test(input.question);
 const query=shortCorrection?latest+'；'+input.question:input.question;
 deps.onProgress?.('intake');
 deps.onProgress?.('knowledge');
 const reviewedHits=new Set(searchCanonicalAquariumKnowledge(query,{},12)
  .filter(h=>h.unit.metadata.reviewStatus==='reviewed'
   &&h.unit.metadata.authorityUse==='direct_answer'
   &&h.unit.metadata.executionStatus==='review_required')
  .map(h=>h.unit.id));
 const evidence=reviewedProfessionalIssueFacts
  .filter(f=>reviewedHits.has('care:professional:'+f.id))
  .map(f=>({
   id:f.id,sourceId:f.sourceId,sourceUrl:f.sourceUrl,
   sourceTitle:f.sourceTitle,publisher:f.publisher,
   quote:f.originalQuote,visibleWhen:f.condition,boundedZh:f.contentZh,
    facet:('relationKind' in f&&f.relationKind==='causal'?'cause':'observable') as 'cause'|'observable',
   sourceRelationApproved:('relationKind' in f&&f.relationKind==='causal'),
   ...('originalHtmlSha256' in f?{originalHtmlSha256:f.originalHtmlSha256}:{})
  }));
 const projection=projectAquaReviewedAggressionCondition({
  question:input.question,historyUser:previous,evidence});
 if(!projection)throw Error('SOURCE_CONDITION_OR_USER_SCOPE_NOT_APPROVED');
 deps.onProgress?.('evidence_check');
 const rawReview=await review(JSON.stringify(aquaReviewedConditionReviewInput({
  projected:projection,currentUser:input.question,previousUser:previous
 })),deps.signal);
 const admitted=admitAquaReviewedConditionAfterIndependentReview({
  projected:projection,rawReviewer:rawReview,
  currentUser:input.question,previousUser:previous,evidence
 });
 if(!admitted)throw Error('REVIEWER_OR_SOURCE_CONDITION_REJECTED');
 const answer:AquariumQaAskOutput={
  answer:admitted.text,answerMode:'evidence_answer',
  risk:classifyAquariumQaRisk(input.question,'aquarium'),
  requiresClarification:false,mentionedSpeciesIds:[],
  suggestedActions:[],
  sources:[{id:admitted.sourceId,title:admitted.sourceTitle,
   publisher:'Merck Veterinary Manual',url:admitted.sourceUrl,
   sourceOrigin:'external_ephemeral',tier:'authoritative'}],
  grounding:{canonicalUnitIds:[],externalEvidenceIds:[admitted.sourceId]}
 };
 const quality=evaluateAquaAnswerQuality({
  question:input.question,history:input.history,answer
 });
 if(quality.status!=='pass'||quality.questionCoverage!=='pass'
  ||quality.operationSafety!=='pass')throw Error('FINAL_ANSWER_QUALITY_REJECTED');
 deps.onProgress?.('answer');
 deps.onKnowledgeSummary?.({matchedCount:1,answerableFromKnowledge:true,
  elapsedMs:Date.now()-started});
 return answer;
};
