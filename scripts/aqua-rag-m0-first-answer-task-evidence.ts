/**
 * G3 product task-effect classifier (local opt-in).
 * Runs ONLY over publisher-original claims already accepted by independent
 * four-axis NLI. It cannot grant scientific truth, diagnose an individual,
 * or authorize actions. A source citation is NOT a task-completion vote.
 */
import type {AquaDocumentClaim,AquaOriginalPassage} from './aqua-rag-m0-document-first-shadow';

export type AquaTaskRelation=
 'source_supported_possible_cause'|'source_general_explanation'|
 'source_indicative_sign'|'symptom_restatement';
export type AquaG3TaskIntent='explain_why'|'explain_function'|'interpret_sign'|'distinguish'|'describe'|'other';
export type AquaFirstAnswerEvidenceRole=Readonly<{
 claimId:string;passageId:string;relation:AquaTaskRelation;
 /** Whether the claim adds a source-supported REASON / PATTERN / INDICATION,
  * rather than repeating the user's observation. Never source authority. */
 addsExplanation:boolean;
}>;
export type AquaFirstAnswerTaskQuality=Readonly<{
 intent:AquaG3TaskIntent;
 level:'complete_explanation'|'bounded_explanation'|'observation_only'|'no_evidence';
 fullyAnswered:boolean;
 hasSourceSupportedCause:boolean;
 roles:readonly AquaFirstAnswerEvidenceRole[];
 scope:'task_utility_only_NOT_source_or_action_authority';
}>;

export const identifyAquaG3FirstAnswerIntent=(q:string):AquaG3TaskIntent=>{
 const text=q.normalize('NFKC');
 // How to distinguish TWO possibilities is a separate user obligation.
 // True individual cause and comparison completeness still require the
 // independent source-effect reviewer, never a lexical task shortcut.
 if(/(?:怎么|如何|怎样|凭什么|依据什么).{0,12}(?:判断|辨别|分辨|区分)|(?:是|属于).{0,30}还是|(?:区别|差别|对照|比较)|分别(?:要)?(?:看|找|核对).{0,12}(?:依据|证据|条件|迹象|线索)/u.test(text))return'distinguish';
 if(/(?:为什么|为何|原因|成因|机制|怎么引起|怎么回事|从哪(?:里|儿)来|怎么产生|由什么引起|导致.{0,6}什么|(?:有什么|有哪些|有何).{0,8}(?:解释|缘由|缘故))/u.test(text))return'explain_why';
 // A user asking HOW a mechanism works is asking for an explanation,
 // not a diagnosis of their individual fish or a generic observation.
 if(/(?:起什么作用|有什么作用|是什么作用|起到什么作用|如何工作|怎样工作|怎么调节|如何调节|有哪些功能|有什么功能)/u.test(text))return'explain_function';
 if(/(?:更可能|可能|比较像).{0,14}(?:和|与|跟).{0,14}(?:有关|相关|有关系)|(?:和|与|跟).{0,14}(?:什么|哪些|哪种).{0,8}(?:有关|关系)|(?:说明|意味着|提示|代表).{0,8}(?:什么|哪种|哪些|原因)|(?:是什么情况|是什么现象|怎么解释|如何理解)|(?:更可能|可能|比较像).{0,8}(?:是什么|属于).{0,8}(?:变化|迹象|现象|问题)|(?:这|那|目前).{0,8}(?:是什么|属于).{0,8}(?:变化|迹象|现象)/u.test(text))
  return'interpret_sign';
 if(/(?:如何|怎样|怎么).{0,16}(?:描述|观察|记录|看出来)|(?:表现是什么|什么样|是什么样)/u.test(text))
  return'describe';
 return'other';
};
const hasSourceStatement=(source:string):boolean=>
 /\b(?:most|many|often|usually|typically|generally|common(?:ly)?|regularly|normally|meaning|means|known as|defined as|characterized by)\b/iu.test(source);

const hasIndicativeRelation=(source:string):boolean=>
 /\b(?:sign(?:s)? of|indicative of|may indicate|can indicate|suggests?|is a sign|likely a sign)\b/iu.test(source);

const hasNewMeaning=(claim:string,question:string):boolean=>{
 const split=(s:string)=>{
  const segmenter=new Intl.Segmenter('zh-CN',{granularity:'word'});
  return[...segmenter.segment(s)].filter(x=>x.isWordLike)
   .map(x=>x.segment).filter(x=>/^[\u3400-\u9fff]{2,}$/u.test(x));
 };
 const observed=new Set(split(question)),meta=new Set([
  '情况','现象','表现','情况','用户','资料','来源','可以','可能','通常',
  '一般','大多','多数','看到','观察','迹象','问题','变化','说明','出现',
  '描述','直接','有些','是因为','这类','这种','这样','更为','其中'
 ]);
 const novel=split(claim).filter(t=>!observed.has(t)&&!meta.has(t)
  &&!question.includes(t));
 // Scientific interpretation requires at least one NEW content-bearing
 // category, not words such as "可见迹象" or "资料指出".
 return novel.length>0;
};
export function assessAquaG3FirstAnswerTask(args:{
 question:string;claims:readonly AquaDocumentClaim[];
 passages:readonly AquaOriginalPassage[];
 specificCauseIds?:readonly string[];
}):AquaFirstAnswerTaskQuality{
 const {question,claims,passages,specificCauseIds}=args;
 const intent=identifyAquaG3FirstAnswerIntent(question);
 const byId=new Map(passages.map(p=>[p.id,p]));
 const specific=new Set(specificCauseIds??[]);
 const roles=claims.filter(c=>byId.has(c.passageId)).map(c=>{
  const src=byId.get(c.passageId)!.text;
  const newMeaning=hasNewMeaning(c.text,question);
  const indicative=hasIndicativeRelation(src)&&newMeaning;
  const cause=c.kind==='cause'
   &&(specificCauseIds===undefined||specific.has(c.id))
   &&!hasIndicativeRelation(src);
  const general=c.kind!=='cause'&&hasSourceStatement(src)&&newMeaning;
  const relation:AquaTaskRelation=cause?'source_supported_possible_cause':
   indicative?'source_indicative_sign':
   general?'source_general_explanation':'symptom_restatement';
  return{claimId:c.id,passageId:c.passageId,relation,
   addsExplanation:relation!=='symptom_restatement'};
 });
 const hasCause=roles.some(r=>r.relation==='source_supported_possible_cause');
 const hasGeneral=roles.some(r=>r.relation==='source_general_explanation');
 const hasIndication=roles.some(r=>r.relation==='source_indicative_sign');
 // A sign can be an informative association but NOT the origin of the
 // process. A general rule can interpret behavior without explaining its
 // physiological mechanism. Never complete a WHY solely with those.
 const explanatory=hasCause||hasGeneral||hasIndication;
 const full=hasCause&&(intent==='explain_why'||intent==='explain_function'||intent==='interpret_sign')
  ||(intent==='explain_function'&&hasGeneral)
  ||(intent==='interpret_sign'&&(hasGeneral||hasIndication))
  ||(intent==='describe'&&roles.length>0);
 return{
  intent,level:full?'complete_explanation':
   explanatory?'bounded_explanation':roles.length?'observation_only':'no_evidence',
  fullyAnswered:full,hasSourceSupportedCause:hasCause,roles,
  scope:'task_utility_only_NOT_source_or_action_authority'
 };
}
