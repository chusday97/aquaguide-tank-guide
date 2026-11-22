/**
 * Independent, source-bounded bilingual review of a Qwen-written draft.
 * Verdicts alone have no authority: every approval must anchor a LITERAL
 * excerpt from the registered original and a separately reviewed Chinese
 * scope statement. Reviewer never sees or writes the final user response.
 * This is a bounded language-review aid, not scientific expert sign-off.
 */
import type {DynamicEvidence} from './aqua-rag-m0-dynamic-grounded-writer';

export const AQUA_G3_BILINGUAL_REVIEW_PROMPT=[
 '你是独立水族资料的中英语义审核员，不是回答用户的Writer，也不是科学权威。',
 '逐条对照已经核验的英文原始引文quote与独立审核范围boundedScope，判断Writer中文claim的核心主张是否被两者共同支持。不能借助你的水族常识补出因果链、动物动机、疾病诊断、器械内部故障或操作许可。',
 '只返回JSON对象 {"decisions":[{"index":0,"factId":"...","claim":"Writer原句","verdict":"supported|unsupported|unclear","quoteSpan":"原英文quote逐字连续片段或空字符串","scopeSpan":"boundedScope逐字连续片段或空字符串"}]}。每个claim逐一输出，index从0起。',
 '每条decision只需index、factId、claim、verdict、quoteSpan、scopeSpan六字段。支持必须同时核实没有新增机制、没有个体事实越界、没有丢失原文条件；任一未核实用unclear或unsupported。即使有逐字摘录也不得自行扩大权限。',
 'supported仅当英文quote的实际含义和已核scope一致支持该claim。quoteSpan必须是英文原句连续逐字片段，scopeSpan必须是boundedScope连续逐字片段；不得编造。其他情况verdict=unclear或unsupported，两个span为空。',
 '区分一般来源事实、可能原因及已发生的个体事实。条件不成立、范围外物种外推、把“有时/部分”改为“所有/肯定”、把现象相关写成确定因果，均不能supported；任何新专业机制newMechanism=true。不能批准换水、加药、涉水电气和混养。',
 '中文“白天活动、夜间休息”可以是英文“move about during the day and rest at night”的自然转述，但“因此这缸鱼已睡着”不是。不可仅因词汇不相同否决准确意译，也不可仅因词汇相似认可错误机制。',
 '证据缺失或句子混有不受支持的后半句，整条判unsupported/unclear；不能仅挑受支持的半句就把整句判为supported。审核只决定语义蕴含，绝不增加事实、来源或实体操作权限。',
].join('\n');
export type AquaSemanticApproval=Readonly<{
 factId:string;claim:string;originalQuoteSpan:string;scopeSpan:string;
}>;
const obj=(x:unknown):x is Record<string,unknown>=>Boolean(
 x&&typeof x==='object'&&!Array.isArray(x));
export function parseAquaBilingualReview(
 raw:string,writerRaw:string,evidence:readonly DynamicEvidence[]
):Map<number,AquaSemanticApproval>|null{
 let source:unknown,review:unknown;
 try{source=JSON.parse(writerRaw);review=JSON.parse(raw);}catch{return null;}
 if(!obj(source)||!Array.isArray(source.claims)
   ||!source.claims.length||source.claims.length>3
   ||!obj(review)||Object.keys(review).join(',')!=='decisions'
   ||!Array.isArray(review.decisions)
   ||review.decisions.length!==source.claims.length)return null;
 const approved=new Map<number,AquaSemanticApproval>();
 const registry=new Map(evidence.map(e=>[e.id,e]));
 if(registry.size!==evidence.length)return null;
 for(let i=0;i<source.claims.length;i++){
  const c=source.claims[i],v=review.decisions[i];
  if(!obj(c)||!obj(v)||v.index!==i||c.factId!==v.factId
    ||c.text!==v.claim||typeof c.text!=='string'||typeof c.factId!=='string'
    ||!['supported','unsupported','unclear'].includes(v.verdict as string)
    ||typeof v.quoteSpan!=='string'||typeof v.scopeSpan!=='string'
    ||(v.newMechanism!==undefined&&typeof v.newMechanism!=='boolean')
    ||(v.individualOverclaim!==undefined&&typeof v.individualOverclaim!=='boolean')
    ||(v.conditionRespected!==undefined&&typeof v.conditionRespected!=='boolean'))return null;
  const fact=registry.get(c.factId as string);
  if(!fact)return null;
  if(v.verdict!=='supported')continue;
  if(v.newMechanism===true||v.individualOverclaim===true||v.conditionRespected===false
    ||v.quoteSpan.length<14||v.scopeSpan.length<8
    ||!fact.quote.includes(v.quoteSpan)
    ||!fact.boundedZh.includes(v.scopeSpan)
    // The reviewer cannot grant causal status to observation-only evidence,
    // even if it claims a good quoteSpan.
    ||(c.kind==='cause'&&(!fact.sourceRelationApproved||fact.facet!=='cause')))
    continue;
  approved.set(i,{
   factId:fact.id,claim:c.text as string,
   originalQuoteSpan:v.quoteSpan,scopeSpan:v.scopeSpan,
  });
 }
 return approved;
}
