/** Source-first husbandry decision support for a generic equipment need.
 * Not a species FAQ or a regulator/physical-operation authorizer.
 * Species identity, temperature range and publisher all come from EXISTING
 * independently reviewed canonical units; we do not infer optimal setpoints.
 */
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {getKnowledgeSource} from '../src/modules/knowledge/knowledgeSources';
import type {TypedSource} from './aqua-rag-m0-typed-authority';

export const asksTemperatureEquipmentNeed=(question:string)=>{
 const text=question.trim();
 return/(?:加热棒|恒温棒|加温棒|加热器|恒温设备|heater)/iu.test(text)
  &&/(?:需要|要不要|用不用|必需|必须|需不需要|可以不用|有没有必要|要装|要配|用得着)/u.test(text)
  &&!/(?:漏电|触电|短路|冒烟|电线|插头|电源|插电|拔电|断电|水里通电|拆开|拆卸|烧坏|烫伤|安装|接线|维修|更换)/u.test(text);
};

export type ReviewedTemperatureEquipmentDecision=Readonly<{
 text:string;source:TypedSource;sourceId:string;speciesName:string;
 range:{min:number;max:number};
}>;

/** Return null when no unique reviewed species/environment unit exists.
 * Never derive a species name from unreviewed catalogue descriptions or
 * from another aquarium's conversation. */
export const buildReviewedTemperatureEquipmentDecision=(
 question:string
):ReviewedTemperatureEquipmentDecision|null=>{
 if(!asksTemperatureEquipmentNeed(question))return null;
 const units=canonicalAquariumRetrievalIndex.filter(u=>
  u.metadata.corpus==='species_fact'
  &&u.metadata.reviewStatus==='reviewed'
  &&u.metadata.authorityUse==='direct_answer'
  &&u.id.endsWith(':environment'));
 const mentioned=[...new Set(units.map(u=>u.title.split('｜')[0])
  .filter(name=>name.length>=2&&question.includes(name)))];
 const longest=mentioned.filter(name=>!mentioned.some(other=>
  other!==name&&other.includes(name)));
 if(longest.length!==1)return null;
 // The generic name may occur twice: once inside a specific trade strain
 // and once as a separate fish (e.g. red-grass guppy AND plain guppy).
 // Do not silently answer both with just the strain's range.
 const residual=question.replaceAll(longest[0],'');
 if(mentioned.some(name=>name!==longest[0]&&residual.includes(name)))return null;
 const matching=units.filter(u=>u.title.split('｜')[0]===longest[0]);
 if(matching.length!==1)return null;
 const unit=matching[0];
 const m=unit.content.match(/\btemperatureRangeC\.min\s+(\d+(?:\.\d+)?)\s+temperatureRangeC\.max\s+(\d+(?:\.\d+)?)/u);
 if(!m)return null;
 const min=Number(m[1]),max=Number(m[2]);
 if(!Number.isFinite(min)||!Number.isFinite(max)||min>=max
  ||min<0||max>45)return null;
 const registryIds=unit.metadata.evidenceSourceIds??[];
 if(!registryIds.length)return null;
 const links=registryIds.map(sourceId=>{
  const record=getKnowledgeSource(sourceId);
  return record?.reviewStatus==='reviewed'&&record.url?.startsWith('https://')
   ?{sourceId,title:record.title,url:record.url}:null;
 });
 if(links.some(x=>!x))return null;
 const validLinks=links.filter((x):x is NonNullable<typeof x>=>Boolean(x));
 const source:TypedSource={
  id:unit.id,kind:'canonical',knowledgeId:unit.id,
  title:unit.title,url:validLinks[0].url,excerpt:unit.content,
  checked:true,registrySourceIds:registryIds,sourceLinks:validLinks,
 };
 const name=longest[0];
 const text=[
  '结论：**不一定需要。**'+name+'已审物种资料记录水温范围为**'+min+'–'+max+'℃** [S1]；如果实际水温稳定且适宜，通常不必额外配备加热棒。',
  '如何区分：如果缸水温持续偏低或昼夜波动明显，就应评估恒温设备。上述资料范围并非所有个体的最佳恒温设定，不能只凭室温或鱼是否活跃来判断。',
  '下一步：先用水温计核对**实际缸水温度**及早晚变化。没测温也可以先获得上面的判断标准。',
 ].join('\n');
 return{text,source,sourceId:unit.id,speciesName:name,range:{min,max}};
};
