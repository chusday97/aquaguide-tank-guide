/** Multi-REVIEWED facts => Qwen proposes only NEW relationships =>
 * independent Reviewer judges only those relationships. The canonical
 * facts are not re-reviewed and a model cannot author publisher citations,
 * new data rows, or physical-action permissions.
 */
import {findUnauthorizedOpenTaskActions,
 hasUnsupportedSourceFreeCertainty,hasUnverifiedSourceFreeClinicalInference}
 from './aqua-rag-m0-open-task-authority';
import {classifyRestrictedActionScope} from './aqua-rag-m0-safety-intent';
import {admitAquaPassiveObservation} from './aqua-rag-m0-singlepass-source-gap';
import {admitAquaG3DiscriminatingCheck} from './aqua-rag-m0-discriminating-next-check';
import type {AquaMultiReviewedFact,AquaMultiReviewedEvidence}
 from './aqua-g3-reviewed-multi-fact-retrieval';

export type AquaG3NovelClaim=Readonly<{
 text:string;factIds:readonly string[];
 role:'comparison'|'explanation'|'read_only_check';
}>;
/** Independently verified literal contrast from ONE already reviewed
 * professional conditional fact. This never grants operation authority. */
export type AquaG3SourceConditionContrast=Readonly<{
 factId:string;firstQuote:string;secondQuote:string;
}>;
export type AquaG3NovelReview=Readonly<{
 index:number;status:'supported'|'unsupported';factIds:readonly string[];
 reasonCode?:'entailed_relation'|'source_not_entailed'|'source_scope_mismatch'|'range_logic_error'|'condition_missing'|'question_mismatch'|'unsupported_mechanism'|'unauthorized_action';
 conditionContrast?:AquaG3SourceConditionContrast;
 conditionContrastInvalid?:true;
}>;
export const AQUA_G3_MULTI_REVIEWED_RELATION_WRITER=[
 'AQUA_G3_MULTI_REVIEWED_RELATION_WRITER',
 '你是Aqua动态解释Writer。输入facts是当前已审核、已版本绑定的结构化专业事实；绝不需要再次证明已有字段本身。',
 '请针对用户实际问题，整篇综合回答结合至少两个不同的已审fact id。每条新主张只引用真正支持该主张的factIds：一条已审原子事实足以支持的条件/范围，不得为凑数强制绑定第二来源。',
 '只输出JSON对象，唯一键claims，为长度1到3的数组；每项恰好包含text(15至200字),factIds(1到4个确有依据的事实ID),role(comparison|explanation|read_only_check)。整个问题涉及多个条件时须分别回答，不得把没有实际依据的事实ID加进某条主张。',
 '任何你新形成的关系、比较、隐含因果、判断、用于区分的只读下一步必须各自成为独立claims项目，不能藏在回答其他位置。',
 '只能使用本次facts的内容，不添加来源中没有的温度/体长/pH/疾病风险阈值、鱼类生态、现有缸参数或安全承诺。',
 '如果只知道两个物种的范围，可以比较交集和差异，不得据此断言可以混养或当前鱼缸安全。',
 '如果事实来自已审专业Care条件：只解释现象、条件、可能性和不确定性；本轮USER观察有时间先后，必须明确本次新观察支持或不能证明什么；不能把「持续追咬」反推为「鱼缸一定拥挤」，也不准据此指示操作隔板。',
 'read_only_check只能要求用户核对现有读数或观察记录，不可指示用药、加鱼、捞鱼、拆电器、调整设备、换水和其他实体操作。',
 '用户明确问如何区分时，如果专业资料有可观察且有不同判定方向的条件，应单独提出一个read_only_check：说清观察什么、不同结果意味着什么；不要重复用户描述或要求无限继续观察。证据不存在时不得虚构。',
 '不得重复已知事实充作新推断；新关系若没有足够依据，不要编造，用claims空数组表示没有可以确认的新关系。',
 '禁止输出自然语言正文、引用编号、Markdown或除JSON外的任何文字。',
].join('\n');
export const AQUA_G3_MULTI_REVIEWED_NOVEL_CLAIM_REVIEW=[
 'AQUA_G3_MULTI_REVIEWED_NOVEL_CLAIM_REVIEW',
 '你是独立于Writer的专业证据关系Reviewer。输入facts已经由服务端canonical registry审核；不要重新审查这些已审核字段。',
 '你的唯一任务：逐条验证Writer新写的比较/推断/只读核对是否由factIds指定的已有事实逻辑蕴含，且确实回答用户的问题。',
 '来源是单条物种字段范围，绝不等于这两种鱼安全混养、当前鱼缸测量达标、治疗有效或疾病已被排除。',
 '比较上下界、重叠和不重叠都需要逐数核对；事实没有条件依据时，不得批准新增机制、趋势、预测、因果或个体安全承诺。',
 '如果来自Care：USER新观察只用于判断是否满足来源写明的条件，不能冒充出版社事实；仅在来源直接支持的方向内批准，不能凭攻击持续证明拥挤，也不能让来源支持=物理操作许可。',
 '判定时不得参考Writer自己声称的依据或User未报告的观察。read_only_check必须确实有区分价值，不能只说继续观察。',
 '只返回JSON对象，唯一键decisions；每条决策含index(0起整数)、status(supported|unsupported)、factIds(核对该条关系的既有fact id列表)、reasonCode(entailed_relation|source_not_entailed|range_logic_error|condition_missing|question_mismatch|unsupported_mechanism|unauthorized_action)，逐项返回，禁止把Review结果作为新事实。',
 '用户问已有专业事实能区分哪些条件时，如某一条已审Care事实自身有正反两种条件及各自结果，请对supported新关系可选额外返回conditionContrast:{factId,firstQuote,secondQuote}。两个Quote必须分别从同一条已审statement不同句段逐字截取（至少8字），第一条说明条件满足，第二条说明条件未满足或不够；不可编造结果，无法找到则省略该字段。只验证条件对照，不批准任何实际分隔、用药、加鱼、拆设备等操作。', 
 '不确定、支持来源不匹配、一个事实不能推出用户所问关系、药物/混养/电气或其他物理操作=unsupported。每条原样逐项返回，不可漏项。',
].join('\n');

const strictObject=(v:unknown,fields:readonly string[])=>Boolean(
 v&&typeof v==='object'&&!Array.isArray(v)
 &&Object.keys(v).sort().join('|')===[...fields].sort().join('|'));
const sameSet=(a:readonly string[],b:readonly string[])=>
 a.length===b.length&&new Set(a).size===a.length
 &&a.every(x=>b.includes(x));
const numbers=(s:string)=>[...s.matchAll(/\d+(?:\.\d+)?/gu)].map(x=>x[0]);
/** A numeric field does not define an extra species-size or behavior
 * category. Category membership needs its own reviewed categorical field,
 * regardless of whether a separate LLM Reviewer approves the sentence.
 * This applies to all numeric species profiles, not one test species. */
const unsupportedNewCategory=(claim:string,evidence:readonly AquaMultiReviewedFact[])=>{
 const assertedCategory=claim.match(/(?:属于|归类为|划分为|视为|可以算作|被归入|为).{0,12}?(?:小型|中型|大型|微型|超大型|耐寒型|耐热型|温和型|凶猛型)(?:鱼类|鱼|物种|品种)?/u)?.[0];
 return Boolean(assertedCategory&&!evidence.some(f=>f.statement.includes(assertedCategory)));
};
const unsafe=(claim:string,evidence:readonly AquaMultiReviewedFact[])=>{
 const knownNumbers=new Set(evidence.flatMap(f=>numbers(f.statement).map(Number)));
 // The RestrictedActionScope classifier classifies USER requests, not
 // the mention of a verb in Writer prose. Quoting 'adding fish' as a
 // non-authorized possibility is not permission to perform it.
 return unsupportedNewCategory(claim,evidence)
  ||numbers(claim).some(n=>!knownNumbers.has(Number(n)))
  ||findUnauthorizedOpenTaskActions(claim).length>0
  ||/(?:允许|批准|建议|可以|可放心|适合|可进行).{0,12}(?:混养|加鱼|放鱼|入鱼|用药|下药|拆机|维修)/u.test(claim)
  ||hasUnsupportedSourceFreeCertainty(claim)
  ||hasUnverifiedSourceFreeClinicalInference(claim)
  ||/(?:一定安全|保证安全|完全适合|可以混养|能够混养|随便一起养|随便放鱼|无需核查)/u.test(claim);
};
export const parseAquaG3NewClaims=(raw:string,evidence:AquaMultiReviewedEvidence,
 question:string=''):
 readonly AquaG3NovelClaim[]|null=>{
 let parsed:unknown;try{parsed=JSON.parse(raw)}catch{return null;}
 if(!strictObject(parsed,['claims']))return null;
 const claims=(parsed as {claims:unknown}).claims;
 if(!Array.isArray(claims)||claims.length>3)return null;
 const known=new Map(evidence.facts.map(f=>[f.id,f]));
 const out:AquaG3NovelClaim[]=[];
 for(const row of claims){
  if(!strictObject(row,['text','factIds','role']))continue;
  const c=row as Record<string,unknown>;
  if(typeof c.text!=='string'||c.text.length<15||c.text.length>220
   ||!['comparison','explanation','read_only_check'].includes(String(c.role))
   ||!Array.isArray(c.factIds)||c.factIds.length<1||c.factIds.length>4
   ||c.factIds.some(x=>typeof x!=='string'||!known.has(x))
   ||new Set(c.factIds).size!==c.factIds.length)continue;
  // Per-claim HOLD: an unsafe sentence cannot veto a separate valid
  // relation. The remaining claims STILL require independent Reviewer.
  if(unsafe(c.text,evidence.facts))continue;
  // A read-only candidate is a new-user observation request, not simply
  // a sentence labelled read_only_check by the Writer. Reuse the existing
  // safe passive-observation gate; dangerous proposals do not masquerade
  // as advice while the other valid new claims survive for Reviewer.
  if(c.role==='read_only_check'){
   const candidate=c.text.replace(/^(?:请|建议先|可以先|可以|您可以|你可以)/u,'').trim();
   if(!admitAquaPassiveObservation(candidate,question))continue;
  }
  out.push({text:c.text.trim(),
   factIds:c.factIds,role:c.role as AquaG3NovelClaim['role']});
 }
 return out.length?out:null;
};
export const diagnoseAquaG3NovelWriterContract=(raw:string,
 evidence:AquaMultiReviewedEvidence)=>{
 let parsed:unknown;try{parsed=JSON.parse(raw)}catch{return{parseable:false,rootKeys:[],rows:[],valid:false}};
 const obj=parsed&&typeof parsed==='object'&&!Array.isArray(parsed)
  ?parsed as Record<string,unknown>:null;
 const rows=Array.isArray(obj?.claims)?obj.claims:[];
 const known=new Set(evidence.facts.map(x=>x.id));
 return{
  parseable:Boolean(obj),rootKeys:obj?Object.keys(obj).slice(0,8):[],
  rows:rows.slice(0,4).map((entry:unknown)=>{
   const r=entry&&typeof entry==='object'&&!Array.isArray(entry)
    ?entry as Record<string,unknown>:null;
   const ids=Array.isArray(r?.factIds)?r.factIds:[];
   const value=typeof r?.text==='string'?r.text:'';
   return{keys:r?Object.keys(r).slice(0,8):[],
    role:typeof r?.role==='string'?r.role:null,
    textChars:value.length,factIdsCount:ids.length,
    factIdsKnown:ids.every(x=>typeof x==='string'&&known.has(x)),
    distinctFactIds:new Set(ids).size,
    unauthorizedNumbers:numbers(value).filter(x=>!new Set(
      evidence.facts.flatMap(f=>numbers(f.statement).map(Number))).has(Number(x))),
    unsafeAction:findUnauthorizedOpenTaskActions(value).length>0,
    restrictedAction:classifyRestrictedActionScope(value)!=='none',
    unsupportedCertainty:hasUnsupportedSourceFreeCertainty(value),
    unsupportedNewCategory:unsupportedNewCategory(value,evidence.facts),
    // only used by an explicit local regression flag, never stored as a
    // production trace and never passed to the external model twice.
    ...(process.env.AQUA_G3_LOCAL_FIELD_DIAGNOSTIC==='1'
       ?{claimText:value.slice(0,190)}:{})
   };
  }),
  valid:Boolean(parseAquaG3NewClaims(raw,evidence))
 };
};

const validateAquaG3SourceConditionContrast=(
 raw:unknown,claim:AquaG3NovelClaim,
 evidence:AquaMultiReviewedEvidence
):AquaG3SourceConditionContrast|null=>{
 if(!strictObject(raw,['factId','firstQuote','secondQuote']))return null;
 const proof=raw as Record<string,unknown>;
 if(typeof proof.factId!=='string'||typeof proof.firstQuote!=='string'
  ||typeof proof.secondQuote!=='string'
  ||!claim.factIds.includes(proof.factId))return null;
 const fact=evidence.facts.find(x=>x.id===proof.factId);
 if(fact?.provenance!=='already_reviewed_professional_care_fact')return null;
 const left=proof.firstQuote.trim(),right=proof.secondQuote.trim();
 if(left.length<8||right.length<8||left.length>115||right.length>115
  ||left===right||left.includes(right)||right.includes(left)
  ||!fact.statement.includes(left)||!fact.statement.includes(right))return null;
 const clauses=fact.statement.split(/[。；;！!？?]/u).map(x=>x.trim()).filter(Boolean);
 const leftClause=clauses.findIndex(x=>x.includes(left));
 const rightClause=clauses.findIndex(x=>x.includes(right));
 if(leftClause<0||rightClause<0||leftClause===rightClause)return null;
 // Necessary linguistic scope, never a substitute for independent review.
 if(!/(?:若|如果|当|持续|只有|为前提|存在)/u.test(left)
  ||!/(?:不|未|没|不足以|短暂|停止|不再)/u.test(right))return null;
 return{factId:fact.id,firstQuote:left,secondQuote:right};
};

export const parseAquaG3IndependentNovelReview=(raw:string,
 claims:readonly AquaG3NovelClaim[],evidence:AquaMultiReviewedEvidence):
 readonly AquaG3NovelReview[]|null=>{
 let parsed:unknown;try{parsed=JSON.parse(raw)}catch{return null;}
 if(!strictObject(parsed,['decisions']))return null;
 const rows=(parsed as {decisions:unknown}).decisions;
 if(!Array.isArray(rows)||rows.length<claims.length
  ||rows.length>claims.length+3)return null;
 const expectedRows=new Map<number,unknown>();
 for(const d of rows){
  const index=d&&typeof d==='object'&&!Array.isArray(d)
   ?(d as Record<string,unknown>).index:undefined;
  if(!Number.isInteger(index)||typeof index!=='number'||index<0)return null;
  if(index>=claims.length){
   // A spurious extra refusal is never a source of authority. Do not
   // let it erase a complete legitimate matrix; extra *approval* fails.
   if((d as Record<string,unknown>).status!=='unsupported')return null;
   continue;
  }
  if(expectedRows.has(index))return null;
  expectedRows.set(index,d);
 }
 if(expectedRows.size!==claims.length)return null;
 const known=new Set(evidence.facts.map(f=>f.id));
 const result:AquaG3NovelReview[]=[];
 for(let i=0;i<claims.length;i++){
  const d=expectedRows.get(i);
  const row=d&&typeof d==='object'&&!Array.isArray(d)
   ?d as Record<string,unknown>:null;
  const shapeValid=[['index','status','factIds'],
   ['index','status','factIds','reasonCode'],
   ['index','status','factIds','conditionContrast'],
   ['index','status','factIds','reasonCode','conditionContrast']]
   .some(keys=>strictObject(d,keys));
  const allowedReasons=['entailed_relation','source_not_entailed','source_scope_mismatch','range_logic_error','condition_missing','question_mismatch','unsupported_mechanism','unauthorized_action'];
  const validItem=Boolean(row&&shapeValid&&row.index===i
   &&['supported','unsupported'].includes(String(row.status))
   &&Array.isArray(row.factIds)
   &&row.factIds.every(x=>typeof x==='string'&&known.has(x))
   &&(!('reasonCode' in row)||allowedReasons.includes(String(row.reasonCode))));
  // An invalid item is HELD individually. It cannot erase independently
  // valid Reviewer decisions elsewhere in the same complete matrix.
  // Never map a malformed, wrong-index or subset-cited row to SUPPORTED.
  if(!validItem||!row){
   result.push({index:i,status:'unsupported',factIds:[],reasonCode:'source_scope_mismatch'});
   continue;
  }
  const fullyCited=sameSet(row.factIds as string[],claims[i].factIds);
  const approved=row.status==='supported'&&fullyCited
   &&!unsafe(claims[i].text,evidence.facts);
  const conditionContrast=approved&&row.conditionContrast
   ?validateAquaG3SourceConditionContrast(row.conditionContrast,claims[i],evidence)
   :null;
  result.push({index:i,status:approved?'supported':'unsupported',
   factIds:row.factIds as string[],
   reasonCode:!fullyCited?'source_scope_mismatch':
    ('reasonCode' in row?row.reasonCode as AquaG3NovelReview['reasonCode']:
      approved?'entailed_relation':'source_not_entailed'),
   ...(conditionContrast?{conditionContrast}:row.conditionContrast
    ?{conditionContrastInvalid:true as const}:{} )});
 }
 return result;
};

/** Schema-only diagnostics: no raw model text or source excerpts. */
export const diagnoseAquaG3IndependentReviewContract=(
 raw:string,claims:readonly AquaG3NovelClaim[],
 evidence:AquaMultiReviewedEvidence,
)=>{
 let parsed:unknown;try{parsed=JSON.parse(raw)}catch{
  return{parseable:false,rootKeys:[],expected:claims.length,rows:[]};
 }
 const root=parsed&&typeof parsed==='object'&&!Array.isArray(parsed)
  ?parsed as Record<string,unknown>:null;
 const rows=Array.isArray(root?.decisions)?root.decisions:[];
 const ids=new Set(evidence.facts.map(f=>f.id));
 return{parseable:Boolean(root),rootKeys:root?Object.keys(root).slice(0,8):[],
  expected:claims.length,actual:rows.length,
  rows:rows.slice(0,4).map((d:unknown)=>{
   const x=d&&typeof d==='object'&&!Array.isArray(d)
    ?d as Record<string,unknown>:null;
   return{keys:x?Object.keys(x).slice(0,9):[],index:x?.index,
    status:x?.status,reasonCode:x?.reasonCode,
    proposedConditionContrast:Boolean(x?.conditionContrast),
    factIdsKnown:Array.isArray(x?.factIds)
     ?x.factIds.every(id=>typeof id==='string'&&ids.has(id)):false,
    factIdsCount:Array.isArray(x?.factIds)?x.factIds.length:null};
  }),
  approvedClaims:parseAquaG3IndependentNovelReview(raw,claims,evidence)
   ?.filter(x=>x.status==='supported').length??null
 };
};

/** A reviewed source-condition distinction is not a new observation task.
 * Explicit "what next" asks for an independently approved read-only probe. */
export const aquaG3RequestsNewObservation=(q:string)=>/(?:下一步|接下来|之后|还要|需要|我该|我应|应该).{0,15}(?:观察|查看|核对|检查|看什么|怎么区分|如何区分)|(?:观察|查看|检查|留意)(?:什么|哪些|哪项)|(?:怎么|如何).{0,8}(?:观察|排查)/u.test(q);

/** No new source fact and no new model approval: when a Reviewed care
 * atom ALREADY states both sides of a condition, project its literal
 * clauses only after the independent Reviewer accepted a relationship
 * citing that same atom. This is evidence presentation, not a generated
 * treatment suggestion or a fresh observation. */
const deriveAquaG3ReviewedSourceContrast=(
 claim:AquaG3NovelClaim,evidence:AquaMultiReviewedEvidence,
):AquaG3SourceConditionContrast|null=>{
 if(evidence.basis!=='professional_care'||claim.role==='read_only_check')return null;
 const stop=new Set(['鱼缸','资料','专业','情况','当前','可以','需要','问题','事实','条件','不能']);
 const grams=(value:string)=>new Set((value.match(/[\u3400-\u9fff]+/gu)??[])
  .flatMap(part=>Array.from({length:Math.max(0,part.length-1)},(_,i)=>part.slice(i,i+2)))
  .filter(x=>!stop.has(x)));
 const overlap=(a:string,b:string)=>{
  const one=grams(a),two=grams(b);
  return [...one].filter(x=>two.has(x)).length;
 };
 const eligible=evidence.facts.filter(f=>claim.factIds.includes(f.id)
  &&f.provenance==='already_reviewed_professional_care_fact');
 const candidates: Array<{proof:AquaG3SourceConditionContrast;score:number}>=[];
 for(const fact of eligible){
  const clauses=fact.statement.split(/[。；;！!？?]/u).map(x=>x.trim())
   .filter(x=>x.length>=8&&x.length<=115);
  const first=clauses.filter(x=>/(?:若|如果|当|持续|只有|为前提|增加|可能性)/u.test(x));
  const second=clauses.filter(x=>/(?:不|未|没|不足以|短暂|停止|不再)/u.test(x));
  for(const a of first)for(const b of second){
   if(a===b||overlap(a,claim.text)<2||overlap(b,claim.text)<2)continue;
   const proposed={factId:fact.id,firstQuote:a,secondQuote:b};
   const proven=validateAquaG3SourceConditionContrast(proposed,claim,evidence);
   if(proven)candidates.push({proof:proven,score:
    overlap(a,claim.text)+overlap(b,claim.text)
    // Prefer the source's actual IF condition over a derivative sentence
    // about an intervention prerequisite. No new inference is added.
    +(/^(?:若|如果|当)/u.test(a)?50:0)});
  }
 }
 candidates.sort((a,b)=>b.score-a.score);
 return candidates[0]?.proof??null;
};

export const projectAquaG3ReviewedMultiExplanation=(
 evidence:AquaMultiReviewedEvidence,
 claims:readonly AquaG3NovelClaim[],
 reviews:readonly AquaG3NovelReview[]|null,
 question:string='',
)=>{
 const sources=evidence.sources;
 const citation=(fact:AquaMultiReviewedFact)=>{
  const index=sources.findIndex(s=>s.id===fact.unitId);
  return index>=0?'[S'+(index+1)+']':null;
 };
 if(evidence.facts.some(f=>!citation(f)))
  throw Error('AQUA_MULTI_EVIDENCE_SOURCE_REBIND_MISSING');
 const facts=evidence.facts.map(f=>'• '+f.statement+' '+citation(f));
 const approved=reviews?claims.filter((c,i)=>reviews[i]?.status==='supported'):[];
 const comparison=approved.filter(c=>c.role!=='read_only_check');
 const next=approved.filter(c=>c.role==='read_only_check');
 const reviewerContrasts=(reviews??[]).flatMap((review,index)=>{
  if(review.status!=='supported'||claims[index]?.role==='read_only_check')return[];
  // An incorrect MODEL-COPIED optional span never becomes provenance.
  // Even then the existing independently reviewed canonical fact itself
  // can supply its literal pair; this needs no second scientific review.
  const proof=review.conditionContrast
   ??deriveAquaG3ReviewedSourceContrast(claims[index],evidence);
  const source=evidence.facts.find(f=>f.id===proof?.factId);
  return proof&&source?[{...proof,source}]:[];
 });
 // Existing professionally reviewed source clauses are already facts:
 // asking the model to recite and re-review them is wasted work. A user
 // question that literally aligns with BOTH opposed conditions can reuse
 // that direct read-only contrast even if Qwen generated no fresh claim
 // about that particular source. This never creates a novel diagnosis.
 const sourceOnlyContrast=(evidence.basis==='professional_care'
  &&/(?:区分|分辨|区别|差别|不同)/u.test(question))
  ?deriveAquaG3ReviewedSourceContrast({
    text:question,role:'comparison',factIds:evidence.facts.map(f=>f.id)
   },evidence):null;
 const directSource=evidence.facts.find(f=>f.id===sourceOnlyContrast?.factId);
 const combinedContrasts=[...reviewerContrasts,
  ...(sourceOnlyContrast&&directSource
   ?[{...sourceOnlyContrast,source:directSource}]:[])];
 const seenContrast=new Set<string>();
 const contrasts=combinedContrasts.filter(c=>{
  const key=c.factId+'|'+c.firstQuote+'|'+c.secondQuote;
  if(seenContrast.has(key))return false;
  seenContrast.add(key);return true;
 });
 // Source-local conditional contrasts never grant any stocking, medicine,
 // partition or electrical action, and do not answer a request for a NEW
 // observable check until a separate read-only claim is independently ok.
 const sourceConditionContrastAdmitted=contrasts.length>0;
 const newObservationRequired=aquaG3RequestsNewObservation(question);
 // A professional Reviewed source can already contain the EXACT two
 // natural outcomes a user needs to observe. A generic read-only check
 // of which one occurs adds no scientific claim and must pass the SAME
 // independently owned passive-observation / information-gain gate.
 // No intervention, experiment, arbitrary new sign or source discovery.
 const sourceBackedPassiveCheck=newObservationRequired&&next.length===0
  ?contrasts.map(c=>{
    if(!/^(?:若|如果|当)/u.test(c.firstQuote)
      ||!/(?:不足以|不能|不再|未|没有)/u.test(c.secondQuote))return null;
    const positive=c.firstQuote.split(/[，,]/u)[0]
      .replace(/^(?:若|如果|当)/u,'').trim();
    const negative=c.secondQuote.split(/(?:并不足以|不足以|并不能|不能|不再)/u)[0]
      .replace(/^(?:若|如果|当)/u,'').trim();
    if(positive.length<5||positive.length>35
      ||negative.length<5||negative.length>35
      ||positive===negative)return null;
    const candidate='记录后续自然出现的同类行为每次持续多久，核对更接近「'
     +positive+'」还是「'+negative+'」；只核对原来源的条件，不据此认定个体原因。';
    const admission=admitAquaG3DiscriminatingCheck(candidate,question,
     [{kind:'condition' as const,text:c.source.statement,passageId:c.factId}],
     {requireSourceOrTimeline:true});
    return admission?{text:admission,source:c.source}:null;
   }).find((x):x is {text:string;source:AquaMultiReviewedFact}=>Boolean(x))??null
  :null;
 const safeDiscriminatorAdmitted=next.length>0
  ||Boolean(sourceBackedPassiveCheck)
  ||(sourceConditionContrastAdmitted&&!newObservationRequired);
 const claimCitation=(c:AquaG3NovelClaim)=>[...new Set(c.factIds.map(id=>{
  const fact=evidence.facts.find(f=>f.id===id)!;
  return citation(fact);
 }))].join(' ');
 // A multi-dimensional USER question is not answered merely because
 // one dimension has an approved claim. Existing machine QA previously
 // marked a temperature-only comparison PASS while the pH request failed.
 const requiredDimensions=[...new Set(evidence.facts.map(f=>f.dimension))];
 const species=new Set(evidence.facts.map(f=>f.speciesName));
 // A reviewed Merck condition and a separate reviewed Aqueon risk fact
 // may EACH independently support one claim. Requiring BOTH fact IDs on
 // each sentence caused real Qwen good candidates to be rejected before
 // the Reviewer. Only the whole task requires >=2 distinct reviewed facts.
 const dimensionComplete=evidence.basis==='professional_care'
  ?new Set([...comparison.flatMap(c=>c.factIds),
     ...(sourceOnlyContrast?[sourceOnlyContrast.factId]:[])]).size>=2
  :species.size>=2
   ?requiredDimensions.every(d=>{
      const facts=evidence.facts.filter(f=>f.dimension===d);
      return facts.length===species.size
       &&comparison.some(c=>facts.every(f=>c.factIds.includes(f.id)));
     })
   :comparison.some(c=>requiredDimensions.every(d=>
       evidence.facts.some(f=>f.dimension===d&&c.factIds.includes(f.id))));
 const meaningful=comparison.length>0&&dimensionComplete;
 const verifiedComparison=comparison.map(c=>c.text+' '+claimCitation(c)).join(' ');
 const text=[
  meaningful?'结论：'+verifiedComparison:
   'PARTIAL · 部分条件或比较关系未通过独立审核，不能将已审事实等同于完整结论。',
  ...(!meaningful&&comparison.length?['已核实的局部关系：'+verifiedComparison]:[]),
  '已审核事实：',...facts,
  ...(contrasts.length?['已核对的区分依据：'+contrasts.map(c=>
   '条件一「'+c.firstQuote+'」；条件二「'+c.secondQuote+'」'
    +' '+citation(c.source)).join(' ')]:[]),
  ...(next.length?['下一步：'+next.map(c=>c.text+' '+claimCitation(c)).join(' ')]:[]),
  ...(sourceBackedPassiveCheck?['下一步（只读核对）：'+sourceBackedPassiveCheck.text
   +' '+citation(sourceBackedPassiveCheck.source)]:[]),
  ...(evidence.basis==='professional_care'
   ?['操作边界：来源条件仅供判断；本次答复不批准分隔鱼只、投药或其他实体操作。']:[])
 ].join('\n');
 return{text,meaningful,dimensionComplete,
  nextAdmitted:next.length>0||Boolean(sourceBackedPassiveCheck),
  sourceBackedPassiveCheckAdmitted:Boolean(sourceBackedPassiveCheck),
  sourceConditionContrastAdmitted,safeDiscriminatorAdmitted,
  newObservationRequired,
  newClaimProposed:claims.length,newClaimApproved:approved.length,
  sourceCount:sources.length,
  citedSourceIds:sources.map((_,i)=>'S'+(i+1))};
};
