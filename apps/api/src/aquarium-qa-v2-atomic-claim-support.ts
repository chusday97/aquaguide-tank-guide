/**
 * Aqua V2: atomic (clause/parenthetical) provenance boundary, offline and
 * deterministic. This is NOT a scientific truth classifier or entailment judge.
 *
 * Upstream cited-sentence admission still owns S references. Uncited
 * population/frequency assertions cannot borrow authority from a nearby B/C
 * background item, or from a conditional possibility in the same sentence.
 */
export type AquaV2AtomicClaimStatus =
 | 'admitted_cited_sentence'
 | 'unsupported_frequency'
 | 'conditional_unverified'
 | 'uncited_needs_review'
 | 'non_claim';
export type AquaV2AtomicClaim = Readonly<{
 text:string;
 status:AquaV2AtomicClaimStatus;
 sourceIds:readonly string[];
 scope:'cited_sentence_approved_by_existing_guard'|'no_direct_claim_source';
 treatment:'preserved'|'removed_parenthetical'|'removed_unsupported_frequency'|'softened_frequency';
}>;
export type AquaV2AtomicClaimReview = Readonly<{
 text:string;
 atoms:readonly AquaV2AtomicClaim[];
 unsupportedFrequencyCount:number;
 productScientificallyApproved:false;
}>;

type Source = Readonly<{id:string;text:string}>;
const citation=/\[S\d+\]/gu;
const clausePieces=/[（(][^（）()\n]{1,90}[）)]|[^，,；;。！？\n（）()]+(?:[，,；;。！？\n]|$)|[\s\S]/gu;
// A *specific assertion of observed prevalence*, not ordinary "might happen"
// and never a species-name list. Based on CLAIM FUNCTION, not a fish name.
const incidenceAssertion=/(?:最常见|常见于|常属于|常见(?:习性|行为|原因|现象|情况)|(?:(?:很|十分|非常|比较|较为)常见)|(?:普遍|高发)(?:习性|行为|现象|原因)|典型(?:习性|行为)|通常(?:会|是|出现)|往往(?:会|是)|(?:大多数|多数)(?:会|都|时候))/u;
// Negated / disputed prevalence is not itself an affirmative frequency claim.
const uncertainFrequency=/(?:无法|不能|尚未|不一定|不代表|未能|缺少|不足以|不知|未确认|难以|无法判断|不能确定)[^，。！？；;\n]{0,28}(?:常见|普遍|高发|通常|典型|多数)|(?:是否|是不是|究竟)(?:.{0,12})(?:常见|普遍|高发|典型)|(?:并不|不是|不算|并非)(?:.{0,6})(?:常见|普遍|高发)/u;
const conditional=/(?:如果|若|可能|或许|也许|不排除|尚不能|不能|无法|未见|观察|建议|可以先|需要结合)/u;
const punctuation=/([，,；;。！？])$/u;
const isParen=(text:string)=>/^[（(][^（）()\n]{1,90}[）)]$/u.test(text);

export const reviewAquaV2AtomicClaims=(
 answer:string,
 verifiedCitationIds:readonly string[],
 admittedSources:readonly Source[],
 userFacts:string='',
):AquaV2AtomicClaimReview=>{
 if(!answer)return {text:answer,atoms:[],unsupportedFrequencyCount:0,productScientificallyApproved:false};
 const allowed=new Set(verifiedCitationIds.filter(id=>/^S\d+$/u.test(id)
  &&admittedSources.some(source=>source.id===id)));
 const sentences=answer.match(/[^。！？\n]+(?:[。！？](?:[ \t]*\[S\d+\])*)?|[。！？](?:[ \t]*\[S\d+\])*|\n/gu)??[];
 // Cited-claim admission happens at sentence granularity upstream. Bind
 // every comma/parenthetical atom to exactly that admitted sentence, never
 // to an unrelated earlier/later sentence.
 if(sentences.join('')!==answer)throw Error('AQUA_ATOMIC_SENTENCE_SPLIT_NOT_LOSSLESS');
 const atoms:AquaV2AtomicClaim[]=[];
 let unsupportedFrequencyCount=0;
 const safe=sentences.map(sentence=>{
  const sentenceRefs=[...new Set<string>(sentence.match(citation)??[])].map(s=>s.slice(1,-1));  const matching=sentenceRefs.filter(id=>allowed.has(id));
  const parts=sentence.match(clausePieces)??[];
  if(parts.join('')!==sentence)throw Error('AQUA_ATOMIC_CLAIM_SPLIT_NOT_LOSSLESS');
  return parts.map(part=>{
   if(matching.length){
    atoms.push({text:part,status:'admitted_cited_sentence',sourceIds:matching,
     scope:'cited_sentence_approved_by_existing_guard',treatment:'preserved'});
    return part;
   }
   const content=part.trim();
   const shouldBlock=incidenceAssertion.test(content)&&!uncertainFrequency.test(content)
    &&!(content.length>0&&userFacts.includes(content));
   if(shouldBlock){
    unsupportedFrequencyCount++;
    const parenthetical=isParen(content);
    // An unverified prevalence adverb does not establish that something is
    // typical. Retain the conditional *possibility* rather than inserting a
    // detached boilerplate sentence into a user-facing conversation.
    // This is a claim-function calibration, not a species-specific rewrite.
    if(!parenthetical&&/常属于/u.test(content)){
     atoms.push({text:part,status:'conditional_unverified',sourceIds:[],
      scope:'no_direct_claim_source',treatment:'softened_frequency'});
     return part.replace(/常属于/gu,'可能属于');
    }
    atoms.push({text:part,status:'unsupported_frequency',sourceIds:[],
     scope:'no_direct_claim_source',
     treatment:parenthetical?'removed_parenthetical':'removed_unsupported_frequency'});
    // Delete the unsupported prevalence clause, not its neighboring
    // evidence/observation. A single unsupported sentence needs a concise
    // source limitation rather than disappearing into an empty response.
    return '';
   }
   const status:AquaV2AtomicClaimStatus=!content.trim()||/^[，,；;。！？\n（）()]+$/u.test(content)
    ?'non_claim':conditional.test(content)?'conditional_unverified':'uncited_needs_review';
   atoms.push({text:part,status,sourceIds:[],scope:'no_direct_claim_source',treatment:'preserved'});
   return part;
  }).join('').replace(/[，,；;]+(?=[。！？])/gu,'').replace(/[，,；;]+$/u,'。');
 }).join('').replace(/\n{3,}/gu,'\n\n').trim();
 return {text:safe||(unsupportedFrequencyCount?'目前尚未找到直接资料支持这一发生频率。':''),
  atoms,unsupportedFrequencyCount,productScientificallyApproved:false};};
