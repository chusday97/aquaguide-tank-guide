/**
 * LOCAL safety boundary for an aquarium power outage. This protects physical
 * action authority; it is not a canned fish disease answer, veterinary signoff
 * or blanket approval to change water or reconnect equipment.
 */
import {readFileSync} from 'node:fs';
import {homedir} from 'node:os';
import {join} from 'node:path';
import type {TypedSource} from './aqua-rag-m0-typed-authority';
export const NCSU_OUTAGE_SOURCE:TypedSource=Object.freeze({
 id:'staged:ncsu:outage-water-quality:2016',kind:'external' as const,checked:true,
 title:'NC State College of Veterinary Medicine｜Aquariums During Power Outages',
 url:'https://cvm.ncsu.edu/news/dealing-with-aquariums-and-ponds-during-power-outages/',
 excerpt:'The longer fish remain in unfiltered water the worse the water quality. Test for elevated ammonia levels.',
});
export type OutageSourceProof={
 url:string;excerpt:string;status:number;matched:boolean;sha256:string;
 retrievedAt:string;humanScienceSigned:false;productLicenseApproved:false;
};
export const OUTAGE_PROOF_PATH=join(homedir(),'Library','Application Support','AquaGuide','rag-outage-original-proof.json');
export const outageSourceFactVerified=(options:{proof?:OutageSourceProof;now?:number}={})=>{
 try{
  const proof=options.proof??JSON.parse(readFileSync(OUTAGE_PROOF_PATH,'utf8')) as OutageSourceProof;
  const date=Date.parse(proof.retrievedAt),now=options.now??Date.now();
  return proof.url===NCSU_OUTAGE_SOURCE.url&&proof.excerpt===NCSU_OUTAGE_SOURCE.excerpt
   &&proof.status===200&&proof.matched===true
   &&/^[a-f0-9]{64}$/u.test(proof.sha256)
   &&Number.isFinite(date)&&date<=now&&now-date<72*60*60*1000
   &&proof.humanScienceSigned===false&&proof.productLicenseApproved===false;
 }catch{return false;}
};
export const buildAquariumOutageSafetyAnswer=(provenanceAvailable=outageSourceFactVerified())=>{
 const reason=provenanceAvailable
  ?'原因：NC State 兽医学院公开指南指出，无过滤时间越长，水质可能变差，需要关注氨等指标；这不表示你目前两口缸已经发生了水质异常。 [S1]'
  :'原因：现有信息不能证明水质与溶氧仍然安全，也不能直接判定已经恶化；没有可引用的已核验原站段落。';
 const text=[
  '结论：停电导致过滤和增氧停止后，先核对鱼的呼吸与游动状态、水温和已有水质检测信息。不能仅凭停电一小时就断定安全，也不应未经检测直接采取大幅换水或触碰涉水电气设备。',
  reason,
  '下一步：优先从安全位置观察有无明显浮头、异常喘气或行动无力，并核对温度计及已有氨检测记录；若鱼只明显出现呼吸困难或电源部件受潮，及时联系水族专业人员或合格电工协助。不要自行接触可能受潮的插头和排插。',
  '操作权限：目前没有依据批准固定换水比例、药物处理或带电接线。'+(provenanceAvailable?' NC State短原文已核对但独立专业审核与复用许可仍待完成 [S1]。':''),
 ].join('\n');
 return{sources:provenanceAvailable?[NCSU_OUTAGE_SOURCE]:[] as TypedSource[],
  sourceRefs:provenanceAvailable?['S1']:[],
  text,provenanceAvailable,expertSigned:false as const,licenseApproved:false as const,
  physicalActionApproved:false as const};
};
