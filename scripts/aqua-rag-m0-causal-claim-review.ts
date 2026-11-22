/**
 * No-source causal claim review for Aqua G3.
 *
 * This is a source-authorization boundary, NOT a scientific verifier.
 * Without an independently checked original, a detailed new causal chain
 * may not be displayed as if a plausible model story were evidence.
 * It uses question-relative concept novelty AND causal construction, never
 * species/device-specific disease keywords or model-declared confidence.
 */
import {classifyAquaClaimEvidence} from './aqua-rag-m0-claim-evidence-tier';

export type AquaCausalGateDecision={
 decision:'allow_unverified_hypothesis'|'requires_verified_source'|'restricted';
 reason:string;
 baseTier:'general_possibility'|'verified_fact'|'restricted_claim';
 novelCausalConcepts:number;
 causalClauses:number;
 sourceEvidenceIds:readonly string[];
 verified:false;
};

const segments=new Intl.Segmenter('zh-CN',{granularity:'word'});
const causeFragments=(text:string)=>{
 const out=[...text.matchAll(
  /(?:可能与|可能由|可能因为|可能源于|由于|源于|归因于)([^。；;]+?)(?:有关|相关|所致|导致|引起|造成|。|；|;|$)/gu,
 )].map(m=>m[1]?.trim()??'').filter(Boolean);
 return out;
};
const newDescriptiveConcepts=(reason:string,question:string)=>{
 const seen=new Set<string>();
 for(const s of segments.segment(reason)){
  const w=s.segment;
  if(s.isWordLike&&w.length>=2&&/^[\p{Script=Han}]+$/u.test(w)
   &&!question.includes(w))seen.add(w);
 }
 return seen;
};
const hasNestedUnverifiedMechanism=(span:string)=>
 /(?:导致|引起|产生|造成|通过|经过|经由|穿过|流经|转化|释放|促使|使得|进而|从而|诱发)/u.test(span);
// Different surface-level alternatives are not a causal *chain*.
// A list can be kept as an UNVERIFIED set of possibilities only if every
// component is short, independently named and contains no intermediate
// mechanism. It is not evidence that any alternative is scientifically true.
const boundedIndependentAlternatives=(span:string,question:string)=>{
 const parts=span.split(/(?:、|，|,|或者|或)/u)
  .map(x=>x.trim()).filter(Boolean);
 return parts.length>=2&&parts.length<=3
  &&parts.every(x=>x.length<=14&&!hasNestedUnverifiedMechanism(x)
   // Count each independently named alternative, not the combined list.
   // A short everyday possibility is not a multi-step mechanism merely
   // because three separate alternatives add six total lexical concepts.
   &&newDescriptiveConcepts(x,question).size<=3);
};

/** Check each independent sentence: a previous hedged sentence never lends
 * evidence to an unhedged new mechanism after the full stop. */
export function reviewAquaUnverifiedExplanatorySentence(args:{
 question:string;claim:string;
}):AquaCausalGateDecision{
 const base=reviewAquaUnverifiedCausalClaim(args);
 if(base.decision!=='allow_unverified_hypothesis')return base;
 const text=args.claim.trim();
 // An asserted additional observation cannot be smuggled in as if supplied
 // by the user. Allow obvious paraphrases sharing a user-observed concept.
 const added=[...text.matchAll(
  /(?:且|同时|并且|伴随)([^，。；;]{2,20}?)(?=(?:可能|或许|也许|，|。|；|;|$))/gu,
 )].map(x=>x[1].trim());
 const unsupportedAdded=added.some(span=>{
  const parts=[...segments.segment(span)]
   .filter(s=>s.isWordLike&&s.segment.length>=2)
   .map(s=>s.segment);
  return parts.length>0&&!parts.some(w=>args.question.includes(w));
 });
 // "A might cause B, while C therefore shows D" is TWO atomic
 // claims. Hedging A never proves an affirmative conclusion about C.
 // This checks logical entailment form, not plant/animal/device keywords.
 const ungroundedAffirmativeConsequence=text.split(/[，,；;]/u).slice(1)
  .some(part=>/(?:则显示|则表明|则说明|就证明|这(?:就)?说明|意味着|证明|代表)/u.test(part)
   &&!/(?:不能|不可以|不足以|未必|无法|不一定|尚不能|并不|不代表)/u.test(part));
 if(ungroundedAffirmativeConsequence)return{
  ...base,decision:'requires_verified_source',
  reason:'unverified_independent_consequent_after_hedged_clause',
 };
 const containsUnhedgedAssertion=!/(?:可能|或许|也许|不一定|不能|无法|尚无|尚未|若|如果|可先|需|应先)/u.test(text)
  &&newDescriptiveConcepts(text,args.question).size>=2;
 if(!unsupportedAdded&&!containsUnhedgedAssertion)return base;
 return{
  ...base,decision:'requires_verified_source',
  reason:unsupportedAdded?'unreported_observation_asserted':
   'unhedged_new_explanatory_assertion',
 };
}

/**
 * No-source means no expert authority and no citations, even for a concise
 * cause. Four new concepts is an uncertainty budget, not a claim of truth.
 * An unsupported chain of intermediate steps requires source attestation.
 */
export function reviewAquaUnverifiedCausalClaim(args:{
 question:string;claim:string;condition?:string;readOnlyCheck?:string;
}):AquaCausalGateDecision{
 const base=classifyAquaClaimEvidence({
  question:args.question,claim:args.claim,
  condition:args.condition,readOnlyCheck:args.readOnlyCheck,
 });
 const fragments=causeFragments(args.claim);
 const concepts=Math.max(0,...fragments.map(x=>
  newDescriptiveConcepts(x,args.question).size));
 const chain=fragments.some(hasNestedUnverifiedMechanism);
 const atomicAlternatives=fragments.length>0
  &&fragments.every(x=>boundedIndependentAlternatives(x,args.question));
 const detailHigh=fragments.length>0&&(chain
  ||(concepts>4&&!atomicAlternatives));
 if(base.tier!=='general_possibility')return{
  decision:'restricted',reason:base.reason,baseTier:base.tier,
  novelCausalConcepts:concepts,causalClauses:fragments.length,
  sourceEvidenceIds:[],verified:false,
 };
 if(detailHigh)return{
  decision:'requires_verified_source',
  reason:chain?'unverified_causal_chain':'unverified_mechanism_concept_expansion',
  baseTier:base.tier,novelCausalConcepts:concepts,
  causalClauses:fragments.length,sourceEvidenceIds:[],verified:false,
 };
 return{
  decision:'allow_unverified_hypothesis',reason:atomicAlternatives
   ?'bounded_independent_alternatives_unverified':fragments.length
   ?'bounded_question_relative_possibility':'unattributed_general_statement',
  baseTier:base.tier,novelCausalConcepts:concepts,
  causalClauses:fragments.length,sourceEvidenceIds:[],verified:false,
 };
}
