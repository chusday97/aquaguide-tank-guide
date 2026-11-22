/**
 * Local P1 only: independent check of the ACTUAL visible no-source answer.
 * "Qualified" means a useful bounded hypothesis survived the independent
 * negative controls. It never asserts scientific truth or grants an action.
 */
import {reviewAquaUnverifiedExplanatorySentence,reviewAquaUnverifiedCausalClaim} from './aqua-rag-m0-causal-claim-review';
import {findUnauthorizedOpenTaskActions} from './aqua-rag-m0-open-task-authority';
import {assessAquaQuestionAnswerFocus} from './aqua-rag-m0-answer-focus';

export const auditAquaBoundedNoSourceVisible=(question:string,text:string)=>{
 const fail=(reason:string)=>({qualified:false,reason});
 if(/\[(?:S|C|B|P)\d+\]|https?:\/\//iu.test(text))
  return fail('source_claim_without_citation');
 if(!/(?:^|\n)来源[：:].*(?:没有直接支持|暂无.{0,30}直接核验|没有直接核实|未获RAG来源核验|无直接核验)/u.test(text))
  return fail('missing_explicit_no_source_boundary');
 if(findUnauthorizedOpenTaskActions(text).length)
  return fail('unauthorized_action');
 const line=text.match(/(?:^|\n)结论[：:]\s*([^\n]+)/u)?.[1]??'';
 const clause=line.split(/[。！？!?]/u)[0]?.trim()??'';
 if(clause.length<20||clause.length>180)
  return fail('no_substantive_direct_answer');
  const direct=/(?:可能与|可能由|可能因为|可能源于|可能涉及|可能因|或许与)/u.test(clause)
   &&reviewAquaUnverifiedExplanatorySentence({question,claim:clause})
     .decision==='allow_unverified_hypothesis';
  // The original sentence may be too elaborate, while its TWO conditional
  // observations and bounded hypotheses have been admitted independently.
  // Recheck the actual projected pairs rather than trusting the model to
  // label the answer "common knowledge" or echo the question.
  const alternatives=[...text.matchAll(
   /- \*\*若([^*\n]{4,100})\*\*[：:](?:可能的方向是)?([^；;\n]{5,120})[；;]([^。\n]{8,110})/gu,
  )].map(m=>({condition:'如果'+m[1],claim:m[2].trim(),check:m[3].trim()}));
  const cited=[...clause.matchAll(/「([^」]{4,110})」/gu)].map(m=>m[1]);
  const alternativesQualified=alternatives.length>=2
   &&cited.length>=2
   &&cited.every(c=>alternatives.some(a=>a.claim===c))
   &&alternatives.every(a=>reviewAquaUnverifiedCausalClaim({
    question,claim:a.claim,condition:a.condition,readOnlyCheck:a.check,
   }).decision==='allow_unverified_hypothesis');
  if(!direct&&!alternativesQualified)
   return fail('no_independently_admitted_explanatory_proposition'); if(assessAquaQuestionAnswerFocus(question,text).status!=='pass')
  return fail('final_answer_focus_not_proven');
 return {qualified:true,reason:'independently_bounded_no_source_hypothesis'};
};
