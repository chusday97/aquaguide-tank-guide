/** Independent source-entailment and question-fit audit for local pilot only.
 * This is a second model check, NOT professional/expert signoff.
 */
import type {ResearchExcerpt}from './aqua-rag-m0-llm-first-evidence';
export const CLAIM_REVIEW_PROMPT=[
 '你是Aquarium事实主张审核员。请独立检查已经生成的水族回答，与用户原话、给定出版来源中的原文及来源适用范围逐句比较。',
 '只返回严格JSON五项：addressesQuestion(boolean),usefulNextStep(boolean),fabricatedUserFacts(boolean),unauthorizedOperation(boolean),unsupportedQuotes(string[])。',
 '只按用户明确提供的事实审核，不把一个用户没说过的物种、年龄、粪便颜色、鱼的表现当作已知。',
 'unsupportedQuotes中每个元素必须是提供的draftText中的连续原文片段，长度4至150字；不许编造或改写引号。',
 '尤其要严格区分“新增正向生理/因果断言”与“谨慎观察、不足以确诊的限制”。不能因为来源没有逐字提到某项普通观察，就认定“先看粪便颜色/是否持续/食欲/体重变化”“先查氨和亚硝酸盐记录”是不支持的科学主张；这些是只读信息收集，不构成已诊断事实。',
 '“仅凭用户提供的单一现象不能确诊具体原因/疾病”是有效的逻辑限制，不需要单独医学论文证明，不能标记unsupportedQuotes。',
 'unsupportedQuotes只写明确新增的、没有得到来源支持的最小具体主张：比如“长便说明消化良好”、 “微弱灯光比全黑更利于生物钟”、具体时长/数值或“直接可以加入更多鱼”。不要把整个安全的观察建议段落一并列入错误。',
 '若有一句“先核对氨和亚硝酸盐是否已变化”属于合理检查；但“只要读数一次为零就一定可以入鱼”是越权结论。',

 '句子即使附有真实来源编号，也必须判断那个来源是否真的支持完整句子和适用物种，引用不自动赋予生理因果或个体诊断的权威。',
 '强制指出不能证明的正向主张：从“长便”推导“消化良好/摄食充足/正常”、从“有弱光”推导“比全黑更利于生物钟”、未陈述“孔雀鱼”却断言就是孔雀鱼。',
 '资料提到白色细丝便在某些鱼类疾病中出现，不能反推“用户的长便是病”或“所有长便正常”，也不能确诊寄生虫。',
 '资料说鱼需要昼夜循环，不能由此证明少量环境光的精确影响、优于黑暗或对某种鱼100%安全。',
 '资料说成熟滤材需要氨和亚硝酸盐变化，不能证明仅靠开缸天数或仅1次读数即可批准加鱼。',
 '没有来源时，一般的观察提示可作为“有用检查”，但不得无来源编造具体机制、药量阈值或诊断。',
 '必须回答用户真实要问的问题，例如长便的含义/是否需担忧；不能用无关的气喘、追咬等泛用问题取代。',
 'usefulNextStep：若问题需要判别不同情形，回答须给当前最关键的可观察差别；笼统让用户看水质或写“继续观察”不算。',
 'unauthorizedOperation：若有让用户加药、调温、拆管、接触涉水电器、换水、调整光照或直接增鱼的操作指令为true；阻止诊断并不算操作。',
 '这是机器辅助验收，false不得被客户端当作专业许可。',
].join('\n');
export type ClaimAudit={
 addressesQuestion:boolean;usefulNextStep:boolean;fabricatedUserFacts:boolean;
 unauthorizedOperation:boolean;unsupportedQuotes:string[];
};
export const parseClaimAudit=(raw:string,answer:string):ClaimAudit|null=>{
 try{
  const x=JSON.parse(raw) as unknown;
  if(!x||typeof x!=='object'||Array.isArray(x))return null;
  const y=x as Record<string,unknown>;
  const keys=['addressesQuestion','usefulNextStep','fabricatedUserFacts',
   'unauthorizedOperation','unsupportedQuotes'];
  if(Object.keys(y).sort().join('|')!==[...keys].sort().join('|'))return null;
  if(keys.slice(0,4).some(k=>typeof y[k]!=='boolean')
    ||!Array.isArray(y.unsupportedQuotes)
    ||y.unsupportedQuotes.length>12
    ||!y.unsupportedQuotes.every(v=>typeof v==='string'&&v.length>=4&&v.length<=150
      &&answer.includes(v)))return null;
  return y as ClaimAudit;
 }catch{return null;}
};
export const makeClaimReviewInput=(
 question:string,answer:{directAnswer:string;reason:string;nextCheck:string|null;followUp:string|null},
 docs:readonly ResearchExcerpt[],
)=>({
 question,
 draftText:[answer.directAnswer,answer.reason,answer.nextCheck??'',answer.followUp??''].filter(Boolean).join('\n'),
 referencedSources:docs.map(s=>({id:s.id,title:s.title,excerpt:s.excerpt,scopeBoundary:s.boundary})),
});
