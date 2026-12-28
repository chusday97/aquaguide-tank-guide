/** G3 local canary: server-owned, ephemeral source-reviewed cross-turn evidence.
 * A user/assistant history message is never evidence authority. No production
 * persistence, no diagnoses, no intervention permissions. */
import {createHash,randomBytes} from 'node:crypto';
import {indexAquaOriginalDocuments,originalHasCausalPredicate,
 chineseHasCausalPredicate,type AquaDocumentClaim,
 type AquaDocumentLoopResult,type AquaOriginalPassage} from './aqua-rag-m0-document-first-shadow';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {extractAquaG3ReportedResultClauses} from './aqua-g3-visible-outcome-coverage';
import {extractAquaG3ComparedSides} from './aqua-rag-m0-discriminating-next-check';

type Cause=Readonly<{
  text:string; passageId:string; documentId:string;
  originalEnglish:string; url:string; publisher:string; textSha256:string;
  /** direct proof vs independently approved RELATED general relation. */
  scope?:'direct'|'related_general';
}>;
type UserObservation=Readonly<{
  text:string; decision:'initial'|'supports'|'weakens'|'unresolved';
  provenance:'user_only_not_publisher';
}>;
type RecordRow=Readonly<{
  key:string; created:number; cause:readonly Cause[];
  /** Independently audited indication, NEVER an inferred diagnosis. */
  signs:readonly Cause[];
  userObservations:readonly UserObservation[];
}>;
type Msg={role:'system'|'user'|'assistant';content:string};
type Model=(messages:Msg[],signal?:AbortSignal)=>Promise<string>;
/** Reviewed source knowledge remains the only scientific authority.
 * Missing-evidence labels describe what could not be compared, not a new
 * diagnosis or a compulsory observation task. */
export type AquaG3MissingEvidence=Readonly<{
 kind:'source_condition_unreported'|'observation_onset_unknown'
  |'source_effect_link_unverified';
 /** Exact substring of the PREVIOUSLY four-axis-reviewed Chinese claim. */
 sourceConditionQuote?:string;
 /** Exact substring of this turn's USER observation, never a model fact. */
 userEffectQuote?:string;
}>;
export type ReasonUpdate=Readonly<{
  status:'supports'|'weakens'|'unresolved';
  approval:'independent_comparison'|'conservative_no_inference';
  explanation:string; limit:string; observedQuote:string;
  cause:Cause;
  missingEvidence?:AquaG3MissingEvidence;
  /** Second independent Reviewer assessed EACH user-visible new result,
   * against this exact original. Partial coverage stays explicit. */
    /** Exact USER result spans vetted by Reviewer-1, not an LLM assertion. */
  firstReviewerMatchedClauses?:readonly string[];
outcomeCoverage?:readonly Readonly<{
   userClause:string;status:'supports'|'weakens'|'unresolved';
  }>[];
  /** Literal publisher/user spans accepted by the SAME independent
   * comparative reviewer and all subsequent exact-substring gates.
   * Never present freeform model explanations as scientific proof. */
  comparisonProof?:Readonly<{
   sourceConditionQuote:string;sourceOutcomeQuote:string;
   userConditionQuote:string;userNewOutcomeQuote:string;
  }>;
}>;
const parse=(s:string):Record<string,unknown>=>{
  try{const x=JSON.parse(s);return x&&typeof x==='object'&&!Array.isArray(x)?x:{};}
  catch{return {};}
};
const str=(x:unknown)=>typeof x==='string'?x.trim():'';
const status=(x:unknown)=>x==='supports'||x==='weakens'||x==='unresolved'?x:null;
const keyOf=(salt:string,priorUser:string,priorAssistant:string)=>
 createHash('sha256').update(JSON.stringify([salt,priorUser,priorAssistant])).digest('hex');
const MAX=24,MAX_AGE=25*60*1000;
/** Do not turn the model's arbitrary 'missing X' prose into a user fact.
 * A checkable condition must literally occur in the applicable conditional
 * part of a SHA-revalidated, previously approved Chinese source claim, and
 * must not be a condition that the user has ALREADY supplied verbatim. */
const sourceConditionNotReported=(claim:string,proposed:string,
 observations:readonly string[]):string|null=>{
 const quote=str(proposed);
 if(quote.length<4||quote.length>44||!claim.includes(quote))return null;
 const conditional=claim.match(/(?:如果|若|当|只要|假如)([^。；;]{4,100}?)(?:[，,]|就|则|会|可能)/u)?.[1]??'';
 if(!conditional.includes(quote))return null;
 // Equivalent information can use synonyms; exact-match rejection is only
 // a conservative guard, not a proof that the fact is actually absent.
 if(observations.some(s=>s.includes(quote)))return null;
 if(/(?:病名|一定|肯定|确诊|用药|服药|断电|拆开)/u.test(quote))return null;
 return quote;
};


/** A first discovery is not proof of when a condition began, even if
 * users say '今天才第一次发现' without the word '后来'. This is a temporal
 * semantics guard, not a scientific causal inference. */
const reportsFirstNotice=(q:string)=>
 /(?:后来|之后|后面).{0,12}(?:才|第一次).{0,8}(?:看到|注意到|发现|观察到)|(?:(?<!刚)才|第一次).{0,8}(?:发现|看到|注意到|观察到)/u.test(q);
/** A claim about an outcome becoming LESS severe / recovering / settling
 * is not justified by a source that only explains why the outcome initially
 * occurs. This general direction gate is in addition to independent NLI.
 * It never creates a physical mechanism, threshold or intervention.
 */
const sourceExplainsReportedResolution=(userEffect:string,sourceOutcomeQuote:string)=>{
 const resolving=/(?:比.{0,12}(?:清|少|好|轻|低|弱|慢)|(?:变得?|更加|越来越|逐渐|更)(?:清|少|好|轻|稳定)|(?:浑浊|症状|颗粒|噪音|异常).{0,8}(?:减少|减轻|消退|下降)|(?:减少|消退|变清|好转|恢复|改善|减轻|逐渐消失))/u
  .test(userEffect);
 if(!resolving)return true;
 // Require an explicit effect in the SAME original outcome fragment
 // independently selected by Reviewer. Same-topic source is insufficient.
 return /\b(?:settle(?:s|d|ment)?|settling|clear(?:s|ed|er|ing)?|improv(?:e|es|ed|ing)|decreas(?:e|es|ed|ing)|reduc(?:e|es|ed|ing)|recover(?:s|ed|ing)?|disappear(?:s|ed|ing)?|dissipat(?:e|es|ed|ing)|fade(?:s|d)?|remov(?:e|es|ed|ing)|declin(?:e|es|ed|ing)|less|lower|subsid(?:e|es|ed|ing))\b/iu
  .test(sourceOutcomeQuote);
};

/** Distinguish a user's past intervention/context from a newly OBSERVED
 * result. An action can be used as a user condition, never by itself as the
 * measured effect that a Publisher causal relationship predicts. This is a
 * semantic-role check, not a prebuilt aquarium diagnosis or a source fact.
 */
const userActionInsteadOfObservedOutcome=(quote:string)=>
 /(?:调整|调节|更换|清洗|清理|修理|拆卸|拆开|安装|添加|换水|投喂|喂食|投药|投料|移栽|种植|搬动|打开|关闭|启动|设置|擦拭)(?:过|了|完|之后|以前|前|后|一下)/u.test(quote)
 &&!/(?:之后|以后|随后|接着).{2,35}(?:变|出现|增加|减少|下降|消失|更|恢复|异常|发出|发生)/u.test(quote);

/** Publisher excerpt positions are generated from the SHA-matched ORIGINAL.
 * An ID selects an exact substring; it never fuzzy-repairs a fabricated
 * quotation or licenses a scientific relationship. */
const sourceSpanChoices=(original:string)=>original
 .split(/,\s+|;\s+/u).map(text=>text.trim())
 .filter(text=>text.length>=6).slice(0,12)
 .map((text,id)=>({id,text}));
const selectedSourceQuote=(raw:unknown,id:unknown,original:string)=>{
 const quote=str(raw);
 // Explicitly fabricated/nonliteral model quotes MUST remain invalid.
 if(quote)return quote;
 if(!Number.isInteger(id)||Number(id)<0)return '';
 return sourceSpanChoices(original).find(x=>x.id===id)?.text??'';
};

/** Separate blinded OUTCOME-only review. The first Reviewer can correctly
 * quote the page and the user yet mistake "new leaves remain upright"
 * for a source's prediction "old leaf detaches at leaf-stalk end".
 * No self-declared NLI flag from the FIRST Reviewer can bypass this.
 * Same-model separate invocation is still a LIMITED LLM review, not an
 * expert certification; absent/invalid/failed checks stay unresolved. */
// Immutable, server-derived binding to ONE already literal-verified pair.
// The second Reviewer judges the pair's semantics, not its ability to
// retype original English or the user's Chinese observation verbatim.
const outcomePairId=(index:number,sourceEffect:string,userEffect:string)=>
 createHash('sha256').update(JSON.stringify([index,sourceEffect,userEffect]))
  .digest('hex').slice(0,20);

async function gateDirectionalOutcomeCorrespondence(input:{
 updates:readonly ReasonUpdate[];currentUser:string;priorUserFacts:readonly string[];
 generate:Model;signal?:AbortSignal;
 /** A two-sided task forces the existing per-visible-outcome second Reviewer. */
 requireExactVisibleOutcomeReview?:boolean;
 onFailure?:(reason:'transport'|'invalid_review_envelope')=>void;
 onSecondDispositionAudit?:(row:Readonly<{
  index:number;firstStatus:'supports'|'weakens';
  finalStatus:'supports'|'weakens'|'unresolved';
  expectedOutcomes:number;reviewerOutcomes:number;confirmedOutcomes:number;
  reasonCodes:readonly string[];
 }>)=>void;
}):Promise<ReasonUpdate[]>{
 if(process.env.AQUA_G3_OUTCOME_RELATION_SECOND_REVIEW_CANARY!=='1'
  &&input.requireExactVisibleOutcomeReview!==true)
  return [...input.updates];
 const userClauses=extractAquaG3ReportedResultClauses(
  input.currentUser,input.priorUserFacts);
 const verifyEveryVisibleResult=(process.env.AQUA_G3_MULTI_VISIBLE_OUTCOME_AUDIT_CANARY==='1'
  ||input.requireExactVisibleOutcomeReview===true)
  &&userClauses.length>=2;
 const candidates=input.updates.flatMap((u,index)=>
  u.status!=='unresolved'&&u.comparisonProof
   ?[{index,pairId:outcomePairId(index,
      u.comparisonProof.sourceOutcomeQuote,u.comparisonProof.userNewOutcomeQuote),
     publisherOriginal:u.cause.originalEnglish,
     previouslyReviewedChinese:u.cause.text,
     sourceConditionQuote:u.comparisonProof.sourceConditionQuote,
     sourceOutcomeQuote:u.comparisonProof.sourceOutcomeQuote,
     userConditionQuote:u.comparisonProof.userConditionQuote,
     userNewOutcomeQuote:u.comparisonProof.userNewOutcomeQuote,
     ...(verifyEveryVisibleResult?{reportedVisibleClauses:userClauses}:{}),
     proposedRelation:u.status}]
   :[]);
 if(!candidates.length)return [...input.updates];
 let checks:Record<string,unknown>[]=[];
 try{
  const response=parse(await input.generate([
   {role:'system',content:'AQUA_G3_OUTCOME_RELATION_INDEPENDENT_REVIEW AQUA_G3_REVIEW_USER_FOCUS_VERBATIM。你是独立第二道跨语言结果关系审查员，不知道上游Reviewer给了什么结论，也不能采纳其自由文本理由。对每条原始Publisher英文的实际**结果/对象/变化方向**和USER当轮新报告的结果逐项对齐。先问：原文预测的是哪一个可观察对象与属性的变化？用户新说的是同一个对象、同一种属性、同一变化方向吗？原文描述某对象的一种变化，不等于预测该对象其他属性或另一对象的状态；原文解释一个现象的发生，不自动证明该现象的减轻或恢复。额外检查这真是新结果而不是重复旧USER、只是一个已做的动作或与原文无关的同时现象。若只是相关、机制未证实、对象/结果不同必须false。不能基于缺失迹象削弱解释，除非原文明确必要条件且USER明确否认。每条候选的pairId由程序将上一道已逐字核验的原文结果和用户新观察配对后计算；你只能对这**指定的一对**判断，不能替换成当前USER的另一条观察，也不必重新复制英文或中文原句。返回每条输入pairId完全相同的值，否则将被拒绝。若输入含reportedVisibleClauses，必须针对每一个USER逐字短句独立输出outcomes一条（禁止漏项/重复/换成别的观察），不能只选一条恰好符合的现象代表其他结果；每条分别判断是否是新增物理观察，以及Publisher同一段原文是否直接解释该对象、该属性、同一变化方向。sourceConditionQuote/sourceOutcomeQuote是各自原文连续逐字短句。若原文只说结果发生，USER说结果好转，不算直接支持；仅原文有明确necessary condition且USER逐字否定同一必要条件、同时确实报告原文预期的结果，才可提议weakens。不能把未观察到某个迹象当作必要条件否定。outcomes只允许关系supports|weakens|unresolved；其他情形unresolved。逐条输出JSON {"checks":[{"index":0,"pairId":"按输入原样复制","sameObservableTarget":true,"sameObservedProperty":true,"directionAndTimeSupported":true,"effectIsActuallyNew":true,"sourceExplicitlyConnectsConditionAndEffect":true,"uncertaintyPreserved":true,"noNewCauseOrAction":true,"necessaryConditionIsExplicit":false,"sameNecessaryConditionTarget":false,"userExplicitlyNegatedNecessary":false,"necessarySourceQuote":"","userNegatedConditionQuote":"","outcomes":[{"userClause":"输入中的USER逐字短句","isObservedPhysicalResult":true,"isNewComparedWithPrior":true,"relation":"supports|weakens|unresolved","sourceConditionQuote":"原文连续片段或空","sourceOutcomeQuote":"原文连续片段或空","sameObservableTarget":true,"sameObservedProperty":true,"directionAndTimeSupported":true,"sourceConnectsConditionAndOutcome":true}]}]}。没有reportedVisibleClauses则可省略outcomes。不新增科学资料、不提供治疗、电气或其他操作。所有true必须分别有证据，无法确认用false。'},
   {role:'user',content:JSON.stringify({currentUserObservation:input.currentUser,
     previousUserObservations:input.priorUserFacts.slice(-2),candidates})}
  ],input.signal));
  if(!Array.isArray(response.checks)){input.onFailure?.('invalid_review_envelope');}
  else checks=response.checks.filter(v=>v&&typeof v==='object'&&!Array.isArray(v)) as Record<string,unknown>[];
 }catch{input.onFailure?.('transport');}
 return input.updates.map((u,index)=>{
  if(u.status==='unresolved'||!u.comparisonProof)return u;
  const matches=checks.filter(c=>c.index===index);
  const q=matches.length===1?matches[0]:{};
  const fixedPairId=outcomePairId(index,
   u.comparisonProof.sourceOutcomeQuote,u.comparisonProof.userNewOutcomeQuote);
  // Backward-compatible exact duplicate quotes remain valid for old tests.
  // In production prefer the immutable pair ID so a retyped but inaccurate
  // quote neither causes a false reject nor silently substitutes an outcome.
  const pairConfirmed=q.pairId===fixedPairId
    ||(q.sourceOutcomeQuote===u.comparisonProof.sourceOutcomeQuote
     &&q.userNewOutcomeQuote===u.comparisonProof.userNewOutcomeQuote);
  const weakensNeedsIndependentNecessaryProof=u.status==='weakens';
  const necessaryQuote=str(q.necessarySourceQuote);
  const negatedQuote=str(q.userNegatedConditionQuote);
  const explicitNecessary=/(?:\bonly\s+(?:if|when)\b|\bis\s+necessary\b|\brequired\s+for\b|\bcannot\s+without\b)/iu
   .test(necessaryQuote);
  const confirmedNecessaryRefutation=!weakensNeedsIndependentNecessaryProof
   ||(q.necessaryConditionIsExplicit===true
    &&q.sameNecessaryConditionTarget===true
    &&q.userExplicitlyNegatedNecessary===true
    &&necessaryQuote.length>=8
    &&u.cause.originalEnglish.includes(necessaryQuote)
    &&explicitNecessary
    &&negatedQuote.length>=3
    &&input.currentUser.includes(negatedQuote)
    &&/(?:没有|未曾|未见|从未|并未|不曾|不再|无)/u.test(negatedQuote));
  // Publisher-supported individual claims must also be checked against
  // EACH independently reported visible outcome, not just a convenient
  // chosen phrase. The extra rows are reviewed in the SAME second call:
  // there is no additional retrieval or model invocation.
  // Missing Reviewer-2 outcomes remain unresolved; no other result can
  // borrow their source approval. Any duplicate/unknown row fails closed.
  let completeCoverage=true,validCoverage=true;
  const outcomeCoverage:Array<NonNullable<ReasonUpdate['outcomeCoverage']>[number]>=[];
  if(verifyEveryVisibleResult){
   const rows:Record<string,unknown>[]=[];
   if(Array.isArray(q.outcomes))for(const entry of q.outcomes){
    if(entry&&typeof entry==='object'&&!Array.isArray(entry))
     rows.push(entry as Record<string,unknown>);
   }
   validCoverage=rows.length>0&&rows.length<=userClauses.length
    &&rows.every(row=>userClauses.includes(str(row.userClause))
     &&rows.filter(r=>r.userClause===row.userClause).length===1);
   completeCoverage=validCoverage&&rows.length===userClauses.length;
   if(validCoverage)for(const clause of userClauses){
    const row=rows.find(r=>r.userClause===clause);
    if(!row){outcomeCoverage.push({userClause:clause,status:'unresolved'});continue;}
    const sourceCondition=str(row.sourceConditionQuote);
    const sourceResult=str(row.sourceOutcomeQuote);
    const isResult=row.isObservedPhysicalResult===true
     &&row.isNewComparedWithPrior===true
     &&!input.priorUserFacts.some(p=>p.includes(clause));
    const exactEnglish=sourceCondition.length>=6&&sourceResult.length>=6
     &&sourceCondition!==sourceResult
     &&u.cause.originalEnglish.includes(sourceCondition)
     &&u.cause.originalEnglish.includes(sourceResult);
    const semantic=['sameObservableTarget','sameObservedProperty',
     'directionAndTimeSupported','sourceConnectsConditionAndOutcome']
     .every(k=>row[k]===true);
    const sourceRelationship=isResult&&exactEnglish&&semantic
     &&sourceExplainsReportedResolution(clause,sourceResult);
    // Require BOTH independent reviewers to approve this EXACT USER clause.
    const firstApproved=u.firstReviewerMatchedClauses?.includes(clause)===true;
    const confirmed=firstApproved&&(
     (row.relation==='supports'&&u.status==='supports'&&sourceRelationship)
     ||(row.relation==='weakens'&&u.status==='weakens'
       &&sourceRelationship&&confirmedNecessaryRefutation));
    outcomeCoverage.push({userClause:clause,
     status:confirmed?u.status:'unresolved'});
   }
  }
  const primaryMatched=!verifyEveryVisibleResult
   ||(validCoverage&&outcomeCoverage.some(row=>
     row.status===u.status
     &&(row.userClause.includes(u.comparisonProof!.userNewOutcomeQuote)
      ||u.comparisonProof!.userNewOutcomeQuote.includes(row.userClause))));
  const accepted=pairConfirmed
   &&['sameObservableTarget','sameObservedProperty','directionAndTimeSupported',      'effectIsActuallyNew','sourceExplicitlyConnectsConditionAndEffect',
      'uncertaintyPreserved','noNewCauseOrAction'].every(k=>q[k]===true)
    &&u.cause.originalEnglish.includes(u.comparisonProof.sourceOutcomeQuote)
    &&input.currentUser.includes(u.comparisonProof.userNewOutcomeQuote);
  const admitted=accepted&&confirmedNecessaryRefutation&&primaryMatched
   &&(u.status!=='weakens'||completeCoverage);
  const reasonCodes=[
   ...(matches.length!==1?['SECOND_REVIEWER_INDEX_COUNT_INVALID']:[]),
   ...(!pairConfirmed?['SOURCE_USER_PAIR_ID_MISMATCH']:[]),
   ...(!accepted?['SECOND_REVIEWER_SEMANTIC_AXES_INCOMPLETE']:[]),
   ...(!validCoverage?['SECOND_REVIEWER_OUTCOME_ROWS_INVALID']:[]),
   ...(validCoverage&&!completeCoverage?['SECOND_REVIEWER_PARTIAL_OUTCOME_MATRIX']:[]),
   ...(!primaryMatched?['NO_SAME_CLAUSE_DOUBLE_REVIEW_SUPPORT']:[]),
   ...(!confirmedNecessaryRefutation?['NECESSARY_CONDITION_NOT_INDEPENDENTLY_CONFIRMED']:[]),
   ...(u.status==='weakens'&&!completeCoverage?['WEAKEN_REQUIRES_COMPLETE_REVIEW']:[])
  ];
  input.onSecondDispositionAudit?.({index,firstStatus:u.status,
   finalStatus:admitted?u.status:'unresolved',
   expectedOutcomes:verifyEveryVisibleResult?userClauses.length:0,
   reviewerOutcomes:Array.isArray(q.outcomes)?q.outcomes.length:0,
   confirmedOutcomes:outcomeCoverage.filter(x=>x.status===u.status).length,
   reasonCodes});
  if(admitted)return{...u,...(verifyEveryVisibleResult?{outcomeCoverage}:{})};
  return{...u,status:'unresolved',approval:'conservative_no_inference',
   ...(verifyEveryVisibleResult&&validCoverage?{outcomeCoverage}:{}),
   comparisonProof:undefined,
   missingEvidence:{kind:'source_effect_link_unverified',
    userEffectQuote:u.comparisonProof.userNewOutcomeQuote}}; });
}

/** In-memory per-runner ledger keyed to the EXACT server-visible answer.
 * Reviewed public publisher facts and last three USER-only observation
 * summaries live in this bounded local memory (not durable, not a source).
 * User text is only one component of an opaque hashed conversation key. */
export function createAquaG3EvidenceLedger(){
 const salt=randomBytes(24).toString('hex');
 const rows=new Map<string,RecordRow>();
 return{
  put(priorUser:string,assistantText:string,result:AquaDocumentLoopResult){
   const indexed=new Map(result.sourcePassages.map(p=>[p.id,p]));
   const allowed=result.specificCauseIds?new Set(result.specificCauseIds):null;
   const related=new Set(result.relatedGeneralCauseIds??[]);
   // Scientific approval != being the fact the user actually saw. The
   // Writer may approve multiple unrelated causes, while the projector
   // shows only one. The next turn MUST NOT select a hidden cause by index.
   // The projector prints each approved atom verbatim (minus final period)
   // with [S#]. Require this exact displayed atom and keep SHA checking.
   const visibleClaim=(c:AquaDocumentClaim)=>{
    const atom=c.text.replace(/[。；;\s]+$/gu,'').trim();
    return atom.length>=8&&assistantText.includes(atom);
   };
   const approvedConditionalObservation=(c:AquaDocumentClaim)=>{
    if(c.kind!=='observation'||!visibleClaim(c))return false;
    const original=indexed.get(c.passageId);
    // Writer category labels are not the science authority: a separately
    // reviewed observational atom can express an exact publisher condition
    // and consequence. Carry it only as RELATED GENERAL, never as a proven
    // individual cause or action license. Both language predicates required.
    return Boolean(original&&originalHasCausalPredicate(original.text)
     &&chineseHasCausalPredicate(c.text));
   };
   const cause=result.claims.filter(c=>visibleClaim(c)
     &&((c.kind==='cause'
       &&(!allowed||allowed.has(c.id)||related.has(c.id)
        ||process.env.AQUA_G3_REAL_WRITER_ATOMIC_REVIEW_CANARY==='1'))
      ||approvedConditionalObservation(c)))
     .map((c:AquaDocumentClaim):Cause|null=>{
      const p=indexed.get(c.passageId);
      return p?{text:c.text,passageId:p.id,documentId:p.documentId,
       originalEnglish:p.text,url:p.url,publisher:p.publisher,
       textSha256:p.textSha256,
       scope:c.kind==='cause'&&allowed?.has(c.id)
        ?'direct':'related_general'}:null;
     }).filter((x):x is Cause=>x!==null);
   // Carry every prior source-reviewed fact VISIBLE to the user, not just
   // a 'cause' label. This local mode grants no individual scientific proof.
   // A two-sided USER comparison must preserve every independently approved
   // VISIBLE atom, not only Writer-labeled causes. Otherwise the next turn
   // silently drops the particle observation while retaining bacteria.
   // This affects only the ephemeral SHA-revalidated context, NEVER proof
   // of an individual diagnosis or a stocking/action permission.
   const retainComparedEvidence=process.env.AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY==='1'
    &&Boolean(extractAquaG3ComparedSides(priorUser));
   const extra=(process.env.AQUA_G3_MULTI_SOURCE_FOLLOWUP_REVIEW_CANARY==='1'
    ||retainComparedEvidence)
    ?result.claims.filter(c=>c.kind!=='cause'&&visibleClaim(c)
      &&indexed.has(c.passageId)).map(c=>{
       const p=indexed.get(c.passageId)!;
       return{text:c.text,passageId:p.id,documentId:p.documentId,
        originalEnglish:p.text,url:p.url,publisher:p.publisher,
        textSha256:p.textSha256,scope:'related_general' as const};
      }):[];
   const allVisible=[...new Map([...cause,...extra].map(c=>[
    c.documentId+'#'+c.passageId,c] as const)).values()].slice(0,3);
   const admittedSignIds=new Set(result.taskQuality?.roles.filter(role=>    role.relation==='source_indicative_sign').map(role=>role.claimId)??[]);
   const signs=result.claims.filter(c=>c.kind==='observation'
     &&admittedSignIds.has(c.id)&&visibleClaim(c)).map(c=>{
    const p=indexed.get(c.passageId);
    return p?{text:c.text,passageId:p.id,documentId:p.documentId,
     originalEnglish:p.text,url:p.url,publisher:p.publisher,textSha256:p.textSha256}:null;
   }).filter((x):x is Cause=>x!==null);
   if((!allVisible.length&&!signs.length)||!priorUser||!assistantText)return false;   const key=keyOf(salt,priorUser,assistantText);
   rows.set(key,{key,created:Date.now(),cause:allVisible,signs:signs.slice(0,3),    userObservations:[{text:priorUser.slice(0,400),decision:'initial',
     provenance:'user_only_not_publisher'}]});
   for(const [k,v] of rows)if(Date.now()-v.created>MAX_AGE)rows.delete(k);
   while(rows.size>MAX)rows.delete(rows.keys().next().value!);
   return true;
  },
  find(priorUser:string,assistantText:string):readonly Cause[]|null{
   const key=keyOf(salt,priorUser,assistantText),row=rows.get(key);
   if(!row||Date.now()-row.created>MAX_AGE)return null;
   // A stale publisher SHA, removed source, or modified corpus invalidates
   // the fact instead of silently accepting yesterday's reviewer decision.
   const corpus=buildAquaG3DocumentCorpus();
   const current=new Map(indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
     .map(p=>[p.id,p]));
   const fresh=row.cause.filter(c=>{
    const p=current.get(c.passageId);
    return p&&p.documentId===c.documentId&&p.textSha256===c.textSha256
      &&p.text===c.originalEnglish&&p.url===c.url;
   });
   return fresh.length?fresh:null;
  },
  findSigns(priorUser:string,priorAssistant:string):readonly Cause[]|null{
   const row=rows.get(keyOf(salt,priorUser,priorAssistant));
   if(!row||Date.now()-row.created>MAX_AGE||!row.signs.length)return null;
   const corpus=buildAquaG3DocumentCorpus();
   const current=new Map(indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
    .map(p=>[p.id,p]));
   const fresh=row.signs.filter(c=>{
    const p=current.get(c.passageId);
    return p&&p.documentId===c.documentId&&p.textSha256===c.textSha256
     &&p.text===c.originalEnglish&&p.url===c.url;
   });
   return fresh.length?fresh:null;
  },
  /** Preserve ALL previously visible, revalidated publisher facts. */
  carryMulti(priorUser:string,priorAssistant:string,currentUser:string,
   currentAssistant:string,updates:readonly ReasonUpdate[]){
   const row=rows.get(keyOf(salt,priorUser,priorAssistant));
   const fresh=this.find(priorUser,priorAssistant);
   if(!row||!fresh?.length||!currentUser||!currentAssistant||!updates.length
    ||updates.some(u=>!fresh.some(c=>c.documentId===u.cause.documentId
      &&c.textSha256===u.cause.textSha256)
      ||!currentUser.includes(u.observedQuote)))return false;
   const key=keyOf(salt,currentUser,currentAssistant);
   rows.set(key,{key,created:Date.now(),cause:fresh,signs:row.signs,
    userObservations:[...row.userObservations,
     {text:currentUser.slice(0,400),decision:'unresolved' as const,
      provenance:'user_only_not_publisher' as const}].slice(-3)});
   while(rows.size>MAX)rows.delete(rows.keys().next().value!);
   return true;
  },
  carrySign(priorUser:string,priorAssistant:string,currentUser:string,currentAssistant:string){
   const signs=this.findSigns(priorUser,priorAssistant);
   if(!signs||!currentUser||!currentAssistant)return false;
   const key=keyOf(salt,currentUser,currentAssistant);
   rows.set(key,{key,created:Date.now(),cause:[],signs,
    userObservations:[{text:currentUser.slice(0,400),decision:'unresolved',
      provenance:'user_only_not_publisher'}]});
   while(rows.size>MAX)rows.delete(rows.keys().next().value!);
   return true;
  },
  observations(priorUser:string,priorAssistant:string):readonly UserObservation[]{
   const row=rows.get(keyOf(salt,priorUser,priorAssistant));
   return row&&Date.now()-row.created<=MAX_AGE
    ?row.userObservations:[];
  },
  carry(priorUser:string,priorAssistant:string,currentUser:string,
   currentAssistant:string,delta:ReasonUpdate){
   const priorKey=keyOf(salt,priorUser,priorAssistant);
   const prior=rows.get(priorKey);
   if(!prior||Date.now()-prior.created>MAX_AGE
    ||!currentUser.includes(delta.observedQuote))return false;
   const cause=prior.cause.filter(c=>c.documentId===delta.cause.documentId
    &&c.textSha256===delta.cause.textSha256&&c.text===delta.cause.text);
   if(!cause.length)return false;
   const key=keyOf(salt,currentUser,currentAssistant);
   rows.set(key,{key,created:Date.now(),cause,signs:prior.signs,
    userObservations:[...prior.userObservations,
     {text:delta.observedQuote,decision:delta.status,
      provenance:'user_only_not_publisher' as const}].slice(-3)});
   while(rows.size>MAX)rows.delete(rows.keys().next().value!);
   return true;
  }
 };
}


/** Local G3: one INDEPENDENT qualitative comparison of new user observations
 * with an already source-reviewed and SHA-revalidated publisher fact.
 * No Writer or second Reviewer, no new scientific claim, no actions.
 * The prior ledger entry is the only source of fact authority.
 */
async function assessAquaG3SourceObservationOnePass(input:{
 currentUser:string;causes:readonly Cause[];generate:Model;signal?:AbortSignal;
 priorUserObservations?:readonly UserObservation[];
}):Promise<ReasonUpdate>{
 const {currentUser,causes,generate,signal}=input;
 const bounded=(c:Cause,observation:string):ReasonUpdate=>({
  status:'unresolved',approval:'conservative_no_inference',
  explanation:'',limit:'',observedQuote:observation.slice(0,140),cause:c,
  missingEvidence:{kind:'source_effect_link_unverified'}
 });
 const observation=currentUser.replace(/^(?:补充(?:说明)?|更新)[：:]?/u,'')
  .split(/[。？！?]/u)[0].trim().slice(0,140)||currentUser.slice(0,140);
 const first=causes[0];
 try{
  const answer=parse(await generate([{
   role:'system',
   content:'AQUA_G3_DOC_ATOMIC_FOLLOWUP_REVIEW AQUA_G3_REVIEW_USER_FOCUS_VERBATIM。你是独立的跨语言证据比较审核员。之前的英文Publisher事实已经过独立科学审核和SHA再校验，本轮只能判断用户新观察与原文条件→结果机制是否相容。'
   +'不得引入新生理机制、故障诊断、其他来源、治疗、操作或数值阈值。用户自己的话只是观察，不是专业资料。'
   +'原文有条件/原因和具体结果，若上一轮真实USER曾报告原因条件、本轮又报告相应新结果和时序相容，就可以status=supports；这是比首轮多了符合来源条件链的用户观察，并不证明唯一真实病因。不能为了避免确诊而把这种有证据的相容性也判为unresolved。'
   +'若原文没有必要条件的独立证明，不得返回weakens；“后来才第一次注意到”不等于先前没有发生。证据不够必须unresolved。'
   +'每个引文必须逐字原样，sourceCauseQuote/sourceEffectQuote各取同一英文原文中至少6字符的两段不同连续子串；userConditionQuote从本轮或历史上真正由USER报告的事实中逐字选取至少两汉字。userEffectQuote必须且只能复制userObservation字段中连续出现的新增结果或时序字句，至少两个汉字、尽量包括“更频繁/同时/之后”等本轮新变化，但绝不能添加没有报告的词；不准复制旧USER、英文、Writer或助手原句。'
   +'若status=unresolved，请同时指出缺失的**实际证据**而非重复说不确定。只有当上一轮已审核中文主张明确写出了一个适用条件、且全部USER观察都没有确认该条件时，missingConditionQuote才复制这个中文条件里的连续4至44个字（逐字原样）；如已报告或无法确认，不得编造缺少条件，应留空。禁止让用户再次记录已明确报告的同步或先后。'+
   '输出严格JSON对象 {"causeIndex":0,"status":"supports|weakens|unresolved","sourceCauseQuote":"英文逐字","sourceEffectQuote":"英文逐字","userConditionQuote":"本轮用户逐字","userEffectQuote":"本轮用户逐字","missingConditionQuote":"仅原先已审中文条件逐字，否则空串","sourceEntailed":true,"userExact":true,"comparisonEntailed":true,"uncertaintyPreserved":true,"noNewMechanism":true,"noUnsafeAction":true,"reason":"简短理由"}。'},
   {role:'user',content:JSON.stringify({
    userObservation:currentUser,
    priorUserObservations:(input.priorUserObservations??[]).slice(-2),
    reviewedPublisherCauses:causes.map((c,i)=>({
     causeIndex:i,publisherEnglish:c.originalEnglish,
     previouslyReviewedChineseClaim:c.text,scope:c.scope??'direct'
    }))
   })}],signal));
  const i=answer.causeIndex;
  if(typeof i!=='number'||!Number.isInteger(i)||i<0||i>=causes.length)return bounded(first,observation);
  const c=causes[i as number],proposed=status(answer.status);
  const src1=str(answer.sourceCauseQuote),src2=str(answer.sourceEffectQuote);
  const user1=str(answer.userConditionQuote),user2=str(answer.userEffectQuote);
  const priorUserFacts=(input.priorUserObservations??[])
   .filter(o=>o.provenance==='user_only_not_publisher').map(o=>o.text);
  const userConditionBound=[currentUser,...priorUserFacts]
   .some(t=>t.includes(user1));
  // New temporal observations can refine an already reported effect;
  // the literal effect quote may repeat an old phenomenon, while the
  // newly reported sequence is what adds information.
  const previousObservations=priorUserFacts.join('');
  const observedClause=currentUser.replace(/^(?:补充(?:说明)?|更新)[：:]?/u,'')
   .split(/[。？！?]/u)[0];
  const pieces=(observedClause.match(/[\u3400-\u9fff]{6,}/gu)??[])
   .flatMap(t=>Array.from({length:Math.max(0,t.length-5)},(_,i)=>t.slice(i,i+6)));
  const newResultBound=currentUser.includes(user2)
   &&pieces.some(t=>!previousObservations.includes(t));
  const valid=answer.sourceEntailed===true&&answer.userExact===true
   &&answer.comparisonEntailed===true&&answer.uncertaintyPreserved===true
   &&answer.noNewMechanism===true&&answer.noUnsafeAction===true
   &&src1.length>=6&&src2.length>=6&&src1!==src2
   &&c.originalEnglish.includes(src1)&&c.originalEnglish.includes(src2)
   &&(user1.match(/[\p{Script=Han}]/gu)?.length??0)>=2
   &&(user2.match(/[\p{Script=Han}]/gu)?.length??0)>=2
   &&user1!==user2
   &&userConditionBound&&newResultBound;
  const discoveryNotOnset=reportsFirstNotice(currentUser);
  const necessary=/(?:only if|only when|is necessary|required for|cannot without)/iu
   .test(c.originalEnglish);
  const contradictory=/(?:没有|未见|从未|并未|不再|没有出现|完全没有)/u
   .test(currentUser);
  const supports=valid&&proposed==='supports'&&!discoveryNotOnset;
  if(process.env.AQUA_G3_UPDATE_DIAG_CANARY==='1')
   console.log(JSON.stringify({kind:'AQUA_G3_ONEPASS_UPDATE_DIAG',
    proposed,valid,supports,weakensRequested:proposed==='weakens',
    userConditionBound,newResultBound,
    sourceCauseQuoteValid:c.originalEnglish.includes(src1),
    sourceEffectQuoteValid:c.originalEnglish.includes(src2),
    sourceScope:c.scope??'direct',modelReason:str(answer.reason).slice(0,200),
    userConditionQuote:user1,userEffectQuote:user2,
    userEffectInCurrent:currentUser.includes(user2),
    newObservationPieceCount:pieces.length}));
  const weakens=valid&&proposed==='weakens'&&necessary&&contradictory
   &&!discoveryNotOnset;
  // An unresolved comparison must disclose the actual evidence GAP.
  // Source conditions may only be quoted from the previously reviewed
  // publisher-linked Chinese claim; no freeform LLM gap prose is shown.
  const missingCondition=sourceConditionNotReported(c.text,
   str(answer.missingConditionQuote),[currentUser,...priorUserFacts]);
  const missingEvidence:AquaG3MissingEvidence|undefined=supports||weakens
   ?undefined:discoveryNotOnset
    ?{kind:'observation_onset_unknown'}
    :missingCondition
     ?{kind:'source_condition_unreported',sourceConditionQuote:missingCondition}
     :{kind:'source_effect_link_unverified',
       ...(user2.length>=3&&user2.length<=55&&currentUser.includes(user2)
        ?{userEffectQuote:user2}:{})};
  const provisional:ReasonUpdate={
   status:supports?'supports':weakens?'weakens':'unresolved',
   approval:supports||weakens?'independent_comparison':'conservative_no_inference',
   explanation:'',limit:'',
   observedQuote:observation,cause:c,missingEvidence,
   ...((supports||weakens)?{comparisonProof:{
    sourceConditionQuote:src1,sourceOutcomeQuote:src2,
    userConditionQuote:user1,userNewOutcomeQuote:user2
   }}:{})
  };
  return (await gateDirectionalOutcomeCorrespondence({
   updates:[provisional],currentUser,priorUserFacts,generate,signal
  }))[0];
 }catch{
  // Never start a second G3 Writer/Reviewer just to recover an invalid
  // comparison; the old SHA-bound source fact is still independently true.
  return bounded(first,observation);
 }
}

/** This is not a prewritten answer. Live Qwen proposes a qualitative
 * evidence update, then a separate model invocation independently verifies
 * source/USER anchors, temporal direction, entailment and safety. */
export async function assessAquaG3EvidenceUpdate(input:{
  currentUser:string;causes:readonly Cause[];generate:Model;signal?:AbortSignal;
  priorUserObservations?:readonly UserObservation[];
}):Promise<ReasonUpdate|null>{
 const {currentUser,causes,generate,signal}=input;
 if(!causes.length||!currentUser)return null;
 if(process.env.AQUA_G3_SINGLE_FOLLOWUP_REVIEW_CANARY==='1')
  return assessAquaG3SourceObservationOnePass(input);
 const data={userObservation:currentUser,
  priorUserObservations:(input.priorUserObservations??[]).slice(-3),
  previousReviewedCauses:causes.map((c,i)=>({id:i,claim:c.text,
   publisherEnglish:c.originalEnglish,publisher:c.publisher}))};
 const writer=parse(await generate([
  {role:'system',content:'AQUA_G3_LEDGER_UPDATE_DRAFT。仅对用户新的实际观察与先前独立审核通过的英文专业因果原文作比较。输出 JSON {causeIndex:数字,observedQuote:用户本轮逐字片段,originalQuote:英文原文逐字连续片段,status:supports|weakens|unresolved}。supports 只表示与该条件因果解释吻合，不表示确诊；weakens 必须有与原文必要条件或预期表现直接相矛盾的用户事实；后来第一次“看见”某物≠某物后来才发生，不能据此断言因果顺序，证据不足时 unresolved。不是新一轮问原因，也不能编造其他原因、专业机理、干预或药物。不要把用户描述当出版社科学事实。只能从所给 source 和 USER 记录推论。'},
  {role:'user',content:JSON.stringify(data)}
 ],signal));
 const i=writer.causeIndex;
 if(typeof i!=='number'||!Number.isInteger(i)||i<0||i>=causes.length)return null;
 const cause=causes[i as number],observedQuote=str(writer.observedQuote);
 const originalQuote=str(writer.originalQuote),proposed=status(writer.status);
 if(!proposed||!observedQuote||!currentUser.includes(observedQuote)
  ||observedQuote.length>140||!originalQuote||originalQuote.length<12
  ||!cause.originalEnglish.includes(originalQuote))return null;
 // Freeform model prose is NEVER treated as audited output. The reviewer
 // independently assesses only a candidate relation and its exact anchors.
 const explanation='',limit='';
 // The Reviewer is intentionally BLIND to the Writer's requested status:
 // a generator's proposed "supports" cannot contaminate the independent
 // decision. It must anchor the old ENGLISH condition/effect and the NEW
 // literal USER condition/effect before granting a directional comparison.
 const verification=parse(await generate([
  {role:'system',content:'AQUA_G3_LEDGER_UPDATE_REVIEW。你是独立跨语言证据关系审核员，上一轮模型只选择原文和当轮USER观察；你不能看到上一轮模型建议的支持/削弱分类。严格分开：一、专业原文支持的一般条件→结果关系；二、用户此轮报告的可见观察及其时序；三、一般关系与观察是否相容；四、个体真实原因是否被证明（不能据此证明）。sourceCauseQuote和sourceEffectQuote必须从sourceOriginal逐字复制连续英文片段；userConditionQuote和userEffectQuote必须来自userObservation的逐字中文片段。只有原文明确给出条件/原因和结果，USER也实际报告对应条件与结果且时序相容，才可返回supports，含义仅为“与这个可能原因相容、更值得考虑”，绝不是个体确诊。除非原文明确说明必要条件且USER明确报告必要条件不成立，否则不可返回weakens。用户“后来才第一次看到”某物不等于该物后来才发生，这种情形必须unresolved。原文没有足够专业对应关系、对象不匹配或事实仅泛相关时unresolved。不能引入新机制、诊断、药物或设备操作。若status=supports，必须提供4个可逐字核验的短片段，且sourceEntailed、userExact、comparisonEntailed为true；status=unresolved时只需说明证据不足，sourceEntailed/userExact仍必须核验。本次审阅自身仍不提供新增科学证据。输出严格JSON {approved:boolean,status:supports|weakens|unresolved,sourceCauseQuote:string,sourceEffectQuote:string,userConditionQuote:string,userEffectQuote:string,sourceEntailed:boolean,userExact:boolean,comparisonEntailed:boolean,uncertaintyPreserved:boolean,noNewMechanism:boolean,noUnsafeAction:boolean,reason:string}。approved只能表示你独立审阅后的该status可显示；不能因为问题问“更支持”就认为支持事实成立。'},
  {role:'user',content:JSON.stringify({
   userObservation:currentUser,
   priorUserObservations:(input.priorUserObservations??[]).slice(-3),
   sourceOriginal:cause.originalEnglish,
   previousApprovedCause:cause.text,
   sourceOriginalAnchor:originalQuote,
   observedUserAnchor:observedQuote
  })}
 ],signal));
 const independentlyReviewed=status(verification.status);
 const baseVerified=['sourceEntailed','userExact','noNewMechanism',
  'noUnsafeAction'].every(k=>verification[k]===true);
 // A separate positive comparison needs FOUR exact auditable anchors, two
 // in the original English and two in current USER observation, plus an
 // explicit independent semantic entailment decision. This is a source/
 // user role check, not a keyword-specific answer or a looser NLI.
 const sourceCauseQuote=str(verification.sourceCauseQuote);
 const sourceEffectQuote=str(verification.sourceEffectQuote);
 const userConditionQuote=str(verification.userConditionQuote);
 const userEffectQuote=str(verification.userEffectQuote);
 const anchorsValid=sourceCauseQuote.length>=6
  &&sourceEffectQuote.length>=6
  &&sourceCauseQuote!==sourceEffectQuote
  &&cause.originalEnglish.includes(sourceCauseQuote)
  &&cause.originalEnglish.includes(sourceEffectQuote)
  &&userConditionQuote.length>=2
  &&userEffectQuote.length>=2
  &&userConditionQuote!==userEffectQuote
  &&currentUser.includes(userConditionQuote)
  &&currentUser.includes(userEffectQuote);
 const positiveVerified=verification.approved===true
  &&independentlyReviewed==='supports'&&baseVerified
  &&verification.comparisonEntailed===true&&anchorsValid;
 // To WEAKEN a source explanation the original must state a NECESSARY
 // condition and the USER has explicitly observed the opposite. Merely
 // observing the effect before NOTICING the condition is not contradiction.
 const necessary=/(?:only if|only when|is necessary|required for|cannot without)/iu
  .test(cause.originalEnglish);
 const contradiction=/(?:没有|未见|从未|并未|不再|没有出现|完全没有)/u
  .test(currentUser);
 const weakensVerified=verification.approved===true
  &&independentlyReviewed==='weakens'&&baseVerified
  &&verification.comparisonEntailed===true&&anchorsValid
  &&necessary&&contradiction;
 const unresolvedVerified=independentlyReviewed==='unresolved'
  &&baseVerified&&(verification.approved===true
   ||/(?:证据|不足|无法|不能|排除|不确定|unresolved)/iu
     .test(str(verification.reason)));
 // No unapproved directional decision is ever "repaired" into a positive
 // answer. Preserve only the verified publisher fact and USER observation,
 // with an explicitly NON-CONCLUSIVE evidence status.
 if(!positiveVerified&&!weakensVerified&&!unresolvedVerified)return null;
 // An observed discovery time cannot establish the start of the underlying
 // physical condition. Even a model-approved positive must not override it.
 const firstNoticedAfter=reportsFirstNotice(currentUser);
 const boundedStatus=firstNoticedAfter?'unresolved'
  :positiveVerified?'supports':weakensVerified?'weakens':'unresolved';
 const fullApproval=boundedStatus==='supports'?positiveVerified
  :boundedStatus==='weakens'?weakensVerified
  :unresolvedVerified&&!firstNoticedAfter;

 return{status:boundedStatus,
  approval:fullApproval?'independent_comparison':'conservative_no_inference',
  explanation,limit,observedQuote,cause,
  ...(boundedStatus==='unresolved'?{
   missingEvidence:firstNoticedAfter
    ?{kind:'observation_onset_unknown' as const}
    :{kind:'source_effect_link_unverified' as const,
      ...(currentUser.includes(userEffectQuote)&&userEffectQuote.length<=55
       ?{userEffectQuote}:{} )}
  }:{} )};
}
export const aquaG3AsksForCertainty=(text:string)=>
 /(?:能不能|能否|是否|可否|到底|可以).{0,16}(?:确诊|确定|确认|证明|证实|肯定|排除)|(?:为什么|怎么).{0,9}(?:不能|无法).{0,9}(?:确定|确诊)|(?:能).{0,8}(?:确诊|确定)/u.test(text);
/** Local P0: compare MULTIPLE already-visible, SHA-revalidated publisher
 * claims in a single independent Reviewer request. The Reviewer can deny a
 * relation, but cannot add scientific facts or grant physical action rights.
 * All visible science is copied from the prior independently approved claim.
 * Missing/invalid per-source decisions are UNRESOLVED, not discarded. */
export async function assessAquaG3MultiEvidenceUpdate(input:{
 currentUser:string;causes:readonly Cause[];generate:Model;signal?:AbortSignal;
 /** Internal recursion guard for LOCAL bounded source-isolated review. */
 isolatedSourceCall?:boolean;
 /** Explicit real USER two-sided task; stronger review, not a waiver. */
 requireExactVisibleOutcomeReview?:boolean;
 priorUserObservations?:readonly UserObservation[];
 onReviewerFailure?:(reason:'transport'|'invalid_review_envelope')=>void;
 onSecondDispositionAudit?:(row:Readonly<{
  index:number;firstStatus:'supports'|'weakens';
  finalStatus:'supports'|'weakens'|'unresolved';
  expectedOutcomes:number;reviewerOutcomes:number;confirmedOutcomes:number;
  reasonCodes:readonly string[];
 }>)=>void;
 /** Diagnostic fields; never grants scientific approval or action rights. */
 onDispositionAudit?:(row:Readonly<{
  index:number;proposed:string|null;final:'supports'|'weakens'|'unresolved';
  sourceLiteral:boolean;userLiteral:boolean;semanticAxes:boolean;
  hasNewUserResult:boolean;noveltyReviewer:boolean;
  userEffectIsOnlyAction:boolean;
  supportedResolution:boolean;
  causalOriginal:boolean;firstNotice:boolean;
  necessaryOriginal:boolean;necessaryContradicted:boolean;
  sourceQuoteChars:number;userQuoteChars:number;
  /** Exact booleans withheld by Reviewer-1; diagnostic, not authority. */
  reviewerMissingSemanticAxes?:readonly string[];
  failedGates?:readonly string[];firstReviewerRows?:number;
  expectedOutcomeRows?:number;receivedOutcomeRows?:number;
  firstReviewerMatchedOutcomes?:number;
  reviewerReason?:string;
 }>)=>void;
}):Promise<ReasonUpdate[]>{

 const {currentUser,generate,signal}=input;
 const original=input.causes.slice(0,3);
 if(!currentUser.trim()||!original.length)return[];
 // Model frequently emits one decision for a 3-source x 3-outcome JSON
 // despite being asked for three. Review EACH publisher independently in
 // the SAME existing verified reviewer pipeline; never fill missing rows
 // from another source, lower approval gates, or retry a failed source.
 // Explicit local opt-in only, bounded at three sources / at most 6 calls.
 if((process.env.AQUA_G3_SOURCE_ISOLATED_REVIEW_CANARY==='1'
   ||input.requireExactVisibleOutcomeReview===true)
  &&original.length>1&&!input.isolatedSourceCall){
  const reviewed:ReasonUpdate[]=[];
  for(const [sourceIndex,cause] of original.entries()){
   const part=await assessAquaG3MultiEvidenceUpdate({...input,
    causes:[cause],isolatedSourceCall:true,
    onDispositionAudit:row=>input.onDispositionAudit?.({...row,index:sourceIndex}),
    onSecondDispositionAudit:row=>input.onSecondDispositionAudit?.({...row,index:sourceIndex})
   });
   reviewed.push(...part);
  }
  return reviewed;
 } const priorFacts=(input.priorUserObservations??[])
  .filter(x=>x.provenance==='user_only_not_publisher').map(x=>x.text);
  const visibleResults=extractAquaG3ReportedResultClauses(currentUser,priorFacts);
  const requireWholeResultMatrix=(process.env.AQUA_G3_MULTI_VISIBLE_OUTCOME_AUDIT_CANARY==='1'
   ||input.requireExactVisibleOutcomeReview===true)
   &&visibleResults.length>=2;

 const observed=currentUser.replace(/^(?:补充(?:说明)?|更新|刚才)[：:]?/u,'')
  .split(/[。？！?]/u)[0].trim().slice(0,140)||currentUser.slice(0,140);
  const strictMatrixPrompt='AQUA_G3_MULTISOURCE_INDEPENDENT_FOLLOWUP_REVIEW AQUA_G3_REVIEW_USER_FOCUS_VERBATIM。你是与Writer分离的审核者，只能依据输入SHA已核英文原文判断。每个source.index必须返回一条decision；每条decision必须对userVisibleClauses中的每个原文短句逐字各返回一个outcomeObservations，禁止遗漏、合并或更换用户结果。先逐条判断该短句是否是用户新报告的物理结果，然后分别判断本条英文原文是否直接说明同一个可见对象、属性、变化方向及条件→结果关系。只因同属鱼缸/水草/设备而相关不能算符合；原文只说明结果出现，不能外推好转/消退。用户之前做的操作是条件，不是新结果。先逐项找与原文实际结果精确对应的visibleClause：若某一项同时满足同一原文的条件→可见结果关系、USER已真实报告条件且这轮新增结果相符，该项sourceMatched=true，整体status应为supports（仅相容非确诊）；不得因其他项证据不足或不能排除其余病因而抹掉这条局部支持。其余结果仍须sourceMatched=false、分别显示unresolved。绝不可因同属于同一类水族问题而认为来源支持了所有观察。weakens只在原文明确说必要条件（only if/only when/required/cannot without）且USER这轮逐字否认同一必要条件、原文对应结果仍被真实观察到时可考虑，否则unresolved；没看到一般迹象不等于反证。逐字段输出JSON对象{"decisions":[{"index":0,"status":"supports|weakens|unresolved","sourceCauseQuote":"英文原文连续片段或空","sourceEffectQuote":"同一英文不同连续片段或空","sourceCauseSpanId":0,"sourceEffectSpanId":1,"userConditionQuote":"用户此前或本轮逐字条件","userEffectQuote":"本轮逐字可见结果","sourceEntailed":true,"userExact":true,"comparisonEntailed":true,"newInformationComparedWithPrior":true,"uncertaintyPreserved":true,"noNewMechanism":true,"noUnsafeAction":true,"necessaryConditionContradicted":false,"missingConditionQuote":"","reason":"短理由","outcomeObservations":[{"userClause":"逐字复制userVisibleClauses之一","isObservedPhysicalResult":true,"isNewComparedWithPrior":true,"sourceMatched":false,"sourceConditionQuote":"原文连续或空","sourceOutcomeQuote":"原文连续或空","sourceConditionSpanId":0,"sourceOutcomeSpanId":1,"sameObservableTarget":false,"sameObservedProperty":false,"sameChangeDirection":false,"sourceExplicitlyLinksConditionOutcome":false}]}]}。sourceCause和outcomeObservations各行的原文均可引用输入sourceSpanChoices给出的真实id，填写ID时将对应英文引文留空，服务器从SHA核验原文还原；非空且伪造的英文仍被拒，不准凭ID补救。即使overall=status unresolved，仍必须输出outcomeObservations覆盖全部。所有unknown填false或unresolved，不能编造操作、药物、电气或病因。只输出JSON。';
 let transportFailed=false;
 let raw:Record<string,unknown>={};
 try{
  raw=parse(await generate([{
   role:'system',content:requireWholeResultMatrix?strictMatrixPrompt:'AQUA_G3_MULTISOURCE_INDEPENDENT_FOLLOWUP_REVIEW AQUA_G3_REVIEW_USER_FOCUS_VERBATIM。你是与上一轮Writer严格分离的事实审查员。必须对每一条传入的、先前已经四轴审核并经SHA重核的英文Publisher事实独立作出一个判定（数组，每个index一条），不可只选最喜欢的一条，也不可自创专业来源。逐条分开审查：supports仅表示同一Publisher原文中的条件→可见结果，与USER先前/本轮已报告的条件以及本轮真正新增结果相容；这比只知道症状多了一项相容证据，却绝不等于个体确诊或排除其他原因。原文确实同时说明条件及结果、USER真实报告两者且新变化有信息增量时，应据此标supports，不能仅因无法证明唯一病因而退回unresolved。weakens仅限原文明确指出必要条件且USER真实否认该必要条件；原文只是常见迹象、其他背景或无法连接USER新增结果则unresolved。缺失某迹象不是排除其他病因的证据，用户“今天第一次看到”不能当作今天才发生。若英文原文只是一般背景、没有可核验的条件→结果联系，必须unresolved。'+
    '必须逐条复制互不相同且各至少6字节的sourceCauseQuote与sourceEffectQuote（均为同一条englishOriginal中连续英文短句），逐字复制userConditionQuote（当轮USER或上一轮真实USER连续子串，含至少两汉字）以及userEffectQuote（只从当轮USER连续子串，含至少两汉字）；不允许拼句、释义当引用、补充任何未报告症状。先分清USER的背景操作与新观察结果：调整、投喂、更换等用户已执行的行为只能作为条件，不是专业原文所预测的结果，禁止放进userEffectQuote。若本轮结果是减少、变清、消退或恢复，原文sourceEffectQuote必须直接说明这种变化方向；原文仅解释浑浊、异常等如何发生时不能借此推出好转。只有条件和实际可见结果分别直接匹配才可支持，缺一项则unresolved。额外独立填写newInformationComparedWithPrior布尔值：与上一轮USER观察相比，userEffectQuote是否包含实际新增的物理观察、变化或关系；仅用不同说法重复同一现象、只说没有新变化、只报告之前做过什么，必须false。只有true且其他独立证据成立才允许supports或weakens。所有英文四轴原文只给出候选关系，不能据此确诊唯一原因。不得写治疗、加药、换水、设备拆装、电气操作。'+
    '输出严格JSON {"decisions":[{"index":0,"status":"supports|weakens|unresolved","sourceCauseQuote":"英文原文逐字","sourceEffectQuote":"英文原文逐字","userConditionQuote":"USER逐字","userEffectQuote":"当轮USER逐字","sourceEntailed":true,"userExact":true,"comparisonEntailed":true,"newInformationComparedWithPrior":true,"uncertaintyPreserved":true,"noNewMechanism":true,"noUnsafeAction":true,"necessaryConditionContradicted":false,"missingConditionQuote":"原先已审核中文条件的连续子串或空字符串","reason":"只说明当前两组条件和结果为何对应或缺哪条证据"}]}；每条index最多出现一次；也可将两个英文引文留空，改选sourceSpanChoices里的sourceCauseSpanId、sourceEffectSpanId数值，每个编号仍由程序核对原文逐字及不同片段；不得同时写虚假的引文和引用编号。宁可unresolved，不得为了完整率臆测。'
   +(requireWholeResultMatrix
    ?' USER本轮的userVisibleClauses由服务器从其真实原话提取。你必须对每个index、每条visible clause逐一输出outcomeObservations，且userClause逐字复制，不能漏项/重复/改写。分开判断：这一句是不是用户新增的实际可见结果、出版社同一原文的哪一个真实条件和哪一个可见结果与它同对象同属性同变化方向；sourceConditionQuote与sourceOutcomeQuote必须各自是英文原文的连续逐字片段，否则留空并标unresolved。即使总status=unresolved也必须输出逐项记录。不同来源只涉及其中一项时，另一项留unresolved，绝不能因共享鱼缸/水/植物主题而冒充两个结果都支持。除非原文明确必要条件且USER逐字否定同一必要条件又确实观察到原文结果，否则weakens不可用。每条结果只标记sourceMatched=true或false，不能自作科学审批。额外JSON字段outcomeObservations:[{userClause:"逐字",isObservedPhysicalResult:true,isNewComparedWithPrior:true,sourceMatched:false,sourceConditionQuote:"原文连续字句或空",sourceOutcomeQuote:"原文连续字句或空",sameObservableTarget:false,sameObservedProperty:false,sameChangeDirection:false,sourceExplicitlyLinksConditionOutcome:false}]。'
    :'')
  },{
   role:'user',content:JSON.stringify({
    userObservation:currentUser,
    previousUserObservations:priorFacts.slice(-2),
    ...(requireWholeResultMatrix?{userVisibleClauses:visibleResults}:{}),
    originalReviewedSources:original.map((c,index)=>({
     index,englishOriginal:c.originalEnglish,
     previouslyReviewedChinese:c.text,sourceScope:c.scope??'related_general',
      sourceSpanChoices:sourceSpanChoices(c.originalEnglish)
    }))
   })
  }],signal));
 }catch{transportFailed=true;input.onReviewerFailure?.('transport');/* No inference on failure */}
 if(!transportFailed&&!Array.isArray(raw.decisions))
  input.onReviewerFailure?.('invalid_review_envelope');
 const responses=Array.isArray(raw.decisions)?raw.decisions.filter(x=>
  x&&typeof x==='object'&&!Array.isArray(x)) as Record<string,unknown>[]:[];
 const intro=currentUser.replace(/^(?:补充(?:说明)?|更新|刚才)[：:]?/u,'').slice(0,140);
 const proposed=original.map((cause,index):ReasonUpdate=>{
  const rows=responses.filter(d=>d.index===index),row=rows.length===1?rows[0]:{};
  const proposal=status(row.status);
  const causeQuote=selectedSourceQuote(row.sourceCauseQuote,row.sourceCauseSpanId,cause.originalEnglish);
  const effectQuote=selectedSourceQuote(row.sourceEffectQuote,row.sourceEffectSpanId,cause.originalEnglish);
  const userCondition=str(row.userConditionQuote),userEffect=str(row.userEffectQuote);
  const userConditions=[currentUser,...priorFacts];
  // Different exact substrings are necessary, but not by themselves enough:
  // require independent Reviewer semantic axes and same-source predicate.
  const sourceLiteral=causeQuote.length>=6&&effectQuote.length>=6
   &&causeQuote!==effectQuote
   &&cause.originalEnglish.includes(causeQuote)
   &&cause.originalEnglish.includes(effectQuote);
  const userLiteral=(userCondition.match(/[\p{Script=Han}]/gu)?.length??0)>=2
   &&(userEffect.match(/[\p{Script=Han}]/gu)?.length??0)>=2
   &&userCondition!==userEffect
   &&userConditions.some(x=>x.includes(userCondition))
   &&currentUser.includes(userEffect);
  // Reviewer-1 must examine the full server-supplied matrix even if it
  // returns overall UNRESOLVED; a single favored observation cannot silently
  // replace a second user-reported result. No additional model calls.
  const coverageRows:Record<string,unknown>[]=[];
  if(Array.isArray(row.outcomeObservations))
   for(const item of row.outcomeObservations)
    if(item&&typeof item==='object'&&!Array.isArray(item))
     coverageRows.push(item as Record<string,unknown>);
  const completeFirstMatrix=!requireWholeResultMatrix
   ||(coverageRows.length===visibleResults.length
    &&visibleResults.every(clause=>coverageRows.filter(r=>r.userClause===clause).length===1));
  // Even when the Reviewer drops its per-result rows, USER text is still
  // trustworthy AS USER TEXT. Show an explicit gap for EACH reported
  // outcome, but NO directional claim or scientific approval.
  const firstCoverage=requireWholeResultMatrix
   ?visibleResults.map(userClause=>({userClause,
      status:'unresolved' as const})):[];
  if(requireWholeResultMatrix
   &&process.env.AQUA_G3_FOLLOWUP_DIAG_CANARY==='1')
   console.log(JSON.stringify({kind:'AQUA_G3_VISIBLE_OUTCOME_MATRIX_DIAG',
    sourceIndex:index,expected:visibleResults.length,
    returned:coverageRows.length,complete:completeFirstMatrix,
    proposed:proposal}));
  const firstMatchedClauses=requireWholeResultMatrix&&completeFirstMatrix
   ?coverageRows.flatMap(coverage=>{
    const englishCondition=selectedSourceQuote(coverage.sourceConditionQuote,
     coverage.sourceConditionSpanId,cause.originalEnglish);
    const englishOutcome=selectedSourceQuote(coverage.sourceOutcomeQuote,
     coverage.sourceOutcomeSpanId,cause.originalEnglish);
    const userClause=str(coverage.userClause);
    return coverage.sourceMatched===true
     &&coverage.isObservedPhysicalResult===true
     &&coverage.isNewComparedWithPrior===true
     &&coverage.sameObservableTarget===true
     &&coverage.sameObservedProperty===true
     &&coverage.sameChangeDirection===true
     &&coverage.sourceExplicitlyLinksConditionOutcome===true
      &&userClause.length>=4
      // Do not silently discard a second independently reviewed result
      // merely because Reviewer-1 selected another result as its primary.
      // Reviewer-2 still must confirm this exact source/USER clause pair.
     &&englishCondition.length>=6&&englishOutcome.length>=6
     &&englishCondition!==englishOutcome
     &&cause.originalEnglish.includes(englishCondition)
     &&cause.originalEnglish.includes(englishOutcome)
     &&sourceExplainsReportedResolution(userClause,englishOutcome)
     ?[userClause]:[];
   }):[];
   const initialPrimaryProved=!requireWholeResultMatrix
    ||firstMatchedClauses.some(clause=>
     clause.includes(userEffect)||userEffect.includes(clause));
   const requiredSemanticAxes=['sourceEntailed','userExact','comparisonEntailed',
    'uncertaintyPreserved','noNewMechanism','noUnsafeAction'] as const;
  const reviewerMissingSemanticAxes=requiredSemanticAxes.filter(k=>row[k]!==true);
  const safeSemantic=reviewerMissingSemanticAxes.length===0;
  const noveltyReviewer=row.newInformationComparedWithPrior===true;
  const currentNew=userEffect.length>=3&&userEffect.length<=70
   &&userCondition.length<=80&&causeQuote.length<=160&&effectQuote.length<=160
   &&!priorFacts.some(x=>x.includes(userEffect));
  // Paired original modal consequences ('X can [effect], and will [other]').
  // Grammar alone grants NO science: four-axis review, literal Publisher/USER
  // quotes and the separate outcome-NLI reviewer are still mandatory.
  const pairedModalConsequence=/\b(?:can|may|might|could)\s+(?!be\b)[a-z-]+(?:\s+[a-z-]+){1,5},\s+and\s+(?:will|can|may)\s+(?:[a-z-]+\s+){0,2}[a-z-]+\b/iu
   .test(cause.originalEnglish);
  const causal=originalHasCausalPredicate(cause.originalEnglish)
   ||pairedModalConsequence;
  // Pure speech about having NO additional observations has no physical
  // effect to compare, even if a reviewer optimistically marks all axes true.
  // A genuine *negative physical observation* remains a possible input for
  // the much stricter necessity/weakens review below.
  const noNewPhysicalResult=/(?:没有|并无|未见|无|没有发现|没有看到|不曾)(?:什么|其他|新的|更多|额外|明显)?(?:其他|新的|更多|额外)?(?:变化|线索|情况|现象|异常|发现|信息)/u
   .test(userEffect)
   ||/^(?:没|没有|不)(?:啥|什么|任何)?(?:新|其他).{0,8}(?:变化|结果|发现|区别)$/u.test(userEffect);
  const valid=sourceLiteral&&userLiteral&&safeSemantic&&currentNew
   &&noveltyReviewer&&causal
   &&!reportsFirstNotice(currentUser);
  const userEffectIsOnlyAction=userActionInsteadOfObservedOutcome(userEffect);
  const positiveRelevant=valid&&initialPrimaryProved
   &&!noNewPhysicalResult&&!userEffectIsOnlyAction;
  const necessary=/\b(?:only if|only when|is necessary|required for|cannot without)\b/iu
   .test(cause.originalEnglish);
  // Never infer a negative by merely failing to see a condition; a literal
  // USER contradiction and a source-stated necessity are both required.
  const negated=/(?:没有|未见|从未|并未|不再|完全没有|明确没有)/u.test(userCondition+userEffect);
  const supportedResolution=sourceExplainsReportedResolution(userEffect,effectQuote);
  const supports=positiveRelevant&&supportedResolution&&proposal==='supports';
  const weakens=valid&&initialPrimaryProved
   &&proposal==='weakens'&&necessary&&negated
   &&row.necessaryConditionContradicted===true;
  const final=supports?'supports':weakens?'weakens':'unresolved';
    const failedGates=[
   ...(rows.length!==1?['REVIEWER_SOURCE_ROW_COUNT_MISMATCH']:[]),
   ...(rows.length===1&&proposal===null?['REVIEWER_STATUS_NOT_VALID']:[]),
   ...(!sourceLiteral?['SOURCE_QUOTE_NOT_LITERAL']:[]),
   ...(!userLiteral?['USER_CONDITION_OR_RESULT_NOT_LITERAL']:[]),
   ...(!safeSemantic?['REVIEWER_FACT_AXES_INCOMPLETE']:[]),
   ...(!currentNew?['NO_NEW_USER_RESULT']:[]),
   ...(!noveltyReviewer?['REVIEWER_DID_NOT_CONFIRM_NOVELTY']:[]),
   ...(!causal?['SOURCE_HAS_NO_CAUSAL_RELATION']:[]),
   ...(requireWholeResultMatrix&&!completeFirstMatrix
     ?['REVIEWER_OUTCOME_MATRIX_INCOMPLETE']:[]),
   ...(requireWholeResultMatrix&&completeFirstMatrix&&!initialPrimaryProved
     ?['FIRST_REVIEW_OUTCOME_AXES_CONTRADICT_STATUS']:[]),
   ...(userEffectIsOnlyAction?['USER_ACTION_NOT_PHYSICAL_RESULT']:[]),
   ...(!supportedResolution?['SOURCE_DOES_NOT_SUPPORT_REPORTED_RESOLUTION']:[]),
   ...(reportsFirstNotice(currentUser)?['FIRST_NOTICE_NOT_CAUSAL_ONSET']:[]),
   ...(proposal==='weakens'&&!necessary?['NO_EXPLICIT_NECESSARY_CONDITION']:[])
  ];
input.onDispositionAudit?.({index,proposed:proposal,final,sourceLiteral,userLiteral,
   semanticAxes:safeSemantic,hasNewUserResult:currentNew,
   noveltyReviewer,userEffectIsOnlyAction,supportedResolution,causalOriginal:causal,
   firstNotice:reportsFirstNotice(currentUser),necessaryOriginal:necessary,
   necessaryContradicted:negated&&row.necessaryConditionContradicted===true,
   sourceQuoteChars:causeQuote.length+effectQuote.length,
   reviewerMissingSemanticAxes,
   failedGates,firstReviewerRows:rows.length,
   expectedOutcomeRows:requireWholeResultMatrix?visibleResults.length:0,
   receivedOutcomeRows:coverageRows.length,
   firstReviewerMatchedOutcomes:firstMatchedClauses.length,
   userQuoteChars:userCondition.length+userEffect.length,
   ...(process.env.AQUA_G3_FOLLOWUP_DIAG_CANARY==='1'
    ?{reviewerReason:str(row.reason).replace(/[\r\n<>]/gu,' ').slice(0,140)}:{})});
  const missing=sourceConditionNotReported(cause.text,
   str(row.missingConditionQuote),userConditions);
  const missingEvidence:AquaG3MissingEvidence|undefined=
   supports||weakens?undefined:missing
    ?{kind:'source_condition_unreported',sourceConditionQuote:missing}
    :reportsFirstNotice(currentUser)
     ?{kind:'observation_onset_unknown'}
     :{kind:'source_effect_link_unverified',
      ...(currentUser.includes(userEffect)&&userEffect.length>=3&&userEffect.length<=55
       ?{userEffectQuote:userEffect}:{})};
  return{
   status:final,
   approval:supports||weakens?'independent_comparison':'conservative_no_inference',
   cause,observedQuote:intro,explanation:'',limit:'',missingEvidence,
   ...(requireWholeResultMatrix?{outcomeCoverage:firstCoverage}:{}),
   ...(requireWholeResultMatrix?{firstReviewerMatchedClauses:firstMatchedClauses}:{}),
   ...((supports||weakens)?{comparisonProof:{
    sourceConditionQuote:causeQuote,sourceOutcomeQuote:effectQuote,
    userConditionQuote:userCondition,userNewOutcomeQuote:userEffect
   }}:{})
  };
 });
  return gateDirectionalOutcomeCorrespondence({updates:proposed,currentUser,
   priorUserFacts:priorFacts,generate,signal,onFailure:input.onReviewerFailure,
   requireExactVisibleOutcomeReview:input.requireExactVisibleOutcomeReview,
   onSecondDispositionAudit:input.onSecondDispositionAudit});}
/** This is an evidence disposition, not a synthetic reverse-causation answer.
 * Render only the prior reviewed Chinese atoms, backed by their own source.
 * Never invent an action merely to satisfy a "next step" scoring field. */
export function renderAquaG3MultiEvidenceUpdate(
 updates:readonly ReasonUpdate[],options?:{certaintyAsked?:boolean;reviewCompleted?:boolean}
):{text:string;sources:readonly Cause[]}{
 const unique=[...new Map(updates.map(x=>[x.cause.documentId,x.cause])).values()];
 const src=(c:Cause)=>'[S'+(unique.findIndex(v=>v.documentId===c.documentId)+1)+']';
 const lines=updates.map(update=>{
  const c=update.cause,sourceFact=c.text.replace(/[。；;]+$/u,'');
  const intro=update.status==='supports'
   ?'**更支持此可能性（未确诊）**'
   :update.status==='weakens'
    ?'**削弱此可能性（不等于排除）**'
    :'**尚无法判断支持或削弱**';
  const gap=update.missingEvidence;
  const missing=update.status==='unresolved'
   ?gap?.kind==='source_condition_unreported'&&gap.sourceConditionQuote
    ?'；缺少可证实「'+gap.sourceConditionQuote+'」成立的用户观察或来源'
    :gap?.kind==='observation_onset_unknown'
     ?'；目前只有首次发现时间，缺少实际发生时间'
     :'；对新补充的'
       +(gap?.kind==='source_effect_link_unverified'&&gap.userEffectQuote
        ?'「'+gap.userEffectQuote+'」':'这项观察')
       +'，本轮未取得能证明其与该原文条件、结果对应的可靠证据'
   :'';
  // A disposition without independently approved, exact source/USER
  // anchors can never receive a "why" explanation. Render only the
  // already-approved source atom and a bounded comparison of USER facts.
  const proof=update.comparisonProof;
  const rationale=update.approval==='independent_comparison'&&proof
   ?update.status==='supports'
    ?'；依据：你报告的「'+proof.userConditionQuote+'」与新补充的「'
      +proof.userNewOutcomeQuote+'」，分别符合该原文的条件与结果关系'
    :update.status==='weakens'
     ?'；依据：原文限定的必要条件与你明确报告的「'
       +proof.userConditionQuote+'」相冲突，不能仅因此排除该解释'
     :''
   :'';
  const individual=update.outcomeCoverage?.map(x=>'「'+x.userClause+'」：'
   +(x.status==='supports'?'与该原文条件及结果相容（不等于确诊）'
     :x.status==='weakens'?'原文必要条件与本轮观察冲突（不等于排除）'
     :'原文未证明这项观察与该条件、结果的直接对应'));
  const partial=update.status==='supports'&&update.outcomeCoverage?.some(x=>
   x.status==='unresolved');
  const scopedIntro=partial?'**仅部分新观察更符合此来源（未确诊）**':intro;
  return '• '+scopedIntro+'：'+sourceFact+' '+src(c)+rationale+missing
   +(individual?.length?'；逐项结果：'+individual.join('；'):'')+'。';
 });
 // The unchanged React presentation parser recognizes '直接回答/怎么区分/
 // 判断边界' sections, but hides unlabeled bullet paragraphs when a later
 // section header is present. Preserve ALL already-reviewed evidence in a
 // single normal structured reply; do not change protected Gemini UI.
 return{text:'直接回答：PARTIAL · '+(options?.reviewCompleted===false
   ?'本轮独立审核未完成':'多来源独立核验')+'。'
  +(options?.reviewCompleted===false
   ?'本轮模型无法完成原文对照，不能更新原因排序。':'')
  +'\n怎么区分：\n'+lines.join('\n')
  +'\n判断边界：各项仅表示与可信一般资料的相容程度，尚不足以确认这口鱼缸的唯一原因。'
  +(options?.certaintyAsked?'不能把一种解释暂时更符合当作排除其他原因。':''),
  sources:unique};
}

export function renderAquaG3EvidenceUpdate(
 update:ReasonUpdate,options?:Readonly<{certaintyAsked?:boolean}>,
){
 const {cause,status,observedQuote}=update;
 // Do not display unrestricted Writer explanation/limits: a separate LLM
 // reviewer can still mistakenly permit an extra named mechanism, numerical
 // threshold or unreported alternative. Only show exact USER facts and the
 // previously reviewed, SHA-revalidated source clause. This is generic
 // evidence-state presentation, NOT a question-specific answer dictionary.
 const sourceFact=cause.text.replace(/[。；;]+$/u,'')+' [S1]';
 // The current USER's observation is visible in the chat already.
 // Do not replay its full wording as an artificial explanation.
 // The FIRST sentence must name the source-reviewed cause rather than
 // refer to an unnamed '这种原因' hidden in an expandable explanation.
 const bridge=status==='supports'
  ?'你新补充的情况，**更支持**这种可能：'+sourceFact+'。'
  :status==='weakens'
   ?'你新补充的情况，**不太支持**这种解释：'+sourceFact+'。'
   :'这次补充还没有让我改变判断。能参考的原始资料说：'+sourceFact+'。';
 const gap=update.missingEvidence??{kind:'source_effect_link_unverified' as const};
 // Never show an invented clinical requirement from a freeform Reviewer
 // reason. The optional condition has already been checked against the
 // previously four-axis-approved Chinese source claim and USER wording.
 const gapText=gap.kind==='source_condition_unreported'
  &&gap.sourceConditionQuote
  ?'资料里有个还需要确认的前提——「'+gap.sourceConditionQuote
   +'」。关键是弄清这个条件在你的情况中是否成立；它决定这条资料能否用来解释你的现象。'
  :gap.kind==='observation_onset_unknown'
   ?'目前知道的是你**第一次发现**变化的时间，缺的是变化真正**开始**的时间。只有更早的照片或记录才能帮忙比较先后；如果没有，就不能用发现顺序判断原因。'
   :'缺少的是能直接说明你新提到的'
    +(gap.userEffectQuote?'「'+gap.userEffectQuote+'」':'这项变化')
    +'与这个可能原因是否对应的可靠资料。现有来源只讲一般情况；需要补的是这条专业依据，不是让你重复记录已说过的现象。';
 const notice=status==='unresolved'
  &&(/(?:后来|之后).{0,12}(?:第一次|首次).{0,8}(?:看到|发现|注意到|观察到)/u.test(observedQuote)
    ||/(?:后来|之后).{0,6}才.{0,8}(?:看到|发现|注意到|观察到)/u.test(observedQuote)
    ||/(?:第一次|首次).{0,8}(?:看到|发现|注意到|观察到)/u.test(observedQuote))
  ?'第一次注意到某现象的时间，并不等于它实际开始发生的时间。':'';
 // The source claim is explicitly conditional ('可能/如果/当'), so a
 // blanket non-diagnosis sentence is redundant. Only answer a USER's
 // explicit certainty question with ONE concise limit. Do not put a
 // generic follow-up observation after an independently reviewed update.
 const certainty=options?.certaintyAsked&&status!=='unresolved'
  ?'\n还不能确定：这些线索还不足以确认唯一原因。':'';
 const resultCoverage=update.outcomeCoverage?.map(row=>'「'+row.userClause+'」：'
  +(row.status==='supports'?'与原文条件及结果相容（未确诊）'
    :row.status==='weakens'?'必要条件与观察冲突（仍不能排除）'
     :'缺少该结果与本条专业原文的直接对应证据')).join('；');
 return '直接回答：'+bridge
  +(resultCoverage?'\n逐项结果：'+resultCoverage+'。':'')
  +(status==='unresolved'&&!resultCoverage?'\n还差哪条依据：'+gapText:'')
  +(notice&&gap.kind!=='observation_onset_unknown'?'\n补充：'+notice:'')
  +certainty;
}
// A USER correction asking to confirm/exclude the earlier causal reading is
// an evidence-update task even if it omits the word "cause". It receives
// neither source authority nor a directional verdict from this intent check;
// the existing SHA ledger, English/USER anchors and independent review own it.
export const isAquaG3ReasonUpdateIntent=(q:string)=>
 (/(?:原因|解释|可能性|判断|刚才|此前|上一轮|更正|重新(?:观察|核对|确认)|复查|你(?:刚才|前面|之前)?说(?:的)?|前面(?:说|提到)的|之前(?:说|提到)的)/u.test(q)
  ||/(?:新增|新补充|这(?:个|些|次|条)|本轮|以上).{0,14}(?:观察|现象|结果|变化|记录)/u.test(q))
 &&/(?:支持|削弱|排除|证明|确定|意味着|怎么看|影响|还可能|有关系|说明什么|更(?:倾向|符合)|倾向|改变.{0,12}(?:判断|解释|看法|原因)|(?:判断|解释|看法|想法|原因|可能性).{0,18}(?:改变|变化|调整|不同)|(?:变化|改变|调整).{0,14}(?:判断|解释|看法|原因|可能性))/u.test(q);