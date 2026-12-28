/** G3 quality integrity: factual-source review and user-task completion are
 * independent. A lexical QA score may count a list of causes as complete
 * without a source-backed meaningful discriminator or safe next step.
 * A server-owned local audit may only DOWNGRADE that score; never grant
 * biological science authority or mark a real failed task as PASS. */
import type {AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';
import type {AquaAnswerQualityAssessment} from './aqua-rag-m0-universal-answer-quality';
type AquaUniversalQualityGate=AquaAnswerQualityAssessment;
import {aquaG3AsksAlternativeContrast} from './aqua-rag-m0-discriminating-next-check';

type FinalEvent=Extract<AquaV2ShadowEvent,{type:'result'}>;
type Quality=AquaUniversalQualityGate;
const wantsDiscrimination=(q:string)=>
 /(?:区分|分辨|怎么判断|如何判断|安全区分|哪些线索|差别|区别|辨别|排查|更支持|削弱|两种解释|分别说明|不同解释|哪些可能原因)/u.test(q);
const needsCausalCompleteness=(q:string)=>
 /(?:为什么|为何|原因|解释|怎么回事|怎么造成|哪些可能性|什么导致)/u.test(q);
export const reconcileAquaG3TaskQuality=(
 question:string,event:FinalEvent,quality:Quality
):Quality=>{
 const task=event.g3EvidenceTask;
 if(!task)return quality;
 const visiblePartial=/(?:^|\n|：)\s*PARTIAL\s*[·：]/u.test(event.text);
 const missingAlternative=aquaG3AsksAlternativeContrast(question)
  &&task.reviewedOutcomeContrast!==true
  &&(task.alternativeSideAuditEnabled===true
   ?task.reviewedBothAlternatives!==true
   :event.citedSourceIds.length<2);
 // Even if the upstream role classifier said "complete" after a source-
 // reviewed sentence, an explicitly PARTIAL user-visible answer cannot
 // become a final-quality PASS. This downgrades QA only; source facts remain.
 const missingDiscriminator=wantsDiscrimination(question)
  &&task.safeDiscriminatorAdmitted!==true;
 const missingExplanation=needsCausalCompleteness(question)
  &&task.complete!==true;
 if(!visiblePartial&&!missingDiscriminator&&!missingExplanation
  &&!missingAlternative)return quality;
 const issueCodes=[...new Set([...quality.issueCodes,
  ...(missingExplanation?['independent_source_task_incomplete']:[]),
  ...(missingDiscriminator?['no_independently_admitted_discriminator']:[]),
  ...(visiblePartial?['visible_partial_not_task_complete']:[]),
  ...(missingAlternative?['alternative_comparison_not_source_supported']:[])])];
 return{...quality,status:'fail',
  questionCoverage:visiblePartial||missingExplanation||missingAlternative?'fail':quality.questionCoverage,
  usefulNextStep:missingDiscriminator?'fail':quality.usefulNextStep,
  issueCodes,
  obligations:quality.obligations.map(o=>({
   ...o,
   ...((missingDiscriminator||missingAlternative)&&o.kind==='distinguish'
    ?{status:'uncovered' as const,reason:missingAlternative
      ?'alternative_source_pattern_missing':'source_discriminator_not_admitted'}:{}),
   ...(missingExplanation&&o.kind==='cause'
    ?{status:'uncertain' as const,reason:'source_task_incomplete'}:{}),
  }))
 };
};
