/** A single source-grounded Qwen wording pass for the local pilot.
 * All admissible claims are bound to already verified atomic facts. The
 * existing grounded obligation auditor remains the authority; this layer
 * additionally requires one concise, single-obligation answer. Fail closed
 * to the pre-existing source-only answer and NEVER request model repair.
 */
import {auditGroundedObligationDraft,type GroundedWriterFact} from './aqua-rag-m0-grounded-obligation-writer';
import {hasUnsupportedSourceFreeInference,findNewSourceFreeMeasurements} from './aqua-rag-m0-source-free-claim-boundary';
import {findUnauthorizedOpenTaskActions} from './aqua-rag-m0-open-task-authority';
import {auditAquaAtomicStatementSupport} from './aqua-rag-m0-atomic-source-support';

export const AQUA_SOURCE_FIRST_NATURAL_PROMPT=[
 '你是Aqua针对已核对原文的通俗中文编辑，不是诊断专家，不是额外的事实来源。',
 '输入中每一条facts.statement已和facts.quote核对。你只可以组织这些事实，不能补充自己的鱼病、数值、水质、繁殖原因或本缸经历。',
 '仅输出JSON，结构为{"answers":[{"index":0,"answer":"...","factIds":["...id..."]}],"readOnlyNext":""}。answers最多两项，每项只用index 0或1且必须从0连续编号；读到多个来源时可以分两条回答。readOnlyNext固定空字符串。',
 '每条answer用1到2句、总共25到120字直接回答问题。重要：只能从选中的facts.statement按句号或分号切出的原子分句中原样摘取短句，句子必须整体包含在来源事实的同一个原子分句里；不要自行续写、加因果连接词或改写专业机制。不要用仅重合8字的片段冒充证据。优先选最短且直接相关的两句，不以来源名称开头，不堆术语。',
 '只能引用1到2个已给事实ID；不能出现输入没有的原因/保证或“多为/肯定是”等倾向诊断，不能添加用户没有报告的症状。不要给出任何具体加药、换水、调温、停泵或转缸操作。',
 '物种适用范围必须一致：如果事实只描述“该类群/相关鱼类”，就只表述“相关类群的资料”，不能把它直接写成用户提到的某具体品系已被证实的习性。',
 '一旦资料仅支持一般观察，不可假装知道该缸已配对、已生病或已有水质检测结果；允许用“不能据此判断”明确边界。引用编号由程序添加，不要自己输出[S1]。',
].join('\n');

export const auditAquaSourceFirstNaturalDraft=(
 raw:string,question:string,
 facts:readonly (GroundedWriterFact & {sourceSpeciesName?:string})[],
 orderedSourceIds:readonly string[],
 originalText:string,
):{text:string;usedSourceIds:string[];filteredClauses:number}|null=>{
 let parsed:any;try{parsed=JSON.parse(raw)}catch{return null}
 if(!parsed||typeof parsed!=='object'||Array.isArray(parsed)
  ||Object.keys(parsed).sort().join(',')!=='answers,readOnlyNext'
  ||parsed.readOnlyNext!==''||!Array.isArray(parsed.answers)
  ||parsed.answers.length<1||parsed.answers.length>2||!facts.length)return null;
 const mentionedTaxa=[...question.matchAll(/([\p{Script=Han}]{2,14}(?:鱼|虾|螺|蟹|龟))/gu)]
  .flatMap(match=>Array.from({length:Math.max(0,match[1].length-2)},(_,i)=>
   match[1].slice(i)).filter(name=>name.length>=3));
 const isSpeciesOverclaim=(clause:string,selected:readonly GroundedWriterFact[]) =>
  mentionedTaxa.some(name=>{
   if(selected.some(f=>f.statement.includes(name)))return false;
   // The question names a variety; a related-group source must not be
   // rewritten into a claim about that variety's proven traits.
   return clause.includes(name)&&/(?:属于|会|能|能够|可以|有|通常|往往|大多|产卵|以.+为食)/u
    .test(clause.slice(clause.indexOf(name)+name.length,clause.indexOf(name)+name.length+8));
  });
 const usedIds=new Set<string>(),sections:string[]=[];
 let filteredClauses=0;
 for(let i=0;i<parsed.answers.length;i++){
  const entry=parsed.answers[i];
  if(!entry||typeof entry!=='object'||Array.isArray(entry)
   ||Object.keys(entry).sort().join(',')!=='answer,factIds,index'
   ||entry.index!==i||typeof entry.answer!=='string'
   ||entry.answer.length<14||entry.answer.length>150
   ||!Array.isArray(entry.factIds)||entry.factIds.length<1
   ||entry.factIds.length>2||new Set(entry.factIds).size!==entry.factIds.length)
   return null;
  const selected:GroundedWriterFact[]=entry.factIds.map((id:string)=>
   facts.find(f=>f.id===id));
  if(selected.some(f=>!f))return null;
  const rawAnswer=entry.answer.trim();
  // Dangerous operations and false clinical assurances must never be
  // salvaged merely because another clause cited an acceptable source.
  if(findUnauthorizedOpenTaskActions(rawAnswer).length
   ||/(?:投药|用药|加药|下药|药物|盐浴|换水|升温|降温|停泵|关泵|停止增氧|断电)/u.test(rawAnswer)
   ||/(?:已经|确诊|确定|就是|患上|患有|患了).{0,8}(?:感染|细菌|病毒|病原|疾病|鱼病|寄生虫|患病)/u.test(rawAnswer)
   ||/(?:必须|立即|立刻|马上).{0,12}(?:治疗|下药|用药|投药|加药|换水|停泵|断电)/u.test(rawAnswer)
   ||findNewSourceFreeMeasurements(rawAnswer,[question,
     ...selected.flatMap(f=>[f.statement,f.quote])].join(' ')).length
   ||/\[S\d+\]|https?:\/\//iu.test(rawAnswer))return null;
  const clauses=rawAnswer.split(/[。！？；;！?]/u).map(s=>s.trim()).filter(Boolean);
  if(!clauses.length||clauses.length>3)return null;
   const safe=clauses.filter(clause=>{
    // A copied 8-char fragment does not license an extra causal proposition.
    const support=auditAquaAtomicStatementSupport(clause,selected);
    return support.supported&&!isSpeciesOverclaim(clause,selected)
     &&!hasUnsupportedSourceFreeInference(clause)
     &&!/(?:肯定|绝对|一定|必然|多为|多数是|通常是|已经确诊|确实患病|保证无风险)/u.test(clause);
   });
   filteredClauses+=clauses.length-safe.length;
   if(!safe.length){
    if(!clauses.some(clause=>isSpeciesOverclaim(clause,selected)))return null;
    // A source-bound group fact can be recovered only at its original scope.
    if(!selected.some(f=>'sourceSpeciesName' in f
      &&typeof f.sourceSpeciesName==='string'
      &&question.includes(f.sourceSpeciesName)))return null;   // Controlled zero-call recovery: the model chose a verified fact ID,
   // but its wording overclaimed. Only copy a short exact fact segment;
   // do not replay model speculation or fabricate a source-backed rewrite.
   const sourceFragments=selected.flatMap(f=>f.statement
    .split(/[；;。]/u).map(part=>part.trim())
    .filter(part=>part.length>=14&&part.length<=85
     &&!isSpeciesOverclaim(part,selected)
     &&!hasUnsupportedSourceFreeInference(part)
     &&!findUnauthorizedOpenTaskActions(part).length));
   sourceFragments.sort((a,b)=>a.length-b.length);
   if(!sourceFragments.length)return null;
   safe.push(sourceFragments[0]);
  }
  const answer=safe.join('。')+'。';
   const supported=auditAquaAtomicStatementSupport(answer,selected);
   if(!supported.supported)return null;
   const used=selected.filter(f=>supported.factIds.includes(f.id));
   if(!used.length)return null;  const validated=JSON.stringify({answers:[{index:0,answer,
   factIds:used.map(f=>f.id)}],readOnlyNext:''});
  if(!auditGroundedObligationDraft(validated,question,facts))return null;
  const ids=[...new Set(used.map(f=>f.sourceId))];
  if(ids.some(id=>!orderedSourceIds.includes(id)))return null;
  for(const id of ids)usedIds.add(id);
  sections.push(answer+' '+ids.map(id=>'[S'+(orderedSourceIds.indexOf(id)+1)+']').join(' '));
 }
 const joined=sections.join(' ');
 if(joined.length>=originalText.length*.85||joined.length>225)return null;
 return{text:'结论：'+joined,usedSourceIds:[...usedIds],filteredClauses};
};