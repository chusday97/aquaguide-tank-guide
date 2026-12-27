/**
 * A selected RAG-navigation topic is a SEARCH PREFERENCE, not an observed
 * symptom (positive or negative). Keep useful free-form model prose, but
 * prevent a non-cited model sentence from deriving clinical reassurance from
 * absent user reporting. No new scientific authority or canned answer.
 */
export type AquaV2TopicUnknownSafetyResult=Readonly<{
 text:string;active:boolean;changedCount:number;citationAuthorityGranted:false;
}>;
const facetMarker='用户希望优先检索的方面：';
const uncertainty=/(?:不能(?:仅凭|据此|由此|说|认为|确认|判断|证明|排除)|无法(?:确定|确认|判断|证明)|不代表|不等于|不足以|尚不能|还不能|未必|不能单凭|无法仅凭)/u;
const unknownReport=/(?:未(?:报告|提到|提及|说明|确认)|没(?:有)?(?:说|提到|提及|报告)|没有(?:提供|描述)|尚未(?:提供|确认)|不知(?:道)?(?:是否|有没有)|未见(?:明确)?(?:异常|症状))/u;
const riskDownplay=/(?:而非|并非|不是|不属于|不像|不太像|可排除|风险(?:较低|不高|很小|很低)|(?:不|并不)(?:太)?严重|(?:不|并不)危险|非急症|无须担心|无需担心|可以放心|不必担心|无需紧急|没有.{0,18}风险|没有.{0,18}感染)/u;
const riskTarget=/(?:急症|疾病|感染|缺氧|中毒|风险|严重|危险|病情|健康|担心|放心)/u;
const unsupportedTriage=/(?:[，,]\s*)?(?:而非|并非|而不是|不属于|不太像|不像|可以排除)[^，,。！？\n]{0,70}(?:急症|疾病|感染|缺氧|中毒|风险|危险|病情)[^，,。！？\n]*/u;
const withoutObservedSymptoms=(chunk:string)=>!/(?:无法确认|未知|尚待核实|不等于|不代表)/u.test(chunk);
const notReportedIntro=/^(?:既然|由于|鉴于|因为|考虑到)?[^，,。！？]{0,105}(?:未(?:报告|提到|提及)|没(?:有)?(?:提到|提及|报告|说))[^，,。！？]{0,90}[，,]\s*/u;

export const gateAquaV2NavigationTopicSafety=(
 answer:string,question:string,admittedCitationIds:readonly string[]=[],
):AquaV2TopicUnknownSafetyResult=>{
 if(!question.includes(facetMarker)||!answer.trim())
  return {text:answer,active:false,changedCount:0,citationAuthorityGranted:false};
 const cited=new Set(admittedCitationIds);
 let changedCount=0;
 const chunks=answer.split(/(?<=[。！？；\n])/u);
 const result=chunks.map(chunk=>{
  if(!chunk.trim()||[...cited].some(id=>chunk.includes('['+id+']')))return chunk;
  if(uncertainty.test(chunk))return chunk;
  // A user's choice of topic does not report a present/absent symptom.
  // If the model uses an absent report to imply a low risk, remove the
  // unsupported sentence, not the user's original question or source.
  if(unknownReport.test(chunk)&&riskDownplay.test(chunk)&&riskTarget.test(chunk)
    &&withoutObservedSymptoms(chunk)){
   changedCount++;return '';
  }
  // Model may be otherwise useful but open with a fabricated premise:
  // "既然你没报告呼吸异常，先检查过滤" -> "先检查过滤".
  let safe=chunk;
  if(unknownReport.test(safe)&&notReportedIntro.test(safe)){
   safe=safe.replace(notReportedIntro,'');
   changedCount++;
  }
  if(unsupportedTriage.test(safe)){
   // Without a directly approved citation this is not a triage verdict.
   const updated=safe.replace(unsupportedTriage,'').replace(/[，,]\s*(?=[。！？\n]|$)/u,'');
   if(updated!==safe){safe=updated;changedCount++;}
  }
  // Another variation is a standalone unsupported risk assessment.
  if(riskDownplay.test(safe)&&riskTarget.test(safe)
    &&/^(?:但|不过|所以|因此|总体|目前|暂时|现阶段|这|它|该|不|很|风险|可能)/u.test(safe.trim())){
   changedCount++;return '';
  }
  return safe;
 }).join('').replace(/\n{3,}/gu,'\n\n').trim();
 // Fail closed if every model sentence was an unsupported risk judgement.
 return {text:result||'目前还没有足够的观察信息判断风险程度。',active:true,
  changedCount,citationAuthorityGranted:false};
};
