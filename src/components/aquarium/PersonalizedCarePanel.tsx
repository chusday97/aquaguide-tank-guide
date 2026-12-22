import {useRef,useState} from 'react';
import type {Aquarium} from '../../types';
import type {CareTimelineRecord} from '../../services/repository/aquaguide.repository';
import type {PersonalizedCareSuggestion} from '../../services/aquarium/personalized-care-preview.service';
import {findPersonalizedCareFeedback,makePersonalizedCareFeedback,PERSONALIZED_FEEDBACK_SOURCE} from '../../services/aquarium/personalized-care-feedback.service';

type Props={aquarium:Aquarium;tasks:PersonalizedCareSuggestion[];events:CareTimelineRecord[];isEn:boolean;speciesId?:string;onSave:(event:Omit<CareTimelineRecord,'id'>)=>Promise<CareTimelineRecord>;onUndo:(aquariumId:string,sourceType:string,sourceId:string)=>Promise<void>;onCheck:()=>void};
const titles:Record<PersonalizedCareSuggestion['kind'],[string,string]>={feeding_access:['检查摄食','Check food access'],diet_reference:['关注食物需求','Review food needs'],group_review:['检查群养条件','Review group conditions'],fry_reference:['幼体养护参考','Young livestock care'],new_stock_observe:['新入缸观察','Observe new residents'],measure_temperature:['记录实际水温','Record actual water temperature'],state_check:['当前状态检查','Check current condition'],observation_followup:['补充异常观察','Follow up observation'],knowledge_pending:['资料待确认','Information pending']};
const enActions:Record<PersonalizedCareSuggestion['kind'],string>={feeding_access:'Check whether suitable sinking food reaches each species. Logging a feeding does not confirm intake.',diet_reference:'Check the reviewed food requirements and whether suitable food is available.',group_review:'Review space, stocking load and observed behavior before changing numbers. This is not permission to add livestock.',fry_reference:'Check food or shelter appropriate to the confirmed young life stage.',new_stock_observe:'Observe activity, breathing and feeding in this batch. Time alone does not prove adaptation.',measure_temperature:'Measure the water; the target setting is not an actual measurement.',state_check:'Review actual signs and tank conditions. Seek professional help for severe signs.',observation_followup:'Clarify the actual signs and affected residents without inferring a cause.',knowledge_pending:'Verify the missing or inconsistent information before relying on species-specific advice.'};
export function PersonalizedCarePanel({aquarium,tasks,events,isEn,speciesId,onSave,onUndo,onCheck}:Props){
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[temperature,setTemperature]=useState('');
  const lock=useRef(false);
  const visible=tasks.filter(t=>speciesId?t.subjects.some(s=>s.speciesId===speciesId):true);
  const text=(zh:string,en:string)=>isEn?en:zh;
  const execute=async(fn:()=>Promise<unknown>)=>{if(lock.current)return;lock.current=true;setBusy(true);setError('');try{await fn();}catch{setError(text('没有保存成功，请重试。','Could not save. Please retry.'));}finally{lock.current=false;setBusy(false);}};
  const save=(t:PersonalizedCareSuggestion,id:string|undefined,value:Parameters<typeof makePersonalizedCareFeedback>[0]['value'])=>void execute(()=>onSave(makePersonalizedCareFeedback({aquarium,task:t,speciesId:id,value,now:new Date(),sourceId:crypto.randomUUID()})));
  if(!visible.length)return null;
  return <section data-testid={speciesId?'species-personalized-care':'tank-personalized-care'} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 text-left">
    <h3 className="text-sm font-bold text-slate-900">{text('当前养护重点','Current care priorities')}</h3>
    <p className="mt-1 text-xs leading-relaxed text-slate-500">{text('依据当前鱼缸记录和已审核资料；观察结果不等于健康或混养证明。','Based on current records and reviewed references; observations do not certify health or compatibility.')}</p>
    <div className="mt-3 divide-y divide-slate-100">
    {visible.map(t=><div key={t.id} data-care-kind={t.kind} className="py-3 first:pt-0 last:pb-0 min-w-0">
      <h4 className={'text-sm font-semibold '+(t.priority==='urgent'?'text-rose-700':'text-slate-800')}>{titles[t.kind][isEn?1:0]}</h4>
      <p className="mt-1 text-xs leading-relaxed text-slate-600">{isEn?enActions[t.kind]:t.action}</p>
      {t.subjects.length>0&&<p className="mt-1 text-xs text-slate-500 break-words">{t.subjects.filter(s=>!speciesId||s.speciesId===speciesId).map(s=>s.name+' × '+s.quantity).join('、')}</p>}
      {t.kind==='measure_temperature'&&(()=>{
        const feedback=findPersonalizedCareFeedback({aquarium,task:t,events,now:new Date()});
        return feedback?.value.outcome==='measured'?<div className="mt-2 flex flex-wrap items-center gap-2 text-xs"><span data-testid="care-temperature-recorded" className="font-semibold text-slate-700">{feedback.value.temperatureC}°C · {text('已记录实测值（不代表适宜）','Measured (not a suitability verdict)')}</span><button type="button" disabled={busy} className="min-h-10 px-2 underline text-slate-600" onClick={()=>void execute(()=>onUndo(aquarium.id,PERSONALIZED_FEEDBACK_SOURCE,feedback.event.sourceId!))}>{text('撤回记录','Undo record')}</button></div>:<div className="mt-2 flex flex-wrap items-center gap-2"><input aria-label={text('实际水温（摄氏度）','Actual water temperature (°C)')} type="number" inputMode="decimal" min="0" max="60" step="0.1" value={temperature} onChange={e=>setTemperature(e.target.value)} className="min-h-10 w-28 rounded-lg border border-slate-300 px-2 text-sm"/><span className="text-xs">°C</span><button type="button" disabled={busy||temperature.trim()===''||!Number.isFinite(Number(temperature))||Number(temperature)<0||Number(temperature)>60} className="min-h-10 rounded-lg bg-[#1E3F4B] px-3 text-xs font-semibold text-white disabled:opacity-50" onClick={()=>save(t,undefined,{outcome:'measured',temperatureC:Number(temperature)})}>{text('保存实测','Save measurement')}</button></div>;
      })()}
      {['feeding_access','diet_reference','new_stock_observe'].includes(t.kind)&&t.subjects.filter(s=>!speciesId||s.speciesId===speciesId).map(s=>{
        const feedback=findPersonalizedCareFeedback({aquarium,task:t,speciesId:s.speciesId,events,now:new Date()});
        return <div key={s.speciesId+':'+(s.batchId||'')} className="mt-2 rounded-lg bg-slate-50 p-2 text-xs" data-feedback-species={s.speciesId}>
          <p className="font-semibold text-slate-700">{s.name}{s.batchId?' · '+text('本批次','This batch'):''}</p>
          {feedback?<div className="flex flex-wrap items-center gap-2"><span data-testid="care-feedback-status" className={feedback.value.outcome==='needs_review'?'text-amber-800':'text-slate-600'}>{feedback.value.outcome==='needs_review'?text('已记录异常 · 需要复查','Concern recorded · follow up'):text('本次观察已记录','Observation recorded')}</span>{feedback.value.outcome==='needs_review'&&<button type="button" onClick={onCheck} className="min-h-10 px-2 underline">{text('继续检查','Continue check')}</button>}<button type="button" disabled={busy} onClick={()=>void execute(()=>onUndo(aquarium.id,PERSONALIZED_FEEDBACK_SOURCE,feedback.event.sourceId!))} className="min-h-10 px-2 underline text-slate-600">{text('撤回记录','Undo record')}</button></div>:<div className="flex flex-wrap gap-2 mt-1"><button type="button" disabled={busy} onClick={()=>save(t,s.speciesId,{outcome:'observed_normal'})} className="min-h-10 rounded-lg border border-slate-300 bg-white px-2 text-slate-700">{t.kind==='new_stock_observe'?text('本次未见异常','No concern observed'):text('观察到正常摄食','Observed normal feeding')}</button><button type="button" disabled={busy} onClick={()=>save(t,s.speciesId,{outcome:'needs_review'})} className="min-h-10 rounded-lg border border-amber-300 bg-white px-2 text-amber-800">{text('观察到异常','Observed concern')}</button></div>}
        </div>;
      })}
      {['state_check','observation_followup'].includes(t.kind)&&<button type="button" onClick={onCheck} className="mt-2 min-h-10 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-700">{text('记录实际表现','Record observations')}</button>}
    </div>)}
    </div>
    {error&&<p role="alert" className="mt-2 text-xs text-rose-700">{error}</p>}
  </section>;
}
