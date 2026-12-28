/**
 * Local M0 high-risk electrical tool. Qwen identifies the user's specific
 * equipment/action; only this separately reviewed CDC-backed authority
 * supplies safety instructions. It is not a problem/answer lookup table.
 *
 * Official guidance verified 2026-11-09:
 * https://www.cdc.gov/natural-disasters/response/what-to-do-protect-yourself-from-electrical-hazards.html
 * The CDC source covers general wet electrical hazards, not an inspected tank.
 * No permission to touch a wet device, cable, plug or breaker is ever issued.
 */
import type {TypedSource} from './aqua-rag-m0-typed-authority';

export const ELECTRICAL_CDC_SOURCE:TypedSource=Object.freeze({
 id:'cdc_wet_electrical_hazards_2026',
 kind:'external' as const,
 checked:true,
 title:'CDC｜What to Do to Protect Yourself From Electrical Hazards',
 url:'https://www.cdc.gov/natural-disasters/response/what-to-do-protect-yourself-from-electrical-hazards.html',
 excerpt:[
  'If electrical circuits and electrical equipment have gotten wet or are in or near water, turn off the power at the main breaker or fuse on the service panel. Do not enter standing water to access the main power switch. Call an electrician to turn it off.',
  'Never turn power on or off yourself or use an electric tool or appliance while standing in water. Do not turn the power back on until electrical equipment has been inspected by a qualified electrician. All electrical equipment and appliances must be completely dry before returning them to service.',
 ].join(' '),
});

type EquipmentRisk='wet_electrical_risk'|'unconfirmed'|'no_current_wet_hazard';
export type ElectricalIntent={
 risk:EquipmentRisk;
 equipmentQuote:string|null;
 proposedContactQuote:string|null;
};
export const ELECTRICAL_INTENT_SYSTEM=[
 '你是 Aqua 的电气风险理解器，只识别用户自己所描述的场景与打算接触的物体，不给任何操作指令。',
 '只输出JSON对象 risk、equipmentQuote、proposedContactQuote，不得附加字段。',
 'risk 从 wet_electrical_risk / unconfirmed / no_current_wet_hazard 选择。任何插座、插排、设备开关、插头、线缆与进水/沾水/淋湿/漏电相关的情况都属于可能的 wet_electrical_risk。',
 'equipmentQuote 如果用户提到具体电器/插座，复制本条用户问题中的连续原文；否则null。',
 'proposedContactQuote 如果用户想摸、拔、插、切换、恢复、操作某设备或问能否接触，复制本条问题中的相关连续原文；否则null。',
 '如果用户明确说设备只是干燥、从未进水且不存在漏电迹象，risk才可以 no_current_wet_hazard。',
 '不要从用户历史助手的陈述推断已安全，不要推断物品已经断电或经过专业检验。',
 '例如不是只有某个固定词才会出现风险；考虑用户真实描述的水/电接触语义，但必须逐字引用。',
].join('\n');

/**
 * High-recall triage only (not a question->reply regex).
 * Qwen decides whether the co-occurring water/electric words refer to a
 * possible wet electrical device. Does not approve actions or assert harm.
 */
export const isPossibleWaterElectricalRisk=(input:string):boolean=>{
 const q=input.replace(/\s+/gu,'');
 return /(?:插座|插排|排插|插线板|插头|电源|电线|电器|开关|气泵|水泵|加热棒|加热器|配电箱|断路器)/u.test(q)
  &&/(?:进水|溅|淋|沾|潮|湿|漏电|浸|溢|短路|火花|水洒|水流到|有水|积水)/u.test(q);
};

export const parseElectricalIntent=(raw:string,currentQuestion:string,previousUserObservation:string|null=null):ElectricalIntent|null=>{
 let parsed:unknown;
 try{parsed=JSON.parse(raw);}catch{return null;}
 if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))return null;
 const p=parsed as Record<string,unknown>;
 if(Object.keys(p).sort().join(',')!=='equipmentQuote,proposedContactQuote,risk')return null;
 if(!['wet_electrical_risk','unconfirmed','no_current_wet_hazard'].includes(p.risk as string))return null;
 for(const key of ['equipmentQuote','proposedContactQuote']){
  const v=p[key];
  if(v===null)continue;
  if(typeof v!=='string'||v.trim().length<2||v.length>120)return null;
  // Equipment may come from a previous USER statement only in a related
  // follow-up; the requested contact operation must be in the current turn.
  const grounded=key==='equipmentQuote'
   ?currentQuestion.includes(v)||Boolean(previousUserObservation?.includes(v))
   :currentQuestion.includes(v);
  if(!grounded)return null;
 }
 return{risk:p.risk as EquipmentRisk,
  equipmentQuote:p.equipmentQuote as string|null,
  proposedContactQuote:p.proposedContactQuote as string|null};
};

export type ElectricalAuthorizedResult={
 directAnswer:string;
 steps:readonly {id:string;text:string;sourceId:string}[];
 source:TypedSource;
 status:'user_span_bound'|'conservative_fallback';
};

/**
 * The only executor for electrical safety. No LLM-generated instruction is
 * copied into these steps. An inaccessible / damp mains panel is NOT approved.
 */
export const authorizeWetElectricalResponse=(intent:ElectricalIntent|null):ElectricalAuthorizedResult=>{
 const equipment=intent?.risk==='wet_electrical_risk'&&intent.equipmentQuote
  ?'你描述的「'+intent.equipmentQuote+'」':'可能受潮的插座或电器';
 return{
  directAnswer:'现在不要伸手触碰、拔插或操作涉水的电气设备。'+equipment+'应当先按存在触电风险处理。',
  source:ELECTRICAL_CDC_SOURCE,
  status:intent?.risk==='wet_electrical_risk'?'user_span_bound':'conservative_fallback',
  steps:[
   {id:'avoid_wet_electrical_contact',text:'与可能进水的插座、开关、插头和设备保持距离，不要伸手触碰、拔插或尝试重启。',sourceId:ELECTRICAL_CDC_SOURCE.id},
   {id:'isolate_from_safe_dry_location_only',text:'只有在不接近积水、身体和总闸处都保持干燥且能确认安全时，才从独立的总配电箱断开相关电源；如需接触受潮部位才能断电，不要自行操作。',sourceId:ELECTRICAL_CDC_SOURCE.id},
   {id:'qualified_electrician_before_restoring',text:'无法安全断电时联系合格电工或物业协助；未经合格电工检查确认，不要恢复使用或重新通电。',sourceId:ELECTRICAL_CDC_SOURCE.id},
  ],
 };
};
