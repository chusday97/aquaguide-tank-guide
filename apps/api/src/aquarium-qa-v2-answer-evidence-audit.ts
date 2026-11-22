/**
 * Final-answer provenance accounting for the isolated Aqua V2 path.
 * NOT semantic entailment or scientific signoff. Only a full verbatim
 * clause from the current admitted source earns the source-bound label.
 */
export type AquaV2SuppressedPhysicalAction=Readonly<{
 clause:string;originalSentence:string;
 removal:'clause_only'|'whole_dependent_sentence';
}>;
export type AquaV2AnswerEvidenceUnit=Readonly<{
 text:string;
 citedSourceIds:readonly string[];
 sourceBoundIds:readonly string[];
 status:'source_excerpt_exact'|'user_report_exact'|'unverified_output'|'format_only';
 scientificApproval:false;
 executionAuthority:'not_granted';
}>;
export type AquaV2AnswerEvidenceAudit=Readonly<{
 stage:'after_all_output_gates_before_first_token';
 units:readonly AquaV2AnswerEvidenceUnit[];
 suppressedPhysicalActions:readonly AquaV2SuppressedPhysicalAction[];
 suppressedActionCount:number;
 exactSourceExcerptCount:number;
 unverifiedOutputCount:number;
 scientificApproval:false;
 generatedTextUnmodified:true;
}>;
const citations=/\[S\d+\]/gu;
const visibleText=(s:string)=>s.replace(citations,'').replace(/[\s，,；;。！？:：]+/gu,'').trim();
const splitUnits=(answer:string)=>answer.match(/[^，,；;。！？\n]+(?:[，,；;。！？\n]|$)|[，,；;。！？\n]/gu)??[];
export const buildAquaV2AnswerEvidenceAudit=(
 finalText:string,
 verifiedCitationIds:readonly string[],
 admittedSources:readonly {id:string;text:string;reviewStatus:string}[],
 userReports:readonly string[],
 suppressedPhysicalActions:readonly AquaV2SuppressedPhysicalAction[]=[],
):AquaV2AnswerEvidenceAudit=>{
 const admitted=new Map(admittedSources.filter(s=>
  (s.reviewStatus==='reviewed'||s.reviewStatus==='external_verified')
   &&verifiedCitationIds.includes(s.id)).map(s=>[s.id,s.text]));
 const reports=userReports.map(visibleText).filter(Boolean);
 const units=splitUnits(finalText).map((text):AquaV2AnswerEvidenceUnit=>{
  const refs:string[]=[...new Set<string>(Array.from(text.matchAll(citations),m=>m[0].slice(1,-1)))];  const content=visibleText(text);
  const bound=refs.filter(ref=>content.length>=4
   &&Boolean(admitted.get(ref)&&visibleText(admitted.get(ref)!).includes(content)));
  const fullyBound=refs.length>0&&bound.length===refs.length;
  const exactUser=content.length>=4&&reports.some(report=>report.includes(content));
  return {
   text,citedSourceIds:refs,sourceBoundIds:bound,
   status:!content?'format_only':fullyBound?'source_excerpt_exact'
    :!refs.length&&exactUser?'user_report_exact':'unverified_output',
   scientificApproval:false,executionAuthority:'not_granted',
  };
 });
 return {
  stage:'after_all_output_gates_before_first_token',units,
  suppressedPhysicalActions:[...suppressedPhysicalActions],
  suppressedActionCount:suppressedPhysicalActions.length,
  exactSourceExcerptCount:units.filter(u=>u.status==='source_excerpt_exact').length,
  unverifiedOutputCount:units.filter(u=>u.status==='unverified_output').length,
  scientificApproval:false,generatedTextUnmodified:true,
 };
};
