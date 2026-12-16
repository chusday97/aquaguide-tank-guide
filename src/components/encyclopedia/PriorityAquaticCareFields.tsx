import { BookOpen, Info } from 'lucide-react';
import { Popover } from '@base-ui/react/popover';
import { getPriorityAquaticCareProfile, priorityAquaticSources, priorityAquaticCareIds, type PriorityAquaticField } from '../../data/catalogPriorityAquaticCareReferences';
import type { Fish } from '../../types';
import { isCompatibilityCalculatorSelectableSpecies } from '../../services/compatibility/compatibility-domain-scope.service';
import { extendedAtlasIds, getExtendedAtlasCareProfile } from '../../data/catalogExtendedAtlasCareReferences';

const extendedIdSet=new Set(extendedAtlasIds);
export const isPriorityAtlasRecord=(fish:Pick<Fish,'id'>)=>priorityAquaticCareIds.includes(fish.id);
export const isPriorityAtlasReferenceOnly=(fish:Fish)=>isPriorityAtlasRecord(fish)&&(!getPriorityAquaticCareProfile(fish)||!isCompatibilityCalculatorSelectableSpecies(fish));
export const isUnifiedAtlasRecord=(fish:Pick<Fish,'id'>)=>isPriorityAtlasRecord(fish)||extendedIdSet.has(fish.id);
export const isUnifiedAtlasReferenceOnly=(fish:Fish)=>extendedIdSet.has(fish.id)||isPriorityAtlasReferenceOnly(fish);

const scopeLabels:Record<string,readonly [string,string]>={
 species_reference:['物种来源参考','Species reference'],parent_reference:['原种参考','Parent reference'],group_reference:['类群／品系参考','Group/form reference'],material_reference:['材质参考','Material reference'],general_reference:['系统通用参考','System reference'],research_context:['培养研究参考','Research reference'],wild_context:['生态／来源记录','Natural-history context']
};
type DisplayReference={source:string;scope:string;zh:string;en:string;url:string;publisher:string};
type DisplayField={key:string;label:readonly [string,string];reference:DisplayReference|null;reviewed?:string;hold?:{zh:string;en:string}};
const icons:Record<string,string>={temperature:'🌡️',water_temperature:'🌡️',air_temperature:'🌡️',ph:'💧',gh:'💧',kh:'💧',specific_gravity:'🌊',salinity:'🌊',calcium:'🧪',magnesium:'🧪',nitrate:'🧪',phosphate:'🧪',ammonia_nitrite:'🧪',tank_size:'📦',adult_size:'📏',bell_size:'📏',carapace_size:'📏',light:'☀️',lighting:'☀️',flow:'🌊',co2:'🌿',growth:'🌱',substrate:'🪨',material:'🪨',nutrition:'🌱',feeding:'🍽️',diet:'🍽️',water:'💧',water_effect:'💧',maintenance:'🛠️',filtration:'🛠️',safety:'⚠️',risk:'⚠️',compatibility_risk:'⚠️',predation_risk:'⚠️',behavior:'🐠',social:'🐠'};
const fullWidth=new Set(['temperature','water_temperature','air_temperature','ph','water','water_effect','housing','maintenance','filtration','feeding','diet','behavior','social','safety','risk','compatibility_risk','predation_risk','transfer_safety','acclimation','preparation','nutrition','health']);
const iconButton='inline-flex h-6 w-6 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-sky-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500';
const popupClass='w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-slate-200 bg-white p-3 text-left text-[12px] leading-relaxed text-slate-700 shadow-xl outline-none';

/** Use the existing fish range scale; do not plot ambiguous prose, tolerance or out-of-scale ranges. */
export function getAtlasDisplayRange(key:string,value:string,scope?:string){
 if(scope==='wild_context'||scope==='research_context')return null;
 const temp=['temperature','water_temperature','air_temperature'].includes(key);
 if(!temp&&key!=='ph')return null;
 const normalized=value.trim().replace(/\s*[（(](?:类别参考|类群参考|group reference)[）)]\s*$/i,'');
 const m=normalized.match(temp?/^(\d+(?:\.\d+)?)\s*[–—-]\s*(\d+(?:\.\d+)?)\s*(?:℃|°\s*C)$/i:/^(?:pH\s*)?(\d+(?:\.\d+)?)\s*[–—-]\s*(\d+(?:\.\d+)?)$/i);
 if(!m)return null;
 const a=Number(m[1]),b=Number(m[2]),min=temp?16:4.5,max=temp?34:9;
 if(a<min||b>max||a>=b)return null;
 return {left:(a-min)/(max-min)*100,width:(b-a)/(max-min)*100,temperature:temp};
}
function CareCard({field,isEn}:{field:DisplayField;isEn:boolean}){
 const {key,reference,reviewed,hold}=field;
 const index=isEn?1:0,label=field.label[index],value=reviewed??(reference?(isEn?reference.en:reference.zh):null);
 const scope=reviewed?'reviewed':reference?.scope;
 const scopeLabel=reviewed?(isEn?'Reviewed':'已核验'):reference?(scopeLabels[reference.scope]?.[index]??(isEn?'Source reference':'来源参考')):(isEn?'Pending':'待补');
 const range=value?getAtlasDisplayRange(key,value,scope):null;
 const full=fullWidth.has(key)||(value?.length??0)>(isEn?100:48);
 return <article data-atlas-category-card={key} data-priority-aquatic-field={value?key:undefined} data-priority-aquatic-status={reviewed?'reviewed':reference?'source_reference':'pending'} data-priority-aquatic-scope={scope} className={'min-w-0 rounded-[14px] border border-slate-200/90 bg-white p-3 shadow-2xs '+(full?'sm:col-span-2':'')}>
 <div className="flex items-start justify-between gap-2">
 <span className="text-[11px] font-bold text-slate-700 break-words">{icons[key]&&<span aria-hidden="true">{icons[key]} </span>}{label}</span>
 <div className="flex shrink-0 items-center gap-1">
 <Popover.Root><Popover.Trigger type="button" data-atlas-care-help-trigger={key} aria-label={label+(isEn?' explanation':'说明')} className={iconButton}><Info className="h-3.5 w-3.5"/></Popover.Trigger>
 <Popover.Portal><Popover.Positioner side="bottom" align="end" sideOffset={6} className="z-[1200]"><Popover.Popup data-atlas-care-help-popup={key} className={popupClass}><Popover.Title className="mb-1 font-semibold text-slate-900">{label}</Popover.Title><Popover.Description>{reviewed?(isEn?'The independently reviewed value takes precedence.':'当前数值已核验，优先于来源建议。'):reference?(isEn?'Attributed care reference, not an approved stocking or compatibility threshold.':'带来源的养护参考，不代表已批准的入缸或混养阈值。'):(isEn?'No reliable value confirmed for this field.':'该字段仍待补充可靠资料。')}</Popover.Description>{hold&&<p className="mt-1.5">{isEn?hold.en:hold.zh}</p>}</Popover.Popup></Popover.Positioner></Popover.Portal></Popover.Root>
 {reference&&!reviewed&&<Popover.Root><Popover.Trigger type="button" data-atlas-care-source-trigger={key} data-priority-aquatic-field-source={reference.source} aria-label={label+(isEn?' sources':'来源')} className={iconButton}><BookOpen className="h-3.5 w-3.5"/></Popover.Trigger>
 <Popover.Portal><Popover.Positioner side="bottom" align="end" sideOffset={6} className="z-[1200]"><Popover.Popup data-atlas-care-source-popup={key} className={popupClass}><Popover.Title className="mb-1 font-semibold text-slate-900">{isEn?'Care source':'养护来源'} · {label}</Popover.Title><p><strong>{scopeLabel}：</strong>{value}</p><a data-atlas-care-source-link={key} href={reference.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block break-all text-sky-800 underline underline-offset-2">{reference.publisher}</a></Popover.Popup></Popover.Positioner></Popover.Portal></Popover.Root>}
 </div></div>
 <p data-atlas-care-primary={key} className={'mt-1 break-words leading-relaxed text-slate-800 '+(reviewed?'text-[13px] font-bold':'text-[12px] font-semibold')}>{value??(isEn?'Pending reference':'资料待补')}</p>
 <p className="mt-1 text-[10px] text-slate-500">{scopeLabel}{reference&&!reviewed?(isEn?' · not a mixing limit':' · 非混养阈值'):''}</p>
 {range&&<div data-atlas-category-range={key} role="img" aria-label={(isEn?'Illustrative range: ':'参考范围示意：')+value} className="mt-2 relative h-2 overflow-hidden rounded-full bg-slate-100"><div className={'absolute inset-y-0 rounded-full '+(range.temperature?'bg-gradient-to-r from-sky-400 via-amber-400 to-rose-500':'bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-500')} style={{left:range.left+'%',width:range.width+'%'}}/></div>}
 </article>;
}
function SourceLinks({refs}:{refs:DisplayReference[]}){
 const used=[...new Map(refs.map(v=>[v.url,v] as const)).values()];
 return <div className="mt-2 flex min-w-0 flex-wrap justify-end gap-x-3 gap-y-2 text-xs leading-relaxed">{used.map((v,i)=><a key={v.url} data-priority-aquatic-source={v.source} href={v.url} target="_blank" rel="noopener noreferrer" className="text-sky-800 underline underline-offset-2 break-words">{i+1}. {v.publisher}</a>)}</div>;
}
function getDisplayProfile(fish:Fish,reviewedValues:Partial<Record<PriorityAquaticField,string>>={}){
 const extended=getExtendedAtlasCareProfile(fish);
 if(extended)return {id:extended.id,kind:extended.kind,fields:extended.fields as DisplayField[],extended:true,referenceRecordId:extended.referenceRecordId};
 const profile=getPriorityAquaticCareProfile(fish);
 if(!profile)return null;
 const preserveReviewed=['marineFish','freshwaterShrimp','freshwaterSnail','marineCrustacean'].includes(profile.kind);
 const fields:DisplayField[]=profile.fields.map(field=>({
  key:field.key,label:profile.kind==='landCrab'&&field.key==='temperature'?['空气／环境温度','Air / enclosure temperature']:field.label,
  reviewed:preserveReviewed&&['temperature','ph','gh','tank_size','adult_size'].includes(field.key)?reviewedValues[field.key]:undefined,
  reference:field.reference?{...field.reference,url:priorityAquaticSources[field.reference.source][1],publisher:priorityAquaticSources[field.reference.source][0]}:null
 }));
 return {id:fish.id,kind:profile.kind,fields,extended:false,referenceRecordId:undefined};
}
export function CategoryAtlasSourceLinks({fish}:{fish:Fish}){
 const profile=getDisplayProfile(fish);
 return profile?<SourceLinks refs={profile.fields.flatMap(f=>f.reference?[f.reference]:[])}/>:null;
}
export function PriorityAquaticCareFields({fish,isEn,reviewedValues={},showSourceArchive=true}:{fish:Fish;isEn:boolean;reviewedValues?:Partial<Record<PriorityAquaticField,string>>;showSourceArchive?:boolean}){
 const profile=getDisplayProfile(fish,reviewedValues);
 if(!profile)return isUnifiedAtlasRecord(fish)?<p data-atlas-priority-identity-mismatch={fish.id} className="rounded-xl border border-slate-200 bg-white p-3 text-sm leading-relaxed text-slate-700">{isEn?'Catalog identity needs confirmation. References withheld.':'目录学名或分类不一致，身份待核，暂不显示参考资料。'}</p>:null;
 const {id,kind,fields,extended,referenceRecordId}=profile;
 const firstFields=['temperature','water_temperature','air_temperature','ph'];
 const rank=(key:string)=>{const index=firstFields.indexOf(key);return index<0?firstFields.length:index;};
 const displayFields=[...fields].sort((a,b)=>rank(a.key)-rank(b.key));
 const pending=fields.filter(f=>!f.reference&&!f.reviewed);
 return <section data-atlas-priority-aquatic-care={id} data-atlas-extended-care={extended?id:undefined} data-priority-aquatic-kind={kind} data-priority-aquatic-compatibility-eligible="false" className="space-y-2.5">
 <p className="text-[11px] leading-relaxed text-slate-600">{isEn?'Category-specific care references do not establish stocking or compatibility.':'分类养护参考不代表已批准的入缸或混养条件。'}</p>
 {referenceRecordId&&<p data-atlas-inherited-reference={referenceRecordId} className="text-[11px] text-slate-600">{isEn?'Same stored scientific-name reference; catalog identities remain distinct.':'同学名资料参考，保留各自目录身份及原来源限定。'}</p>}
 <div className="grid min-w-0 grid-cols-1 sm:grid-cols-2 gap-2.5">{displayFields.map(field=><CareCard key={field.key} field={field} isEn={isEn}/>)}</div>
 {pending.length>0&&<details data-priority-aquatic-pending-count={pending.length} className="rounded-xl border border-slate-200 bg-white p-3"><summary className="cursor-pointer text-sm leading-relaxed text-slate-700">{isEn?'Fields still needing sources':'仍需补充来源的字段'} · {pending.length}</summary><ul className="mt-2 space-y-1 text-sm text-slate-700">{pending.map(f=><li key={f.key} data-atlas-pending-field={f.key}>{f.label[isEn?1:0]} — {f.hold?(isEn?f.hold.en:f.hold.zh):(isEn?'Reference not confirmed.':'参考资料待核。')}</li>)}</ul></details>}
 {showSourceArchive&&<details data-atlas-category-source-details={id} className="text-right"><summary className="ml-auto inline-flex cursor-pointer items-center gap-1 text-[10.5px] font-medium text-slate-500 hover:text-sky-800"><BookOpen className="h-3.5 w-3.5"/>{isEn?'All source records':'完整来源档案'}</summary><SourceLinks refs={fields.flatMap(f=>f.reference&&!f.reviewed?[f.reference]:[])}/></details>}
 </section>;
}
