/**
 * Local only: one-call, obligation-first answer synthesis over ORIGINAL
 * source-checked atomic facts. This is a WRITER, NOT a scientific reviewer.
 * The LLM may choose scope and phrasing, but cannot introduce independent
 * physical actions, facts, citation IDs, measurements or expert signoff.
 * A failed draft falls back to the original source-bound atomic presentation,
 * never calls another model as a hidden retry.
 */
import {extractQuestionObligations} from './aqua-rag-m0-universal-answer-quality';
import {findNewSourceFreeMeasurements} from './aqua-rag-m0-source-free-claim-boundary';
import {findUnauthorizedOpenTaskActions,hasUnsupportedSourceFreeCertainty,
 hasUnverifiedSourceFreeClinicalInference} from './aqua-rag-m0-open-task-authority';
import {auditAquaAtomicStatementSupport} from './aqua-rag-m0-atomic-source-support';

export type GroundedWriterFact=Readonly<{
 id:string;statement:string;quote:string;sourceId:string;
}>;
export type GroundedWriterResponse=Readonly<{
 text:string;sourceIds:readonly string[];answered:number;
}>;
export const GROUNDED_OBLIGATION_WRITER_PROMPT=[
 '你是Aqua事实绑定回答组织器。来源事实由程序独立核查，你只能组织已有原子事实，不能编造其他专业知识。',
 '用户的问题可能有两个或多个子问题：必须按输入obligations每一项逐一给出简明直接的回答，不能以“暂时无法判断”或重复问题替代。',
 '只输出JSON，严格为answers数组和readOnlyNext字段。answers每项有index(数字从0开始)、answer(中文一句到两句)、factIds(本次已有事实id数组)。',
 '每一项answer必须在开头回答子问题，并至少原样包含引用事实statement中连续8字以上的原句片段，以便独立核对；引用至少一个事实id。',
 '如果事实无法证明用户个体一定安全/患病/立即操作，要清楚说“不能凭当前信息确定”，但先回答来源能说明的一般情况。',
 '来源有明确一般时机/范围时，先说该范围并标明会随条件变化；问能否或是否必须做时，先给限定判断，不能只抄资料标题。',
 'readOnlyNext最多90字，只写现象观察与检查，不得要求用户自行添加药物、开关设备、换水、调温、改灯、捞鱼、混养。',
 '不要新增来源没有的数字、鱼种、疾病病因、设备型号。不可引入未提供的个人鱼缸事实、专家授权或来源引用格式。',
 '事实范围之外的推断仅能说明缺什么信息，不能从“可能”写成确定原因。不要额外生成“S1”之类引用，引用由程序重建。',
].join('\n');
export const auditGroundedObligationDraft=(
 raw:string,question:string,facts:readonly GroundedWriterFact[],
):GroundedWriterResponse|null=>{
 const obligations=extractQuestionObligations(question);
 if(!obligations.length||!facts.length)return null;
 let parsed:any;try{parsed=JSON.parse(raw)}catch{return null}
 if(!parsed||Array.isArray(parsed)||typeof parsed!=='object'
  ||Object.keys(parsed).sort().join(',')!=='answers,readOnlyNext'
  ||!Array.isArray(parsed.answers)||parsed.answers.length!==obligations.length
  ||typeof parsed.readOnlyNext!=='string'||parsed.readOnlyNext.length>100)return null;
 const byId=new Map(facts.map(f=>[f.id,f]));
 if(byId.size!==facts.length)return null;
 const resolved=new Set<string>(),sentences:string[]=[];
 for(let i=0;i<obligations.length;i++){
  const a=parsed.answers[i];
  if(!a||typeof a!=='object'||Array.isArray(a)
   ||Object.keys(a).sort().join(',')!=='answer,factIds,index'
   ||a.index!==i||typeof a.answer!=='string'||a.answer.trim().length<14
   ||a.answer.length>250||!Array.isArray(a.factIds)
   ||a.factIds.length<1||a.factIds.length>4||a.factIds.some((x:unknown)=>typeof x!=='string'||!byId.has(x)))
   return null;
   const selected:GroundedWriterFact[]=a.factIds.map((id:string)=>byId.get(id)!);
   // A fragment of a cited statement does not authorize a new causal tail.
   const support=auditAquaAtomicStatementSupport(a.answer,selected);
   if(!support.supported)return null;
   const oldEvidence=[question,...selected.flatMap(f=>[f.statement,f.quote])].join(' ');
   if(findNewSourceFreeMeasurements(a.answer,oldEvidence).length
    ||hasUnverifiedSourceFreeClinicalInference(a.answer)
    ||hasUnsupportedSourceFreeCertainty(a.answer)
    ||/(?:完全|绝对|肯定|一定|必然)?安全(?:的|无虞|没问题)|(?:保证|完全没有)(?:风险|问题)|不会.{0,18}(?:出问题|有害|伤害)/u.test(a.answer)
    ||findUnauthorizedOpenTaskActions(a.answer).length)return null;
   const orderedSources=[...new Set(selected
    .filter(f=>support.factIds.includes(f.id)).map(f=>f.sourceId))];
   for(const id of orderedSources)resolved.add(id);
   sentences.push('**'+(i+1)+'. '+(obligations[i].kind==='timing'?'时间':obligations[i].kind==='decision'?'是否需要':obligations[i].kind==='cause'?'原因':'直接回答')+'**：'
    +a.answer.trim()+' {{'+orderedSources.join('|')+'}}'); }
 if(parsed.readOnlyNext&&findUnauthorizedOpenTaskActions(parsed.readOnlyNext).length)
  return null;
 const sourceOrder=[...new Set(facts.map(f=>f.sourceId))];
 const display=sentences.map(x=>x.replace(/\{\{([^}]+)\}\}/gu,(_,ids:string)=>
  [...new Set(ids.split('|'))].map(id=>' [S'+(sourceOrder.indexOf(id)+1)+']').join('')));
 const next=parsed.readOnlyNext.trim();
 return{text:['结论：',...display,...(next?['下一步：'+next]:[])].join('\n'),
  sourceIds:sourceOrder.filter(id=>resolved.has(id)),answered:sentences.length};
};
