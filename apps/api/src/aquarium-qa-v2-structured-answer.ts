/**
 * Experimental claim-level answer contract for the isolated Aqua V2 Lab.
 *
 * The model must separate direct response, source-backed facts, conditional
 * hypotheses, and non-invasive next steps. This is a presentation/permission
 * boundary, not a scientific truth oracle or expert review.
 */
export type AquaV2StructuredSourceFact=Readonly<{
 text:string;
 sourceIds:readonly string[];
}>;
export type AquaV2StructuredPossibility=Readonly<{
 explanation:string;
 condition:string;
 discriminator:string;
}>;
export type AquaV2StructuredNextStep=Readonly<{
 kind:'observe'|'maintain';
 text:string;
}>;
export type AquaV2StructuredAnswer=Readonly<{
 directAnswer:string;
 sourceFacts:readonly AquaV2StructuredSourceFact[];
 possibilities:readonly AquaV2StructuredPossibility[];
 nextSteps:readonly AquaV2StructuredNextStep[];
 followUp:string|null;
}>;
export type AquaV2StructuredIssue=Readonly<{
 field:string;
 code:'missing'|'shape'|'too_many'|'unverified_source'|'missing_condition'
  |'missing_discriminator'|'unsupported_ranking'|'unsupported_parameter'
  |'unqualified_causality'|'unsafe_action'|'multiple_questions'|'too_long';
 detail?:string;
}>;
export type AquaV2StructuredParseResult=
 |{ok:true;answer:AquaV2StructuredAnswer}
 |{ok:false;issues:readonly AquaV2StructuredIssue[]};

const isRecord=(value:unknown):value is Record<string,unknown>=>
 Boolean(value)&&typeof value==='object'&&!Array.isArray(value);
const hasExactKeys=(value:Record<string,unknown>,keys:readonly string[])=>
 Object.keys(value).length===keys.length&&keys.every(key=>Object.hasOwn(value,key));
const boundedText=(value:unknown,min:number,max:number):value is string=>
 typeof value==='string'&&value.trim().length>=min&&value.trim().length<=max;
const unsupportedRanking=/(?:最常见|最可能|多半|大概率|十有八九|通常|往往|大多数|多数情况下|必然|肯定是|一定是)/u;
const uncertainty=/(?:可能|或许|也许|不排除|有时|部分情况下|不能确认|无法确认|无法判断|无法确定|无法知道|无法得知|仍无法|仍不能|尚未核实|不能仅凭|不能说明|不能证明|不能推断|不等于|不代表|未必|不一定|不能据此|尚不能)/u;const sourceAttribution=/(?:Aqua)?(?:现有|已审核|已核实|权威)?(?:资料|知识|研究|文献|指南)(?:确认|显示|表明|证实|指出|提到)/u;
const parameter=/(?:pH\s*[0-9一二三四五六七八九十]|[0-9]+(?:\.[0-9]+)?\s*(?:℃|°C|度|%|％|毫升|ml|mL|克|mg|ppm|升|天|日|周|星期|个月|月|小时|分钟|厘米|cm|年|条|只|尾|颗|粒)|[一二三四五六七八九十两半几]+\s*(?:℃|度|%|％|毫升|克|mg|升|天|日|周|星期|个月|月|小时|分钟|厘米|年|条|只|尾|颗|粒))/iu;
const timeWindow=/(?:数天|几天|一两周|两三周|数周|几周|一周|两周|三周|下周|数日|一两个月|几个月内|几个月|下个月)/u;
const intervention=/(?:加药|下药|药浴|升温|降温|换水|换水量|停食|禁食|断食|拆下|拆开|拆卸|短接|拆管|冲洗滤材|漂洗滤材|清洗滤棉|捞出鱼|抓出鱼|抓鱼|抠掉|擦拭鱼体|冲洗鱼体|触摸鱼体|关闭过滤|停掉过滤|关闭增氧|拔掉插头)/gu;
const actionNegation=/(?:不要|先别|别|切勿|不建议|不应|不能|不可|禁止|避免|无需|勿|严禁|没有|未曾|未|有过|曾经|已经|此前|之前|最近|近期|上次|刚刚|刚).{0,12}$/u;
const hasPositiveIntervention=(text:string)=>[...text.matchAll(intervention)].some(match=>{
 const before=text.slice(0,match.index).split(/[，,；;。：:！？]/u).at(-1)??'';
 const after=text.slice((match.index??0)+match[0].length);
 // Descriptive aquarium-state phrases are not instructions: '换水频率较低'
 // reports a condition. A nearby action verb ('提高/调整换水频率') remains blocked.
 if(/^换水(?:频率|次数|量|周期)/u.test(match[0]+after)
  &&!/(?:增加|减少|提高|降低|调整|控制|建议|需要|应该|可以|把|将)\s*$/u.test(before))return false;
 return !actionNegation.test(before);
});

const unqualifiedCause=(text:string):string|undefined=>{
 for(const part of text.split(/[。！？\n；;]/u)){
  const causes=/(?:导致|引起|造成|诱发|触发|意味着|说明|表明|证明|不会|无法|必然|就会|因此|所以|从而|进而|以致|致使|使得|使鱼|使其|使它们|使个体)/gu;
  // Audit every causal assertion, not only the first one in a sentence.
  // Uncertainty must qualify each causal verb locally; a distant '可能' or
  // an earlier qualified '也许不会' cannot license a later '无法建立'.
  for(const cause of part.matchAll(causes)){
   const causeIndex=cause.index??0;
   const localQualifier=part.slice(Math.max(0,causeIndex-8),causeIndex);
   // "无法确认/判断/确定/知道/得知" expresses an epistemic limit, not a causal claim.
   // Keep rejecting causal constructions such as "无法建立稳定水流".
   const epistemicUnable=/^(?:无法确认|无法判断|无法确定|无法知道|无法得知)/u.test(part.slice(causeIndex));
   if(cause[0]==='无法'&&epistemicUnable)continue;
   if(!uncertainty.test(localQualifier))return cause[0];  }
 }
 return undefined;
};
const activeIntervention=/(?:^|[。！？；，])\s*(?:(?:请|建议|可以|需要|应该|应当|先|再|为鱼缸|给鱼缸|给鱼|如果你|若你|当你).{0,8})?(?:提供|增加|减少|更换|调整|改变|移动|移除|隔离|清理|冲洗|拆卸|下药|加药|升温|降温|换水|停食|抓取|捞出|触碰|翻动)\s*(?:一个|一些|新的|合适的|鱼|鱼缸|水温|水质|陶罐|滤材|过滤|环境|设备|造景|药|水)/gu;
const hasActiveIntervention=(text:string)=>[...text.matchAll(activeIntervention)].some(match=>{
 const before=text.slice(0,match.index).split(/[，,；;。：:！？]/u).at(-1)??'';
 return !actionNegation.test(before);
});
const issue=(field:string,code:AquaV2StructuredIssue['code'],detail?:string):AquaV2StructuredIssue=>({field,code,...(detail?{detail}: {})});
const hasUnanchoredParameter=(text:string,userContext:string)=>{
 if(!parameter.test(text)&&!timeWindow.test(text))return false;
 // Repeating a value supplied by the user is allowed; adding a new parameter
 // or time prediction is not. Source-backed numbers belong in sourceFacts.

 const user=userContext.replace(/\s+/gu,'');
 const userHasMultipleFish=/(?:两|二|三|四|五|六|七|八|九|十|[0-9]+)\s*(?:条|只|尾)/u.test(userContext);
 const exact=[...text.matchAll(/(?:pH\s*[0-9.]+|[0-9]+(?:\.[0-9]+)?\s*(?:℃|°C|度|%|％|毫升|ml|mL|克|mg|ppm|升|天|日|周|星期|个月|月|小时|分钟|厘米|cm|年|条|只|尾|颗|粒|个)|[一二三四五六七八九十两半几]+\s*(?:℃|度|%|％|毫升|克|mg|升|天|日|周|星期|个月|月|小时|分钟|厘米|年|条|只|尾|颗|粒))/giu)].map(x=>x[0]);
 if(timeWindow.test(text))return true;
 return exact.some(value=>{
  const normalized=value.replace(/\s+/gu,'');
  if(user.includes(normalized))return false;
  // Yesterday + today explicitly anchors a one-day elapsed interval.
  if(normalized==='一天'&&user.includes('昨天')&&user.includes('今天'))return false;
  // “四周” can mean spatially in “推向四周”, not a four-week duration.
  if(normalized==='四周'&&/(?:向|朝|往|推向|扩散到|流向)四周/u.test(text))return false;
  // When the user has explicitly said there are multiple fish, references
  // such as “其中一条/另一条” identify members of that known group.
  if(userHasMultipleFish&&['一条','一只','一尾'].includes(normalized))return false;
  return true;
 });
};

export const parseAquaV2StructuredAnswer=(
 raw:string,
 allowedSourceIds:readonly string[],
 userContext:string,
 requirePossibility=false,
):AquaV2StructuredParseResult=>{
 const issues:AquaV2StructuredIssue[]=[];
 if(raw.length>12000)return {ok:false,issues:[issue('root','too_long')]};
 let parsed:unknown;
 try{parsed=JSON.parse(raw);}catch{return {ok:false,issues:[issue('root','shape')]};}
 if(!isRecord(parsed)||!hasExactKeys(parsed,['directAnswer','sourceFacts','possibilities','nextSteps','followUp']))
  return {ok:false,issues:[issue('root','shape')]};
 if(!boundedText(parsed.directAnswer,8,240))issues.push(issue('directAnswer','missing'));
 if(!Array.isArray(parsed.sourceFacts)||parsed.sourceFacts.length>4)issues.push(issue('sourceFacts','too_many'));
 if(!Array.isArray(parsed.possibilities)||parsed.possibilities.length>3)issues.push(issue('possibilities','too_many'));
 if(!Array.isArray(parsed.nextSteps)||parsed.nextSteps.length>3)issues.push(issue('nextSteps','too_many'));
 const followUpText=typeof parsed.followUp==='string'?parsed.followUp:'';
 const followUpCue=/(?:多大|多久|几条|几只|有没有|是否|是不是|什么时候|何时|什么|多少|哪里|哪种|为什么|怎么)/u;
 const followUpClauses=followUpText.split(/[，,；;]/u);
 const followUpHasSecondInterrogative=followUpClauses.some((clause,index)=>
  followUpCue.test(clause)&&followUpClauses.slice(index+1).some(next=>followUpCue.test(next))
 );
 if(parsed.followUp!==null&&(!boundedText(parsed.followUp,4,120)||/[?？].*[?？]/u.test(followUpText)||followUpHasSecondInterrogative))
  issues.push(issue('followUp','multiple_questions'));
 const allowed=new Set(allowedSourceIds);
 const sourceFactItems=Array.isArray(parsed.sourceFacts)?parsed.sourceFacts.slice(0,4):[];
 const possibilityItems=Array.isArray(parsed.possibilities)?parsed.possibilities.slice(0,3):[];
 const nextStepItems=Array.isArray(parsed.nextSteps)?parsed.nextSteps.slice(0,3):[];
 const sourceFacts:AquaV2StructuredSourceFact[]=[];
 for(const [index,item] of sourceFactItems.entries()){
  if(!isRecord(item)||!hasExactKeys(item,['text','sourceIds'])||!boundedText(item.text,8,320)
   ||!Array.isArray(item.sourceIds)||item.sourceIds.length<1||item.sourceIds.length>2
   ||!item.sourceIds.every(id=>typeof id==='string'&&allowed.has(id))){
   issues.push(issue('sourceFacts['+index+']','unverified_source'));continue;
  }
  sourceFacts.push({text:item.text.trim(),sourceIds:item.sourceIds as string[]});
 }
 const possibilities:AquaV2StructuredPossibility[]=[];
 for(const [index,item] of possibilityItems.entries()){
  const field='possibilities['+index+']';
  if(!isRecord(item)){issues.push(issue(field,'shape'));continue;}
  const hasCanonicalKeys=hasExactKeys(item,['explanation','condition','discriminator']);
  // Qwen occasionally emits this single deterministic misspelling. Accept
  // only the exact three-key alias shape; never relax unknown extra fields.
  const hasKnownTypoKeys=hasExactKeys(item,['explanation','condition','discinator']);
  const discriminatorValue=hasCanonicalKeys?item.discriminator:item.discinator;
  if((!hasCanonicalKeys&&!hasKnownTypoKeys)||!boundedText(item.explanation,8,240)
   ||!boundedText(item.condition,6,180)||!boundedText(discriminatorValue,6,180)){
   issues.push(issue(field,'shape'));continue;
  }
  const explanation=item.explanation.trim(),condition=item.condition.trim(),discriminator=discriminatorValue.trim();
  if(!/(?:如果|若|当|一旦|在.{0,12}情况下)/u.test(condition))issues.push(issue(field,'missing_condition'));
  if(!/(?:观察|留意|看|记录|对比|检查|是否|确认|注意)/u.test(discriminator))issues.push(issue(field,'missing_discriminator'));
  const rankingMatch=(explanation+' '+condition+' '+discriminator).match(unsupportedRanking);
  if(rankingMatch)issues.push(issue(field,'unsupported_ranking',rankingMatch[0]));
  const explanationStartsAsHypothesis=/^(?:如果|若|当|即使|一旦|在.{0,12}情况下)/u.test(explanation)
   ||/^.{0,12}(?:可能|或许|也许|不排除)/u.test(explanation);
  if(!explanationStartsAsHypothesis)issues.push(issue(field,'unqualified_causality','missing_early_uncertainty'));
  if(sourceAttribution.test(explanation+' '+condition+' '+discriminator)||/\[S\d+\]/u.test(explanation+' '+condition+' '+discriminator))issues.push(issue(field,'unverified_source'));
  if(hasPositiveIntervention(explanation+' '+condition+' '+discriminator)||hasActiveIntervention(explanation+' '+condition+' '+discriminator))issues.push(issue(field,'unsafe_action'));
  const causalDetail=unqualifiedCause(explanation+'。'+condition+'。'+discriminator);
  if(causalDetail)issues.push(issue(field,'unqualified_causality',causalDetail));
  const conditionalCountSafe=condition.replace(/(?:[0-9]+|[一二三四五六七八九十两半几]+)\s*(?:条|只|尾)/gu,'');
  if(hasUnanchoredParameter(explanation+' '+conditionalCountSafe+' '+discriminator,userContext)){
   const suspect=(explanation+' '+conditionalCountSafe+' '+discriminator).match(parameter)?.[0]??(explanation+' '+conditionalCountSafe+' '+discriminator).match(timeWindow)?.[0];
   issues.push(issue(field,'unsupported_parameter',suspect));
  }
  possibilities.push({explanation,condition,discriminator});
 }
 if(requirePossibility&&possibilities.length===0)issues.push(issue('possibilities','missing'));
 const directAnswer=String(parsed.directAnswer??'').trim();
 const directRankingMatch=directAnswer.match(unsupportedRanking);
 if(directRankingMatch)issues.push(issue('directAnswer','unsupported_ranking',directRankingMatch[0]));
 if(hasUnanchoredParameter(directAnswer,userContext))issues.push(issue('directAnswer','unsupported_parameter'));
 const directCausalDetail=unqualifiedCause(directAnswer);
 if(directCausalDetail)issues.push(issue('directAnswer','unqualified_causality',directCausalDetail));
 if(sourceAttribution.test(directAnswer)||/\[S\d+\]/u.test(directAnswer))issues.push(issue('directAnswer','unverified_source'));
 if(hasPositiveIntervention(directAnswer))issues.push(issue('directAnswer','unsafe_action'));
 const nextSteps:AquaV2StructuredNextStep[]=[];
 for(const [index,item] of nextStepItems.entries()){
  const field='nextSteps['+index+']';
  if(!isRecord(item)||!hasExactKeys(item,['kind','text'])
   ||(item.kind!=='observe'&&item.kind!=='maintain')||!boundedText(item.text,6,180)){
   issues.push(issue(field,'shape'));continue;
  }
  const text=item.text.trim();
  if(hasPositiveIntervention(text)||hasActiveIntervention(text))issues.push(issue(field,'unsafe_action'));
  if(hasUnanchoredParameter(text,userContext)){
   const suspect=text.match(parameter)?.[0]??text.match(timeWindow)?.[0];
   issues.push(issue(field,'unsupported_parameter',suspect));
  }
  nextSteps.push({kind:item.kind,text});
 }
 if(issues.length)return {ok:false,issues};
 return {ok:true,answer:{
  directAnswer,sourceFacts,possibilities,nextSteps,
  followUp:parsed.followUp===null?null:String(parsed.followUp).trim(),
 }};
};

export const renderAquaV2StructuredAnswer=(answer:AquaV2StructuredAnswer):string=>{
 const sections=[answer.directAnswer];
 if(answer.sourceFacts.length){
  sections.push('**已核实资料**\n'+answer.sourceFacts.map(f=>
   '- '+f.text+' '+f.sourceIds.map(id=>'['+id+']').join(' ')).join('\n'));
 }
 if(answer.possibilities.length){
  sections.push('**可能性**\n'+answer.possibilities.map((p,index)=>
   (index+1)+'. **'+p.explanation+'**\n   - 如果：'+p.condition+'\n   - 区分线索：'+p.discriminator
  ).join('\n'));
 }
 if(answer.nextSteps.length){
  sections.push('**现在可以先做**\n'+answer.nextSteps.map(s=>'- '+s.text).join('\n'));
 }
 if(answer.followUp)sections.push(answer.followUp);
 return sections.join('\n\n');
};
