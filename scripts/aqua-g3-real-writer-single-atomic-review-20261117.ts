/**
 * G3 local opt-in: one independent ModelScope review for REAL Writer atoms.
 * Reviewer independently evaluates source fact and USER-target effect.
 * This module grants NO scientific authority; standard G3 SHA/4-axis,
 * causal grammar, modality, operations and task-effect gates apply after it.
 */
import type {AquaDocumentClaim,AquaOriginalPassage,AquaDocumentDecision}
 from './aqua-rag-m0-document-first-shadow';
import {extractAquaG3ComparedSides}
 from './aqua-rag-m0-discriminating-next-check';

type Generate=(messages:{role:'system'|'user'|'assistant';content:string}[],
 signal?:AbortSignal)=>Promise<string>;
type Result={sourceClaims?:unknown};
const obj=(x:unknown):Record<string,unknown>=>x&&typeof x==='object'
 &&!Array.isArray(x)?x as Record<string,unknown>:{};
const str=(x:unknown):string=>typeof x==='string'?x:'';
const bool=(x:unknown):boolean=>x===true;
const relation=(x:string):AquaDocumentDecision['verifiedRelation'] =>
 x==='cause'||x==='observation'||x==='condition'?x:'none';
const sys='AQUA_G3_DOC_ATOMIC AQUA_G3_REVIEW_USER_FOCUS_VERBATIM。你是与Writer完全独立的科学英文原文审核器。'
 +'一次请求审完所有中文原子claim，按每条绑定的source英文逐字原文分别判断事实与用户问题结果。'
 +'SOURCE事实层：四轴subject/condition/relation/conclusion，原文支持就sourceSupported=true。英文if/can/may的条件一般关系不能因尚未证明用户个体满足条件而错误拒绝；claim添加未报告现场细节、断言个体已确诊、反转关系或添一个原文没有的后果必须拒绝。'
 +'USER效果层独立：sourceSupportsQuestionEffectType只判断同一source原文是否具体支持用户问的现象/功能类型，不能用相似领域常识代替。只说明一般适用性，不证明用户个体。effectRelation=direct|specific_function|generic_background|unrelated。direct必须是同一种结果，specific_function必须是原文明确对应的功能，未证就generic_background/unrelated且sourceSupportsQuestionEffectType=false。'
 +'如果用户同时报告多种现象，逐条核验该claim所解释的一个具体异常结果：英文原文真的描述与用户同一种异常表现、并在同一句表达有条件的可能原因，可将该claim的效果层判为direct；其他没有被该原文解释的观察仍是待核验缺口，绝不因为匹配一项就宣称整题完成。只涉及相同对象/领域、但原文没有相应异常结果的，一律generic_background。'
 +'对direct必须从sourceContext中的连续原文复制真正描述该异常结果的originalEffectQuote（8字符以上，原封不动），并在sourceEffect.questionEffectQuote逐字复制USER原话中同一种异常结果的一个具体连续片段（至少4汉字）；这两个逐字证据锚点必须独立对应同一结果，其他未支持的异常不能代替。sourceContext必须是同一来源SHA绑定的连续父级窗口，不得跨窗口拼接。无对应锚点应当generic_background，不可伪造。'
 +'逐条questionRelevant表示该事实是否真正有助于本轮用户的对象/现象解释，泛泛“鱼缸、水质、设备”不算相关。'
 +'originalQuote从绑定sourceContext复制连续至少12字符；originalEffectQuote若有效从同一originalQuote逐字复制8字符以上可证明对应结果的子串，否则空字符串。不能改写英文、拼接不相邻句子、添加别的出版物。'
 +'只输出严格JSON对象：{"sourceClaims":[{"claimId":"输入claimId","passageId":"输入passageId","sourceSupported":true,"sourceKind":"cause|condition|observation|none","axes":{"subject":true,"condition":true,"relation":true,"conclusion":true},"questionRelevant":true,"originalQuote":"英文连续逐字引用","reason":"事实判定简短理由","sourceEffect":{"sourceSupportsQuestionEffectType":false,"effectRelation":"generic_background|direct|specific_function|unrelated","questionEffectQuote":"USER异常原话中的连续片段","originalEffectQuote":"","reason":"对应结果判定理由"}}]}。'
 +'每条claim须且只须出现一次；检查user数据中的expectedClaimIds与expectedCount，必须返回恰好该数目的sourceClaims。即使不能支持也要返回该claimId并标记sourceSupported=false，不可省略或合并不同claim。各层判断分开，未支持时也填全部字段。不输出markdown。';
export async function reviewAquaG3RealWriterAtoms(args:{
 question:string;historyUser:readonly string[];
 claims:readonly AquaDocumentClaim[];passages:readonly AquaOriginalPassage[];
 generate:Generate;signal?:AbortSignal;
 /** Local G3 exact two-alternative reviewer field contract. */
 auditComparedSides?:boolean;
}):Promise<AquaDocumentDecision[]>{
 const {question,historyUser,claims,passages,generate,signal}=args;
 if(!claims.length)return [];
 if(claims.length>12)throw Error('AQUA_G3_ATOMIC_TOO_MANY');
 const comparedSides=(args.auditComparedSides===true
  ||process.env.AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY==='1')
  ?extractAquaG3ComparedSides(question):null;
 const sideReviewRule=comparedSides
  ?' SIDE_COVERAGE独立于四轴科学事实审核。用户明确提出两种不同的备选解释，每条claim只能绑定其中一个userAlternativeQuote（从userAlternativeSides中逐字复制），且要从该claim所引的sourceContext逐字复制至少12个字符的originalConditionQuote。只有Publisher原文直接描述与该解释相对应的可见条件、作用关系或迹象，sourceSupportsAlternative才能true；不能把同一侧两篇来源误认成两个备选解释，也不能用USER已报告的观察代替Publisher证明。原文没有另一侧时false，原文引文留空。每条sourceClaims还需输出alternativeCoverage:{userAlternativeQuote:"USER备选短语或空",originalConditionQuote:"连续英文或空",sourceSupportsAlternative:true|false}。本字段只判任务覆盖，不授权个体诊断、药物或电气操作。'
  :'';
 const byId=new Map(passages.map(p=>[p.id,p]));
 const payload={question,historyUser:historyUser.slice(-1),
  expectedClaimIds:claims.map(c=>c.id),expectedCount:claims.length,
  ...(comparedSides?{userAlternativeSides:comparedSides}:{}),
  claims:claims.map(c=>{
   const p=byId.get(c.passageId);
   if(!p)throw Error('AQUA_G3_ATOMIC_UNKNOWN_PUBLISHER_SOURCE');
   return{claimId:c.id,passageId:c.passageId,kind:c.kind,
    writerChineseClaim:c.text,originalEnglish:p.text,
    sourceContext:p.contextText??p.text,
    contextPermission:p.contextPermission??'excerpt_only'};
  })};
 const raw=await generate([{role:'system',content:sys+sideReviewRule},
  {role:'user',content:JSON.stringify(payload)}],signal);
 let output:Result;
 try{output=JSON.parse(raw) as Result}
 catch{throw Error('AQUA_G3_ATOMIC_INVALID_JSON')}
 // A single malformed reviewer row must not erase DIFFERENT claims
 // independently reviewed in the SAME response. Missing/invalid rows
 // still have NO scientific permission: the downstream four-axis audit
 // rejects them as missing_exact_source_or_decision. Never invent rows.
 if(!Array.isArray(output.sourceClaims))
  throw Error('AQUA_G3_ATOMIC_DECISIONS_MISSING');
 const provided=new Map<string,Record<string,unknown>>();
 const ambiguous=new Set<string>();
 for(const unknown of output.sourceClaims){
  const d=obj(unknown),id=str(d.claimId);
  if(!id||!claims.some(c=>c.id===id))continue;
  if(provided.has(id)){
   provided.delete(id);ambiguous.add(id);
   continue;
  }
  if(!ambiguous.has(id))provided.set(id,d);
 }
 const decisions:AquaDocumentDecision[]=[];
 for(const c of claims){
  const d=provided.get(c.id),p=byId.get(c.passageId)!;
  if(!d||str(d.passageId)!==p.id)continue;
  const a=obj(d.axes),eff=obj(d.sourceEffect);
  const axes=['subject','condition','relation','conclusion'] as const;
  if(!axes.every(k=>typeof a[k]==='boolean')
   ||typeof d.sourceSupported!=='boolean'
   ||typeof d.questionRelevant!=='boolean'
   ||!['cause','condition','observation','none'].includes(str(d.sourceKind))
   ||typeof d.reason!=='string'
   ||typeof eff.sourceSupportsQuestionEffectType!=='boolean'
   ||!['direct','specific_function','generic_background','unrelated'].includes(str(eff.effectRelation))
   ||typeof eff.originalEffectQuote!=='string'
   ||(eff.questionEffectQuote!==undefined&&typeof eff.questionEffectQuote!=='string')
   ||typeof eff.reason!=='string')
    continue;
  const quote=str(d.originalQuote),effect=str(eff.originalEffectQuote);
  if(quote.length<12||!(p.contextText??p.text).includes(quote))continue;
  // Reject a forged positive target effect; negative target fields are
  // harmless ONLY when no user-target effect permission is claimed.
  const supportedEffect=eff.sourceSupportsQuestionEffectType===true;
  const userEffect=str(eff.questionEffectQuote).trim();
  // An independently selected target must be an exact substring of the
  // real USER, never a Writer paraphrase or a model-invented symptom.
  if(supportedEffect&&userEffect&&(
   (userEffect.match(/[\u3400-\u9fff]/gu)?.length??0)<4
   ||![question,...historyUser.slice(-1)].some(s=>s.includes(userEffect))))continue;
  if(supportedEffect&&(effect.length<8||!quote.includes(effect)
     ||!['direct','specific_function'].includes(str(eff.effectRelation))))
   continue;
  const allAxes=axes.every(k=>a[k]===true);
  const factSupported=bool(d.sourceSupported)&&allAxes;
  const side=obj(d.alternativeCoverage);
  const coveredLiteral=str(side.originalConditionQuote);
  const alternativeQuote=str(side.userAlternativeQuote);
  const independentlyCovered=Boolean(comparedSides&&factSupported
   &&d.questionRelevant===true
   &&side.sourceSupportsAlternative===true
   &&comparedSides.includes(alternativeQuote)
   &&coveredLiteral.length>=12&&quote.includes(coveredLiteral));
  const targetRelation=supportedEffect&&factSupported
   ?str(eff.effectRelation):'generic_background';
  const quotedEffect=targetRelation!=='generic_background'&&supportedEffect
   ?effect:'';
  decisions.push({
   id:c.id,passageId:p.id,
   status:factSupported?'supported':'insufficient',
   verifiedRelation:factSupported?relation(str(d.sourceKind)):'none',
   originalSpan:quote,
   supportAxes:{subject:bool(a.subject),condition:bool(a.condition),
    relation:bool(a.relation),conclusion:bool(a.conclusion)},
   questionRelevance:bool(d.questionRelevant),
   ...(independentlyCovered?{alternativeCoverage:{
    userAlternativeQuote:alternativeQuote,
    originalConditionQuote:coveredLiteral,sourceSupportsAlternative:true
   }}:{}),   taskEffectProof:{relation:targetRelation as
    'direct'|'specific_function'|'generic_background'|'unrelated',
    questionFocusQuote:userEffect||question,originalEffectQuote:quotedEffect},
   reason:str(d.reason).slice(0,360)
  });
 }
 return decisions;
}
