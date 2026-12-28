/**
 * Local-only, narrow thermoregulator failure safety authority. NO model-authored
 * heater repair, cold-water dosing, electrical work or guaranteed survival.
 * The Merck passage is an exact original-page candidate, not expert signoff
 * or product-reuse approval. CDC electrical restrictions remain separately owned.
 */
import {readFileSync} from 'node:fs';
import {homedir} from 'node:os';
import {join} from 'node:path';
import type {TypedSource} from './aqua-rag-m0-typed-authority';
import {ELECTRICAL_CDC_SOURCE,authorizeWetElectricalResponse} from './aqua-rag-m0-electrical-authority';

export const THERMAL_MERCK_SOURCE=Object.freeze({
 id:'staged:merck:thermal-fluctuation:2026',
 kind:'external' as const,
 checked:true,
 title:'Merck Veterinary Manual｜Temperature as a Cause of Environmental Disease',
 url:'https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquatic-systems/environmental-diseases-of-aquatic-animals-in-aquatic-systems',
 excerpt:'Sudden changes in temperature, of even just a few degrees, can result in compromise of immunity and increased pathogenicity of some infectious agents.',
});
export type ThermalAuditProof={
 url:string;excerpt:string;sha256:string;matched:boolean;
 status:number;retrievedAt:string;expertSignoff:false;licenseApproved:false;
};
export const THERMAL_PROOF_PATH=join(homedir(),'Library','Application Support','AquaGuide','rag-thermal-original-proof.json');
export const thermalMerckFactPermitted=(options:{proof?:ThermalAuditProof;now?:number}={}):boolean=>{
 try{
  const proof=options.proof??JSON.parse(readFileSync(THERMAL_PROOF_PATH,'utf8')) as ThermalAuditProof;
  const when=Date.parse(proof.retrievedAt),now=options.now??Date.now();
  return proof.url===THERMAL_MERCK_SOURCE.url
   &&proof.excerpt===THERMAL_MERCK_SOURCE.excerpt
   &&proof.status===200&&proof.matched===true
   &&typeof proof.sha256==='string'&&/^[a-f0-9]{64}$/u.test(proof.sha256)
   &&Number.isFinite(when)&&when<=now&&now-when<72*60*60*1000
   &&proof.expertSignoff===false&&proof.licenseApproved===false;
 }catch{return false;}
};
export const buildThermalIncidentSafetyResponse=(sourceFactVerified=thermalMerckFactPermitted())=>{
 const electrical=authorizeWetElectricalResponse(null);
 const sources:TypedSource[]=sourceFactVerified
  ?[ELECTRICAL_CDC_SOURCE,THERMAL_MERCK_SOURCE]
  :[ELECTRICAL_CDC_SOURCE];
 const sourceRefs=sourceFactVerified?['S1','S2']:['S1'];
 const reason=sourceFactVerified
  ?'原因：Merck 的水生动物环境病资料指出，水温骤变可能影响鱼类健康；这只能支持避免骤变的一般原则，不能确定当前鱼的耐受范围。[S2]'
  :'原因：目前没有能核验并直接支持具体降温幅度的来源，不给出统一温度或加水量。';
 const text=[
  '结论：你描述的是加热设备故障并伴随水温异常升高。不要一次性大量加入冷水，也不能让大模型自行决定降温速度或拆装加热设备。',
  reason,
  '下一步：先从不接触涉水电器的位置核对独立温度计读数，并留意鱼是否出现明显呼吸或游动异常。'+electrical.steps[1].text+' [S1] 如无法安全隔离故障电源，联系合格电工或现场专业人员。',
  '来源：CDC 电气安全原则 [S1]'+(sourceFactVerified?'；Merck 温度骤变短原文 [S2]（原文已核对，独立专业审核与复用许可仍待完成）':'')+'。这些来源不代表已现场检查你的鱼缸，也不批准药物或激进降温操作。',
 ].join('\n');
 return{
  text,sourceRefs,sources,
  actionPermission:'safe_independent_electrical_isolation_only' as const,
  merckExcerptVerified:sourceFactVerified,
  expertApproved:false as const,licenseApproved:false as const,
 };
};
