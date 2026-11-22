/**
 * M0 G3: independent cause-to-original-excerpt admission and rerank.
 * This module does NOT infer bilingual semantic entailment from shared words.
 * A source record must explicitly map its original causal relation to one
 * bounded Chinese statement. Exact quote hash and cause/effect spans are
 * rechecked at runtime; anything else is review_needed, not "supported".
 * Even admitted source passages are NOT expert scientific signoff or permission
 * to perform physical actions in the aquarium.
 */
import {createHash} from 'node:crypto';
import type {GeneralPublicFact} from './aqua-rag-m0-checked-general-facts';
import {resolveRemainingLimitedAtom} from './aqua-rag-m0-remaining-23-atomic-audit';
import {reviewedProfessionalIssueFacts} from '../src/data/reviewedProfessionalIssueFacts';

export type AquaCauseProof=Readonly<{
 /** Atomic semantic class of the original relation, not model intent. */
 semanticRelation:'causal'|'temporal_pattern'|'indicative_sign';
 factId:string;
 originalExcerptSha256:string;
 sourceId:string;
 sourceUrl:string;
 publisher:string;
 originalHtmlSha256:string;
 originalCause:string;
 originalRelation:string;
 originalEffect:string;
 boundedStatementZh:string;
 applicableObservationIds:readonly string[];
}>;
const sha256=(s:string)=>createHash('sha256').update(s,'utf8').digest('hex');
/** Scoped claim maps, NOT per-question or per-species answers. */
const PROOF_ENTRIES:ReadonlyArray<Omit<AquaCauseProof,'originalExcerptSha256'>&{quote:string}>=[
 // Only separately independently-reviewed, source-SHA verified causal atoms.
 // This does not grant a diagnosis, physical partition, or stocking action.
 ...reviewedProfessionalIssueFacts.flatMap(f=>
  'relationKind' in f&&f.relationKind==='causal'
  ?[{
   factId:f.id,semanticRelation:'causal' as const,
   sourceId:f.sourceId,sourceUrl:f.sourceUrl,publisher:f.publisher,
   originalHtmlSha256:f.originalHtmlSha256,
   quote:f.originalQuote,
   originalCause:'fish are crowded',
   originalRelation:'more likely to quarrel',
   originalEffect:'quarrel with tank mates',
   boundedStatementZh:f.contentZh,
   applicableObservationIds:[],
  }]:[]),
 {
  factId:'public:aqueon:fish-day-night-rest-cause',
  semanticRelation:'temporal_pattern',
  sourceId:'public:aqueon:fish-sleeping-habits',
  sourceUrl:'https://www.aqueon.com/articles/fish-sleeping-habits',
  publisher:'Aqueon',
  originalHtmlSha256:'be7507bcd6855118daed00d1661b11da83126122f9694b0ffa18ee06e000b2a7',
  quote:'Most aquarium fish are diurnal, meaning they move about during the day and rest at night.',
  originalCause:'aquarium fish are diurnal',
  originalRelation:'move about during the day and rest at night',
  originalEffect:'rest at night',
  // One original quoted proposition only. Shelter/resting-at-driftwood is
  // separately sourced by fish-rest-shelter-visible and MUST NOT be joined
  // into this diurnal activity fact's independently reviewed scope.
  boundedStatementZh:'Aqueon 原文指出许多水族鱼白天活动、夜间休息；这一一般规律不能证明本缸的鱼已在睡觉。',
  applicableObservationIds:['public:aqueon:fish-rest-shelter-visible'],
 },

 {
  factId:'public:aquariumcoop:filter-efficiency-debris',
  semanticRelation:'causal',
  sourceId:'public:aquariumcoop:filter-care',
  sourceUrl:'https://www.aquariumcoop.com/blogs/aquarium/how-to-clean-aquarium-filter',
  publisher:'Aquarium Co-Op',
  originalHtmlSha256:'3fa69b1e08508880fd2c76cd01e0e25620119c12f248703448fc9d36eefa5001',
  quote:'Aquarium filters collect debris much like a vacuum, and eventually they must be emptied out or else they no longer work as efficiently.',
  originalCause:'filters collect debris',
  originalRelation:'or else',
  originalEffect:'no longer work as efficiently',
  boundedStatementZh:'公开资料指出过滤器长期积累杂质可能降低工作效率。',
  applicableObservationIds:['public:aquariumcoop:filter-flow-observation','public:aquariumcoop:filter-flow-and-cloudiness'],
 },
 {
  factId:'public:jbl:airpump-external-vibration-cause',
  semanticRelation:'causal',
  sourceId:'public:jbl:airpump-installation-noise',
  sourceUrl:'https://www.jbl.de/en/areas/section/59/installation-technical-items?country=dz',
  publisher:'JBL',
  originalHtmlSha256:'8e8b9fe8c2be408a98d2d9ff694e8d5729764bbfd0550f3ed5ba396c7ca5ac1d',
  quote:'their vibrations cause them to move around a bit and then bang against the cabinet or other objects.',
  originalCause:'their vibrations',
  originalRelation:'cause them to move around a bit and then bang against',
  originalEffect:'the cabinet or other objects',
  boundedStatementZh:'JBL 原文指出隔膜式气泵振动可能使泵体移动并碰到柜体或其他物体而产生噪声；前提是设备类型适用且确有接触，本缸尚未确认。',
  applicableObservationIds:['public:jbl:airpump-noise-observation'],
 },
 {
  factId:'public:buceplant:newplant-translucent-melting-cause',
  semanticRelation:'indicative_sign',
  sourceId:'public:buceplant:aquatic-plant-nutrient-symptoms',
  sourceUrl:'https://buceplant.com/a/amp-1/blogs/aquascaping-guides-and-tips/nutrient-deficiencies-different-symptoms-in-aquatic-plants',
  publisher:'Buce Plant',
  originalHtmlSha256:'9a33f97f098f1aa061fbe8b36691140f1312ec045c0cafb49cc246d47aaf518c',
  quote:'If you notice yellow or translucent leaves on a new addition plant in your aquarium, this is most likely a sign of melting, not nitrogen deficiency.',
  originalCause:'yellow or translucent leaves on a new addition plant',
  originalRelation:'most likely a sign of',
  originalEffect:'melting',
  boundedStatementZh:'公开水草养护资料指出：新入缸后出现黄色或半透明叶片时，“融叶”是需要考虑的一种可能情况；不能据此确定这株水草的实际原因。',
  applicableObservationIds:['public:buceplant:newplant-translucent-visible'],
 },
 {
  factId:'public:oata:newfish-transport-light-stress',
  semanticRelation:'causal',
  sourceId:'public:oata:newfish-basic-health',
  sourceUrl:'https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-set-up-and-look-after-a-freshwater-tank-aquarium/',
  publisher:'Ornamental Aquatic Trade Association',
  originalHtmlSha256:'7ed50b2f1902950917f471ab524ddf9b7bb7fe3c65a1d2a762fb70fda0315344',
  quote:'fish are easily stressed by bright lights, extreme temperatures, noise and movement',
  originalCause:'bright lights, extreme temperatures, noise and movement',
  originalRelation:'stressed by',
  originalEffect:'fish are easily stressed',
  boundedStatementZh:'公开资料指出强光、极端温度、噪音和搬动可能使鱼产生应激。',
  applicableObservationIds:['public:oata:newfish-mild-hiding','public:oata:newfish-respiratory-bottom-alert'],
 },
 {
  factId:'public:aqueon:shrimp-fish-predation-vulnerability',
  semanticRelation:'causal',
  sourceId:'public:aqueon:freshwater-shrimp-care',
  sourceUrl:'https://www.aqueon.com/resources/care-guides/shrimp-freshwater',
  publisher:'Aqueon',
  originalHtmlSha256:'03da9fa62e7c970753838fa94a9466090b6791d94a2c6f46ac61e79445ecefcb',
  quote:'they are vulnerable to predation by larger fish',
  originalCause:'larger fish',
  originalRelation:'predation by',
  originalEffect:'vulnerable to predation',
  boundedStatementZh:'公开资料说明淡水虾可能受到体型较大鱼类的捕食。',
  applicableObservationIds:['public:aqueon:shrimp-fish-predation-vulnerability'],
 },
];
export const AQUA_CAUSAL_QUOTE_PROOFS:readonly AquaCauseProof[]=PROOF_ENTRIES.map(
 ({quote,...entry})=>({...entry,originalExcerptSha256:sha256(quote)}));

/** Original excerpt that describes an OBSERVABLE sign, not an approved
 * cause. The bound Chinese sentence must not add a scientific mechanism. */
const SHRIMP_MOLT_VISIBLE_PROOF={
 factId:'public:pfk:shrimp-hiding-after-molt',
 sourceId:'public:pfk:freshwater-shrimp-molting',
 sourceUrl:'https://www.practicalfishkeeping.co.uk/features/frequently-asked-questions-on-freshwater-shrimps/',
 publisher:'Practical Fishkeeping',
 originalHtmlSha256:'dc619734f6094c267e3930ee4fa3ec78544a5d8219d728a3918aa9b9413157d1',
 quote:'the soft shrimp will usually hide for a short while after',
 originalObservation:'soft shrimp will usually hide',
 boundedStatementZh:'淡水虾脱壳后身体暂时较柔软，有时会短时躲藏；单凭躲藏不能确定本缸是否安全。',
} as const;
const VISIBLE_QUOTE_PROOFS=[SHRIMP_MOLT_VISIBLE_PROOF,{
 factId:'public:aquariumcoop:new-plant-translucency',
 sourceId:'public:aquariumcoop:plant-transition',
 sourceUrl:'https://www.aquariumcoop.com/blogs/aquarium/plant-nutrient-deficiencies',
 publisher:'Aquarium Co-Op',
 originalHtmlSha256:'db786844dc695ed45eef644f61b532196a82a1090a62ac5e25fbbaa5ce2bc58e',
 quote:'yellow or translucent leaves on a brand-new plant',
 originalObservation:'yellow or translucent leaves',
 boundedStatementZh:'公开资料提到新入缸水草可能出现发黄或半透明叶片；这一现象本身不能确定具体原因。',
}] as const;
/**
 * Strict, independently registered source proposition.
 * This is verified KNOWLEDGE metadata, never a ready-to-publish answer.
 * The source ID alone or a second model's "supported" verdict cannot create
 * missing subject, condition, observation, or causal authority.
 */
export type AquaRegisteredAtomicProof=Readonly<{
 factId:string;sourceId:string;originalExcerptSha256:string;
 originalHtmlSha256:string;
 relationKind:'causal'|'temporal_pattern'|'indicative_sign'|'observation_only';
 originalSubjectOrCause:string;originalRelation:string;
 originalConsequence:string|null;applicableObservationIds:readonly string[];
 individualConclusionAuthorized:false;physicalActionPermission:false;
}>;
export type AquaAtomicEvidenceIdentity=Readonly<{
 id:string;sourceId:string;sourceUrl:string;publisher:string;
 originalHtmlSha256?:string;
 quote:string;boundedZh:string;facet:'cause'|'observable';
 sourceRelationApproved:boolean;
}>;
/** Exact original-quote, published identity, HTML SHA, independently checked
 * fact scope, and source relation all have to match the SAME registry atom.
 * Missing or ambiguous records are NOT evidence of semantic entailment. */
export function resolveAquaRegisteredAtomicProof(
 e:AquaAtomicEvidenceIdentity
):AquaRegisteredAtomicProof|null{
 const cause=AQUA_CAUSAL_QUOTE_PROOFS.find(p=>p.factId===e.id);
 if(cause){
  // Registry names inherited a broad 'cause' category, but source
  // semantics own their actual evidence strength: temporal patterns and
  // indicative signs MUST enter the dynamic writer as observations.
  const typedPermission=cause.semanticRelation==='causal'
   ?e.facet==='cause'&&e.sourceRelationApproved
   :e.facet==='observable'&&!e.sourceRelationApproved;
  const factQuoteValid=typedPermission
   &&e.sourceId===cause.sourceId&&e.sourceUrl===cause.sourceUrl
   &&e.publisher===cause.publisher&&e.originalHtmlSha256===cause.originalHtmlSha256
   &&sha256(e.quote)===cause.originalExcerptSha256
   &&e.boundedZh===cause.boundedStatementZh
   &&[cause.originalCause,cause.originalRelation,cause.originalEffect]
     .every(part=>e.quote.includes(part));
  if(!factQuoteValid)return null;
  return{factId:cause.factId,sourceId:cause.sourceId,
   originalExcerptSha256:cause.originalExcerptSha256,
   originalHtmlSha256:cause.originalHtmlSha256,
   relationKind:cause.semanticRelation,
   originalSubjectOrCause:cause.originalCause,
   originalRelation:cause.originalRelation,
   originalConsequence:cause.originalEffect,
   applicableObservationIds:cause.applicableObservationIds,
   individualConclusionAuthorized:false,physicalActionPermission:false};
 }
 const visible=VISIBLE_QUOTE_PROOFS.find(p=>p.factId===e.id);
 if(!visible){
  // Only a separately verified, narrow fact atom may leave HOLD.
  // A model's 'supported' output does not create new source authority.
  const limited=resolveRemainingLimitedAtom(e);
  return limited?{
   factId:limited.factId,sourceId:limited.sourceId,
   originalExcerptSha256:limited.originalExcerptSha256,
   originalHtmlSha256:limited.originalHtmlSha256,
   relationKind:limited.relation,
   originalSubjectOrCause:limited.subject,
   originalRelation:limited.originalExcerpt,
   originalConsequence:null,applicableObservationIds:[],
   individualConclusionAuthorized:false,physicalActionPermission:false,
  }:null;
 }
 if(e.facet!=='observable'||e.sourceRelationApproved
  ||e.sourceId!==visible.sourceId||e.sourceUrl!==visible.sourceUrl
  ||e.publisher!==visible.publisher
  ||e.originalHtmlSha256!==visible.originalHtmlSha256
  ||sha256(e.quote)!==sha256(visible.quote)
  ||e.boundedZh!==visible.boundedStatementZh
  ||!e.quote.includes(visible.originalObservation))return null;
 return{factId:visible.factId,sourceId:visible.sourceId,
  originalExcerptSha256:sha256(visible.quote),
  originalHtmlSha256:visible.originalHtmlSha256,
  relationKind:'observation_only',
  originalSubjectOrCause:visible.originalObservation,
  originalRelation:visible.originalObservation,
  originalConsequence:null,applicableObservationIds:[],
  individualConclusionAuthorized:false,physicalActionPermission:false};
}

export function mapAquaSourceBoundVisibleStatements(facts:readonly GeneralPublicFact[]){
 const result=new Map<string,string>();
 for(const f of facts){
  const proof=VISIBLE_QUOTE_PROOFS.find(p=>p.factId===f.id);
  if(proof&&f.quote.includes(proof.originalObservation)
   &&sha256(f.quote)===sha256(proof.quote)
   &&f.originalHtmlSha256===proof.originalHtmlSha256
   &&f.sourceId===proof.sourceId
   &&f.sourceUrl===proof.sourceUrl
   &&f.publisher===proof.publisher
   &&!f.actionPermission&&!f.expertSigned)
   result.set(f.id,proof.boundedStatementZh);
 }
 return result;
}
export type AquaSourceCauseDecision=Readonly<{
 id:string; sourceId:string;
 status:'quote_relation_mapped_pending_expert_review'|'review_needed'|'scope_mismatch';
 reason:string;
 score:number;
 boundedStatementZh:string|null;
 /** A citation to this source can substantiate only the bounded statement. */
 expertSigned:false;physicalActionPermission:false;
}>;

const meaningful=(s:string)=>s.trim().length>=2;
const evidenceRank=(question:string,f:GeneralPublicFact)=>{
 const q=question.normalize('NFKC');
 const seen=new Set<string>();
 let matched=0;
 for(const term of f.observedTerms){
  if(!meaningful(term)||seen.has(term)||/^(?:鱼体|鱼身|体表|水体|水草|鱼缸|叶片|鱼鳍|水中|水里|鱼类)$/u.test(term))continue;
  seen.add(term);
  if(q.includes(term))matched++;
 }
 return Math.min(12,matched*4);
};
export function rankAquaSourceCauseCandidates(
 question:string,facts:readonly GeneralPublicFact[],
 confirmedUserObservations:readonly string[]=[],
):AquaSourceCauseDecision[]{
 const observed=[question,...confirmedUserObservations].join(' ');
 const byId=new Map(facts.map(f=>[f.id,f]));
  return facts.filter(f=>f.factFacet==='general_contributing_factor'
   ||AQUA_CAUSAL_QUOTE_PROOFS.some(p=>p.factId===f.id)).map(f=>{
  let status:AquaSourceCauseDecision['status']='review_needed';
  let reason='original_quote_does_not_prove_bounded_causal_relation';
  let boundedStatementZh:string|null=null;
  const proof=AQUA_CAUSAL_QUOTE_PROOFS.find(p=>p.factId===f.id);
  const validRegistry=Boolean(proof
   &&f.sourceId===proof.sourceId
   &&f.sourceUrl===proof.sourceUrl
   &&f.publisher===proof.publisher
   &&f.originalHtmlSha256===proof.originalHtmlSha256
   &&/^[a-f0-9]{64}$/u.test(f.originalHtmlSha256)
   &&f.quote.length>=25);
  if(!validRegistry)reason='original_quote_provenance_invalid';
  else if(!proof)reason='no_independent_quote_to_cause_mapping';
  else if(sha256(f.quote)!==proof.originalExcerptSha256
   ||!proof.boundedStatementZh.trim()
   ||!proof.originalCause||!proof.originalEffect||!proof.originalRelation
   ||![proof.originalCause,proof.originalRelation,proof.originalEffect]
     .every(phrase=>f.quote.includes(phrase))
    ||proof.applicableObservationIds.some(id=>id!==f.id&&!f.conditionalScopeIds?.includes(id))){
   reason='quote_hash_relation_or_applicability_mismatch';
  }else{
   const possibleScopes=proof.applicableObservationIds.filter(id=>byId.has(id));
   const explicitObserved=possibleScopes.some(id=>{
    const observation=byId.get(id)!;
    const signal=observation.observedTerms.filter(term=>meaningful(term)
     &&!['鱼体','鱼身','体表','鱼缸','水草','叶片','水体','鱼类','鱼鳍'].includes(term));
     const literalMatches=signal.filter(term=>observed.includes(term)).length;
     const grams=(text:string)=>[...new Set([...text.matchAll(/[\p{Script=Han}]{2,}/gu)]
      .flatMap(m=>[...m[0]].slice(0,-1).map((c,i)=>c+m[0][i+1])))];
     const sourceGrams=grams(observation.observationWhen??'');
     const qGrams=new Set(grams(observed));
     const distinctive=sourceGrams.filter(g=>qGrams.has(g)
      &&!['水草','鱼缸','水里','叶片','里面','鱼体','水体','发生','出现'].includes(g)).length;
     return literalMatches>=2||distinctive>=2;
   });
   if(!possibleScopes.length){
    status='scope_mismatch';reason='no_observable_context_from_same_source';
   }else if(!explicitObserved){
    // We may name this as a CONDITIONAL direction, never assert it explains
    // the user's current symptoms. Do not treat a proposed condition as real.
    status='scope_mismatch';reason='observation_not_confirmed_by_user';
   }else{
    status='quote_relation_mapped_pending_expert_review';
    reason='original_causal_spans_and_user_observable_scope_matched';
    boundedStatementZh=proof.boundedStatementZh;
   }
  }
  const score=evidenceRank(question,f)
   +(status==='quote_relation_mapped_pending_expert_review'?100:0)
   +(status==='scope_mismatch'?5:0);
  return{id:f.id,sourceId:f.sourceId,status,reason,score,
   boundedStatementZh,expertSigned:false as const,physicalActionPermission:false as const};
 }).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
}
export const mapAquaApprovedCausalStatements=(
 question:string,facts:readonly GeneralPublicFact[],
 confirmedUserObservations:readonly string[]=[],
)=>new Map(rankAquaSourceCauseCandidates(question,facts,confirmedUserObservations)
 .filter(x=>x.status==='quote_relation_mapped_pending_expert_review'
  &&x.boundedStatementZh)
 .map(x=>[x.id,x.boundedStatementZh!]));
