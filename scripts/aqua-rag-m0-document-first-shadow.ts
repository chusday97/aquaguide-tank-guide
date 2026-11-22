/**
 * Generic G3 document-first proof-of-concept. No AQUA keyword/FAQ tables:
 * a caller supplies source documents with an independent fetch-manifest
 * identity, a cross-language ranker, a writer and a separate NLI reviewer.
 *
 * IMPORTANT: this module does NOT automatically certify scientific claims.
 * Real publisher snapshot authentication must precede ingestion; an LLM's
 * source relevance or NLI verdict is never authority for physical actions.
 * Until independent NLI accuracy on holdouts is demonstrated, this is a
 * local shadow pipeline, not the default Aqua answer path.
 */
import {createHash} from 'node:crypto';
import {admitAquaSourceBoundReadOnlyCheck} from './aqua-rag-m0-dynamic-grounded-writer';
import {admitAquaG3DiscriminatingCheck,deriveAquaG3UserReportedTimelineCheck,deriveAquaG3ReviewedOutcomeContrast,aquaG3AsksAlternativeContrast,extractAquaG3ComparedSides,type AquaG3ReviewedOutcomeContrast} from './aqua-rag-m0-discriminating-next-check';
import {assessAquaG3FirstAnswerTask} from './aqua-rag-m0-first-answer-task-evidence';
import {findUnauthorizedOpenTaskActions} from './aqua-rag-m0-open-task-authority';
import {extractQuestionObligations} from './aqua-rag-m0-universal-answer-quality';

const sha256=(s:string)=>createHash('sha256').update(s).digest('hex');
const clean=(s:string)=>s.normalize('NFKC').replace(/\s+/gu,' ').trim();
const validHash=(s:string)=>/^[a-f0-9]{64}$/u.test(s);
const isHttps=(s:string)=>{try{return new URL(s).protocol==='https:';}catch{return false;}};
const isVerifiedCcByRepresentation=(sourceUrl:string,representationUrl:string)=>{
 try{
  const source=new URL(sourceUrl),representation=new URL(representationUrl);
  return source.protocol==='https:'&&source.hostname==='pmc.ncbi.nlm.nih.gov'
   &&representation.protocol==='https:'
   &&['www.ebi.ac.uk','eutils.ncbi.nlm.nih.gov'].includes(representation.hostname);
 }catch{return false;}
};

export type AquaOriginalDocument=Readonly<{
 id:string;publisher:string;url:string;
 /** Exact text from a verified publisher representation or audited excerpt. */
 rawText:string;
 /** Digest of this exact ingested text/window; the fetch manifest owns it. */
 textSha256:string;
 /** Optional parent-window lineage, permitted only for verified CC-BY-4.0 XML. */
 sourceContentSha256?:string;
 sourceRepresentationUrl?:string;
 contextLicense?:'CC-BY-4.0';
 contextWindowStart?:number;
 contextWindowEnd?:number;
}>;
export type AquaVerifiedSnapshot=Readonly<{
 documentId:string;url:string;textSha256:string;
 /** Independent verified full-page fetch OR previously audited short excerpt. */
 verification:'independent_publisher_fetch'|'audited_original_excerpt';
 /** Must match the document's explicit CC-BY-4.0 context lineage exactly. */
 sourceContentSha256?:string;
 sourceRepresentationUrl?:string;
 contextLicense?:'CC-BY-4.0';
 contextWindowStart?:number;
 contextWindowEnd?:number;
}>;
export type AquaOriginalPassage=Readonly<{
 id:string;documentId:string;publisher:string;url:string;
 /** Exact child passage used for candidate identity and short citation. */
 text:string;textSha256:string;offset:number;
 /** Contiguous parent window; defaults to text for excerpt-only sources. */
 contextText?:string;
 contextPermission?:'excerpt_only'|'cc_by_4_0_fulltext_window';
 sourceContentSha256?:string;
 sourceRepresentationUrl?:string;
 contextWindowStart?:number;contextWindowEnd?:number;
 sourceTextOffset?:number;
 /** Literal original passage; a hit grants no scientific/action authority. */
 provenance:'publisher_snapshot_verified'|'audited_original_excerpt';
}>;
const passageContext=(passage:AquaOriginalPassage)=>passage.contextText??passage.text;
export type AquaDocumentRanker=(args:{
 question:string;historyUser:readonly string[];
 candidates:readonly AquaOriginalPassage[];
 excludeIds:readonly string[];
 /** Retrieval failure context, not scientific evidence or an answer key. */
 gapContext?:Readonly<{
  missing:'cause'|'distinction'|'other';
  acceptedFacts:readonly {kind:AquaDocumentClaim['kind'];text:string}[];
  rejectedReasons:readonly string[];
 }>;
})=>Promise<readonly string[]>;
export type AquaDocumentClaim=Readonly<{
 id:string;text:string;passageId:string;
 kind:'observation'|'cause'|'condition';
}>;
export type AquaDocumentArticlePlan=Readonly<{
 /** Model-supplied reading order contains CLAIM IDs, never free prose. */
 leadClaimIds:readonly string[];
 distinctionClaimIds:readonly string[];
}>;
export type AquaDocumentDraft=Readonly<{
 claims:readonly AquaDocumentClaim[];nextCheck?:string;
 /** Alternatives emitted within this SAME first Writer call. */
 nextCheckChoices?:readonly string[];
 articlePlan?:AquaDocumentArticlePlan;
}>;export type AquaDocumentWriter=(args:{
 question:string;historyUser:readonly string[];
 passages:readonly AquaOriginalPassage[];
 previouslyApproved:readonly AquaDocumentClaim[];
 rejectedReasons:readonly string[];
})=>Promise<AquaDocumentDraft>;
export type AquaDocumentDecision=Readonly<{
 id:string;status:'supported'|'contradicted'|'insufficient';
 passageId:string;originalSpan:string;
 /** NLI has its own contextual judgment; the program verifies provenance. */
 verifiedRelation:'observation'|'cause'|'condition'|'none';
 /** Each semantic axis is explicit in real G3 canary; absent=not proved. */
 supportAxes?:Readonly<{subject:boolean;condition:boolean;relation:boolean;conclusion:boolean}>;
 /** Independent semantic relevance to the user question; absent keeps legacy lexical gate. */
  questionRelevance?:boolean;
  /** Task-level coverage is distinct from source factual correctness. */
  taskEffectProof?:Readonly<{
   relation:'direct'|'specific_function'|'generic_background'|'unrelated';
   questionFocusQuote:string;
   originalEffectQuote:string;
  }>;
  reason:string;
  /** Exact USER-named alternative matched to this already verified fact.
   * Optional reviewer output; no effect/operation authority. */
  alternativeCoverage?:Readonly<{
   userAlternativeQuote:string;originalConditionQuote:string;
   sourceSupportsAlternative:boolean;
  }>;
}>;
export type AquaDocumentReviewer=(args:{
 question:string;historyUser:readonly string[];
 claims:readonly AquaDocumentClaim[];
 passages:readonly AquaOriginalPassage[];
})=>Promise<readonly AquaDocumentDecision[]>;
export type AquaDocumentLoopResult=Readonly<{
 status:'complete'|'partial'|'no_verified_passages';
 /** Exact current user task; text is NOT source evidence. Used only to
  * avoid hiding source-approved observable details that add information. */
 userQuestion?:string;
 answer:string;
 claims:readonly AquaDocumentClaim[];
 rejected:readonly {claimId:string;reason:string}[];
 sourcePassages:readonly AquaOriginalPassage[];
  readOnlyCheck:string|null;
  readOnlyOutcomeContrast?:AquaG3ReviewedOutcomeContrast|null;
  epistemicBoundary:string|null;
  articlePlan?:AquaDocumentArticlePlan;
  retrievalAttempts:number;generationAttempts:number;
  /** Exists only for the opt-in specific-effect task-quality gate. */
  specificCauseIds?:readonly string[];
  /** Source-NLI approved, subject relevant, but NOT proven to explain USER effect. */
  relatedGeneralCauseIds?:readonly string[];
  /** Independent USER-side coverage only, not diagnosis authority. */
  alternativeSideAuditEnabled?:boolean;
  reviewedBothAlternatives?:boolean;
  reviewedAlternativeClaimIds?:readonly string[];
  taskQuality?:ReturnType<typeof assessAquaG3FirstAnswerTask>;
  /** Missing knowledge is NOT a rejected scientific claim. */
  sourceGapReason?:'exhausted_selected_source_no_discriminator'|'reviewed_distinction_no_safe_next_check'|null;
  completeForQuestion:boolean; citationPermission:'publisher_excerpt_model_NLI_pilot_not_expert_authority';
}>;

/** Verify an independent semantic explanation supplied TWO literal anchors:
 * a specific user-described effect and an exact original-source effect.
 * This does not establish NLI truth on its own; reviewer accuracy still
 * requires adversarial blind tests. Background science remains background. */
export const verifyAquaSpecificEffectProof=(
 decision:AquaDocumentDecision,passage:AquaOriginalPassage,
 question:string,historyUser:readonly string[],claimText?:string,
)=>{
 const proof=decision.taskEffectProof;
 if(!proof||(proof.relation!=='direct'
   &&proof.relation!=='specific_function')
   ||decision.questionRelevance!==true)return false;
 const userQuote=proof.questionFocusQuote.trim();
 const sourceQuote=proof.originalEffectQuote.trim();
 if((userQuote.match(/[\p{Script=Han}]/gu)?.length??0)<4
   ||sourceQuote.length<8)return false;
 if(![question,...historyUser.slice(-1)].some(x=>x.includes(userQuote)))
  return false;
 // A model may incorrectly select a separate unchanged/negative USER
 // observation as its target while quoting a positive source effect.
 // A lexical overlap like "明显变" cannot establish the same polarity.
 // Conservative fail-closed: when the USER quote explicitly negates a
 // result but the source effect quote does not, this is NOT direct proof.
 // This is a generic logical polarity check, not a device/biology rule.
 if(/(?:没有|没|未|无|不再|并未|不曾)/u.test(userQuote)
  &&!/\b(?:not|no|never|without|unchanged|same|stable|remain(?:s|ed)?|lack(?:s|ed)?|fail(?:s|ed|ure)?|stop(?:s|ped)?|less)\b/iu.test(sourceQuote))
  return false;
 if(!decision.originalSpan.includes(sourceQuote)
   ||!passageContext(passage).includes(sourceQuote))return false;
 // The reviewer can misclassify a TRUE publisher background fact as a
 // DIRECT explanation of a completely different user effect. A direct
 // one-source completion exception is permitted only when the approved
 // Chinese claim itself names a concrete fragment of the USER focus.
 // This is a conservative relevance floor, not a translation/NLI verdict.
 // Paraphrases lacking literal anchors can still use the normal
 // specific_function + independent differentiator route.
 if(proof.relation==='direct'){
  // A full USER question often names both a source-backed CONDITION and
  // a distinct OBSERVED EFFECT. Overlap on the condition/object alone
  // cannot prove the separate effect: e.g. debris/efficiency is not a
  // publisher statement that outlet flow dropped. This is a generic
  // extra relevance floor, not a semantic substitution for four-axis NLI.
  const clauses=userQuote.split(/[，,。；;？！?!]/u)
   .map(s=>s.trim().replace(/(?:有什么可能解释|可能是什么原因|是什么原因|为什么|怎么回事|如何判断).*$/u,'').trim())
   .filter(s=>s.length>=2);
  // A trailing NORMAL/UNCHANGED background observation is not the
  // abnormal effect the user wants explained. Do not let it replace the
  // most recent actual problem clause as the direct-effect target.
  // Still require independent source semantic review and literal evidence.
  const abnormalClauses=clauses.filter(s=>
   !/(?:正常|没有(?:明显)?变化|无(?:明显)?异常|未见.{0,6}异常|保持不变)/u.test(s));
  const scoped=abnormalClauses.length?abnormalClauses:clauses;
  if(scoped.length>=2){
   const grams=(s:string)=>new Set((s.match(/[\u3400-\u9fff]{2,}/gu)??[])
    .flatMap(t=>Array.from({length:t.length-1},(_,i)=>t.slice(i,i+2))));
   const earlier=grams(scoped.slice(0,-1).join(''));
   const effect=grams(scoped.at(-1)??'');
   const claim=grams(claimText??'');
   const outcomeOnly=[...effect].filter(g=>!earlier.has(g));
   if(outcomeOnly.length>0&&!outcomeOnly.some(g=>claim.has(g)))return false;
  }
  const han=(s:string)=>s.replace(/[^\u3400-\u9fff]/gu,'');
  const focus=han(userQuote),claim=han(claimText??'');
  if(focus.length<3||claim.length<3)return false;
  let hasTargetAnchor=false;
  for(let i=0;i<=focus.length-3;i++)
   if(claim.includes(focus.slice(i,i+3)))hasTargetAnchor=true;
  // A true causal effect may be paraphrased with no identical 3-char span:
  // USER "碰到柜壁" vs reviewed claim "撞击柜壁". Require TWO distinct
  // non-generic Chinese bigram anchors, in addition to the exact USER and
  // English source quotes + independent four-axis/direct-effect review.
  // This repairs relevance only; it never grants publisher or action rights.
  if(!hasTargetAnchor){
   const generic=new Set(['鱼缸','水族','观赏','情况','问题','原因',
    '可以','可能','还是','是否','观察','发生','已经','因为',
    '来源','描述','解释','应该','觉得','什么','如何','怎么',
    '产生','导致','变化','影响','现在','需要','这次']);
   const grams=(s:string)=>new Set((s.match(/[\u3400-\u9fff]{2,}/gu)??[])
    .flatMap(t=>Array.from({length:t.length-1},(_,i)=>t.slice(i,i+2))));
   const user=grams(userQuote),answer=grams(claimText??'');
   const nonGeneric=[...user].filter(t=>answer.has(t)&&!generic.has(t));
   if(nonGeneric.length<2)return false;
  } }
 return true;
};

/** Sentence-aware, deterministic excerpts; offsets must be exact. */export function indexAquaOriginalDocuments(
 docs:readonly AquaOriginalDocument[],
 verifiedSnapshots:readonly AquaVerifiedSnapshot[],
):AquaOriginalPassage[]{
 const trust=new Map(verifiedSnapshots
  .filter(x=>(x.verification==='independent_publisher_fetch'
   ||x.verification==='audited_original_excerpt')
   &&validHash(x.textSha256))
  .map(x=>[x.documentId,x]));
 const passages:AquaOriginalPassage[]=[];
 const seen=new Set<string>();
 for(const doc of docs){
  const approved=trust.get(doc.id);
  if(!approved||approved.url!==doc.url||approved.textSha256!==doc.textSha256
   ||!isHttps(doc.url)||!validHash(doc.textSha256)
   ||sha256(doc.rawText)!==doc.textSha256||!doc.publisher.trim()
   ||seen.has(doc.id))continue;
  const hasContextMetadata=Boolean(doc.contextLicense||doc.sourceContentSha256
   ||doc.sourceRepresentationUrl||doc.contextWindowStart!==undefined
   ||doc.contextWindowEnd!==undefined||approved.contextLicense
   ||approved.sourceContentSha256||approved.sourceRepresentationUrl
   ||approved.contextWindowStart!==undefined||approved.contextWindowEnd!==undefined);
  const contextVerified=doc.contextLicense==='CC-BY-4.0'
   &&approved.contextLicense==='CC-BY-4.0'
   &&validHash(doc.sourceContentSha256??'')
   &&doc.sourceContentSha256===approved.sourceContentSha256
   &&doc.sourceRepresentationUrl===approved.sourceRepresentationUrl
   &&isVerifiedCcByRepresentation(doc.url,doc.sourceRepresentationUrl??'')
   &&Number.isSafeInteger(doc.contextWindowStart)
   &&doc.contextWindowStart===approved.contextWindowStart
   &&Number.isSafeInteger(doc.contextWindowEnd)
   &&doc.contextWindowEnd===approved.contextWindowEnd
   &&(doc.contextWindowEnd??0)-(doc.contextWindowStart??0)===doc.rawText.length;
  // A partially copied or mismatched licence/hash/window manifest cannot
  // silently downgrade to a quote-only source or inherit full context.
  if(hasContextMetadata&&!contextVerified)continue;
  seen.add(doc.id);
  // Keep source paragraphs intact up to 1,200 chars. Longer paragraphs
  // split at sentence boundaries; never synthesize or rewrite source text.
  const paragraphs=[...doc.rawText.matchAll(/[^\r\n]+(?:\r?\n[^\r\n]+)*/gu)]
   .flatMap(m=>m[0].split(/\n\s*\n/gu));
  let from=0;
  for(const part of paragraphs){
   const text=part.trim();
   if(text.length<24){from+=part.length;continue;}
   const segments=text.length<=1200?[text]:
    text.match(/[^.!?。！？]{1,380}(?:[.!?。！？]|$)/gu)??[text];
   for(const segment of segments){
    const quote=segment.trim();if(quote.length<24)continue;
    const offset=doc.rawText.indexOf(quote,from);
    if(offset<0)continue;
    passages.push({
     id:doc.id+'#'+offset,documentId:doc.id,publisher:doc.publisher,
     url:doc.url,text:quote,textSha256:doc.textSha256,offset,
     contextText:contextVerified?doc.rawText:quote,
     contextPermission:contextVerified?'cc_by_4_0_fulltext_window':'excerpt_only',
     ...(contextVerified?{
      sourceContentSha256:doc.sourceContentSha256,
      sourceRepresentationUrl:doc.sourceRepresentationUrl,
      contextWindowStart:doc.contextWindowStart,
      contextWindowEnd:doc.contextWindowEnd,
      sourceTextOffset:(doc.contextWindowStart??0)+offset
     }:{}),
     provenance:approved.verification==='audited_original_excerpt'
      ?'audited_original_excerpt':'publisher_snapshot_verified',
    });
    from=offset+quote.length;
   }
  }
 }
 return passages;
}

const noPhysicalInstructions=(text:string,originalSpan:string,
 kind:AquaDocumentClaim['kind'])=>{
 // Expert/drug/electrical/stocking rights are NEVER granted by a quote.
 if(/(?:给药|药量|下药|盐浴|剂量|用药|投药|添加鱼|可以混养|适合混养|确诊|已确诊|肯定健康|保证安全|带电|拆机|拆泵|断电维修)/u.test(text))
  return false;
 const commands=findUnauthorizedOpenTaskActions(text);
 if(!commands.length)return true;
 // Some source-supported descriptions name a care ACTION as a causal
 // factor ('insufficient water renewal can cause algae'). A noun mention
 // is not an imperative to carry out the action. This exemption is only
 // for a literal ORIGINAL causal span and a descriptive general claim,
 // and never for a recommendation, dose, individual instruction or action.
 if(kind!=='cause'||!sourceClearlyCausal(originalSpan,text)
  ||/(?:请|必须|应当|应该|建议|需要|可先|可以|最好|立即|马上|优先|尝试|务必|立刻|直接|动手|执行|操作|然后|接着)/u.test(text)
  ||/(?:你|您的|你家|本缸|这台|这只|这条)/u.test(text)
  ||/\d+(?:\.\d+)?\s*(?:%|％|毫升|ml|升|L|度|℃)/iu.test(text))return false;
 return true;
};

const personalCertainty=(text:string)=>
 /(?:你(?:的|家|这)|这(?:条|只|台)|本缸|一定|肯定|已确诊|已经证实).{0,28}(?:确诊|已经坏了|疾病|感染|健康|无碍|安全|损坏)/u.test(text);
const whyQuestion=(q:string)=>/(?:为什么|为何|原因|成因|机制|怎么回事|怎么引起)/u.test(q);
const asksToProveIndividual=(q:string)=>
 /(?:能|可以|是否|是不是|能否|直接|足以|凭此).{0,18}(?:证明|确认|确定|断定|确诊|认定)/u.test(q);

/** A reviewer may suggest entailment; this gate only admits complete
 * identity-bound literal-span matches and rejects unapproved operations.
 * It cannot independently prove cross-language semantics. */
/** A wrong WRITER label may be corrected ONLY by an independently reviewed
 * CAUSAL excerpt with a literal English causal predicate and a Chinese
 * causal construction. Merely naming the same object is not sufficient.
 * This proves grammatical causal expression, not universal semantics. */
// "or else / otherwise" expresses a conditional consequence even when
// "cause / because" is absent. Still require four-axis independent
// source/subject/condition review and an explicit Chinese conditional.
export const originalHasCausalPredicate=(span:string)=>
 /\b(?:caus(?:e|es|ed|ing)|produc(?:e|es|ed|ing)|result(?:s|ed)? in|lead(?:s|ing)? to|because|due to|mak(?:e|es|ing)|disrupt(?:s|ed|ing)?|interfer(?:e|es|ed|ing)\s+with|affect(?:s|ed|ing)?|or\s+else|otherwise)\b/iu.test(span)
 // English consequence: "X can clog Y, reducing Z". A bare participle
 // cannot prove cause; require the modal+antecedent within the same
 // sentence, then the independent four-axis Reviewer AND metric identity.
 ||/\b(?:can|may|might|could)\s+(?!not\b)(?:[a-z-]+\s+){1,8}[a-z-]+,\s+(?:thereby\s+)?(?:decreasing|reducing|increasing)\s+[a-z-]+/iu.test(span);
export const chineseHasCausalPredicate=(claim:string)=>
 /(?:因为|由于|导致|造成|引起|引发|致使|所致|归因于|因此|从而|进而|原因(?:在于|是)|会产生|产生|使得|干扰|影响|使.{0,7}(?:移动|变化|增加|减少)|(?:可能|也许|或许)(?:是.{1,38}(?:原因|故障|问题|损坏)|(?:与|跟|和).{1,38}(?:有关|相关))|(?:如果|若|一旦).{1,50}(?:就会|就|则|便会)|(?:如果|若|当|一旦).{3,85}(?:可能|会|将|则|就).{0,35}(?:无法|不能|不再|降低|减弱|减少|增加|提高|下降|变差|变弱|改变|停止|出现|形成|维持|失去|恢复)|(?:通过|借助).{2,45}(?:来|从而|可以|能够|实现|使|改变|调整))/u.test(claim);
/** English causal ellipsis: "X can cause Y, as does Z". Reviewer may
 * quote just "as does Z", which inherits "cause Y" from the SAME sentence.
 * Require an exact publisher span + intact causal antecedent. This is
 * grammar-only context recovery, never semantic/source approval on its own.
 */
const originalHasAnaphoricCausalPredicate=(span:string,original:string)=>{
 if(span.length<12)return false;
 const index=original.indexOf(span);
 if(index<0)return false;
 const preceding=original.slice(0,index);
 const sentence=preceding.slice(Math.max(
  preceding.lastIndexOf('.'),preceding.lastIndexOf('!'),
  preceding.lastIndexOf('?'))+1);
 if(!originalHasCausalPredicate(sentence))return false;
 if(/\b(?:not|never|cannot|can't|doesn't)\s+(?:\w+\s+){0,5}(?:cause|produce|lead|result|affect)/iu.test(sentence))
  return false;
 const context=original.slice(Math.max(0,index-70),
  Math.min(original.length,index+span.length));
 return /,\s*as\s+(?:do|does|did|can)\b\s+(?:[\w-]+\s*){1,9}/iu.test(context)
  &&!/[.!?]/u.test(original.slice(
   Math.max(0,original.lastIndexOf(',',index)),
   index+span.length-1));
};
/** Reviewer sometimes quotes ONLY the resulting clause of an English
 * conditional/function sentence ("...or else [consequence]" or
 * "By doing A, B can change C"). The extracted exact substring has no
 * explicit causal connective. Recover the predicate only from the SAME
 * immutable publisher sentence, and only when the literal quoted span
 * overlaps the observable outcome clause. Never borrow adjacent text,
 * source titles, or a general fact with no consequence.
 * This is only grammar; independent four-axis/source/task NLI stays mandatory.
 */
const originalHasSameSentenceConditionalEffect=(span:string,original:string)=>{
 if(span.length<12)return false;
 const start=original.indexOf(span);
 if(start<0)return false;
 const sentenceStart=Math.max(original.lastIndexOf('.',start-1),
  original.lastIndexOf('!',start-1),
  original.lastIndexOf('?',start-1))+1;
 const ends=['.','!','?'].map(c=>original.indexOf(c,start+span.length))
  .filter(x=>x>=0);
 const sentenceEnd=ends.length?Math.min(...ends)+1:original.length;
 const full=original.slice(sentenceStart,sentenceEnd);
 const quotedAt=start-sentenceStart;
 const quotedEnd=quotedAt+span.length;
 const alternative=/\b(?:or\s+else|otherwise)\b/iu.exec(full);
 if(alternative&&alternative.index>12){
  const consequenceAt=alternative.index+alternative[0].length;
  const effect=full.slice(consequenceAt);
  const antecedent=full.slice(0,alternative.index);
  if(quotedEnd>=consequenceAt+12&&quotedAt<=full.length-12
   &&/\b(?:must|need(?:s)?\s+to|should|if|unless)\b/iu.test(antecedent)
   &&/\b(?:no\s+longer|less|reduc(?:e|ed)|decreas(?:e|ed)|fail(?:s|ed)?|stop(?:s|ped)?|not\s+work|can't|cannot)\b/iu.test(effect))
   return true;
 }
 const by=/\bby\s+\w+ing\b[^.!?]{6,135}?,\s*[^.!?]{0,40}\b(?:can|may|will)\s+(?:adjust|change|increase|decrease|alter|regulate|control)\b/iu.exec(full);
 if(by){
  const commaAt=full.indexOf(',',by.index);
  const resultAt=full.search(/\b(?:can|may|will)\s+(?:adjust|change|increase|decrease|alter|regulate|control)\b/iu);
  if(commaAt>=0&&resultAt>=commaAt
    &&quotedEnd>=resultAt+12&&quotedAt<full.length-12)return true;
 }
 return false;
};
/** Conditional professional descriptions often express a potential source of
 * a reported symptom without cause/because: "X that [symptom] may have bad Y".
 * Require BOTH the source's symptom relative clause and an explicit
 * probabilistic defect attribution in the SAME sentence, and the REVIEWED
 * excerpt must include the attribution. This grammar check is NOT a
 * diagnosis, science proof, or component-specific source allowlist.
 */
const originalHasProbabilisticDefectAttribution=(span:string,original:string)=>{
 if(!/\b(?:may|might|could)\s+have\s+(?:an?\s+)?(?:bad|faulty|damaged|worn|defective|broken)\b/iu.test(span))
  return false;
 const at=original.indexOf(span);
 if(at<0)return false;
 const sentenceStart=Math.max(original.lastIndexOf('.',at-1),
  original.lastIndexOf('!',at-1),original.lastIndexOf('?',at-1))+1;
 const after=original.slice(at+span.length).search(/[.!?]/u);
 const sentence=original.slice(sentenceStart,
  after<0?original.length:at+span.length+after+1);
 return /\b(?:that|which)\b[^.!?]{3,110}\b(?:may|might|could)\s+have\s+(?:an?\s+)?(?:bad|faulty|damaged|worn|defective|broken)\b/iu.test(sentence);
};
const sourceClearlyCausal=(span:string,claim:string,original=span)=>
 (originalHasCausalPredicate(span)
  ||originalHasAnaphoricCausalPredicate(span,original)
  ||originalHasSameSentenceConditionalEffect(span,original)
  ||originalHasProbabilisticDefectAttribution(span,original))
 &&chineseHasCausalPredicate(claim);
/** Source says A is a sign/indicator of B: never mislabel as a cause.
 * It is still useful bounded evidence when reviewer independently
 * confirms all four axes and the Writer describes a possible sign. */
const sourceSupportsIndication=(span:string,claim:string,
  allowSourceBoundQualifiedSign=false)=>
 /\b(?:a sign of|signs of|indicative of|indicates?|suggests?|may be a sign)\b/iu.test(span)
 &&(/(?:迹象|征兆|信号|提示|可能表明)/u.test(claim)
  ||(allowSourceBoundQualifiedSign
   &&/(?:更可能是|可能是)/u.test(claim)
   &&!/(?:导致|造成|引起|治愈|必然|确定是|肯定是)/u.test(claim)));
/** Query-term overlap is a minimal relevance gate, NOT NLI.
 * Source support alone cannot make an unrelated algae fact answer a
 * question about cloudy water. Specific, non-generic CJK 2-grams are
 * matched against this and the preceding USER turn only.
 * True semantic paraphrases without lexical anchors require review. */
const sharedObservableAnchor=(claim:string,question:string,
 previousUser:readonly string[])=>{
 const grams=(s:string)=>new Set((s.match(/[\u3400-\u9fff]{2,}/gu)??[])
  .flatMap(x=>Array.from({length:x.length-1},(_,i)=>x.slice(i,i+2))));
 const ignored=new Set(['可能','什么','原因','问题','情况','已经','现在','目前','应该',
  '需要','是否','可以','不能','确认','证明','观察','变化','这种','就是','说明','资料',
  '只有','没有','还是','一般','直接','根据','这些','其中','因此','但是','如果','这里']);
 const query=grams([question,...previousUser.slice(-1)].join(' '));
 const candidate=grams(claim);
 return [...query].some(g=>!ignored.has(g)&&candidate.has(g));
};

/** A publisher SHA proves bytes, NOT that an extracted English passage
 * has its missing conditional tail. Never let an LLM infer the remainder
 * from document titles, aquarium lore, or its own supported=true field. */
const endsWithUnresolvedEnglishDependency=(source:string)=>
 /\b(?:after|before|because|if|when|while|until|unless|although|than|and|or|the|an?|of|to|for|with|by)\s*$/iu.test(source.trim());
/** Extracts from rows that omit the affected SUBJECT cannot borrow the
 * user's named symptom even if a model marks four unsupported axes true.
 * Example failure mode: "Not indicative of ... Can be a reflection of..."
 * with the table's preceding subject stripped off. This is syntax/quote
 * completeness, never a species-specific medical blacklist. */
const excerptHasNoIndependentSubject=(source:string)=>{
 // When a short excerpt begins with an unresolved pronoun, it does not
 // identify its own subject. Reviewer cannot invent that antecedent.
 if(process.env.AQUA_G3_REAL_WRITER_ATOMIC_REVIEW_CANARY==='1'
  &&/^(?:their|they|them|its|it|these|those|this)\b/iu.test(source.trim()))
  return true;
 const sentences=(source.match(/[^.!?]+[.!?]/gu)??[])
   .map(s=>s.trim()).filter(Boolean);
 return sentences.length>0&&sentences.every(s=>
  /^(?:Not\s+(?:indicative|a\s+sign|necessarily|specific)|(?:Can|Could|May|Might)\s+be\b|Important\s+to\b)/iu.test(s));
};

/** Generic cross-language quantifier conservatism: an English "can/may"
 * is a possibility, not a Chinese "usually/most". This checks only overt
 * modality upgrades in an EXACT publisher span, not scientific entailment.
 */
const originalModalityOversold=(span:string,claim:string)=>{
 const saysMost=/(?:大多(?:数)?|多数|多半|大概率|基本都|几乎都)/u.test(claim);
 const saysTypical=/(?:通常|往往|常常|常见|典型|普遍|一般(?:会|是|都))/u.test(claim);
 if(!saysMost&&!saysTypical)return false;
 // 'most likely' is a probability, NOT a quantifier for MOST cases.
 // A bare symptom mention does not support 'common/typical' prevalence.
 const originalMost=/\b(?:most(?!\s+likely\b)|majority|almost all|nearly all|predominant(?:ly)?|in the majority)\b/iu.test(span);
 const originalTypical=/\b(?:usually|often|frequently|common(?:ly)?|typical(?:ly)?|generally|regularly|in general)\b/iu.test(span);
 return saysMost?!originalMost:!(originalMost||originalTypical);
};

/** Source may mention a process without calling it dangerous. Prevent
 * unsupported risk/severity adjectives from surviving an overconfident NLI
 * verdict. Never turn this source constraint into an operation license. */
const unsupportedRiskSeverity=(span:string,claim:string)=>{
 const stronger=/(?:有害|致病|有毒|剧毒|危险|致命|伤害|危害|毒性)/u.test(claim);
 if(!stronger)return false;
 const negated=/\b(?:not|non[- ]|no|never|without)\s+(?:\w+\s+){0,3}(?:harmful|dangerous|pathogenic|toxic|poisonous|deadly|hazardous|life[- ]threatening)\b/iu.test(span);
 const sourceRisk=/\b(?:harmful|dangerous|pathogenic|toxic|poisonous|deadly|hazardous|life[- ]threatening)\b/iu.test(span);
 return !sourceRisk||negated;
};
/** Conservative measurable-outcome identity: a trustworthy source can prove
 * efficiency changed without proving WATER FLOW, acoustic vibration, water
 * clarity, or temperature changed. Four-axis LLM approval alone cannot
 * upgrade between distinct physical measurements. These are generic
 * observable dimensions, not topic-specific prewritten answers. Absence
 * of a dimension in the short original means fail closed for that claim.
 */
const unsupportedMeasuredEffectDimension=(span:string,claim:string)=>{
 const measures=[
  // Whole-tank circulation is NOT the same measured variable as the
  // outlet jet. A citation describing one cannot certify the other.
  {zh:/出水(?:口)?(?:的)?(?:水流|流量|水量|流速)?[^，。；;]{0,8}(?:变弱|减少|变小|变慢|下降|降低|减小|不如)/u,
   en:/\b(?:outflow|outlet\s+(?:flow|stream|water)|output\s+(?:flow|stream)|return\s+(?:flow|stream)|discharge\s+flow|flow\s+at\s+(?:the\s+)?outlet)\b/iu},
  {zh:/(?:水流|流速|流量|水循环|水体循环)(?:变弱|下降|减少|变慢|降低|减小)|(?:水流|流速|流量)(?:不如|不足)|(?:水循环|循环水流)(?:减弱|变差)/u,
   en:/\b(?:water\s+flow|flow\s+rate|outflow|output\s+flow|pump\s+flow|water\s+circulation|circulation\s+in\s+the\s+aquarium|water\s+movement|water\s+current)\b/iu},
  {zh:/(?:水(?:变|越来越)(?:浑|浑浊|清澈)|水质(?:浑浊|变清)|浑浊(?:增加|减少)|过滤后(?:变|不再)(?:清|澄清)|水的透明度)/u,
   en:/\b(?:cloud(?:y|iness)?|turbid(?:ity)?|clarity|clear(?:er)?\s+water|murky|hazy|visible\s+particles?)\b/iu},
  {zh:/(?:噪声|响声|嗡嗡声|异响|震动声|振动声)(?:变|增|减|更|明显|过大|异常)/u,
   en:/\b(?:noise|sound|rattl(?:e|ing)|buzz(?:ing)?|vibrat(?:e|ion|ing)|hum(?:ming)?)\b/iu},
  {zh:/(?:水温|温度)(?:升高|下降|变冷|变热|变化|降低)/u,
   en:/\b(?:temperature|therm(?:al)?|heat(?:ed|ing)?|cool(?:ing)?|warm(?:er)?|colder)\b/iu},
 ];
 return measures.some(m=>m.zh.test(claim)&&!m.en.test(span));
};
/** Independently approved general observations about a DIFFERENT physical
 * result are still unhelpful as the answer to the user's measured anomaly.
 * Use outcome categories only to DENY topic drift, never to create a claim
 * or infer that one measurement implies another. If the USER reported both
 * outcomes, both independently reviewed facts may stay visible.
 */
const unrelatedObservableDimension=(claim:string,question:string)=>{
 const axes=[
  {name:'outlet',re:/(?:出水口|出水)(?:的)?(?:流量|水流|水量|流速)?(?:[^，。；;]{0,8})(?:弱|低|慢|小|减少|下降|不如|变差)/u},
  {name:'clarity',re:/(?:水(?:体|质)?(?:变得|变成|看起来|呈|发)?(?:浑|浑浊|乳白|发白|灰白|混浊|不清澈)|(?:水质|水体|水的)?(?:浑浊|透明度|清澈度)|(?:底砂|滤材|过滤材料).{0,24}(?:灰尘|粉尘).{0,24}(?:浑|沉淀|沉降)|(?:颗粒|粉尘|灰尘).{0,22}(?:沉淀|沉降))/u},
  {name:'sound',re:/(?:异响|噪声|响声|声音|嗡嗡声|敲击声|噪音).{0,11}(?:大|小|强|弱|明显|异常|变|增加|降低|减弱)/u},
  {name:'temperature',re:/(?:水温|温度).{0,12}(?:升高|降低|上升|下降|变热|变冷|异常|不稳定)/u}
 ];
 const expected=new Set(axes.filter(axis=>axis.re.test(question)).map(x=>x.name));
 const claimed=axes.filter(axis=>axis.re.test(claim)).map(x=>x.name);
 return expected.size>0&&claimed.length>0
  &&claimed.every(name=>!expected.has(name));
};

export function auditAquaDocumentDecisions(
 claims:readonly AquaDocumentClaim[],
 decisions:readonly AquaDocumentDecision[],
 passages:readonly AquaOriginalPassage[],
 requireFourAxis=false,
 focus?:{question:string;historyUser:readonly string[];
   /** Only independent four-axis supported publisher SIGN relations qualify. */
   allowSourceBoundQualifiedSign?:boolean},
):{accepted:AquaDocumentClaim[];rejected:{claimId:string;reason:string}[]}{
 const refs=new Map(passages.map(p=>[p.id,p]));
 const answers=new Map<string,AquaDocumentDecision>();
 for(const d of decisions)if(!answers.has(d.id))answers.set(d.id,d);
 const accepted:AquaDocumentClaim[]=[],rejected:{claimId:string;reason:string}[]=[];
 for(const c of claims){
  const d=answers.get(c.id),p=refs.get(c.passageId);
  let reason='';
  if(!c.id||!c.text.trim()||!p||!d||d.passageId!==c.passageId)
   reason='missing_exact_source_or_decision';
  else if(d.status!=='supported'||d.verifiedRelation==='none')
   reason='not_supported_in_original';
  else if(requireFourAxis&&!(d.supportAxes
   &&d.supportAxes.subject===true&&d.supportAxes.condition===true
   &&d.supportAxes.relation===true&&d.supportAxes.conclusion===true))
   reason='four_axis_original_entailment_not_independently_confirmed';
  else if(d.verifiedRelation==='cause'
    &&!sourceClearlyCausal(d.originalSpan,c.text,passageContext(p))
    &&!(requireFourAxis&&sourceSupportsIndication(d.originalSpan,c.text,focus?.allowSourceBoundQualifiedSign===true)))
   reason='model_cause_not_present_in_original_predicate';
  else if(d.verifiedRelation!==c.kind
    &&!(requireFourAxis&&sourceClearlyCausal(d.originalSpan,c.text,passageContext(p)))
   &&!(requireFourAxis&&sourceSupportsIndication(d.originalSpan,c.text,focus?.allowSourceBoundQualifiedSign===true)
     &&c.kind==='observation')
   &&!(c.kind==='observation'&&d.verifiedRelation==='cause')
   &&!(c.kind==='cause'&&d.verifiedRelation==='observation'
    &&(!originalHasCausalPredicate(d.originalSpan)
     &&!chineseHasCausalPredicate(c.text)
     ||sourceClearlyCausal(d.originalSpan,c.text,passageContext(p)))))
   reason='relation_type_disagrees_without_original_causal_predicate';
  else if(d.originalSpan.length<12||!passageContext(p).includes(d.originalSpan))
   reason='reviewer_span_not_in_original';
   else if(requireFourAxis&&excerptHasNoIndependentSubject(passageContext(p)))
    reason='publisher_excerpt_missing_explicit_subject';
   else if(requireFourAxis&&endsWithUnresolvedEnglishDependency(passageContext(p)))
    reason='publisher_excerpt_truncated_unresolved_condition';
   else if(requireFourAxis&&unsupportedRiskSeverity(d.originalSpan,c.text))
    reason='risk_severity_not_supported_in_original';
   else if(requireFourAxis&&unsupportedMeasuredEffectDimension(d.originalSpan,c.text))
    reason='measured_effect_dimension_not_in_original';
   else if(requireFourAxis&&c.kind!=='cause'
    &&unrelatedObservableDimension(c.text,focus?.question??''))
    reason='source_observable_not_user_reported_outcome';
   else if(requireFourAxis&&originalModalityOversold(d.originalSpan,c.text))   reason='publisher_modality_not_strong_enough_for_claim';
  else if(!validHash(p.textSha256)||!noPhysicalInstructions(c.text,d.originalSpan,c.kind))
   reason='operation_or_source_scope_not_permitted';
  else if(personalCertainty(c.text))reason='individual_certainty_not_in_generic_source';
  else if(requireFourAxis&&focus
   &&(d.questionRelevance===false
     ||(!sharedObservableAnchor(c.text,focus.question,focus.historyUser)
        &&d.questionRelevance!==true)))
   reason='source_fact_does_not_address_user_observation';
  // Prevent individual conclusions from borrowing a general paragraph.
  // Full predicate and condition entailment remains a pilot NLI gate.
  if(reason)rejected.push({claimId:c.id,reason});
   else if(requireFourAxis&&sourceClearlyCausal(d.originalSpan,c.text,passageContext(p)))
   accepted.push({...c,kind:'cause'});
  else if(requireFourAxis&&sourceSupportsIndication(d.originalSpan,c.text,focus?.allowSourceBoundQualifiedSign===true))
   accepted.push({...c,kind:'observation'});
  else accepted.push(d&&d.verifiedRelation!==c.kind
   &&!(c.kind==='cause'&&d.verifiedRelation==='observation'
     &&sourceClearlyCausal(d.originalSpan,c.text,passageContext(p)))
   ?{...c,kind:d.verifiedRelation as AquaDocumentClaim['kind']}:c);
 }
 return{accepted,rejected};
}
const render=(claims:readonly AquaDocumentClaim[],passages:readonly AquaOriginalPassage[])=>{
 const sources=new Map(passages.map(p=>[p.id,p]));
 return claims.map(c=>c.text.trim().replace(/[。；;]+$/u,'')+
  ' [原文:'+sources.get(c.passageId)!.documentId+'/'+c.passageId.split('#').at(-1)+']。').join('\n');
};

/** Answer-value gate, NOT an English/Chinese scientific entailment gate.
 * A sourced denial which only reverses the user's "can we prove X?" wording
 * doesn't explain anything. Real source proof remains with the independent
 * literal-span, four-axis NLI and action reviewer.
 * No per-topic or per-question special cases.
 */
export const aquaG3SourceInformationGain=(
 question:string,claims:readonly string[],
):boolean=>{
 const q=question.normalize('NFKC');
 const segmenter=new Intl.Segmenter('zh-CN',{granularity:'word'});
 const generic=new Set([
  '一定是','并不','不一','一定','不能','无法','可能','未必','尚未','不一定',
  '说明','证明','确认','确定','断定','认定','不是','没有','造成','导致',
  '由于','因为','其中','这并','这是','这个','这个问题','相关','有关',
  '情况','问题','目前','通常','一般','大多','多数','部分',
  '来源','资料','原文','支持','结论','具体','个体','现象','已经',
  '出现','发生','只有','并非','仍然','可能性','直接','认为',
 ]);
 const terms=(s:string)=>{
  const parts=[...segmenter.segment(s)].filter(x=>x.isWordLike)
   .map(x=>x.segment);
  const joined:string[]=[];
  for(let i=0;i<parts.length-1;i++)
   if(/^[\u3400-\u9fff]$/u.test(parts[i])
    &&/^[\u3400-\u9fff]$/u.test(parts[i+1]))
    joined.push(parts[i]+parts[i+1]);
  return[...parts,...joined].filter(w=>
   /^[\u3400-\u9fff]{2,}$/u.test(w)&&w.length<=16
   &&!generic.has(w));
 };
 return claims.some(c=>terms(c).some(term=>
  !q.includes(term)&&!generic.has(term)));
};

/** Max two bounded attempts. Rejected assertions never become user facts,
 * and already approved clauses cannot be overwritten by a repair model. */
export async function runAquaDocumentFirstShadow(input:{
 question:string;historyUser:readonly string[];
 documents:readonly AquaOriginalDocument[];
 verifiedSnapshots:readonly AquaVerifiedSnapshot[];
 rank:AquaDocumentRanker;
 write:AquaDocumentWriter;
 review:AquaDocumentReviewer;
   requireFourAxis?:boolean;
   /** Opt-in task-quality check; does NOT replace four-axis factual review. */
   requireTaskEffectProof?:boolean;
   requireCausalDifferentiation?:boolean;
   /** Experimental: a missing independent NLI decision is NOT a denial.
    * Re-review ONLY omitted exact original claims once instead of refetching
    * and regenerating the whole answer; never auto-approve a missing row. */
   recoverOmittedReviewerAtoms?:boolean;
   /** Opt-in: one new safe observable, never a question echo. */
   requireDiscriminatingNextCheck?:boolean;
   /** A source-reviewed RESULT INTERPRETATION turn need not demand a second new check. */
   isFollowupObservationDecision?:boolean;
   /** Exact two-sided comparison coverage, without source permission upgrade. */
   auditComparedSides?:boolean;
   /** Isolated G3 Product task-value gate, never publisher/operation proof. */
   requireEvidenceTaskRelation?:boolean;
   /** Read-only audit metadata after EACH independent source review. */
   onAuditedAttempt?:(entry:Readonly<{
    attempt:number;
    sourceIds:readonly string[];
    omittedReviewRecovery?:Readonly<{requested:number;returned:number}>;
    approved:readonly {id:string;sourceId:string;kind:string}[];
    /** Local opt-in evidence diagnosis: Writer verbatim vs exact Publisher. */
    draftEvidence?:readonly {id:string;sourceId:string;kind:string;
      writerText:string;originalEnglish:string}[];
    reviewed:readonly {id:string;sourceId:string;status:string;
      relation:string;reason:string;axes:unknown;questionRelevance:boolean;
      taskEffectRelation:'direct'|'specific_function'|'generic_background'|'unrelated'|null;
      sourceEffectProofAdmitted:boolean;
      atomicAccepted?:boolean;atomicRejectionReason?:string|null;
      originalSpan?:string;questionFocusQuote?:string;
      originalEffectQuote?:string}[];
    rejected:readonly {claimId:string;reason:string}[];
    taskLevel:string;taskComplete:boolean;
    nextCheckAdmitted:boolean;
   }>)=>void;
   /** Budget stop only. Does not weaken the original complete() gate. */
   shouldContinueAfterAuditedAttempt?:()=>boolean;
  }):Promise<AquaDocumentLoopResult>{
 const {question,historyUser,rank,write,review}=input;
  // Source-completeness is a retrieval admissibility rule, not an
  // answer-template rule. A cut-off publisher table cell without its
  // grammatical subject/condition MUST NOT enter the Writer context.
  const all=indexAquaOriginalDocuments(input.documents,input.verifiedSnapshots)
   .filter(p=>input.requireFourAxis!==true
     ||(!excerptHasNoIndependentSubject(passageContext(p))
       &&!endsWithUnresolvedEnglishDependency(passageContext(p))));
 const approved=new Map<string,AquaDocumentClaim>();
  const seenPassages=new Map<string,AquaOriginalPassage>();
  // Rejected evidence was still ATTEMPTED. It must not be treated as
  // fresh, unclaimed causation on the next retrieval pass.
  const attemptedPassageIds=new Set<string>();
  const rejected:{claimId:string;reason:string}[]=[];
  // Keep reviewer feedback for the bounded repair pass, NOT as source proof.
  const reviewerRepairFeedback:string[]=[];
  // A wording-strength error on an independently supported, relevant
  // publisher claim merits one SAME-source repair, never new source authority.
   const sourceModalityRepairIds=new Set<string>();
   const boundedModalityCorrections=new Map<string,AquaDocumentClaim>();
    const sourceRelationRepairIds=new Set<string>();
    const boundedRelationCorrections=new Map<string,AquaDocumentClaim>();
    const specificCauseClaimIds=new Set<string>();
    const relatedGeneralCauseIds=new Set<string>();
    // Preserve two genuinely overlapping concrete subject/topic terms for
    // a PARTIAL context statement. An unrelated domain background claim
    // must not be displayed as an explanation just because NLI approved
    // the general English proposition.
    const topicalTerms=(s:string)=>new Set([...new Intl.Segmenter('zh-CN',
     {granularity:'word'}).segment(s)].filter(x=>x.isWordLike)
     .map(x=>x.segment).filter(w=>/^[\u3400-\u9fff]{2,}$/u.test(w)
      &&!/^(?:鱼缸|水族|观赏|情况|问题|原因|可能|已经|目前|最近|用户|结果|什么|如何|为什么|发生|出现|明显)$/u.test(w)));
    const questionTerms=topicalTerms(question);
    const subjectRelevant=(claim:string)=>[...topicalTerms(claim)]
     .filter(t=>questionTerms.has(t)).length>=2;
   // A directly proven user-described EFFECT can answer WHY without
   // requiring an unrelated second source about observable signs.
   // Related functions or generic background never receive this exception.
    const directEffectCauseClaimIds=new Set<string>();
    // Only a verbatim, safe CURRENT USER two-observation timeline whose
    // relevant cause and target effect BOTH passed independent NLI can
    // satisfy a distinction without an unrelated second publisher source.
     let userTimelineDiscriminator=false;
     let approvedOutcomeContrast:AquaG3ReviewedOutcomeContrast|null=null;
     const comparedSides=extractAquaG3ComparedSides(question);
     const sideAuditEnabled=(input.auditComparedSides===true
      ||process.env.AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY==='1')
      &&Boolean(comparedSides);
     const admittedAlternativeProofs=new Map<string,{
      claimId:string;documentId:string;quote:string;
      originalEffectQuote:string;questionFocusQuote:string;
      direction:'supports_not_diagnostic'}>();
     const reviewedBothAlternatives=()=>Boolean(comparedSides
      &&comparedSides.every(side=>admittedAlternativeProofs.has(side))
      &&new Set(comparedSides.map(side=>
       admittedAlternativeProofs.get(side)?.claimId)).size===2);
   let retrievalAttempts=0,generationAttempts=0;
   let sourceGapReason:'exhausted_selected_source_no_discriminator'|'reviewed_distinction_no_safe_next_check'|null=null;
   let approvedReadOnlyCheck:string|null=null;  const plannedLead:string[]=[];
  const plannedDistinction:string[]=[];
  const answer=()=>render([...approved.values()],[...seenPassages.values()]);
 const obligations=extractQuestionObligations(question);
 const complete=()=>{
    if(!approved.size)return false;
    const claims=[...approved.values()];
    // When the user explicitly asks to distinguish TWO alternatives, one
    // source explaining just one of them is insufficient even if it also
    // suggests a safe observation. A single source is accepted only if the
    // independently reviewed source->effect two-outcome contrast exists.
    // Distinct citation count is a NECESSARY screen, never proof that two
    // sources genuinely contradict or resolve this particular aquarium.
    if(aquaG3AsksAlternativeContrast(question)&&!approvedOutcomeContrast
      &&new Set(claims.map(c=>seenPassages.get(c.passageId)?.documentId)
       .filter(Boolean)).size<2)return false;
    if(sideAuditEnabled&&!approvedOutcomeContrast
     &&!reviewedBothAlternatives())return false;
    const focusedCause=(c:AquaDocumentClaim)=>c.kind==='cause'
      &&(!input.requireTaskEffectProof||specificCauseClaimIds.has(c.id));
      // A complete source-reviewed mechanism/function or INDICATIVE answer
      // is not incomplete merely because no meaningful follow-up action
      // exists. Keep requiring a differentiator for actual diagnostic WHY,
      // user-requested comparisons and actionable treatment questions.
      const task=input.requireEvidenceTaskRelation
       ?assessAquaG3FirstAnswerTask({question,claims,
         passages:[...seenPassages.values()],
         specificCauseIds:input.requireTaskEffectProof
          ?[...specificCauseClaimIds]:undefined}):null;
      // A broad obligation classifier can label '这是什么变化' as
      // distinguish, although the USER only requested an explanation.
      // Prefer the user's ACTUAL request for a check, comparison or action.
      const explicitlyRequestsCheck=/(?:如何|怎样|怎么).{0,14}(?:区分|分辨|对照|比较|观察|记录|检查|排查|处理|操作)|(?:下一步|接下来).{0,12}(?:看|观察|检查|做|处理)|(?:有什么|有哪些).{0,8}(?:区别|差别)/u.test(question);
      const requiresRequestedDiscriminator=explicitlyRequestsCheck
       ||obligations.some(o=>o.kind==='action');
      // A USER asking WHY does not automatically request a two-outcome
      // diagnostic experiment. If independent publisher NLI already proved
      // the same functional effect and the task is fully answered, stop.
      // Explicit requests to differentiate/act STILL require contrast.
      const explanatoryOnly=Boolean(task?.fullyAnswered)
       &&!requiresRequestedDiscriminator
       &&(task?.intent==='explain_function'
        ||(task?.intent==='interpret_sign'&&!asksToProveIndividual(question))
        ||(task?.intent==='explain_why'
         &&directEffectCauseClaimIds.size>0));
      const requiresCheck=Boolean(input.requireDiscriminatingNextCheck)
       &&!explanatoryOnly;
      if(requiresCheck&&!approvedReadOnlyCheck)return false;
      // Passive timeline only closes a diagnostic task when an actually
      // reviewed contrast exists; informational queries need no such branch.
      if(requiresCheck&&input.requireEvidenceTaskRelation
       &&(whyQuestion(question)||obligations.some(o=>o.kind==='distinguish'))
       &&!approvedOutcomeContrast
       &&!(sideAuditEnabled&&reviewedBothAlternatives()))return false;
     if(input.requireEvidenceTaskRelation){
      const task=assessAquaG3FirstAnswerTask({
       question,claims,passages:[...seenPassages.values()],
       specificCauseIds:input.requireTaskEffectProof
        ?[...specificCauseClaimIds]:undefined});
      if((task.intent==='explain_why'||task.intent==='explain_function'
        ||task.intent==='interpret_sign')
       &&!task.fullyAnswered)return false;
      // Source-backed indication is an interpretation, not a cause.
      // The old WHY obligation still requires an independently reviewed
      // source CAUSE and is not bypassed by mere signs or general patterns.
     }
     if(whyQuestion(question)&&!claims.some(focusedCause))return false;
   // Every component below was separately admitted by the unchanged NLI.
    if(input.requireCausalDifferentiation
     &&(whyQuestion(question)||obligations.some(o=>o.kind==='cause'))
     &&(!claims.some(focusedCause)
        ||(!claims.some(c=>(c.kind==='observation'||c.kind==='condition')
          &&aquaG3SourceInformationGain(question,[c.text]))
           &&!claims.some(c=>directEffectCauseClaimIds.has(c.id))
            &&!(userTimelineDiscriminator&&Boolean(approvedOutcomeContrast)
             &&specificCauseClaimIds.size>0))))return false;
   // boundary. If it adds no sourced fact beyond the USER'S own premise,
   // it cannot be counted as a helpful complete answer.
   if(input.requireFourAxis===true&&asksToProveIndividual(question)
    &&!aquaG3SourceInformationGain(question,claims.map(c=>c.text)))return false;
  // Scientific support and user-task completion are DIFFERENT proofs.
  // A publisher's general observation does not by itself answer an
  // individual yes/no question; this never invents an answer or diagnosis.
  return obligations.every(o=>{
    if(o.kind==='cause')return claims.some(focusedCause)
    ||(input.requireFourAxis===true
     &&/(?:有什么|有哪些|有何).{0,8}(?:解释|含义)/u.test(o.question)
     &&!/(?:为什么|何种原因|原因有哪些|导致|机理|机制)/u.test(o.question)
     // A directly sourced INDICATIVE sign can answer what the change
     // may mean, but cannot masquerade as a mechanistic explanation.
     &&claims.some(c=>c.kind==='observation'
      &&/(?:迹象|征兆|可能表明|可能提示)/u.test(c.text)));
   if(o.kind==='decision')return (input.requireFourAxis===true
    &&asksToProveIndividual(question)&&claims.length>0)||claims.some(c=>
    /(?:不能|无法|不可以|不足以|不等于|未必|可以|取决于)/u.test(c.text)
    &&/(?:证明|确定|确认|认定|推断|说明|判断|是否|必须)/u.test(c.text));
    if(o.kind==='distinguish')return explanatoryOnly
     ||(input.requireEvidenceTaskRelation===true
      // Two publishers may independently support TWO true background
      // facts yet neither explains the difference between the USER's
      // two observed results. Citation count is never contrast evidence.
      // Only the separate reviewed outcome comparison, or explicit
      // reviewer-verified coverage of BOTH named alternatives, qualifies.
      ?Boolean(approvedOutcomeContrast)
       ||(sideAuditEnabled&&reviewedBothAlternatives())
      :(claims.length>=2
       &&new Set(claims.map(c=>c.passageId)).size>=2)
        ||(userTimelineDiscriminator&&Boolean(approvedOutcomeContrast)
          &&specificCauseClaimIds.size>0&&Boolean(approvedReadOnlyCheck)));
    if(o.kind==='observation')return Boolean(approvedReadOnlyCheck);
    if(o.kind==='action')return false;
   if(o.kind==='timing')return claims.some(c=>
    /(?:分钟|小时|天|周|月|当.{2,25}时|直到)/u.test(c.text));
   return true;
  });
 };
 for(let attempt=0;attempt<2;attempt++){
  // A failed later model repair may retain previously NLI-approved facts.
  // Never convert a first-attempt failure or unreviewed draft into an answer.
  try{
  // On an independent rejection, revise ONLY the unsupported Qwen spans
  // against the SAME already-verified passages. Previously this iteration
  // excluded those passages and could exit with no answer despite usable
  // publisher evidence. A second rank call is for a real knowledge gap.
    const causeIntent=whyQuestion(question)||obligations.some(o=>o.kind==='cause');
     const hasSourceCause=[...approved.values()].some(c=>c.kind==='cause'
       &&(!input.requireTaskEffectProof||specificCauseClaimIds.has(c.id)));
     const hasSourceDifferentiator=[...approved.values()].some(c=>      (c.kind==='observation'||c.kind==='condition')
      &&aquaG3SourceInformationGain(question,[c.text]));
    const evidenceGap=causeIntent&&(!hasSourceCause
      ||(input.requireCausalDifferentiation&&!hasSourceDifferentiator));
    // Previously ranked original passages are not yet consumed merely
    // because the Writer ignored them on the first attempt. Reuse a still
    // unclaimed REAL cause/sign source before triggering another retrieval.
    // This is generic source utilization, never an approved answer mapping.
    const used=new Set([...approved.values()].map(c=>c.passageId));
    const remaining=[...seenPassages.values()].filter(p=>
      !used.has(p.id)&&!attemptedPassageIds.has(p.id)
      &&!excerptHasNoIndependentSubject(passageContext(p))
      &&!endsWithUnresolvedEnglishDependency(passageContext(p)));
    const hasUnclaimedCause=remaining.some(p=>originalHasCausalPredicate(passageContext(p)));
    const hasUnclaimedSign=remaining.some(p=>!originalHasCausalPredicate(passageContext(p)));
    const unmetFromExisting=evidenceGap
      &&((!hasSourceCause&&hasUnclaimedCause)
      ||(input.requireCausalDifferentiation&&!hasSourceDifferentiator&&hasUnclaimedSign));
    const valueGap=approved.size>0&&!complete()
      &&asksToProveIndividual(question)
      &&!aquaG3SourceInformationGain(question,[...approved.values()].map(c=>c.text));
    // When a legitimate reviewed explanation still lacks an admissible
    // differentiator, another Writer on exactly the SAME exhausted
    // excerpts cannot manufacture new evidence. Search unseen SHA-verified
    // publisher originals first; reuse the old excerpts only when there is
    // genuinely an unclaimed passage or an atomic wording repair pending.
    const preferUnseenEvidence=attempt>0
      &&input.requireEvidenceTaskRelation===true
      &&input.requireDiscriminatingNextCheck===true
      &&approved.size>0&&!approvedReadOnlyCheck
      &&all.some(p=>!seenPassages.has(p.id))
      &&!unmetFromExisting
      &&sourceModalityRepairIds.size===0
      &&sourceRelationRepairIds.size===0;
    const retrySameSources=input.requireFourAxis===true&&attempt>0
      &&seenPassages.size>0&&!preferUnseenEvidence
        &&(sourceModalityRepairIds.size>0||sourceRelationRepairIds.size>0
          ||(input.requireDiscriminatingNextCheck&&approved.size>0&&!approvedReadOnlyCheck)
         ||unmetFromExisting||(!evidenceGap&&(rejected.length>0||valueGap))
         ||(!input.requireCausalDifferentiation&&!approved.size&&rejected.length>0));  if(!retrySameSources){
   retrievalAttempts++;
   const options=all.filter(p=>!seenPassages.has(p.id));
    if(!options.length)break;
    const ids=await rank({question,historyUser,candidates:options,
     excludeIds:[...seenPassages.keys()],
     gapContext:{
      missing:causeIntent&&!hasSourceCause?'cause'
       :input.requireCausalDifferentiation&&!hasSourceDifferentiator
        ?'distinction':'other',
      acceptedFacts:[...approved.values()].map(c=>({kind:c.kind,text:c.text})),
      rejectedReasons:[...rejected.map(x=>x.reason),
       ...reviewerRepairFeedback].slice(-5).map(x=>x.slice(0,230))
     }});
   const candidateIds=new Set(ids.slice(0,attempt===0?3:5));
   const selected=options.filter(p=>candidateIds.has(p.id));
   if(!selected.length)break;
   selected.forEach(p=>seenPassages.set(p.id,p));
  }
  generationAttempts++;
    const explanationGap=approved.size>0&&!complete()
      &&asksToProveIndividual(question)
      &&!aquaG3SourceInformationGain(question,[...approved.values()].map(c=>c.text));
    const requestedSourceGap=input.requireCausalDifferentiation
      &&causeIntent&&!complete()
      ?['CAUSE_DIFFERENTIATION_GAP: Check the English passages provided RIGHT NOW for an independently source-supported missing element: '
       +(!hasSourceCause?'a causal factor with exact applicable condition':'an observable sign or condition that distinguishes the bounded cause')
       +'. Prefer a previously unclaimed original paragraph when available. '
       +'Add a NEW atomic claim with its actual passageId, not a rewrite of already approved facts. '
       +'If the original English provides no such fact, do NOT invent one.']
      :[];
     // A reviewer-supported source whose ONLY failing predicate was
     // Chinese population-frequency oversell does not need another Writer.
     // Correct only that overt quantifier, then require the SAME independent
     // English four-axis reviewer again. No diagnosis or fact is created.
      const boundedCorrection=retrySameSources
       ?[...new Map([...boundedModalityCorrections,
         ...boundedRelationCorrections]).values()]:[];
     const draft=boundedCorrection.length?
       {claims:boundedCorrection,articlePlan:{
         leadClaimIds:boundedCorrection.filter(c=>c.kind==='cause').map(c=>c.id),
         distinctionClaimIds:boundedCorrection.filter(c=>c.kind!=='cause').map(c=>c.id)
       },nextCheck:''}
       :await write({question,historyUser,      passages:[...seenPassages.values()],
      previouslyApproved:[...approved.values()],
       rejectedReasons:[
         ...rejected.map(x=>x.reason),...reviewerRepairFeedback,
         ...(retrySameSources&&sourceModalityRepairIds.size
          ?['MODALITY_ONLY_REPAIR: Use the SAME verified English source;'
           +' its previous Chinese claim inserted an unsupported'
           +' population-frequency term. “Most likely” is an explanatory'
           +' probability, not how common a symptom is. Re-express a'
           +' qualified possibility without adding new mechanisms,'
           +' diagnosis, or physical actions. Full independent re-review'
           +' still required.']:[]),
         ...(input.requireDiscriminatingNextCheck&&approved.size>0&&!approvedReadOnlyCheck
           ?['NEXT_CHECK_INFORMATION_GAP: The prior candidate added NO new observable information or violated the passive safety/source gate. Causes and any approved signs are preserved. Give a precise, safe READ-ONLY discriminator already supported by an approved visible sign, OR compare the timing, frequency or duration of the USER-reported causal condition and effect. Do not repeat the question with “observe if it persists”, invent symptoms, diagnose, change equipment, or perform treatments. Provide distinct alternate choices.']:[]),
         ...requestedSourceGap,        ...(explanationGap?['ANSWER_VALUE_GAP: The approved sentence only negates the user\'s proposed diagnosis. If the SAME original English source contains a concrete positive observation, sign, or alternative explanation, write that separately as a NEW atom with a NEW id; do not invent it.']:[])
      ].slice(-8)});
  if(!draft||!Array.isArray(draft.claims)||draft.claims.length>12){
   rejected.push({claimId:'draft',reason:'invalid_structured_draft'});
   continue;
  }
   // Audit every independently punctuated sentence. A mixed Writer claim
   // must not force a supported clause to be rejected together with an
   // invented diagnosis. Splitting creates NO source authority: every part
   // undergoes the same independent four-axis review and original-span gate.
   const dependentCausalAddOnIds=new Set<string>();
   const atomized=draft.claims.flatMap(c=>{
    // Extra outcomes in causal parentheses are independent propositions,
    // not clarifying translations of the source. Review them on their own:
    // a valid base fact must survive rejection of an invented consequence.
    // No object- or disease-specific vocabulary; no new scientific claim.
    // A writer may append an EXTRA EFFECT after a Chinese comma:
    // "reviewed condition -> reviewed function, 导致[unsupported outcome]".
    // This outcome must be a separately reviewed atom; comma punctuation
    // cannot grant the entire causal chain evidence from its first clause.
    // Comma-level splitting is limited to an extra asserted EFFECT,
    // not a legitimate reviewed conditional chain such as “从而干扰...”
    // whose two consequences are both present in the SAME original.
    const dependentMarker=/(?:（\s*(?:导致|造成|因此|所以|从而|进而|意味着|也就是)|[，,]\s*(?:导致|造成))/u;
    const hasDependentAddOn=dependentMarker.test(c.text);
    const separated=input.requireFourAxis===true
     ?c.text.replace(/（\s*((?:导致|造成|因此|所以|从而|进而|意味着|也就是)[^）]{3,90})\s*）/gu,
        '。$1').replace(/[，,]\s*((?:导致|造成)[^，,。；;\n]{3,90})/gu,
        '。$1'):c.text;
    const parts=input.requireFourAxis===true
     ?separated.split(/[。；;\n]+/u).map(s=>s.trim()).filter(Boolean):[c.text];
    if(parts.length<=1||parts.length>8||parts[0].length<8
     ||(!hasDependentAddOn&&parts.some(s=>s.length<8)))return[c];
    return parts.map((text,i)=>{
     const id=c.id+':part'+(i+1);
     // A dependent 'leading-to X' fragment has no independent subject.
     // Even an optimistic Reviewer label cannot turn it into a standalone
     // source fact. It may still be REVIEWED for diagnostics, but can never
     // be published as a second atomic scientific claim.
     if(hasDependentAddOn&&i>0
      &&/^(?:导致|造成|因此|所以|从而|进而|意味着|也就是)/u.test(text))
       dependentCausalAddOnIds.add(id);
     return{...c,id,text};
    });
   });
   if(atomized.length>12){
    rejected.push({claimId:'draft',reason:'atomic_claim_count_exceeded'});
    continue;
   }
   // The first Writer call plans a coherent article. The plan is metadata,
   // never independent evidence: only accepted claim IDs can survive.
   const planned=draft.articlePlan;
   const originalId=(id:string)=>id.replace(/:part\d+$/u,'');
    const newClaims=atomized.filter(c=>!approved.has(c.id));
    newClaims.forEach(c=>attemptedPassageIds.add(c.passageId));
   // An observation-only repair has no NEW scientific atom to audit.
   // Retain previously reviewed claims; never re-run NLI with an empty
   // batch merely to validate a passive, separately safety-gated check.
   let decisions=newClaims.length===0&&input.requireDiscriminatingNextCheck
     &&approved.size>0?[]:await review({question,historyUser,
      claims:newClaims,passages:[...seenPassages.values()]});
   // The real first Reviewer sometimes OMITTED an independently submitted
   // second claim entirely, even though the FIRST Writer already selected
   // and translated its exact SHA-verified publisher paragraph. An omitted
   // row is an audit transport/coverage GAP, not a scientific contradiction
   // and not permission to publish. Re-submit only omitted ID+passage pairs
   // to the SAME independent Reviewer, bounded to one extra call. This is
   // cheaper than running a new rank+Writer+Reviewer over known originals.
   // An explicit supported/insufficient/contradicted result is NEVER
   // overwritten; all re-reviewed claims face the unchanged four-axis gate.
   let omittedReviewRecovery:{requested:number;returned:number}|undefined;
   if(input.recoverOmittedReviewerAtoms===true&&attempt===0
    &&newClaims.length>1&&decisions.length>0){
    const missing=newClaims.filter(c=>!decisions.some(d=>
     d.id===c.id&&d.passageId===c.passageId));
    if(missing.length&&missing.length<=3
     &&(!input.shouldContinueAfterAuditedAttempt
      ||input.shouldContinueAfterAuditedAttempt())){
     let recovered:readonly AquaDocumentDecision[]=[];
     try{recovered=await review({question,historyUser,
      claims:missing,passages:[...seenPassages.values()]});}
     catch(error){
      // A failed recovery does not undo separately accepted facts; the
      // omitted claims remain missing and fail closed in the normal audit.
      if(error instanceof Error&&error.name==='AbortError')throw error;
     }
     const admissible=recovered.filter(d=>missing.some(c=>
      d.id===c.id&&d.passageId===c.passageId));
     omittedReviewRecovery={requested:missing.length,
      returned:admissible.length};
     decisions=[...decisions,...admissible];
    }
   }
  const checked=auditAquaDocumentDecisions(newClaims,decisions,
   [...seenPassages.values()],input.requireFourAxis===true,
   {question,historyUser,
    allowSourceBoundQualifiedSign:input.requireEvidenceTaskRelation===true});
  const dependentRejected=checked.accepted.filter(c=>dependentCausalAddOnIds.has(c.id))
   .map(c=>({claimId:c.id,reason:'elliptical_derived_effect_not_standalone_source_fact'}));
  const sourceAdmitted=checked.accepted.filter(c=>!dependentCausalAddOnIds.has(c.id));
   // A retry can assign a new ID to the SAME Qwen sentence and passage.
   // Keep one cited claim, not duplicate paragraphs or a false sense
   // of new evidence. Nothing unverified is added by this deduplication.
   const sameText=(a:string,b:string)=>
    a.replace(/[\s。；;]+/gu,'')===b.replace(/[\s。；;]+/gu,'');
   // Conservative lexical paraphrase dedupe: only for one EXACT original
   // passage and one relation kind; separate observations from the same
   // paragraph remain if their non-generic Chinese bigrams differ.
   const nearSame=(a:string,b:string)=>{
    const grams=(s:string)=>{
     const x=s.replace(/[^\u3400-\u9fff]/gu,'');
     return new Set(Array.from({length:Math.max(0,x.length-1)},(_,i)=>
      x.slice(i,i+2)));
    };
    const ga=grams(a),gb=grams(b);
    if(ga.size<6||gb.size<6)return false;
    const common=[...ga].filter(g=>gb.has(g)).length;
    return 2*common/(ga.size+gb.size)>=0.84;
   };
    sourceAdmitted.forEach(c=>{
     // Independent four-axis approval remains necessary. A bounded
     // original causal passage yields one primary causal explanation;
     // minor LLM paraphrases cannot occupy two separate answer slots.
     if([...approved.values()].some(prev=>
       prev.passageId===c.passageId
       &&(sameText(prev.text,c.text)
         ||(prev.kind===c.kind&&nearSame(prev.text,c.text))
         ||(prev.kind==='cause'&&c.kind==='cause'))))return;
       approved.set(c.id,c);
       // Only facts that have already survived SHA, NLI, modality and
       // physical-safety gates may count for one USER-named alternative.
       // A second source about the SAME alternative is not two-sided proof.
       if(sideAuditEnabled&&comparedSides){
        const d=decisions.find(row=>row.id===c.id&&row.passageId===c.passageId);
        const p=seenPassages.get(c.passageId);
        const cover=d?.alternativeCoverage;
        if(p&&cover?.sourceSupportsAlternative===true
         &&comparedSides.includes(cover.userAlternativeQuote)
         &&cover.originalConditionQuote.length>=12
         &&passageContext(p).includes(cover.originalConditionQuote)
         // A sourced condition is not a distinct visible outcome.
         // Require actual USER effect and source effect on the same
         // independently reviewed atom before admitting this alternative.
         &&d?.taskEffectProof?.originalEffectQuote
         &&!cover.originalConditionQuote.toLowerCase().includes(
           d.taskEffectProof.originalEffectQuote.toLowerCase())
         &&verifyAquaSpecificEffectProof(d,p,question,historyUser,c.text)
         &&d.questionRelevance===true&&d.supportAxes
         &&Object.values(d.supportAxes).every(Boolean)){
         admittedAlternativeProofs.set(cover.userAlternativeQuote,{
          claimId:c.id,documentId:p.documentId,
          quote:cover.originalConditionQuote,
          originalEffectQuote:d.taskEffectProof!.originalEffectQuote,
          questionFocusQuote:d.taskEffectProof!.questionFocusQuote,
          direction:'supports_not_diagnostic'});
        }
       }
       if(input.requireTaskEffectProof&&c.kind==='cause'){
        const independent=decisions.find(d=>d.id===c.id
          &&d.passageId===c.passageId);
        const original=seenPassages.get(c.passageId);
        if(independent&&original&&verifyAquaSpecificEffectProof(
          independent,original,question,historyUser,c.text)){
         specificCauseClaimIds.add(c.id);
         if(independent.taskEffectProof?.relation==='direct')
          directEffectCauseClaimIds.add(c.id);
        }
        else {
         // A SOURCE-approved conditional explanation must not disappear
         // merely because Chinese subject phrasing differs lexically
         // (e.g. a specific subtype vs the publisher's generic term).
         // Require independent reviewer relevance AND an original quote
         // that was validated as a direct/function match by the reviewer.
         // The strict programmatic effect proof still FAILED above, so
         // this is eligible ONLY for clearly labeled PARTIAL context,
         // never an individual causal conclusion or task completion.
         // Two separately four-axis-approved publisher excerpts can also
         // share an explicit SPECIFIC FUNCTION topic without proving the
         // user's personal outcome. E.g. source A names a named function,
         // source B independently explains an observed sign under the same
         // technical topic in its publisher URL. Matching URL topic tokens
         // is retrieval relevance only; it never proves a new mechanism.
         // Require TWO uncommon non-domain English tokens (not just fish,
         // water, aquarium, disease), both from an actual publisher text.
         const looseTopic=(s:string)=>new Set((s.toLowerCase()
           .match(/[a-z]{4,}/gu)??[]).filter(t=>!new Set([
            'fish','water','tank','aquarium','aquatic','common',
            'condition','conditions','disease','diseases','health',
            'sign','signs','symptom','symptoms','guide','help',
            'article','articles','often','normal','their','with',
            'from','that','these','those','when','about','will',
            'works','care','original','frequently','question'
           ]).has(t)));
         const sourceTerms=looseTopic(original?.text??'');
         const crossPublisherFunction=sourceAdmitted.some(other=>{
          if(other.id===c.id||other.kind==='cause')return false;
          const d=decisions.find(d=>d.id===other.id
           &&d.passageId===other.passageId);
          if(!d||d.questionRelevance!==true)return false;
          const p=seenPassages.get(other.passageId);
          if(!p||p.documentId===original?.documentId)return false;
          const urlTerms=looseTopic(new URL(p.url).pathname.replace(/[-_]/gu,' '));
          return [...sourceTerms].filter(t=>urlTerms.has(t)).length>=2;
         });
         // One real shared subject plus independent relevance can preserve
         // a four-axis-approved generic fact as PARTIAL context only.
         // This never verifies its connection to the user's outcome.
         const oneSharedSubjectAnchor=[...topicalTerms(c.text)]
          .some(term=>question.includes(term));
         const boundedRelevant=independent?.questionRelevance===true
          &&(subjectRelevant(c.text)||crossPublisherFunction
           ||(independent.taskEffectProof?.relation==='generic_background'
            &&oneSharedSubjectAnchor)
           ||(['direct','specific_function'].includes(
             independent.taskEffectProof?.relation??'')
            &&Boolean(independent.taskEffectProof?.originalEffectQuote)
            &&Boolean(original&&passageContext(original).includes(
              independent.taskEffectProof!.originalEffectQuote))));
         if(boundedRelevant)relatedGeneralCauseIds.add(c.id);
         reviewerRepairFeedback.push(
         'TASK_EFFECT_NOT_SUPPORTED: The original general causal fact does '
         +'not independently explain the observed effect or function. '
         +'Find a more specific original; do not invent a mechanism.');
        }
        }
       if(planned?.leadClaimIds?.includes(originalId(c.id))       &&!plannedLead.includes(c.id))plannedLead.push(c.id);
      if(planned?.distinctionClaimIds?.includes(originalId(c.id))
       &&!plannedDistinction.includes(c.id))plannedDistinction.push(c.id);
    });
   // Qwen's optional next check must independently satisfy the existing
   // read-only, current-USER-focus and non-intervention gates. It carries
   // no publisher diagnosis or operation rights and no source citation.
    if((sourceAdmitted.length||((input.requireDiscriminatingNextCheck
      ||input.isFollowupObservationDecision)&&approved.size))
     &&!approvedReadOnlyCheck){
     if(input.requireDiscriminatingNextCheck||input.isFollowupObservationDecision){
      for(const candidate of [draft.nextCheck,...(draft.nextCheckChoices??[])]){
       if(typeof candidate!=='string')continue;
       const admitted=admitAquaG3DiscriminatingCheck(
        candidate,question,[...approved.values()],
        {requireSourceOrTimeline:input.requireEvidenceTaskRelation===true});
       if(admitted){approvedReadOnlyCheck=admitted;break;}
       }
      }else if(typeof draft.nextCheck==='string'){      approvedReadOnlyCheck=admitAquaSourceBoundReadOnlyCheck(
       draft.nextCheck,question,[question,...historyUser].join(' '));
     }
    }
    // Only two verbatim CURRENT USER observations + a separately reviewed
    // directly relevant causal claim can form a passive timeline check.
    // It adds NO scientific fact and still passes the original read-only
    // discriminator. Unrelated source/background is never sufficient.
    if(!approvedReadOnlyCheck&&input.requireDiscriminatingNextCheck
     &&input.requireEvidenceTaskRelation===true
     &&input.requireTaskEffectProof&&directEffectCauseClaimIds.size>0
     &&historyUser.length===0){
      const checkedCauses=[...approved.values()].filter(c=>
       c.kind==='cause'&&directEffectCauseClaimIds.has(c.id));
      const currentUserTimeline=deriveAquaG3UserReportedTimelineCheck(
       question,checkedCauses);
      if(currentUserTimeline){
       approvedReadOnlyCheck=currentUserTimeline;
       userTimelineDiscriminator=true;
      }
    }
     // Comparisons also cover source-backed specific_function relationships
     // when the independently reviewed CAUSE, literal original consequence,
     // two distinct USER observations and source direction all agree.
     // Generic-background, sign-only, or unreviewed mechanisms stay blocked.
     if(input.requireDiscriminatingNextCheck
      &&input.requireEvidenceTaskRelation
      &&input.requireTaskEffectProof
      &&specificCauseClaimIds.size>0&&historyUser.length===0){
      const checkedCauses=[...approved.values()].filter(c=>
       c.kind==='cause'&&specificCauseClaimIds.has(c.id));
      const checkedTimeline=deriveAquaG3UserReportedTimelineCheck(
       question,checkedCauses);
      const contrast=checkedTimeline
       ?deriveAquaG3ReviewedOutcomeContrast(
        question,checkedTimeline,checkedCauses):null;
      if(contrast){
       approvedReadOnlyCheck=checkedTimeline;
       approvedOutcomeContrast=contrast;
       userTimelineDiscriminator=true;
      }
     }
     for(const denied of checked.rejected){
    const sourceClaim=newClaims.find(c=>c.id===denied.claimId);
    const modelDecision=decisions.find(d=>d.id===denied.claimId
     &&d.passageId===sourceClaim?.passageId);
     if(!sourceClaim||!modelDecision?.reason)continue;
     if(denied.reason==='publisher_modality_not_strong_enough_for_claim'
       &&modelDecision.status==='supported'
       &&modelDecision.questionRelevance===true
       &&modelDecision.supportAxes
       &&Object.values(modelDecision.supportAxes).every(Boolean)){
       const weakened=sourceClaim.text.replace(
        /(?:通常|往往|常常|一般会|大多数|多数|多半|大概率|基本都|几乎都)/u,
        '可能');
       if(weakened!==sourceClaim.text&&weakened.length>=8
        &&!originalModalityOversold(modelDecision.originalSpan,weakened)){
        sourceModalityRepairIds.add(sourceClaim.passageId);
        boundedModalityCorrections.set(sourceClaim.passageId,{
         ...sourceClaim,id:sourceClaim.id+':bounded-rewrite',text:weakened
        });
       }
     }
      // A descriptive English publisher pattern is not a direct cause.
      // Correct only the Writer's unsupported conclusion, then force a
      // second independent review against this SAME immutable original.
      if(denied.reason==='model_cause_not_present_in_original_predicate'
       &&sourceClaim.kind==='cause'
       &&modelDecision.status==='supported'
       &&modelDecision.questionRelevance===true
       &&modelDecision.supportAxes
       &&Object.values(modelDecision.supportAxes).every(Boolean)){
       const original=seenPassages.get(sourceClaim.passageId);
       const span=modelDecision.originalSpan;
       if(original&&span.length>=12&&passageContext(original).includes(span)
        &&!originalHasCausalPredicate(span)){
        const pieces=sourceClaim.text.split(
         /[，,]?(?:所以|因此|因而|从而|这(?:表明|说明|意味着)|意味着)/u);
        const bounded=pieces[0]?.replace(/[，,。；;\s]+$/gu,'').trim()??'';
        if(pieces.length>1&&bounded.length>=12
         &&!chineseHasCausalPredicate(bounded)
         &&!personalCertainty(bounded)
         &&!originalModalityOversold(span,bounded)
         &&noPhysicalInstructions(bounded,span,'observation')){
         sourceRelationRepairIds.add(sourceClaim.passageId);
         boundedRelationCorrections.set(sourceClaim.passageId,{
          ...sourceClaim,id:sourceClaim.id+':reviewed-observation',
          kind:'observation',text:bounded
         });
        }
       }
      }
     // permission to cite a source or perform a physical action.
    const bounded=modelDecision.reason.replace(/[\r\n<>]/gu,' ').slice(0,230);
    reviewerRepairFeedback.push('REJECTED_CLAIM='+sourceClaim.text.slice(0,115)
     +' REVIEW_GAP='+bounded);
   }
    rejected.push(...checked.rejected,...dependentRejected);
    if(input.onAuditedAttempt){
     const assessed=assessAquaG3FirstAnswerTask({question,
      claims:[...approved.values()],passages:[...seenPassages.values()],
      specificCauseIds:input.requireTaskEffectProof
       ?[...specificCauseClaimIds]:undefined});
     input.onAuditedAttempt({attempt:attempt+1,
      sourceIds:[...seenPassages.keys()],
     ...(omittedReviewRecovery?{omittedReviewRecovery}:{}),
      approved:[...approved.values()].map(c=>({id:c.id,sourceId:c.passageId,kind:c.kind})),
      ...(process.env.AQUA_G3_WRITER_REVIEWER_DIAG_CANARY==='1'?{
       draftEvidence:newClaims.map(c=>({id:c.id,sourceId:c.passageId,
        kind:c.kind,writerText:c.text,
        originalEnglish:seenPassages.get(c.passageId)?.text??''}))}:{}),
      reviewed:decisions.map(d=>({id:d.id,sourceId:d.passageId,status:d.status,
       relation:d.verifiedRelation,reason:d.reason.slice(0,240),
       axes:d.supportAxes,questionRelevance:d.questionRelevance===true,
       taskEffectRelation:d.taskEffectProof?.relation??null,
       sourceEffectProofAdmitted:specificCauseClaimIds.has(d.id),
       ...(process.env.AQUA_G3_WRITER_REVIEWER_DIAG_CANARY==='1'?{
        atomicAccepted:sourceAdmitted.some(c=>c.id===d.id&&c.passageId===d.passageId),
        atomicRejectionReason:[...checked.rejected,...dependentRejected]
         .find(x=>x.claimId===d.id)?.reason??null,
        originalSpan:d.originalSpan,
        questionFocusQuote:d.taskEffectProof?.questionFocusQuote??'',
        originalEffectQuote:d.taskEffectProof?.originalEffectQuote??'',
        alternativeCoverage:d.alternativeCoverage??null}:{} )})),
      rejected:[...checked.rejected,...dependentRejected]
       .map(d=>({claimId:d.claimId,reason:d.reason})),
      taskLevel:assessed.level,taskComplete:assessed.fullyAnswered,
      ...(process.env.AQUA_G3_WRITER_REVIEWER_DIAG_CANARY==='1'?{
       comparedSides:comparedSides??[],
       sideAuditEnabled,
       reviewerVerifiedSides:[...admittedAlternativeProofs.entries()]
        .map(([userQuote,proof])=>({userQuote,claimId:proof.claimId,
         sourceDocumentId:proof.documentId,originalConditionQuote:proof.quote,
         originalEffectQuote:proof.originalEffectQuote,
         questionFocusQuote:proof.questionFocusQuote,
         direction:proof.direction})),
       reviewedBothAlternatives:reviewedBothAlternatives()
      }:{}),
      nextCheckAdmitted:Boolean(approvedReadOnlyCheck)});
    }
    if(complete())break;
    // Once two DISTINCT SHA-verified publisher facts have been admitted by
    // independent NLI, including a genuinely new visible condition/outcome,
    // an unapproved read-only check is a PRODUCT GAP, not automatically a
    // reason to keep generating/reranking broad source paragraphs. Preserve
    // both true facts as a specific PARTIAL and stop here. This avoids the
    // expensive second rank+Writer+Reviewer (3 extra model calls) without
    // upgrading the task to complete or fabricating a safety action.
    if(input.recoverOmittedReviewerAtoms===true
     &&input.requireEvidenceTaskRelation===true
     &&input.requireDiscriminatingNextCheck===true
     &&!approvedReadOnlyCheck){
      const independentDocuments=new Set([...approved.values()]
       .map(c=>seenPassages.get(c.passageId)?.documentId)
       .filter((id):id is string=>typeof id==='string'));
      const differentVisibleResult=[...approved.values()].some(c=>
       (c.kind==='condition'||c.kind==='observation')
       &&aquaG3SourceInformationGain(question,[c.text]));
      if(independentDocuments.size>=2&&differentVisibleResult){
       sourceGapReason='reviewed_distinction_no_safe_next_check';
       break;
      }
    }
    // Strict evidence-task mode: the initial Writer may already have used
    // every passage actually selected by retrieval. If its read-only
    // discriminator failed independent admission, a second Writer over the
    // SAME consumed evidence cannot manufacture a new publisher-backed sign
    // or establish an unproved effect (e.g. efficiency != outlet flow).
    // Stop as PARTIAL and leave the missing relation for source acquisition.
    // Still allow a second pass for a previously unclaimed REAL passage or
    // an independently identified, bounded wording/relation correction.
    const noUnclaimedSelectedPassage=[...seenPassages.values()].every(p=>
     attemptedPassageIds.has(p.id));
    // The first selected documents being exhausted is NOT the same as the
    // verified corpus being exhausted. For a source-backed but incomplete
    // task, allow ONE fresh rank over unseen SHA-verified publisher passages.
    // The ranker may return []: that is a legitimate evidence gap. This
    // grants no source fact or task-completion permission, and runs at most
    // once (the outer loop is bounded to two passes).
    const unreadVerifiedPassages=all.some(p=>!seenPassages.has(p.id));
    if(input.requireEvidenceTaskRelation===true
     &&input.requireDiscriminatingNextCheck===true
     &&attempt===0&&approved.size>0&&!approvedReadOnlyCheck
     &&noUnclaimedSelectedPassage&&!unreadVerifiedPassages
     &&sourceModalityRepairIds.size===0&&sourceRelationRepairIds.size===0){
     sourceGapReason='exhausted_selected_source_no_discriminator';
     break;
    }
    // An incomplete answer is still INCOMPLETE when a Kimi budget expires.
    // Stop before launching a doomed second retrieval; retain only claims
    // already admitted by the independent, exact-publisher review.
    if(input.shouldContinueAfterAuditedAttempt
     &&!input.shouldContinueAfterAuditedAttempt())break;
    // An independently reviewed GENERAL pattern may be a useful bounded
    // answer, but it is not a mechanism. A second broad source search solely
    // to force a `cause` label previously fetched unrelated algae/water facts
     // and doubled Qwen calls. Stop transparently PARTIAL rather than invent.
    if(input.requireEvidenceTaskRelation&&attempt===0
     &&!input.isFollowupObservationDecision){   const task=assessAquaG3FirstAnswerTask({question,
    claims:[...approved.values()],passages:[...seenPassages.values()],
    specificCauseIds:input.requireTaskEffectProof
     ?[...specificCauseClaimIds]:undefined});
   if(task.intent==='explain_why'
    &&task.roles.some(r=>r.relation==='source_general_explanation')
    &&!task.hasSourceSupportedCause)break;
   }
  }catch(error){
   // The first pass has nothing approved to show. An explicit abort or
   // programmer error must also propagate rather than becoming a success.
   const isModelFailure=/(?:AQUA_MODELSCOPE_|MODEL_CALL_FAILED|QWEN_|OLLAMA_)/u
    .test(String(error));
   if(attempt===0||approved.size===0||!isModelFailure
    ||(error instanceof Error&&error.name==='AbortError'))throw error;
   rejected.push({claimId:'retry',reason:'audited_retry_model_failed'});
   break;
  }
  }
  // A source-backed fact with no discriminating safe next check is
  // more useful than an invented "observe whether it keeps changing" step.
  // A next step is OPTIONAL and may only survive the original read-only
  // and task-value checks above. Never construct a check to fill a slot.
  // A negative certainty answer may reuse the exact USER proposition,
  // never as publisher proof. It must not invent a product diagnosis.
  const userProofPhrase=question.match(
   /(?:证明|确定|确认|断定|确诊|认定)[^？?。；;\n]{2,48}/u)?.[0]
   .replace(/[吗呢啊呀]$/u,'').trim()??null;
  return{
  status:complete()?'complete':approved.size?'partial':'no_verified_passages',
  userQuestion:question,
  answer:approved.size?answer():
   '没有取得足以回答这一问题的原文证据；目前不能确认具体原因。',
     claims:[...approved.values()],rejected,
     ...(sideAuditEnabled?{
      alternativeSideAuditEnabled:true,
      reviewedBothAlternatives:reviewedBothAlternatives(),
      reviewedAlternativeClaimIds:[...new Set(
       [...admittedAlternativeProofs.values()].map(x=>x.claimId))]}:{}),
     ...(input.requireTaskEffectProof?{
       specificCauseIds:[...specificCauseClaimIds],
       relatedGeneralCauseIds:[...relatedGeneralCauseIds]
       }:{}),
      articlePlan:{leadClaimIds:plannedLead,distinctionClaimIds:plannedDistinction},
      ...(input.requireEvidenceTaskRelation?{
       taskQuality:assessAquaG3FirstAnswerTask({
        question,claims:[...approved.values()],
        passages:[...seenPassages.values()],
        specificCauseIds:input.requireTaskEffectProof?[...specificCauseClaimIds]:undefined
       })}:{}),
       readOnlyCheck:approved.size?approvedReadOnlyCheck:null,
       readOnlyOutcomeContrast:approved.size?approvedOutcomeContrast:null,
      epistemicBoundary:approved.size&&asksToProveIndividual(question)      ?'不能仅凭当前观察'+(userProofPhrase??'确定所问的具体结论')+'。'
    :null,
  sourcePassages:[...seenPassages.values()],
  retrievalAttempts,generationAttempts,
  sourceGapReason,
  completeForQuestion:complete(),
  citationPermission:'publisher_excerpt_model_NLI_pilot_not_expert_authority',
 };
}
