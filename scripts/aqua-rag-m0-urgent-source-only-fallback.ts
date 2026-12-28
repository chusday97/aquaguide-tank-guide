/**
 * Emergency-only source-bounded answer after rejection of unsafe Qwen prose.
 * Never copy the rejected draft or upgrade action/source permissions.
 * Local pilot only; checked excerpts do not imply expert clinical signoff.
 */
import {validateSource,type TypedSource,type ApprovedAction}
 from './aqua-rag-m0-typed-authority';

export type SourceOnlyUrgentAnswer={text:string;citedSourceIds:string[]};

export const renderSourcedUrgentBreathingFallback=(
 question:string,sources:readonly TypedSource[],actions:readonly ApprovedAction[],
):SourceOnlyUrgentAnswer|null=>{
 const positive=/(?:水面.{0,18}(?:喘|大口|张嘴)|(?:大口|急促|持续)喘(?:气)?|呼吸急促|持续浮头|浮头)/u.test(question);
 const negated=/(?:没有|没|不|未见|并未).{0,8}(?:浮头|大口喘|喘气|呼吸急促)/u.test(question);
 if(!positive||negated||!actions.length)return null;
 const index=sources.findIndex(source=>validateSource(source)
  &&/gasping at the surface/u.test(source.excerpt)
  &&/oxygen starvation or poor water quality/u.test(source.excerpt));
 if(index===-1)return null;
 const cited=new Set<string>(['S'+(index+1)]);
 const approved:ApprovedAction[]=[];
 for(const action of actions){
  const match=/^S([1-9]\d*)$/u.exec(action.citationId);
  if(!match)return null;
  const source=sources[Number(match[1])-1];
  if(!source||source.id!==action.sourceId||!validateSource(source)
   ||action.status!=='source_excerpt_checked_not_expert_signed'
   ||!action.text.trim())return null;
  approved.push(action);
  cited.add(action.citationId);
 }
 if(!approved.length)return null;
 const steps=approved.map((a,i)=>(i+1)+'. '+a.text+' ['+a.citationId+']');
 const text=[
  '结论：你新报告的水面大口喘气需要优先关注。相关资料将持续浮头喘气列为可能与供氧或水质问题有关的警示，但不能仅凭这个表现确定具体原因。 [S'+(index+1)+']',
  '下一步：\n'+steps.join('\n'),
  '来源：仅依据本轮核验的资料与独立授权步骤，尚未获得水生动物专业人士的个体诊断签核。',
 ].join('\n');
 return{text,citedSourceIds:[...cited]};
};
