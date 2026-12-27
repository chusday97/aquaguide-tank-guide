/**
 * T3 final claim admission. Reuses the V2 independent reviewer and quote gate.
 * This is neither a source/Field Authority approval nor stocking permission.
 */
import {checkAquaV2CitedDraft,type AquaV2CitedClaim,type AquaV2ClaimVerifier,type AquaV2ClaimProof} from './aquarium-qa-v2-claim-verifier';
import type {AquaV2EvidenceCandidate} from './aquarium-qa-v2-evidence-relevance';
import {gateUnreviewedAquaMedicationOutput,gateUnreviewedCarePhysicalActions} from './aquarium-qa-v2-provisional-action-safety';
export type AquaFinalClaimDraft=Readonly<{conclusion:string;reasons:readonly string[];nextSteps:readonly string[];followUp?:string}>;
export type AquaFinalReviewedSource=Readonly<{knowledgeId:string;title:string;text:string;reviewStatus:string;authorityUse:string;executionStatus:string;actualSourceIds:readonly string[]}>;
export type AquaFinalClaimAdmission=Readonly<{
 status:'admitted'|'partial'|'held';answer:string;approvedKnowledgeIds:readonly string[];
 approvedClaimCount:number;heldClaimCount:number;reviewerCalled:boolean;
 sourcePromotions:0;scientificApproval:false;actionPermissionGranted:false;
}>;
const fallback='结论：目前没有足够的已审核证据核实具体原因，不能将推测当成诊断或执行依据。\n\n下一步：先核对自己实际记录的水质数据、鱼类活动和设备状态；无法核实时暂不擅自加药、加鱼或拆卸设备。';
const claimsFrom=(draft:AquaFinalClaimDraft,completeSentences=false)=>[...new Set([draft.conclusion,...draft.reasons,...draft.nextSteps,...(draft.followUp?[draft.followUp]:[])]
 .flatMap(s=>s.split(completeSentences?/[。！？\n]/u:/[，,；;。！？\n]/u)).map(s=>s.trim().replace(/^(?:结论|原因|下一步|追问)[:：]\s*/u,''))
 .filter(s=>s.length>=4))].slice(0,8);
const restricted=(text:string,question:string)=>{
 const drug=gateUnreviewedAquaMedicationOutput(text,[]);
 const physical=gateUnreviewedCarePhysicalActions(text,question);
 return drug.suppressedMedicationActions>0||drug.suppressedUncitedAuthorityClaims>0
  ||physical.suppressedEquipmentActions>0||physical.suppressedFishContactActions>0
  ||/(?:直接|立刻|立即|马上|现在就|建议|可以|应该|应当).{0,28}(?:补鱼|加鱼|放鱼|入缸|下鱼|增鱼|添加.{0,6}鱼|买鱼|全部换水)/u.test(text);
};
export const admitAquaFinalWriterClaims=async(input:Readonly<{
 draft:AquaFinalClaimDraft;question:string;sources:readonly AquaFinalReviewedSource[];
 verify:AquaV2ClaimVerifier;budgetMs:number;signal?:AbortSignal;completeSentences?:boolean;
}>):Promise<AquaFinalClaimAdmission>=>{
 const claims=claimsFrom(input.draft,input.completeSentences===true);
 const valid=input.sources.filter(s=>s.reviewStatus==='reviewed'
  &&s.authorityUse==='direct_answer'
  &&s.executionStatus!=='review_required'&&s.text.length>=8).slice(0,3);
 const base={sourcePromotions:0 as const,scientificApproval:false as const,actionPermissionGranted:false as const};
 if(!valid.length||!claims.length)return {...base,status:'held',answer:fallback,approvedKnowledgeIds:[],approvedClaimCount:0,heldClaimCount:claims.length,reviewerCalled:false};
 const sources:AquaV2EvidenceCandidate[]=valid.map((s,i)=>({
  id:'S'+(i+1),knowledgeId:s.knowledgeId,topic:s.title,text:s.text.slice(0,660),
  actualSourceIds:[...s.actualSourceIds],reviewStatus:'reviewed'
 }));
  // Complete-sentence informational answers often copy a source sentence
  // verbatim. Route these to the exact original source(s), not unrelated
  // sources. Independent review and every original quote/action gate still
  // run. Any paraphrase or non-exact sentence retains the full pair matrix.
  const sentenceKey=(s:string)=>s.trim().replace(/\s+/gu,' ').replace(/[。！？]$/u,'');
  const pairs:AquaV2CitedClaim[]=claims.flatMap((text,segmentIndex)=>{
    const exact=input.completeSentences?sources.filter(source=>
      source.text.split(/[。！？\n]/u).some(s=>sentenceKey(s)===sentenceKey(text))):[];
    return (exact.length?exact:sources).map(source=>({text,segmentIndex,sourceId:source.id}));
  }).slice(0,18);
  const submittedPairs=new Set(pairs.map(p=>p.segmentIndex+':'+p.sourceId));
 let proofs:readonly AquaV2ClaimProof[]=[];
 let reviewerCalled=false;
 if(input.budgetMs>=250&&!input.signal?.aborted){
  reviewerCalled=true;
  try{
   let deadline:ReturnType<typeof setTimeout>|undefined;
   proofs=await Promise.race([
    input.verify(pairs,sources),
    new Promise<readonly AquaV2ClaimProof[]>(resolve=>{deadline=setTimeout(()=>resolve([]),Math.min(input.budgetMs,8000));}),
   ]).finally(()=>{if(deadline)clearTimeout(deadline);});
  }catch{proofs=[];}
 }
 input.signal?.throwIfAborted();
 const accepted=new Map<number,{id:string;quote:string}>();
 for(const proof of proofs){
   if(!proof.supported||accepted.has(proof.segmentIndex)||!submittedPairs.has(proof.segmentIndex+':'+proof.sourceId))continue;
  const claim=claims[proof.segmentIndex],source=sources.find(s=>s.id===proof.sourceId);
  if(!claim||!source)continue;
  const quote=(proof.quote??'').trim().replace(/\s+/gu,' ');
  if(quote.length<8||!(/[\u3400-\u9fff]{2}/u.test(quote))
    ||!source.text.replace(/\s+/gu,' ').includes(quote)
     ||restricted(quote,input.question))continue;
   // Do not publish a clipped phrase or extend a proof to unreviewed words.
   if(input.completeSentences){
     const normalized=source.text.replace(/\s+/gu,' ');
     const at=normalized.indexOf(quote);
     const before=normalized.slice(0,at).trimEnd();
     const after=normalized.slice(at+quote.length).trimStart();
     if((before&&!/[。！？]$/u.test(before))
       ||(after&&!/^[。！？]/u.test(after)&&!/[。！？]$/u.test(quote)))continue;
   }
  const proposed=claim.replace(/[。！？]$/u,'')+' ['+source.id+']。';
  const checked=await checkAquaV2CitedDraft(proposed,[source],
   async()=>[{...proof,segmentIndex:0}]);
  if(checked.approvedCitations<1||!checked.citedSourceIds.includes(source.id))continue;
  // Even a false-positive semantic reviewer can release ONLY the source's
  // actual words, never the unsupported Writer claim.
  accepted.set(proof.segmentIndex,{id:source.knowledgeId,quote});
 }
  const approvedExcerpts=[...new Set([...accepted.entries()].sort((a,b)=>a[0]-b[0]).map(([,v])=>v.quote))];
  // Presentation only: remove duplicate complete sentences within the already
  // admitted excerpts. Never expand a proof or add an unapproved sentence.
  const excerpts=input.completeSentences
    ? [...new Set(approvedExcerpts.flatMap(x=>x.match(/[^。！？]+[。！？]?/gu)??[]).map(x=>x.trim().replace(/[。！？]$/u,'')).filter(Boolean))]
    : approvedExcerpts.slice(0,4);
 const verified=[...new Set([...accepted.values()].map(v=>v.id))];
 const held=claims.length-accepted.size;
 return {...base,status:!accepted.size?'held':held?'partial':'admitted',
   answer:!excerpts.length?fallback:input.completeSentences
    ? excerpts.map(x=>/[。！？]$/u.test(x)?x:x+'。').join('\n\n')
      +(held?'\n\n其他判断暂缺直接依据。':'')
    :'已核实资料：\n'+excerpts.map(x=>'• '+x).join('\n')
    +(held?'\n\n资料边界：原回答还有未核实的判断或操作，已省略，不能据此确诊或采取处理。':'')
    +'\n\n下一步：请结合本缸真实记录核对资料适用条件；加药、加鱼或设备操作仍须另外审核。',
  approvedKnowledgeIds:verified,approvedClaimCount:accepted.size,heldClaimCount:held,reviewerCalled};
};
