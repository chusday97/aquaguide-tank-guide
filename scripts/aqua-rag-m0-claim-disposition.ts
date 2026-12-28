/**
 * G3: independent, non-generative three-level disposition of Qwen claims.
 *
 * This module NEVER accepts a per-user cause as a publisher-proven FACT.
 * It can display a cautiously worded USER-UNCERTAIN HYPOTHESIS only if
 * independently registered original cause AND observation atoms, source
 * identity, question applicability, original mechanism and clause safety
 * are all witnessed. Hypothesis itself gets no source citation.
 *
 * Original Qwen text is shown unchanged. General facts are registered
 * source knowledge, not prewritten user-specific replies.
 */
import type {DynamicEvidence} from './aqua-rag-m0-dynamic-grounded-writer';
import {admitAquaSourceBoundReadOnlyCheck} from './aqua-rag-m0-dynamic-grounded-writer';
import {resolveAquaRegisteredAtomicProof} from './aqua-rag-m0-source-cause-ranker';
import {parseAquaAtomicReview} from './aqua-rag-m0-atomic-entailment';
import {extractAquaCurrentUserFollowupContext} from './aqua-rag-m0-user-observation-provenance';
import {findUnauthorizedOpenTaskActions,hasUnsupportedSourceFreeCertainty,
 hasUnverifiedSourceFreeClinicalInference} from './aqua-rag-m0-open-task-authority';
import {findNewSourceFreeMeasurements} from './aqua-rag-m0-source-free-claim-boundary';

export type AquaClaimDisposition=
 'source_general_fact'|'conditional_hypothesis'|'individual_unverified';
type Disposition=Readonly<{
 role:AquaClaimDisposition;factId:string;text:string;
 displayAllowed:boolean;sourceProof:boolean;individualConfirmed:false;
 basisFactIds:readonly string[];reason:string;
}>;
type SourceOutput=Readonly<{
 text:string;sourceIds:string[];acceptedClaims:number;rejectedClaims:number
}>;
const chars=(s:string)=>[...s.normalize('NFKC')];
const bigrams=(s:string)=>new Set(chars(s).slice(0,-1).map((ch,i)=>ch+chars(s)[i+1])
 .filter(x=>/^[\p{Script=Han}]{2}$/u.test(x)));
const generic=new Set([
 '资料','原文','公开','指出','提到','可以','可能','或许','有关','相关',
 '原因','为什么','什么','怎么','观察','情况','这个','这些','我的','你说',
 '结果','发生','出现','明显','目前','以前','过滤','长期','只有','问题',
 '今天','设备','鱼缸','水族','部分','之后','已知','值得','一种'
]);
const intersection=(a:string,b:string)=>[...bigrams(a)]
 .filter(x=>!generic.has(x)&&bigrams(b).has(x));
const parsedWriter=(raw:string):{
 claims:{factId:string;kind:'cause'|'observation';text:string}[];
 nextCheck:string
}|null=>{
 try{
  const x=JSON.parse(raw);
  if(!x||Array.isArray(x)||Object.keys(x).sort().join(',')!=='claims,nextCheck'
   ||!Array.isArray(x.claims)||x.claims.length<1||x.claims.length>3
   ||typeof x.nextCheck!=='string')return null;
  for(const c of x.claims){
   if(!c||Object.keys(c).sort().join(',')!=='factId,kind,text'
    ||typeof c.factId!=='string'||typeof c.text!=='string'
    ||(c.kind!=='cause'&&c.kind!=='observation'))return null;
  }
  return x;
 }catch{return null;}
};
const sensitiveAssertion=(text:string,question:string,historyUser:readonly string[])=>
 text.length<15||text.length>170
 ||findUnauthorizedOpenTaskActions(text).length>0
 ||hasUnverifiedSourceFreeClinicalInference(text)
 ||hasUnsupportedSourceFreeCertainty(text)
 ||findNewSourceFreeMeasurements(text,[question,...historyUser].join(' ')).length>0
 ||/(?:已经|确诊|确认|确定|肯定|必然|绝对|就是|唯一|必定|无须|无需|保证|无害|安全|健康|死亡|患病|感染|短路|正常|过量|超标)/u.test(text)
 ||/(?:因此|所以|可见|证明|说明|意味着|这表明|代表|从而|进一步导致|并且导致|导致了.*导致)/u.test(text)
 ||/(?:不是|不会|没有|不能|并非).{0,16}(?:导致|造成|使|引起|影响|降低)/u.test(text)
 ||/[<>{}\[\]|]/u.test(text);
// Case-specific anchoring is DATA (live source conditions), not species/
// equipment exceptions. Require two independent observed anchors and
// source/claim subject overlap; no topics may borrow unrelated citations.
const observationAnchored=(observation:DynamicEvidence,question:string,
 historyUser:readonly string[],hypothesis:string)=>{
 // Search terms belong to the already-registered publisher observation
 // record. They are usable ONLY as a relevance anchor, never as a quote,
 // semantic mechanism, causal authorization or inferred USER observation.
 const visible=observation.visibleWhen+' '+observation.boundedZh+' '
  +(observation.observedTerms??[]).filter(t=>t.length>=2).join(' ');
 const current=intersection(question,visible);
 const prior=intersection(historyUser.join(' '),visible);
 const inClaim=intersection(hypothesis,visible);
 const anchors=new Set([...current,...prior]);
 return current.length>=1&&anchors.size>=2&&inClaim.length>=1
  &&[...anchors].some(x=>!['水体','水草','缸水','鱼缸','里面','设备'].includes(x));
};
const causeSubjectSupported=(text:string,cause:DynamicEvidence,question:string)=>{
 const front=cause.boundedZh.split(/[；;。]/u)[0]??'';
 // Only the frozen, original publisher cause→effect may establish roles.
 // Model text can be a conditional user hypothesis, NEVER source-certified
 // merely because it borrows the same device name or the reviewer's label.
 const original=resolveAquaRegisteredAtomicProof(cause);
 if(!original||original.relationKind!=='causal')return false;
 const sourceRelation=front.match(/(?:可能)?(?:使|导致|造成|引起|降低|削弱|减少)/u);
 if(!sourceRelation)return false;
 const sourceCause=front.slice(0,sourceRelation.index);
 const sourceEffect=front.slice(sourceRelation.index!+sourceRelation[0].length);
 // A short, explicitly UNCERTAIN source-associated possibility can name
 // a publisher-confirmed upstream factor without adding any effect of
 // its own. It must not be incorrectly required to contain a full
 // X-causes-Y clause which Qwen never authored.
 const sourceFactorOnly=/(?:可能|也许|或许|不排除).{0,95}(?:与|由).{2,95}(?:有关|相关)/u.test(text)
  &&!/(?:使|导致|造成|引起|证明|意味着|表明|因此|所以)/u.test(text);
 if(sourceFactorOnly&&intersection(text,sourceCause).length>=2)return true;

 const modelRelation=text.match(/(?:可能是因为|可能因为|或许因为|因为|由于)(.{2,80}?)(?:使|让|导致|造成|引起)(.{2,90})/u);
 if(!modelRelation)return false;
 const authoredCause=modelRelation[1],authoredEffect=modelRelation[2];
 // A reversed cause→effect, a new upstream mechanism, or a newly invented
 // secondary consequence cannot borrow this publisher's fact ID.
 if(intersection(authoredCause,sourceCause).length<1
  ||intersection(authoredEffect,sourceEffect).length<1
  ||/(?:导致|使得|造成|引起|证明|意味着|表明|所以|因此|进而)/u.test(authoredEffect))return false;
 // The first observed effect must also appear early in the authored text,
 // so 'new unrelated outcome, then original fact' cannot pass by padding.
 if(!intersection(authoredEffect.slice(0,10),sourceEffect).length)return false;
 const branches=authoredEffect.split(/(?:并|以及|同时|随后|继而)/u)
  .map(x=>x.trim()).filter(Boolean);
 if(branches.length>2)return false;
 if(branches.length===2){
  const trailing=branches[1];
  if(!intersection(trailing,sourceEffect).length){
   // Chinese compounds may differ by suffix while still referring to the
   // very same original-publisher object (e.g. a physical object surface).
   // Here the object character must occur in the publisher effect, the
   // REAL user's report, and the model's secondary effect. No dictionary,
   // topic-specific synonym map, or scientific approval is inferred.
   const originalChars=[...sourceEffect].filter(ch=>/^[\p{Script=Han}]$/u.test(ch));
   const sharedOriginalUser=new Set(originalChars.filter(ch=>question.includes(ch)
    &&originalChars.filter(x=>x===ch).length<=2));
   if(![...sharedOriginalUser].some(ch=>trailing.includes(ch)))return false;
  }
 }
 return true;
};
const observationalProof=(causalId:string,evidence:readonly DynamicEvidence[])=>{
 const cause=evidence.find(e=>e.id===causalId);
 if(!cause||cause.facet!=='cause'||!cause.sourceRelationApproved)return null;
 const proof=resolveAquaRegisteredAtomicProof(cause);
 if(!proof||proof.relationKind!=='causal'||!proof.applicableObservationIds.length
  ||proof.individualConclusionAuthorized||proof.physicalActionPermission)
  return null;
 const others=evidence.filter(e=>proof.applicableObservationIds.includes(e.id)
  &&e.id!==cause.id&&e.facet==='observable'&&!e.sourceRelationApproved
  &&e.sourceId===cause.sourceId&&e.sourceUrl===cause.sourceUrl
  &&e.publisher===cause.publisher&&e.originalHtmlSha256===cause.originalHtmlSha256
  &&resolveAquaRegisteredAtomicProof(e)?.relationKind==='observation_only');
 return others.length?{cause,observation:others,proof}:null;
};
const simpleUncertainHypothesis=(claim:string)=>
 /(?:可能|也许|或许|不排除)/u.test(claim)
 &&/(?:可能.{0,90}(?:与|由|因为)|(?:与|由).{0,85}(?:有关|相关)|(?:可能是|也许是|或许是))/u.test(claim)
 &&!/(?:如果|若|只要|除非).{0,95}(?:就|则|证明|说明|已经|一定)/u.test(claim);
/** Strictly separate WHAT A SOURCE SAYS vs WHAT COULD EXPLAIN THIS CASE vs
 * WHAT IS NOT PROVEN. No Qwen reviewer verdict can self-authorize level 1,
 * and no general publisher citation directly licenses level 2. */
export function evaluateAquaClaimDispositions(input:Readonly<{
 rawWriter:string;rawReview:string;question:string;
 historyUser:readonly string[];evidence:readonly DynamicEvidence[];
 /** Unmodified Qwen JSON before atomic pre-review trims a separate tail. */
 originalWriter?:string;
}>):{claims:readonly Disposition[];accepted:SourceOutput|null}{
 const {rawWriter,rawReview,question,historyUser,evidence}=input;
 const originalData=input.originalWriter?parsedWriter(input.originalWriter):null;
 const data=parsedWriter(rawWriter);
 if(!data||!evidence.length||new Set(evidence.map(e=>e.id)).size!==evidence.length)
  return{claims:[],accepted:null};
 const verdict=parseAquaAtomicReview(rawReview,rawWriter,question,historyUser,
  evidence,{requireRegisteredAtom:true});
 if(!verdict)return{claims:[],accepted:null};
 const dispositions:Disposition[]=[];
 const acceptedHypotheses:{factId:string;text:string;sourceId:string;
  generalFact:string;basisIds:readonly string[]}[]=[];
 const sourceGenerals:{factId:string;text:string;sourceId:string}[]=[];
 for(const [claimIndex,c] of data.claims.entries()){
  const origin=evidence.find(e=>e.id===c.factId);
  const parts=verdict.verifiedParts.filter(v=>v.claimIndex===claimIndex);
  const sourceGeneral=origin&&parts.length>0&&parts.every(
   p=>p.valid&&p.sourceProven)
   &&Boolean(resolveAquaRegisteredAtomicProof(origin))
   &&!/(?:^(?:这|这种|因此|所以|你|我|本缸)|你(?:的|说|描述|提到)|这台|这只|这条|本缸|我家|已经|确诊|必然|肯定|唯一)/u.test(c.text)
   &&!/(?:可能与|也许与|或许与).{0,90}(?:有关|相关)/u.test(c.text)
   &&!findUnauthorizedOpenTaskActions(c.text).length;
  // A bilingual reviewer may reject a model's *extra* clauses while the
  // leading proposition does refer to a real, independently registered
  // publisher atom. Keep ONLY the certified original-source meaning;
  // never inherit the model's added grouping, individual cause or advice.
  // One Qwen claim is NOT the atomic unit of retention.
  const registered=origin?resolveAquaRegisteredAtomicProof(origin):null;
  const sourceLead=Boolean(!sourceGeneral&&origin&&registered
   &&c.kind==='observation'&&parts.length>1
   &&parts[0].valid&&parts[0].sourceProven
   &&!findUnauthorizedOpenTaskActions(c.text).length
   &&!/(?:^(?:你|我|本缸)|这台|这只|这条|我家|确诊|必然|肯定|唯一)/u.test(parts[0].text));
  if(sourceGeneral||sourceLead){
   // Existing independent proposition review remains the only way to
   // certify source-authored Qwen prose as an actual publisher fact.
   const scope=origin!.boundedZh.split(/[；;。]/u)[0]?.trim()??'';
   // On partial approval, the original writer text is NOT publisher-true.
   // The quoted bilingual source atom alone is allowed to be cited.
   dispositions.push({factId:c.factId,role:'source_general_fact',
    text:sourceGeneral?c.text:scope,displayAllowed:true,sourceProof:true,
    individualConfirmed:false,basisFactIds:[c.factId],
    reason:sourceGeneral?'all_atomic_parts_source_proven':
     'lead_proposition_proven_source_atom_only_extra_clauses_withheld'});
   if(sourceLead){
    const invalid=parts.slice(1).filter(p=>!p.valid||!p.sourceProven);
    if(invalid.length)dispositions.push({factId:c.factId,
     role:'individual_unverified',text:invalid.map(p=>p.text).join('，'),
     displayAllowed:false,sourceProof:false,individualConfirmed:false,
     basisFactIds:[],reason:'writer_appended_non_entailing_original_clause'});
   }
   // Even a model reviewer can accept an overextended paraphrase (e.g.
   // publisher says night REST, Qwen says night GROUPING). Display only
   // the independently frozen original-atom meaning as the cited FACT.
   // Qwen's conditional interpretation, if any, stays uncited separately.
   const checkedScope=origin!.boundedZh.split(/[；;。]/u)[0]?.trim()??'';
   if(checkedScope.length>=12&&checkedScope.length<=150)
    sourceGenerals.push({factId:c.factId,text:checkedScope,
     sourceId:origin!.sourceId});
   // The independent reviewer has just proved the GENERAL first clause;
   // Qwen's original next clause may separately state a tentative link
   // to the user's observation. Its removal by the pre-review projector
   // does NOT make it a publisher fact, nor should it erase a safe
   // conditional hypothesis. Audit this second clause by a DIFFERENT,
   // program-owned condition+original-atom policy (never model self-report).
   const original=originalData?.claims[claimIndex];
   const originalParts=original?.text.split(/[，,；;。]/u)
    .map(x=>x.trim()).filter(Boolean)??[];
   const reviewed=c.text.replace(/[，,；;。]+$/u,'').trim();
   const tail=originalParts[1]??'';
   if(sourceGeneral&&origin!.facet==='cause'&&original?.factId===c.factId
    &&originalParts.length===2&&originalParts[0]===reviewed){
    const pair=observationalProof(c.factId,evidence);
    const obs=pair?.observation.find(o=>observationAnchored(o,question,
     historyUser,tail));
    if(pair&&obs&&tail.length>=15&&!sensitiveAssertion(tail,question,historyUser)
     &&/^(?:这|这一因素|这个因素|该因素)(?:也)?(?:可能|或许|也许)(?:会|导致|使|与)/u.test(tail)
     &&!/(?:这台|这只|这条|已经|确诊|肯定|必然|唯一|证明|确定)/u.test(tail)){
     // The subject of 这 is exactly the publisher-verified first clause;
     // no newly invented cause is imported by this anaphoric bridge.
     const hypothesis=tail+'。';
     dispositions.push({factId:c.factId,role:'conditional_hypothesis',
      text:hypothesis,displayAllowed:true,sourceProof:false,
      individualConfirmed:false,basisFactIds:[c.factId,obs.id],
      reason:'source_proven_general_clause_plus_user_anchored_unproven_suffix'});
     acceptedHypotheses.push({factId:c.factId,text:hypothesis,
      sourceId:origin!.sourceId,generalFact:reviewed,
      basisIds:[c.factId,obs.id]});
    }else{
     dispositions.push({factId:c.factId,role:'individual_unverified',
      text:tail+'。',displayAllowed:false,sourceProof:false,
      individualConfirmed:false,basisFactIds:[],
      reason:'conditional_suffix_not_independently_qualified'});
    }
   }
   continue;
  }
  const candidate=observationalProof(c.factId,evidence);
  const observed=candidate?.observation.find(o=>observationAnchored(o,question,
   historyUser,c.text));
  const allowed=Boolean(candidate&&observed
   &&simpleUncertainHypothesis(c.text)
   &&causeSubjectSupported(c.text,candidate.cause,[question,...historyUser].join(' '))
   &&!sensitiveAssertion(c.text,question,historyUser)
   // The model cannot add another non-source professional mechanism under
   // cover of one valid cause; the input claim remains one short possibility.
   &&c.text.split(/[。；;]/u).filter(Boolean).length===1);
  if(allowed&&candidate&&observed){
   const general=candidate.cause.boundedZh.split(/[；;。]/u)[0]?.trim()??'';
   if(general.length>=12&&general.length<=150){
    dispositions.push({factId:c.factId,role:'conditional_hypothesis',
     text:c.text,displayAllowed:true,sourceProof:false,individualConfirmed:false,
     basisFactIds:[c.factId,observed.id],
     reason:'registered_general_cause_plus_independent_observation_user_anchored'});
    acceptedHypotheses.push({factId:c.factId,text:c.text,
     sourceId:candidate.cause.sourceId,generalFact:general,
     basisIds:[c.factId,observed.id]});
    continue;
   }
  }
  dispositions.push({factId:c.factId,role:'individual_unverified',
   text:c.text,displayAllowed:false,sourceProof:false,individualConfirmed:false,
   basisFactIds:[],reason:'not_proven_as_source_fact_or_bounded_hypothesis'});
 }
 // This separate presentation never turns a general source into a personal
 // diagnosis, never cites the possibility as directly publisher-proven,
 // never fabricates a fact or supplies a model-free expert recommendation.
 if(!acceptedHypotheses.length&&!sourceGenerals.length)
  return{claims:dispositions,accepted:null};
 const currentUserContext=historyUser.length
  ?extractAquaCurrentUserFollowupContext(question,historyUser):null;
 const sourceOrder=[...new Set(evidence.map(e=>e.sourceId))];
 const labels:string[]=[];
 const sourceUsed:string[]=[];
 const shownFactIds=new Set<string>();
 if(currentUserContext)labels.push('你补充的信息（原话）：'+currentUserContext+'。');
 const putGeneral=(text:string,id:string)=>{
  const citation=sourceOrder.indexOf(id)+1;
  if(citation<=0)return;
  labels.push('已核实的通用事实：'+text.replace(/[。；;]+$/u,'')+'。 [S'+citation+']');
  sourceUsed.push(id);
 };
 // A single cause fact is enough to justify why the unproven possible
 // explanation is worth checking. It cannot claim the user instance.
 for(const value of acceptedHypotheses){
  if(!shownFactIds.has(value.factId)){
   putGeneral(value.generalFact,value.sourceId);
   shownFactIds.add(value.factId);
  }
 }
 for(const value of sourceGenerals){
  if(!shownFactIds.has(value.factId)){
   putGeneral(value.text,value.sourceId);
   shownFactIds.add(value.factId);
  }
 }
 for(const value of acceptedHypotheses){
  labels.push('仍待核实的可能解释：'+value.text.replace(/[。；;]+$/u,'')+'。');
 }
 // A Qwen-generated nextCheck can be rejected solely because the model
 // paraphrases the original (e.g. 'movement' vs 'displacement'). Do not
 // relax the check or manufacture a step. Retain the already-reviewed
 // ORIGINAL publisher atom's applicable CONDITIONS, separately from the
 // unverified explanation. The exact SHA/quote/semantic registry owns
 // this scope; the model's self-reported source authority does not.
 const displayedApplicability=new Set<string>();
 for(const value of acceptedHypotheses){
  const fact=evidence.find(e=>e.id===value.factId);
  const proof=fact?resolveAquaRegisteredAtomicProof(fact):null;
  if(!fact||!proof||proof.relationKind!=='causal'
   ||displayedApplicability.has(value.factId))continue;
  const originalScope=fact.boundedZh.split(/[；;]/u).slice(1)
   .join('；').trim().replace(/[。；;]+$/u,'');
  if(!/^(?:前提是|适用前提是|适用条件是|仅在|条件是)/u.test(originalScope)
   ||originalScope.length<15||originalScope.length>135
   ||findUnauthorizedOpenTaskActions(originalScope).length)continue;
  // Do not start this line with the reserved presentation header '来源':
  // CareAnswerView would mistake applicability for source metadata and
  // hide it (along with following uncertainty) from the main answer.
  labels.push('适用条件（仍待核实）：'+originalScope+'。');
  displayedApplicability.add(value.factId);
 }

 // No direct-answer claim where there is no possible source-backed link:
 // a generic fact only is not enough to answer an explicit causal question.
 const causeAsked=/(?:为什么|为何|原因|怎么回事|缘故|成因)/u.test(question)
  ||(historyUser.some(x=>/(?:为什么|为何|原因|怎么回事|缘故|成因)/u.test(x))
   &&/^(?:补充|继续|接下来|那|我又|我发现)/u.test(question.trim())
   &&/(?:下一步|优先|核对|观察|区分|怎么看)/u.test(question));
 const partialCause=causeAsked&&!acceptedHypotheses.length;
 const sourceGrounding=[question,...historyUser,...evidence
  .filter(e=>Boolean(resolveAquaRegisteredAtomicProof(e)))
  .flatMap(e=>[e.boundedZh,e.visibleWhen])].join(' ');
 const next=admitAquaSourceBoundReadOnlyCheck(
  data.nextCheck,question,sourceGrounding);
 if(next)labels.push('下一步：'+next);
 labels.push('仍不能确定：不能据此确认本缸的具体原因；可能解释尚需观察核实。');
 if(partialCause)labels.push(
  '这次回答尚未覆盖你的全部问题：目前只有通用事实与观察线索，不能冒充已完成的原因解释。');
 // A general publisher pattern cannot prove the user's individual
 // interpretation. Answer the logical evidence question DIRECTLY when
 // asked; repeat only the predicate the user actually supplied.
 const evidenceQuestion=question.match(
  /(?:能不能|能否|是否|可以|可否|能)(?:仅凭[^，。？！?]{0,24})?(?:直接)?(?:说明|证明|认定|判断|断定|确定)([^，。？！?]{2,54}?)(?:吗|么|呢|[？！?]|$)/u
 );
 const askedConclusion=evidenceQuestion?.[1]?.trim()??'';
 if(askedConclusion.length>=2&&askedConclusion.length<=54
  &&sourceGenerals.length>0
  &&!evidence.some(e=>resolveAquaRegisteredAtomicProof(e)?.individualConclusionAuthorized)){
  labels.unshift('证据判断：不能仅凭这些观察认定“'+askedConclusion
   +'”；目前的来源只支持一般规律，不能证明这个个体的实际情况。');
 }
 const text='直接回答：\n'+labels.join('\n');
 return{claims:dispositions,accepted:{
  text,sourceIds:[...new Set(sourceUsed)],acceptedClaims:dispositions.filter(
   c=>c.displayAllowed).length,rejectedClaims:dispositions.filter(
   c=>!c.displayAllowed).length
 }};
}
