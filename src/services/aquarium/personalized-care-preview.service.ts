/**
 * A3 local preview: project existing aquarium records into read-only care suggestions.
 * Not an approval/permission layer. No model, no data writes or schedule generation.
 * Only existing reviewed knowledge is referenced. Held A2 operations are excluded.
 */
import type { Aquarium, Fish } from '../../types';
import type { DiagnosisRecord } from '../../modules/diagnosis/diagnosis.types';
import type { AquaGuideRepository, CareTimelineRecord } from '../repository/aquaguide.repository';
import type { CompatibilityEvidenceProvider } from '../compatibility/compatibility.service';
import { getCatalogIdentityBoundary } from '../../data/catalogIdentityBoundaries';
import { getPublicApprovedCatalogFieldReviews } from '../../data/catalogReviewedPublicProjection';
import { getReviewedSpeciesKnowledgeForFish } from '../../modules/knowledge/speciesKnowledge';
import { resolveSpeciesFeedingPresentation } from '../../modules/knowledge/speciesFeedingPresentation';
import { getKnowledgeSource } from '../../modules/knowledge/knowledgeSources';
import { evaluateTankState, type TankObservation } from '../../../packages/domain-rules/src/tank-state';
import { deriveCurrentTankState } from './tank-state-evidence.service';
import { normalizeSpeciesBatches } from './species-batches.service';
import { projectCareEventsToDailyRecords } from './daily-care-state.service';
import { normalizeObservationNote, observationOptions } from './observation-presentation.service';

const PILOT = new Set('0436 0437 0011 0438 0431 0432 0435 0434 0439 0010 0443 0014 0013 0258 0446 0063 0001 0002 0455 0076'.split(' ').map(x=>'sp_'+x));
const DAY = 86400000;
// Preview observation window, not a biological adaptation deadline.
const RECENT_RECORD_DAYS = 7;
const validTime = (s: string, now: number) => Number.isFinite(Date.parse(s)) && Date.parse(s) <= now;
const recent = (s: string, now: number) => validTime(s, now) && now-Date.parse(s) <= RECENT_RECORD_DAYS*DAY;
const unique = (xs: string[]) => [...new Set(xs)].sort();
const reviewed = (ids: readonly string[]) => ids.length > 0 && ids.every(id=>getKnowledgeSource(id)?.reviewStatus==='reviewed');
const key = (...xs: string[]) => JSON.stringify(xs);
type Subject = {speciesId:string; name:string; quantity:number; recordId?:string; batchId?:string};
export type PersonalizedCareSuggestion = {
  id: string; aquariumId: string;
  kind: 'feeding_access'|'diet_reference'|'group_review'|'fry_reference'|'new_stock_observe'|'measure_temperature'|'state_check'|'observation_followup'|'knowledge_pending';
  priority: 'urgent'|'adjust'|'observe'|'reference';
  subjects: Subject[];
  action: string;
  sourceIds: string[];
  basis: 'reviewed_reference'|'existing_state'|'user_record'|'missing_information';
  sourceRecordIds: string[];
  // A reference or observation request is never a new scientific/stocking approval.
  approval: 'preview_only';
};
export type PersonalizedCareInput = {
  aquarium: Aquarium;
  speciesCatalog: Fish[];
  diagnosisRecords: DiagnosisRecord[];
  careEvents: CareTimelineRecord[];
  evidenceProvider?: CompatibilityEvidenceProvider;
  now: Date;
};
export const derivePersonalizedCarePreview = ({aquarium,speciesCatalog,diagnosisRecords,careEvents,evidenceProvider,now}:PersonalizedCareInput) => {
  const ms = now.getTime();
  if (!Number.isFinite(ms)) throw new Error('invalid preview time');
  const events = careEvents.filter(e=>e.aquariumId===aquarium.id && !e.isInferred && validTime(e.occurredAt,ms));
  const diagnosis = diagnosisRecords.filter(r=>r.aquariumId===aquarium.id && validTime(r.createdAt,ms));
  // Reuse the single canonical compatibility/observation chain for all stocked species,
  // not just the pilot species. Do not mutate its verdict or stocking eligibility.
  const canonical = deriveCurrentTankState({aquarium,speciesCatalog,diagnosisRecords:diagnosis,evidenceProvider,now});
  const eventObservations: TankObservation[] = [];
  const urgentEventIds: string[] = [];
  const followupIds: string[] = [];
  const observationValues = new Set<string>(observationOptions.map(x=>x.value));
  for(const e of events){
    if(e.eventType!=='observation'||e.sourceType!=='observation_record'||!recent(e.occurredAt,ms)) continue;
    // Only canonical option values, never arbitrary free text, a negative phrase,
    // or a livestock snapshot as evidence about a particular animal.
    // Existing UI persists cohabitation options inside a canonical envelope.
    // Require matching structured context and exact option tokens; never parse
    // a free-text diagnosis, infer an affected species, or trust snapshot counts.
    const envelope = e.payload.observationContext==='existing_cohabitation' && e.payload.outcome==='abnormal_observed' && e.payload.changesCompatibility===false
      ? e.label?.match(/^(?:已混养观察|混养异常记录)（[^\r\n]*?）：([^\r\n（]+)(?:（用户观察，非科学判定）)?$/)
      : null;
    const parts=(normalizeObservationNote(envelope?.[1]??e.label)||'').split('、');
    const exactOptions=parts.length>0 && parts.every(x=>observationValues.has(x));
    if(exactOptions && parts.includes('呼吸明显急促')){
      eventObservations.push({code:'respiratory_distress',observedAt:e.occurredAt,evidence:'用户记录呼吸明显急促'});
      urgentEventIds.push(e.id);
    } else if((exactOptions && parts.some(x=>x!=='没有明显异常')) || e.payload.outcome==='abnormal_observed' || normalizeObservationNote(e.label)==='发现异常'){
      followupIds.push(e.id);
    }
  }
  const allObservations = [...new Map([...canonical.observations,...eventObservations].map(o=>[key(o.code,o.observedAt),o])).values()];
  const state = eventObservations.length ? evaluateTankState({now:now.toISOString(),priors:canonical.priors,hardConstraints:canonical.hardConstraints,observations:allObservations,cohabitationDays:canonical.cohabitationDays}) : canonical.result;
  const tasks: PersonalizedCareSuggestion[]=[];
  const add = (kind: PersonalizedCareSuggestion['kind'], priority: PersonalizedCareSuggestion['priority'], subjects: Subject[], action: string, basis: PersonalizedCareSuggestion['basis'], sourceIds:string[]=[],sourceRecordIds:string[]=[])=>{
    const sorted = [...subjects].sort((a,b)=>key(a.speciesId,a.recordId||'',a.batchId||'').localeCompare(key(b.speciesId,b.recordId||'',b.batchId||'')));
    const id=key(aquarium.id,kind,...sorted.map(s=>key(s.speciesId,s.recordId||'',s.batchId||'')));
    if(!tasks.some(t=>t.id===id)) tasks.push({id,aquariumId:aquarium.id,kind,priority,subjects:sorted,action,basis,sourceIds:unique(sourceIds),sourceRecordIds:unique(sourceRecordIds),approval:'preview_only'});
  };
  const daily = projectCareEventsToDailyRecords(events);
  const latest = (records: typeof daily.feedingRecords)=>records.map(r=>r.createdAt).sort((a,b)=>Date.parse(b)-Date.parse(a))[0]??null;
  // A feeding record proves only that a feeding was recorded, not adequate intake.
  const lastFeedingAt=latest(daily.feedingRecords),lastObservationAt=latest(daily.observationRecords);
  // A malformed explicit batch list is not a legacy record. Do not let
  // normalization invent a replacement batch or a quantity from it.
  const records=aquarium.fishes.filter(r=>{
    if(!Number.isInteger(r.quantity)||r.quantity<=0||!validTime(r.entryDate,ms)) return false;
    if(!r.batches?.length) return true;
    const ids=new Set(r.batches.map(b=>b.id));
    return ids.size===r.batches.length && r.batches.every(b=>!!b.id&&Number.isInteger(b.quantity)&&b.quantity>0&&validTime(b.entryDate,ms))
      && r.batches.reduce((sum,b)=>sum+b.quantity,0)===r.quantity;
  });
  const invalidStockCount=aquarium.fishes.length-records.length;
  const speciesById=new Map(speciesCatalog.map(f=>[f.id,f]));
  const subjectsById=new Map<string,Subject>();
  for(const r of records){
    const f=speciesById.get(r.fishId);
    if(!f||!PILOT.has(f.id)) continue;
    const s=subjectsById.get(f.id);
    subjectsById.set(f.id,{speciesId:f.id,name:f.name,quantity:(s?.quantity??0)+r.quantity});
  }
  const known=(id:string)=>!getCatalogIdentityBoundary(id);
  const food=(id:string)=>{
    const f=speciesById.get(id);
    const v=f&&known(id)?resolveSpeciesFeedingPresentation(f):null;
    return v&&reviewed(v.sourceIds)?v:null;
  };
  const validField=(id:string,field:string)=>known(id)?getPublicApprovedCatalogFieldReviews(id).find(x=>x.field===field&&x.resolution==='supported'&&reviewed(x.citationIds)):undefined;
  const finish=()=>{
    const rank={urgent:0,adjust:1,observe:2,reference:3};
    tasks.sort((a,b)=>rank[a.priority]-rank[b.priority]||a.id.localeCompare(b.id));
    return {aquariumId:aquarium.id,mode:'preview_only' as const,state,compatibilityDecision:canonical.compatibilityDecision,lastFeedingAt,lastObservationAt,tasks};
  };
  if(state.state==='urgent'||state.state==='intervene'){
    // Do not invent affected species or delay urgent action behind routine tasks.
    add('state_check',state.state==='urgent'?'urgent':'adjust',[],state.state==='urgent'?'优先检查当前异常、水质及设备，必要时寻求专业帮助。':'根据原状态判断检查实际异常及相关条件，记录后续变化。','existing_state',[],[...diagnosis.filter(r=>recent(r.createdAt,ms)).map(r=>r.diagnosisId),...urgentEventIds]);
    return finish();
  }
  if(state.state==='watch'||state.state==='unknown'){
    add('state_check','observe',[],state.summary,'existing_state',[],diagnosis.filter(r=>recent(r.createdAt,ms)).map(r=>r.diagnosisId));
  }
  if(followupIds.length) add('observation_followup','observe',[],'补充本次异常的实际表现及受影响个体；暂不推断原因。','user_record',[],followupIds);
  if(invalidStockCount>0) add('knowledge_pending','observe',[],'核对异常的入缸日期、数量或批次记录；暂不生成对应物种的确定性养护建议。','missing_information');
  const bottomSubjects: Subject[]=[];const bottomSources:string[]=[];
  for(const s of subjectsById.values()){
    if(!known(s.speciesId)){
      add('knowledge_pending','reference',[s],'物种身份或品系待确认，暂不提供专属确定性养护。','missing_information');
      continue;
    }
    const f=food(s.speciesId);
    if(f?.recommendedFoods){
      if(['sp_0443','sp_0014'].includes(s.speciesId) && f.recommendedFoods.includes('沉底')){
        bottomSubjects.push(s);bottomSources.push(...f.sourceIds);
      }else if(['sp_0013','sp_0437'].includes(s.speciesId)){
        add('diet_reference','reference',[s],s.speciesId==='sp_0013'?'检查适宜藻膜和补充食物是否可获得，不默认食物充足。':'喂食时关注已审核的植物性食物需求。','reviewed_reference',f.sourceIds);
      }
    }
    const group=validField(s.speciesId,'social_behavior');
    const v=group?.proposedValue as {minimumGroupSize?:number}|undefined;
    if(group&&v&&Number.isInteger(v.minimumGroupSize)&&v.minimumGroupSize!>0&&s.quantity<v.minimumGroupSize!){
      add('group_review','observe',[s],'当前数量低于已有群养参考；结合空间、负荷和实际表现评估，不直接增加生物。','reviewed_reference',[...group.citationIds]);
    }
  }
  if(bottomSubjects.length) add('feeding_access','observe',bottomSubjects,'下次喂食时检查适宜沉底食物能否到达对应活动区域；已记录喂食不等于这些鱼已经吃到。','reviewed_reference',bottomSources);
  for(const r of records){
    const f=speciesById.get(r.fishId);
    if(!f||!known(f.id)) continue;
    for(const b of normalizeSpeciesBatches(r)){
      if(!Number.isInteger(b.quantity)||b.quantity<=0||!validTime(b.entryDate,ms)) continue;
      const s={speciesId:f.id,name:f.name,quantity:b.quantity,recordId:r.id,batchId:b.id};
      // Scheme B: only emit new-fish observation when user explicitly opted in (acclimationWatch === true)
      if(r.acclimationWatch === true){
        const entry=events.find(e=>e.eventType==='species_added'&&e.sourceType==='livestock_batch'&&e.sourceId===b.id&&e.payload.speciesId===f.id&&recent(e.occurredAt,ms));
        add('new_stock_observe','observe',[s],'记录本批生物的活动、呼吸和摄食表现；入缸日期本身不证明已适应。','user_record',[],entry ? [entry.id] : []);
      }
      if(!PILOT.has(f.id)||b.lifeStage!=='fry'||!validTime(b.stateUpdatedAt,ms)) continue;
      const repro=getReviewedSpeciesKnowledgeForFish(f)?.reproduction;
      if(repro?.evidence.confidence!=='verified'||repro.evidence.reviewStatus!=='reviewed'||!reviewed(repro.evidence.sourceIds)||!repro.fryCare?.length) continue;
      // Do not promote held filter-intake operations, unconfirmed pregnancy,
      // or disputed new instructions from A2.
      const action:Record<string,string>={
        sp_0436:'检查幼鱼躲避环境。',sp_0431:'根据开口和发育阶段检查适口食物。',sp_0435:'根据开口和发育阶段检查适口食物。',sp_0434:'根据开口和发育阶段检查适口食物。',sp_0001:'检查幼虾适宜的取食表面与生物膜；不能据此认定食物充足。'
      };
      if(action[f.id]) add('fry_reference','reference',[s],action[f.id],'reviewed_reference',repro.evidence.sourceIds);
    }
  }
  if(records.some(r=>r.fishId!=='sp_0076'&&speciesById.has(r.fishId)&&known(r.fishId))){
    // Aquarium currently exposes a target, not a timestamped actual measurement.
    add('measure_temperature','observe',[],'记录实际水温；设定温度不能代替测量值。','missing_information');
  }
  // Deduplicate state_check when new_stock_observe is already active
  if(tasks.some(t=>t.kind==='new_stock_observe')){
    const idx=tasks.findIndex(t=>t.kind==='state_check'&&t.priority==='observe');
    if(idx!==-1) tasks.splice(idx,1);
  }
  return finish();
};
export type PersonalizedCareRepository = Pick<AquaGuideRepository,'getAquariums'|'getDiagnosisRecords'|'getCareEvents'>;
export const loadPersonalizedCarePreview = async (input:{repository:PersonalizedCareRepository;aquariumId:string;speciesCatalog:Fish[];now:Date;evidenceProvider?:CompatibilityEvidenceProvider})=>{
  const {repository,aquariumId,speciesCatalog,now,evidenceProvider}=input;
  const aquarium=(await repository.getAquariums()).find(a=>a.id===aquariumId);
  if(!aquarium) throw new Error('未找到指定鱼缸');
  const [diagnosisRecords,careEvents]=await Promise.all([repository.getDiagnosisRecords(aquariumId,100),repository.getCareEvents(aquariumId)]);
  return derivePersonalizedCarePreview({aquarium,speciesCatalog,diagnosisRecords,careEvents,now,evidenceProvider});
};
