import type { Aquarium } from '../../types';
import type { CareTimelineRecord } from '../repository/aquaguide.repository';
import type { PersonalizedCareSuggestion } from './personalized-care-preview.service';

export const PERSONALIZED_FEEDBACK_SOURCE = 'personalized_care_feedback';
type FeedbackValue = { outcome: 'observed_normal' | 'needs_review' } | { outcome: 'measured'; temperatureC: number };
export type CareFeedback = { event: CareTimelineRecord; value: FeedbackValue };
type FeedbackInput = { aquarium: Aquarium; task: PersonalizedCareSuggestion; speciesId?: string; value: FeedbackValue; now: Date; sourceId: string };
const stockSignature = (a: Aquarium) => JSON.stringify(a.fishes.map(r => [
  r.id,r.fishId,r.quantity,r.entryDate,(r.batches||[]).map(b=>[b.id,b.quantity,b.entryDate,b.lifeStage,b.reproductiveState]).sort((x,y)=>String(x[0]).localeCompare(String(y[0])))
]).sort((x,y)=>String(x[0]).localeCompare(String(y[0]))));
const supported = (task: PersonalizedCareSuggestion,speciesId?:string) =>
  task.kind==='measure_temperature' ? !speciesId : ['feeding_access','diet_reference','new_stock_observe'].includes(task.kind) && !!speciesId && task.subjects.some(s=>s.speciesId===speciesId);
const validate = (task: PersonalizedCareSuggestion, value: FeedbackValue):boolean =>
  task.kind==='measure_temperature'
    ? value.outcome==='measured' && typeof value.temperatureC==='number' && Number.isFinite(value.temperatureC) && value.temperatureC>=0 && value.temperatureC<=60
    : value.outcome==='observed_normal'||value.outcome==='needs_review';
export const makePersonalizedCareFeedback = ({aquarium,task,speciesId,value,now,sourceId}:FeedbackInput):Omit<CareTimelineRecord,'id'> => {
  if(task.aquariumId!==aquarium.id||!supported(task,speciesId)||!validate(task,value)||!sourceId||!Number.isFinite(now.getTime())) throw new Error('Invalid care feedback');
  const title=value.outcome==='measured'?'记录实测水温':task.kind==='new_stock_observe'?'记录入缸批次观察':'记录物种摄食观察';
  const label=value.outcome==='measured'?`${value.temperatureC}°C（实测）`:value.outcome==='observed_normal'?'本次观察未见对应异常':'本次观察有异常，需要复查';
  return {aquariumId:aquarium.id,eventType:'observation',title,label,payload:{version:1,taskId:task.id,taskKind:task.kind,speciesId:speciesId??null,stockSignature:stockSignature(aquarium),...value},occurredAt:now.toISOString(),sourceType:PERSONALIZED_FEEDBACK_SOURCE,sourceId,isInferred:false};
};
export const findPersonalizedCareFeedback = ({aquarium,task,speciesId,events,now}: {aquarium:Aquarium;task:PersonalizedCareSuggestion;speciesId?:string;events:CareTimelineRecord[];now:Date}):CareFeedback|undefined => {
  if(task.aquariumId!==aquarium.id||!supported(task,speciesId))return;
  const signature=stockSignature(aquarium),ms=now.getTime();
  const maxAge=task.kind==='new_stock_observe'?7*86400000:86400000;
  const eligible=events.filter(e=>{
    const p=e.payload,at=Date.parse(e.occurredAt);
    return e.aquariumId===aquarium.id&&!e.isInferred&&e.eventType==='observation'&&e.sourceType===PERSONALIZED_FEEDBACK_SOURCE&&!!e.sourceId
      &&p.version===1&&p.taskId===task.id&&p.taskKind===task.kind&&p.speciesId===(speciesId??null)&&p.stockSignature===signature
      &&Number.isFinite(at)&&at<=ms&&ms-at<=maxAge&&validate(task,p as unknown as FeedbackValue);
  }).sort((a,b)=>Date.parse(b.occurredAt)-Date.parse(a.occurredAt)||b.id.localeCompare(a.id));
  const e=eligible[0];if(!e)return;
  const v=e.payload as unknown as FeedbackValue;
  return {event:e,value:v.outcome==='measured'?{outcome:'measured',temperatureC:v.temperatureC}:{outcome:v.outcome}};
};
