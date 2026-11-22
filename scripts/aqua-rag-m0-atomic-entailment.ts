/**
 * G3 source-backed proposition audit.
 *
 * The model MAY help translate the publisher quote. It MAY NOT decide which
 * facts exist or add a consequent to a fact. Program-owned clauses and
 * publisher/previously-reviewed source scopes define an exhaustive contract:
 * every user-visible clause needs either source evidence or verbatim-user
 * observational support. This is intentionally fail-closed and is not a
 * scientific expert endorsement or action authorization.
 */
import type {DynamicEvidence} from './aqua-rag-m0-dynamic-grounded-writer';
import type {AquaSemanticApproval} from './aqua-rag-m0-bilingual-semantic-review';
import {verifyAquaUserObservationEcho} from './aqua-rag-m0-user-observation-provenance';
import {resolveAquaRegisteredAtomicProof,type AquaRegisteredAtomicProof}
 from './aqua-rag-m0-source-cause-ranker';

export type AtomicClause=Readonly<{
 claimIndex:number;partIndex:number;factId:string;kind:'cause'|'observation';
 text:string;
}>;
export const AQUA_G3_ATOMIC_REVIEW_PROMPT=[
 '你是与用户答案生成器分离的证据审核员。只审核已提供的中文子主张，不输出给用户的回答，不修改用户输入。',
 '每个parts里的一小段中文都是程序从Qwen回答中切出来的原文，必须全部逐条评估，不能省略，也不能将含糊的判断合并到别的段落。',
 'support=user_only：该小段只是在重复本轮用户已经明确观察到的现象，且没有增加个体诊断、程度、因果或者新的观察事实。必须从用户原话中能验证。',
 'support=source：已核原始publisher英文quote和boundedScope共同支持小段所断言的事实/关系，精确给出两处各自真实的连续原文片段。原文若只描述现象，不可升级到“健康/安全/病因/建议操作”或没有证据的因果关系。',
 'support=unsupported：任何超出来源范围的新结论、个体健康判断、将部分/可能变为确定、把一般鱼虾物种资料直接断言当前对象已证实、隐含条件未成立、没有证据的机制，以及你不能判断的子主张。两处span留空。',
 '只输出严格JSON {"decisions":[{"claimIndex":0,"partIndex":0,"text":"程序传入的完全相同子句","support":"source|user_only|unsupported","quoteSpan":"英文quote逐字连续短引或空字符串","scopeSpan":"boundedScope逐字连续短引或空字符串"}]}。',
 '即使一个句子前半句得到英文引文支持，也不能批准其后半句新增的如果→那么、所以→确诊、A→个体无碍等新推论。没有适用的原文谓词就必须判unsupported。',
 '你不能修改事实ID、来源、原文，不能自授专家许可和实体动作权限，不允许使用自身常识替代来源。',
].join('\n');

const obj=(x:unknown):x is Record<string,unknown>=>
 Boolean(x&&typeof x==='object'&&!Array.isArray(x));
const clean=(text:string)=>text.normalize('NFKC').replace(/[\s\u3000]+/gu,'').replace(/[。；;]+$/gu,'');
const grams=(text:string)=>{
 const chunks=clean(text).match(/[\p{Script=Han}]{2,}/gu)??[];
 return new Set(chunks.flatMap(part=>[...part].slice(0,-1).map((c,i)=>c+part[i+1])));
};
const filler=new Set(['你说','你描','描述','资料','提到','这里','这种','现象','表现','情况','可能','如果','需要','因为','时候','根据','相关','一下','部分','这种','可以','一些','一般','不能','并不','就是','也是','已经','仍然']);
const overlap=(part:string,scope:string)=>{
 const words=[...grams(part)].filter(g=>!filler.has(g));
 const known=grams(scope);
 return words.filter(g=>known.has(g)).length;
};
export const splitAquaClaimClauses=(raw:string):AtomicClause[]|null=>{
 let draft:unknown;try{draft=JSON.parse(raw);}catch{return null;}
 if(!obj(draft)||!Array.isArray(draft.claims)||!draft.claims.length||draft.claims.length>3)return null;
 const result:AtomicClause[]=[];
 for(let i=0;i<draft.claims.length;i++){
  const c=draft.claims[i];
  if(!obj(c)||typeof c.factId!=='string'||typeof c.text!=='string'
    ||(c.kind!=='cause'&&c.kind!=='observation'))return null;
  const parts=c.text.split(/[，,；;。]/gu).map(x=>x.trim()).filter(Boolean);
  if(!parts.length||parts.length>8)return null;
  for(let j=0;j<parts.length;j++){
   result.push({claimIndex:i,partIndex:j,kind:c.kind,factId:c.factId,text:parts[j]});
  }
 }
 return result.length>0&&result.length<=24?result:null;
};

export const aquaG3AtomicReviewSchema=(count:number)=>({
 type:'object',additionalProperties:false,required:['decisions'],
 properties:{decisions:{type:'array',minItems:count,maxItems:count,
  items:{type:'object',additionalProperties:false,
   required:['claimIndex','partIndex','text','support','quoteSpan','scopeSpan'],
   properties:{
    claimIndex:{type:'integer'},partIndex:{type:'integer'},text:{type:'string'},
    support:{type:'string',enum:['source','user_only','unsupported']},
    quoteSpan:{type:'string'},scopeSpan:{type:'string'}
   }
  }
 }}
});

/** Defensive category/polarity rules that a model verdict cannot waive.
 * They apply to logical form, not to a particular species, symptom or FAQ. */
const positivePersonalConsequence=(part:string,e:DynamicEvidence)=>
 e.facet==='observable'
 &&/(?:说明|证明|意味着|表示|代表|就能|可以认定|可以判断|属于|恢复正常|状态良好|状态无碍)/u.test(part)
 &&!/(?:不能|无法|并不|不等于|不足以|未必|无法证明|不代表|不能据此)/u.test(part);
const polarityContradiction=(part:string,scopeSpan:string)=>
 /(?:不能|无法|不足以|不等于|不代表|无法确定|不能据此).{0,28}(?:证明|确定|说明|确认|认定|安全|健康|正常)/u.test(scopeSpan)
 &&/(?:证明|说明|意味着|代表|能够确定|可以判断|可以认定|无碍|健康|安全|正常)/u.test(part)
 &&!/(?:不能|无法|不足以|未必|不等于|不代表|无法确定|不能据此)/u.test(part);

const hasNewConditionalConsequence=(part:string,e:DynamicEvidence)=>
 e.facet==='observable'
 &&/(?:只要|既然|如果|若|因此|所以|可见|这说明|意味着|由此)/u.test(part)
 &&/(?:就|则|说明|能够|证明|确定|代表|意味着)/u.test(part)
 &&!/(?:不等于|不代表|不能|无法|不足以|未必)/u.test(part);

/** A user-reported premise may be echoed without claiming it's true.
 * This is proven by exact user utterance, not by a model reviewer. */
const explicitUserPremise=(part:string,userText:string,e:DynamicEvidence)=>{
 const literal=clean(part).replace(/^(?:你(?:说的|描述的|提到的|观察到的)|根据你(?:说的|描述的)|用户说的)/u,'');
 return literal.length>=6
  &&clean(userText).includes(literal)
  &&!/(?:诊断|证实|证明|所以|意味着|导致|因此|就能确定|肯定)/u.test(literal)
  &&!positivePersonalConsequence(part,e)
  &&!hasNewConditionalConsequence(part,e);
};

/** A pre-checked Chinese FACT atom is stronger evidence of its own literal
 * wording than another model's erroneous 'unsupported' label. Match only
 * the publisher-backed factual clause, never a user answer or a new result. */
const literalVettedSourceAtom=(part:string,e:DynamicEvidence,kind:string)=>{
 const scope=e.boundedZh.split(/[；;。]/u)[0]?.trim()??'';
 const candidate=clean(part).replace(/^(?:资料(?:中)?提到|公开资料(?:指出|提到)|原文(?:指出|提到)|研究(?:指出|提到))/u,'');
 return scope.length>=14&&candidate.length>=7
  &&clean(scope).includes(candidate)
  &&(kind==='observation'||(e.facet==='cause'&&e.sourceRelationApproved))
  &&!positivePersonalConsequence(part,e)
  &&!hasNewConditionalConsequence(part,e);
};

/** A conservative rescue for a reviewer false-negative on a genuinely
 * pre-approved causal relation. High whole-clause scope coverage plus
 * polarity and extra-consequent guards; never licenses new mechanisms. */
const conservativeCheckedCausalParaphrase=(part:string,e:DynamicEvidence,kind:string)=>{
 if(kind!=='cause'||e.facet!=='cause'||!e.sourceRelationApproved)return false;
 const scope=e.boundedZh.split(/[；;。]/u)[0]??'';
 const claim=clean(part);
 if(claim.length<14||scope.length<20)return false;
 if(/(?:不(?:会|能|再|可能)|并非|无法|不能).{0,12}(?:使|导致|造成|引起|移动|发生|碰到|相关)/u.test(claim)
   &&!/(?:不(?:会|能|再|可能)|并非|无法|不能).{0,12}(?:使|导致|造成|引起|移动|发生|碰到|相关)/u.test(scope))
  return false;
 if(/(?:证明|说明|意味着|代表|可认定|确认|确定|所以|因此|进而)/u.test(claim)
   &&!/(?:证明|说明|意味着|代表|可认定|确认|确定|所以|因此|进而)/u.test(scope))
  return false;
 const words=grams(claim),source=grams(scope);
 const matched=[...words].filter(x=>source.has(x)).length;
 return matched>=9&&matched/Math.max(1,words.size)>=0.43;
};

/** Source proof must contain the atomic relation being claimed, not merely
 * unrelated nearby words. This is source-identity & role containment, not
 * a substitute for genuine multilingual semantic entailment. */
const originalRoleCovered=(span:string,proof:AquaRegisteredAtomicProof,kind:string)=>{
 if(proof.relationKind!=='causal'){
  // Observation, timing and indicative signs can describe original facts;
  // they cannot silently become a causal mechanism. Quote the WHOLE
  // admitted atomic relation, not a word with a matching topic title.
  return kind==='observation'&&span.includes(proof.originalRelation);
 }
 // A causal claim requires the original relation and its effect in the
 // quoted text; a short subject-only excerpt has no causal authority.
 return kind!=='cause'||(span.includes(proof.originalRelation)
  &&Boolean(proof.originalConsequence&&span.includes(proof.originalConsequence)));
};
const extraIndividualAssertion=(text:string,proof:AquaRegisteredAtomicProof)=>
 !proof.individualConclusionAuthorized
 &&/(?:这台|这只|这条|这些|这个|当前这|本缸|我家|我的这一|眼前的)/u.test(text)
 &&/(?:已经|确定|证实|肯定|就是|必然|确实|完全|总是|都)/u.test(text)
 &&!/(?:可能|如果|若|未必|不能|不等于|无法|不足以|不代表)/u.test(text);

/** If the original has a readable cause→effect form, reject an obvious
 * role inversion. Unknown word senses remain unverified, never promoted. */
const reverseCausalDirection=(claim:string,proof:AquaRegisteredAtomicProof,scope:string)=>{
 if(proof.relationKind!=='causal')return false;
 const source=scope.split(/[；;。]/u)[0]??'';
 const sourcePair=source.match(/(.{3,70}?)(?:可能)?(?:使|导致|造成|引起)(.{3,80})/u);
 const claimPair=claim.match(/(.{2,80}?)(?:使|导致|造成|引起)(.{2,80})/u);
 if(!sourcePair||!claimPair)return false;
 const srcLeft=grams(sourcePair[1]),srcRight=grams(sourcePair[2]);
 const clmLeft=grams(claimPair[1]),clmRight=grams(claimPair[2]);
 const matches=(from:Set<string>,to:Set<string>)=>[...from].filter(g=>to.has(g)).length;
 const reversed=matches(clmLeft,srcRight)>=1&&matches(clmRight,srcLeft)>=2;
 const forward=matches(clmLeft,srcLeft)>=2&&matches(clmRight,srcRight)>=1;
 return reversed&&!forward;
};

/** Registered publisher claims are not individual diagnoses, and the
 * existence of a correct original quote cannot reverse its proposition.
 * These are generic grammar/logic gates. They do not certify synonym
 * entailment or replace multilingual semantic NLI. */
const violatesRegisteredLogicalScope=(
 part:string,proof:AquaRegisteredAtomicProof,boundedScope:string
)=>{
 const factualScope=boundedScope.split(/[；;。]/u)[0]??'';
 // Reject direct negation of an affirmative, source-registered predicate.
 // "cannot prove this individual's diagnosis" is a limitation, not a
 // negation of what the publisher reported.
 const deniesPublishedRelation=
  /(?:不会|不能|不可能|从不|并未|并不|没有|未曾).{0,21}(?:使|导致|引起|造成|移动|碰到|发生|活动|休息|躲藏|产生)/u.test(part)
  &&!/(?:不能|无法|不足以|不代表|不等于).{0,18}(?:确定|证明|确认|断定|判断|认定)/u.test(part);
 const sourceDeniesRelation=
  /\b(?:not|never|no longer|without)\b/iu.test(proof.originalRelation);
 if(deniesPublishedRelation&&!sourceDeniesRelation)return true;
 // New "A therefore proves B" is an additional logical predicate unless
 // the same relation is independently registered in the source fact.
 const hasNewLogicalConsequent=/(?:说明|证明|意味着|表明|可见|因此|所以|代表)/u.test(part)
  &&!/(?:说明|证明|意味着|表明|可见|因此|所以|代表)/u.test(
   factualScope.replace(/^.{0,18}?(?:原文|资料)(?:说明|指出|提到)/u,''));
 return hasNewLogicalConsequent
  ||extraIndividualAssertion(part,proof)
  ||reverseCausalDirection(part,proof,boundedScope);
};

/** A publisher's short causal excerpt can contain unresolved pronouns
 * ("their vibrations"). Its registered, same-article observation witness
 * is required; merely asserting the condition in model prose isn't proof. */
const registeredConditionWitnessed=(
 proof:AquaRegisteredAtomicProof,
 linked:ReadonlyMap<string,DynamicEvidence>,
 source:DynamicEvidence
)=>{
 if(proof.relationKind==='observation_only'||!proof.applicableObservationIds.length)
  return true;
 const dependent=proof.applicableObservationIds.filter(id=>id!==proof.factId);
 if(!dependent.length)return true;
 return dependent.some(id=>{
  const witness=linked.get(id);
  return Boolean(witness&&witness.facet==='observable'
   &&!witness.sourceRelationApproved&&witness.quote.length>=20
   &&witness.sourceId===proof.sourceId
   &&witness.sourceUrl===source.sourceUrl
   &&witness.publisher===source.publisher
   &&witness.originalHtmlSha256===proof.originalHtmlSha256);
 });
};

/**
 * Accept a WHOLE generated claim only when ALL of its independently
 * segmented propositions have source/user authority. A judge saying
 * supported while returning an unrelated citation is NOT enough.
 */
export function parseAquaAtomicReview(
 rawReview:string,rawWriter:string,question:string,historyUser:readonly string[],
 evidence:readonly DynamicEvidence[],
 options:Readonly<{requireRegisteredAtom?:boolean}>={}
):{approvals:Map<number,AquaSemanticApproval>;rejectedParts:number;reviewedParts:number;
 verifiedParts:readonly {claimIndex:number;partIndex:number;text:string;
  valid:boolean;sourceProven:boolean;quoteSpan:string;scopeSpan:string}[]}|null{
 const clauses=splitAquaClaimClauses(rawWriter);
 if(!clauses)return null;
 let parsed:unknown;try{parsed=JSON.parse(rawReview);}catch{return null;}
 if(!obj(parsed)||!Array.isArray(parsed.decisions)
   ||parsed.decisions.length!==clauses.length)return null;
 const registry=new Map(evidence.map(e=>[e.id,e]));
 if(registry.size!==evidence.length)return null;
 const userText=[question,...historyUser].join(' ');
 const byClaim=new Map<number,{quoteSpan:string;scopeSpan:string;count:number;bad:boolean}>();
 const verifiedParts:{claimIndex:number;partIndex:number;text:string;
  valid:boolean;sourceProven:boolean;quoteSpan:string;scopeSpan:string}[]=[];
 let rejectedParts=0;
 for(let i=0;i<clauses.length;i++){
  const c=clauses[i],d=parsed.decisions[i];
  const e=registry.get(c.factId);
  const registeredCandidate=e&&options.requireRegisteredAtom
   ?resolveAquaRegisteredAtomicProof(e):null;
  const registered=registeredCandidate&&e&&registeredConditionWitnessed(
   registeredCandidate,registry,e)?registeredCandidate:null;
  if(!e||!obj(d)||Object.keys(d).sort().join(',')!=='claimIndex,partIndex,quoteSpan,scopeSpan,support,text'
    ||d.claimIndex!==c.claimIndex||d.partIndex!==c.partIndex
    ||d.text!==c.text||!['source','user_only','unsupported'].includes(d.support as string)
    ||typeof d.quoteSpan!=='string'||typeof d.scopeSpan!=='string')return null;
  const row=byClaim.get(c.claimIndex)??{quoteSpan:'',scopeSpan:'',count:0,bad:false};
  row.count++;
  let valid=false;
  let sourceProven=false;
  if((!options.requireRegisteredAtom||registered)
   &&d.support==='unsupported'&&d.quoteSpan===''&&d.scopeSpan===''
   &&(literalVettedSourceAtom(c.text,e,c.kind)
     ||conservativeCheckedCausalParaphrase(c.text,e,c.kind))
   &&(!registered||((c.kind!=='cause'||registered.relationKind==='causal')
     &&!violatesRegisteredLogicalScope(c.text,registered,e.boundedZh)))){
   // The already-reviewed original quote/scope, not the AI verdict, grants
   // the literal atomic FACT. It cannot license appended consequences.
   valid=true;
   sourceProven=true;
   if(!row.quoteSpan){row.quoteSpan=e.quote;row.scopeSpan=e.boundedZh.split(/[；;。]/u)[0];}
  }else if(c.kind==='observation'
    &&(d.support==='user_only'||d.support==='unsupported')
    &&d.quoteSpan===''&&d.scopeSpan===''
    &&verifyAquaUserObservationEcho(c.text,question,historyUser)){
   // The USER utterance independently proves what was reported; the
   // reviewer may be wrong about this provenance. This does NOT prove
   // the observation's biological interpretation or add a citation.
   valid=true;
  }else if((d.support==='user_only'||d.support==='unsupported')
   &&d.quoteSpan===''&&d.scopeSpan===''
   &&explicitUserPremise(c.text,userText,e)){
   valid=true;
  }else if(d.support==='user_only'){
   // Topic overlap is NOT evidence that the USER reported a specific
   // observation. The two independently verified user-echo paths above
   // are exhaustive; no reviewer-only override for invented facts.
   valid=false;
  }else if(d.support==='source'){
   const original=d.quoteSpan as string,scope=d.scopeSpan as string;
   // Provenance must be valid independent originals, not model-created text.
   valid=original.length>=14&&scope.length>=6
    &&e.quote.includes(original)&&e.boundedZh.includes(scope)
    &&overlap(c.text,scope)>=2
    &&!positivePersonalConsequence(c.text,e)
    &&!polarityContradiction(c.text,scope)
    &&!hasNewConditionalConsequence(c.text,e)
    &&(c.kind==='observation'||(e.facet==='cause'&&e.sourceRelationApproved))
    &&(!options.requireRegisteredAtom||Boolean(registered
      &&originalRoleCovered(original,registered,c.kind)
      &&!violatesRegisteredLogicalScope(c.text,registered,e.boundedZh)));
   if(valid){
    sourceProven=true;
    if(!row.quoteSpan){row.quoteSpan=original;row.scopeSpan=scope;}
   }
  }
  verifiedParts.push({claimIndex:c.claimIndex,partIndex:c.partIndex,
   text:c.text,valid,sourceProven,
   quoteSpan:sourceProven?row.quoteSpan:'',
   scopeSpan:sourceProven?row.scopeSpan:''});
  if(!valid){row.bad=true;rejectedParts++;}
  byClaim.set(c.claimIndex,row);
 }
 const draft=JSON.parse(rawWriter) as {claims:{factId:string;text:string}[]};
 const approvals=new Map<number,AquaSemanticApproval>();
 for(const [i,record] of byClaim){
  if(record.bad||!record.quoteSpan||!record.scopeSpan)continue;
  approvals.set(i,{
   factId:draft.claims[i].factId,claim:draft.claims[i].text,
   originalQuoteSpan:record.quoteSpan,scopeSpan:record.scopeSpan
  });
 }
 return{approvals,rejectedParts,reviewedParts:clauses.length,verifiedParts};
}
/** Keep ONLY original Qwen-authored, independently accepted leading clauses.
 * This is lossless factual deletion, not a canned answer or new inference.
 * A dangling condition, orphan user echo, or removed essential negation
 * cannot be turned into a new source-cited fact. */
export function projectAquaVerifiedQwenPrefixes(
 rawWriter:string,
 verdict:NonNullable<ReturnType<typeof parseAquaAtomicReview>>,
 question='',historyUser:readonly string[]=[]
):{raw:string;approvals:Map<number,AquaSemanticApproval>;
  removedParts:number;retainedClaims:number;
  userObservations:readonly string[]}|null{
 let value:unknown;try{value=JSON.parse(rawWriter)}catch{return null;}
 if(!obj(value)||!Array.isArray(value.claims)
  ||typeof value.nextCheck!=='string')return null;
 const out:{factId:string;kind:'cause'|'observation';text:string}[]=[];
 const proofs=new Map<number,AquaSemanticApproval>();
 const userObservations:string[]=[];
 for(let i=0;i<value.claims.length;i++){
  const original=value.claims[i];
  if(!obj(original)||typeof original.factId!=='string'
   ||typeof original.text!=='string'
   ||(original.kind!=='cause'&&original.kind!=='observation'))return null;
  const parts=verdict.verifiedParts.filter(x=>x.claimIndex===i)
   .sort((a,b)=>a.partIndex-b.partIndex);
  if(!parts.length||parts.some((x,j)=>x.partIndex!==j))return null;
  // Qwen sometimes leads with an inaccurately paraphrased USER preface,
  // followed by a completely independent, publisher-proven possible cause.
  // We may DROP that unverified preface (never publish it) only when it is
  // grammatically nonessential and the following source fact stands alone.
  // Never drop a negation, causal condition or individual diagnosis.
  const first=parts[0],second=parts[1];
  const nonessentialUserPreface=Boolean(original.kind==='cause'
   &&first&&!first.valid&&second?.valid&&second.sourceProven
   &&/^(?:你(?:说的|描述的|提到的|观察到的)|根据你(?:的)?描述)/u.test(first.text)
   &&!/(?:如果|只有|只要|当|除非|若|但是|但|不是|不会|不能|未必|没有|已经|确定|确诊|损坏|健康|死亡|唯一|必然|肯定|导致|引起|证明|所以|因此)/u.test(first.text)
   &&/^(?:可能与|可能由|或许与|或许由)/u.test(second.text)
   &&second.text.length>=14);
  const prefix=[] as typeof parts;
  for(const part of parts.slice(nonessentialUserPreface?1:0)){
   if(!part.valid)break;
   prefix.push(part);
  }
  // Only discard a separate, low-confidence GENERAL explanatory proposition.
  // Removing a premise, contrast, user observation, negation or individual
  // diagnosis changes the meaning of what follows, even when the tail has a
  // valid publisher quote. Such a mixed claim must remain rejected as a unit.
  if(!prefix.length&&parts.length===2&&first&&!first.valid
   &&/(?:可能|或许|也许|有时)/u.test(first.text)
   &&!/(?:你|我|这台|这只|这条|本缸|当前|已经|肯定|必然|确定|确诊|证明|死亡|损坏|故障|短路|如果|若|只要|除非|虽然|即使|但是|然而|并非|不是|不会|不能|没有|导致|引起|造成|所以|因此)/u.test(first.text)){
   const standalone=second;
   if(standalone?.valid&&standalone.sourceProven
    &&Boolean(standalone.quoteSpan&&standalone.scopeSpan)
    &&standalone.text.length>=18
    &&!/^(?:所以|因此|从而|由此|据此|这说明|这就|这种|这些|该|其|它|对此|同时|此外|而|但|然而|如果|若|当|只要|除非|虽然|即使|为了|结果|意味着)/u.test(standalone.text)
    &&!/(?:本缸|我家|你(?:的|描述)|这台|这只|这条|已经(?:确定|证实)|必然|确诊|唯一原因)/u.test(standalone.text))
    prefix.push(standalone);
  }
  if(!prefix.length)continue;
  // A direct USER observation has its own authority. Validate its actual
  // words against one genuine USER turn independently of model verdict,
  // and NEVER attach an external source citation to it.
  const echoed=prefix.filter(p=>!p.sourceProven
   &&verifyAquaUserObservationEcho(p.text,question,historyUser));
  for(const p of echoed)if(!userObservations.includes(p.text))
   userObservations.push(p.text);
  const source=prefix.find(x=>x.sourceProven&&x.quoteSpan&&x.scopeSpan);
  if(!source)continue; // No publisher-backed assertion, only USER echo.
  const trimmed=prefix.length!==parts.length;
  // A deleted condition or exception may reverse the surviving sentence.
  if(trimmed){
   const tail=parts[prefix.length].text;
   if(/^(?:但|但是|不过|然而|除非|只在|只有|并非|不是|不能|无法|不代表|未必)/u.test(tail)
     &&!/(?:部分|许多|有时|可能|通常|大多|暂时|短时|一般)/u.test(
       prefix.map(p=>p.text).join('')))
    continue;
  }
  // Citation covers ONLY the publisher-approved segment. User-observed
  // input may accompany it above as a distinct, uncited observation.
  const sourceOnly=echoed.length>0
   ?prefix.filter(p=>p.sourceProven):prefix;
  if(!sourceOnly.length)continue;
  const text=trimmed||echoed.length>0
   ?sourceOnly.map(p=>p.text).join('，')+'。':original.text;
  // Generic original-publisher causal facts may use the publisher's own
  // affirmative relation, without wrongly rewriting Qwen's wording into
  // an individual probability. They already passed independent atom proof.
  // User-specific causes still require conditional language.
  const sourceAttributedGeneralCause=original.kind==='cause'
   &&prefix.every(p=>p.sourceProven)
   &&/^(?:资料|来源|原文|公开资料|研究)(?:中)?(?:提到|指出|说明|记载)/u.test(text)
   &&!/(?:这台|这只|这条|本缸|我家|你(?:的|描述)|已经|必然|肯定|唯一|确诊)/u.test(text);
  if(text.length<12||/^(?:如果|若|只要|当|一旦|虽然|即使|除非)/u.test(text)
   ||(original.kind==='cause'
     &&!/(?:可能|或许|若|如果|未必|不一定)/u.test(text)
     &&!sourceAttributedGeneralCause))continue;
  const newIndex=out.length;
  out.push({factId:original.factId,kind:original.kind,text});
  proofs.set(newIndex,{factId:original.factId,claim:text,
   originalQuoteSpan:source.quoteSpan,scopeSpan:source.scopeSpan});
 }
 if(!out.length)return null;
 return{raw:JSON.stringify({claims:out,nextCheck:value.nextCheck}),
  approvals:proofs,
  removedParts:verdict.verifiedParts.length-
   out.reduce((sum,c)=>sum+c.text.split(/[，,；;。]/u).filter(Boolean).length,0),
  retainedClaims:out.length,userObservations};
}

