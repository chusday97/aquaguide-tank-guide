import { getPriorityAquaticCareProfile, priorityAquaticSources, priorityAquaticCareIds, type PriorityAquaticScope, type PriorityAquaticField } from '../../data/catalogPriorityAquaticCareReferences';
import type { Fish } from '../../types';
import { isCompatibilityCalculatorSelectableSpecies } from '../../services/compatibility/compatibility-domain-scope.service';
import { extendedAtlasIds, getExtendedAtlasCareProfile, type ExtendedCareProfile } from '../../data/catalogExtendedAtlasCareReferences';
const extendedIdSet=new Set(extendedAtlasIds);
export const isUnifiedAtlasRecord=(fish:Pick<Fish,'id'>)=>isPriorityAtlasRecord(fish)||extendedIdSet.has(fish.id);
export const isUnifiedAtlasReferenceOnly=(fish:Fish)=>extendedIdSet.has(fish.id)||isPriorityAtlasReferenceOnly(fish);
const extendedScopeLabels:Record<string,readonly [string,string]>={
 species_reference:['物种来源参考','Species reference'],parent_reference:['原种参考','Parent reference'],group_reference:['类群／品系参考','Group/form reference'],material_reference:['材质参考','Material reference'],general_reference:['系统通用参考','System reference'],research_context:['培养研究参考','Research reference'],wild_context:['生态参考','Natural-history reference']
};
function ExtendedAtlasFields({profile,isEn}:{profile:ExtendedCareProfile;isEn:boolean}){
 const index=isEn?1:0;
 const pending=profile.fields.filter(f=>!f.reference);
 const used=[...new Map(profile.fields.flatMap(f=>f.reference?[[f.reference.url,f.reference] as const]:[])).values()];
 return <section data-atlas-priority-aquatic-care={profile.id} data-atlas-extended-care={profile.id} data-priority-aquatic-kind={profile.kind} data-priority-aquatic-compatibility-eligible="false" className="space-y-2.5">
 <p className="text-sm leading-relaxed text-slate-700">{isEn?'Category-specific care references. Not approved stocking conditions or exact product specifications.':'按类别展示养护参考，不代表已批准的入缸条件或具体产品参数。'}</p>
 {profile.referenceRecordId&&<p data-atlas-inherited-reference={profile.referenceRecordId} className="text-xs text-slate-600">{isEn?'References inherited from the same stored scientific name; catalog identities remain distinct.':'同学名资料参考，保留各自目录身份及原来源限定。'}</p>}
 <div className="grid min-w-0 grid-cols-1 sm:grid-cols-2 gap-2.5">
 {profile.fields.filter(f=>f.reference).map(f=><article key={f.key} data-priority-aquatic-field={f.key} data-priority-aquatic-status="source_reference" data-priority-aquatic-scope={f.reference!.scope} className="min-w-0 rounded-[14px] border border-slate-200/90 bg-white p-3 shadow-2xs">
 <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-slate-700"><span className="font-bold">{f.label[index]}</span><a data-priority-aquatic-field-source={f.reference!.source} href={f.reference!.url} target="_blank" rel="noopener noreferrer" className="text-sky-800 underline underline-offset-2 break-words">{(extendedScopeLabels[f.reference!.scope]?.[index]??(isEn?'Source reference':'来源参考'))+' · '+(used.findIndex(v=>v.url===f.reference!.url)+1)}</a></div>
 <p className="mt-1.5 break-words text-sm leading-relaxed text-slate-900">{isEn?f.reference!.en:f.reference!.zh}</p></article>)}
 </div>
 {pending.length>0&&<details data-priority-aquatic-pending-count={pending.length} className="rounded-xl border border-slate-200 bg-white p-3"><summary className="cursor-pointer text-sm leading-relaxed text-slate-700">{isEn?'Fields still needing sources':'仍需补充来源的字段'} · {pending.length}</summary><ul className="mt-2 space-y-1 text-sm text-slate-700">{pending.map(f=><li key={f.key} data-atlas-pending-field={f.key}>{f.label[index]} — {f.hold?(isEn?f.hold.en:f.hold.zh):(isEn?'Reference not confirmed.':'参考资料待核。')}</li>)}</ul></details>}
 <div className="flex min-w-0 flex-wrap gap-x-3 gap-y-2 text-xs leading-relaxed">{used.map((v,i)=><a key={v.url} data-priority-aquatic-source={v.source} href={v.url} target="_blank" rel="noopener noreferrer" className="text-sky-800 underline underline-offset-2 break-words">{i+1}. {v.publisher}</a>)}</div></section>
}

export const isPriorityAtlasRecord = (fish: Pick<Fish,'id'>) => priorityAquaticCareIds.includes(fish.id);
export const isPriorityAtlasReferenceOnly = (fish: Fish) => isPriorityAtlasRecord(fish) && (!getPriorityAquaticCareProfile(fish) || !isCompatibilityCalculatorSelectableSpecies(fish));
const scopeLabel:Record<PriorityAquaticScope,readonly [string,string]>={
 species_reference:['物种来源参考','Species reference'],group_reference:['原种／类群参考','Parent/group reference'],general_reference:['系统通用参考','System reference'],research_context:['培养研究参考','Culture research context'],wild_context:['生态／来源记录','Natural-history context']
};
export function PriorityAquaticCareFields({fish,isEn,reviewedValues={}}:{fish:Fish;isEn:boolean;reviewedValues?:Partial<Record<PriorityAquaticField,string>>}){
 const extended=getExtendedAtlasCareProfile(fish);
 if(extended)return <ExtendedAtlasFields profile={extended} isEn={isEn}/>;
 if(extendedIdSet.has(fish.id))return <p data-atlas-priority-identity-mismatch={fish.id} className="rounded-xl border border-slate-200 bg-white p-3 text-sm leading-relaxed text-slate-700">{isEn?'Catalog identity needs confirmation. References withheld.':'目录学名或分类不一致，身份待核，暂不显示参考资料。'}</p>;
 const profile=getPriorityAquaticCareProfile(fish);if(!profile)return isPriorityAtlasRecord(fish)?<p data-atlas-priority-identity-mismatch={fish.id} className="rounded-xl border border-slate-200 bg-white p-3 text-sm leading-relaxed text-slate-700">{isEn?'Catalog identity needs confirmation. Care values are withheld until the scientific name and category match the source record.':'目录学名或分类与参考档案不一致，身份待核；暂不显示未经匹配的养护数值。'}</p>:null;
 const index=isEn?1:0;
 const preserveReviewed=['marineFish','freshwaterShrimp','freshwaterSnail','marineCrustacean'].includes(profile.kind);
 const displayed=profile.fields.map(field=>({...field,reviewed:preserveReviewed&&['temperature','ph','gh','tank_size','adult_size'].includes(field.key)?reviewedValues[field.key]:undefined}));
 const used=[...new Set(displayed.flatMap(field=>field.reference&&!field.reviewed?[field.reference.source]:[]))];
 const pending=displayed.filter(x=>!x.reviewed&&!x.reference);
 return <section data-atlas-priority-aquatic-care={fish.id} data-priority-aquatic-kind={profile.kind} data-priority-aquatic-compatibility-eligible="false" className="space-y-2.5">
  <div className="text-sm leading-relaxed text-slate-700">{isEn?'Care fields are adapted to this animal. Attributed references do not approve stocking or compatibility.':'按生物类别展示适用养护字段。来源参考不代表已批准的入缸或混养条件。'}</div>
  <div className="grid min-w-0 grid-cols-1 sm:grid-cols-2 gap-2.5">
   {displayed.filter(x=>x.reviewed||x.reference).map(field=><article key={field.key} data-priority-aquatic-field={field.key} data-priority-aquatic-status={field.reviewed?'reviewed':'source_reference'} data-priority-aquatic-scope={field.reviewed?'reviewed':field.reference?.scope} className="min-w-0 rounded-[14px] border border-slate-200/90 bg-white p-3 shadow-2xs">
    <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-slate-700"><span className="font-bold">{profile.kind==='landCrab'&&field.key==='temperature'?(isEn?'Air / enclosure temperature':'空气／环境温度'):field.label[index]}</span>{field.reviewed?<span>{isEn?'Reviewed':'已核验'}</span>:<a data-priority-aquatic-field-source={field.reference!.source} href={priorityAquaticSources[field.reference!.source][1]} target="_blank" rel="noopener noreferrer" className="text-sky-800 underline underline-offset-2 break-words">{scopeLabel[field.reference!.scope][index]+' · '+(used.indexOf(field.reference!.source)+1)}</a>}</div>
    <p className="mt-1.5 break-words text-sm leading-relaxed text-slate-900">{field.reviewed??(isEn?field.reference!.en:field.reference!.zh)}</p>   </article>)}
  </div>
  {pending.length>0&&<details data-priority-aquatic-pending-count={pending.length} className="rounded-xl border border-slate-200 bg-white p-3"><summary className="cursor-pointer text-sm leading-relaxed text-slate-700">{isEn?'Fields still needing sources':'仍需补充来源的字段'} · {pending.length}</summary><p className="mt-2 text-sm leading-relaxed text-slate-700">{pending.map(x=>x.label[index]).join(isEn?', ':'、')}</p></details>}
  <div className="flex min-w-0 flex-wrap gap-x-3 gap-y-2 text-xs leading-relaxed">{used.map((key,i)=><a key={key} data-priority-aquatic-source={key} href={priorityAquaticSources[key][1]} target="_blank" rel="noopener noreferrer" className="text-sky-800 underline underline-offset-2 break-words">{i+1}. {priorityAquaticSources[key][0]}</a>)}</div> </section>
}
