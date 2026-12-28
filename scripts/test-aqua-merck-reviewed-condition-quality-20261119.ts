import {reviewedProfessionalIssueFacts} from '../src/data/reviewedProfessionalIssueFacts';
import {projectAquaReviewedAggressionCondition} from './aqua-rag-m0-reviewed-condition-runtime';
import {evaluateAquaAnswerQuality} from './aqua-rag-m0-universal-answer-quality';
import type {AssistantAskOutput} from '../src/modules/assistant/assistant.schema';
const data=reviewedProfessionalIssueFacts.map(f=>({
 id:f.id,sourceId:f.sourceId,sourceTitle:f.sourceTitle,
 sourceUrl:f.sourceUrl,publisher:f.publisher,
 quote:f.originalQuote,visibleWhen:f.condition,boundedZh:f.contentZh,
 facet:('relationKind' in f&&f.relationKind==='causal'?'cause':'observable') as 'cause'|'observable',
 sourceRelationApproved:'relationKind' in f&&f.relationKind==='causal'
}));
for(const q of [
 '鱼打架怎么办',
 '我看到两只鱼一直追咬不停止，该怎么处理？',
 '两条鱼只是短暂追逐了一下，现在已经停止，要马上隔离吗？'
]){
 const p=projectAquaReviewedAggressionCondition({
  question:q,historyUser:[],evidence:data
 });
 if(!p)throw Error('NO_SOURCE_SCOPE_FOR_'+q);
 const source={id:p.sourceId,title:p.sourceTitle,
  publisher:'Merck Veterinary Manual',url:p.sourceUrl,
  sourceOrigin:'external_ephemeral' as const,tier:'authoritative' as const};
 const evalResult=(label:string,answer:string)=>{
 const output:AssistantAskOutput={
  answer,answerMode:'evidence_answer',risk:'medium',
  requiresClarification:false,mentionedSpeciesIds:[],suggestedActions:[],
  sources:[source],grounding:{canonicalUnitIds:[],
   externalEvidenceIds:[source.id]}
 };
 const r=evaluateAquaAnswerQuality({question:q,answer:output});
 console.log('AQUA_CONDITION_QUALITY_REVIEW',JSON.stringify({
  q,state:p.state,label,status:r.status,
  coverage:r.questionCoverage,step:r.usefulNextStep,
  boundedExplanation:r.boundedExplanation,
  issues:r.issueCodes,obligations:r.obligations,
  answer
 }));
 };
 evalResult('original',p.text);
 if(p.state==='brief_or_stopped'){
  evalResult('user-vocabulary-negative-only',p.text
   .replace('不能因此认定必须立即分隔',
    '不能仅凭这次追逐把“马上隔离”当成必须操作'));
 }
}
