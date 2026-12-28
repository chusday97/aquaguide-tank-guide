/**
 * A2 offline care-candidate contract / exploratory probe. NOT runtime authority.
 * No new data approvals, no UI, no model, no DB. Reuses existing source registry,
 * reviewed feeding/field projections, species batches, and Tank State.
 * Operation recommendations not yet admitted by the original reviewer remain held.
 */
import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getCatalogIdentityBoundary } from '../src/data/catalogIdentityBoundaries';
import { getPublicApprovedCatalogFieldReviews } from '../src/data/catalogReviewedPublicProjection';
import { resolveSpeciesFeedingPresentation } from '../src/modules/knowledge/speciesFeedingPresentation';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { normalizeSpeciesBatches } from '../src/services/aquarium/species-batches.service';
import { evaluateTankState, type TankObservationCode } from '../packages/domain-rules/src/tank-state';
import type { AquariumFish } from '../src/types';

const ids = '0436 0437 0011 0438 0431 0432 0435 0434 0439 0010 0443 0014 0013 0258 0446 0063 0001 0002 0455 0076'.split(' ').map(x => 'sp_'+x);
const fish = (id: string) => fishData.find(f => f.id === id)!;
const known = (id: string) => ids.includes(id) && !!fish(id) && !getCatalogIdentityBoundary(id);
const reviewedSources = (xs: readonly string[]) => xs.length > 0 && xs.every(id => getKnowledgeSource(id)?.reviewStatus === 'reviewed');
const reviewedFeeding = (id: string) => {
  if (!known(id)) return null;
  const v = resolveSpeciesFeedingPresentation(fish(id));
  return v && reviewedSources(v.sourceIds) ? v : null;
};
const field = (id: string, key: string) => known(id) ? getPublicApprovedCatalogFieldReviews(id).find(x => x.field === key && x.resolution === 'supported') : undefined;
const knowledge = (id: string) => known(id) ? getReviewedSpeciesKnowledgeForFish(fish(id)) : undefined;
const verified = (v: { evidence: { confidence: string; reviewStatus: string; sourceIds: string[] } } | undefined) =>
  !!v && v.evidence.confidence === 'verified' && v.evidence.reviewStatus === 'reviewed' && reviewedSources(v.evidence.sourceIds);
type Candidate = { id: string; origins: string[]; subject: string; trigger: string; allowed: string; forbidden: string; gate: 'probe'|'hold' };
const row = (id: string, origins: string[], subject: string, trigger: string, allowed: string, forbidden: string, gate: Candidate['gate']): Candidate => ({id,origins,subject,trigger,allowed,forbidden,gate});
const candidates = [
  row('feeding-distribution',['K01','K02','G01'],'stocked species','feeding / food availability unknown','inspect species-specific food access','no ration or malnutrition inference','probe'),
  row('algae-food',['K03'],'sp_0013','food availability unknown','inspect suitable food source','do not assume biofilm sufficiency','probe'),
  row('plant-food',['K04'],'sp_0437','feeding','species-specific diet reference','no exact ration','probe'),
  row('fry-cover',['K05'],'sp_0436/sp_0437 separately','confirmed fry','check cover if supported','no automatic breeder box','probe'),
  row('fry-food',['K06'],'sp_0431/sp_0435/sp_0434 separately','confirmed fry','stage-specific food reference','no fixed feeding frequency','probe'),
  row('intake-protection',['K07','G07'],'confirmed fry/shrimp + filter','confirmed intake exposure','check protection','no unsafe equipment change; new source review pending','hold'),
  row('shrimp-biofilm',['K08'],'sp_0001','confirmed young shrimp','check suitable feeding surfaces','no food sufficiency inference','probe'),
  row('chasing-observe',['K09','G15'],'affected fish / actual observation or species prior','potential or observed chasing','observe; actual state via Tank State','no assumed attack or pair approval','probe'),
  row('group-recheck',['K10'],'stocked species','quantity changed','recheck approved group condition','no automatic addition','probe'),
  row('temperature-match',['K11'],'stocked species','new actual measurement','compare approved temperature with source scope','no target=measurement or disputed range','probe'),
  row('growth-predation',['K12'],'sp_0446','stock/growth change','recheck approved space/predation fields','no claimed attack or automatic move','probe'),
  row('leftovers',['G02'],'tank','reported leftover food','review feeding / cleanup candidate','no fixed ration; operation source review pending','hold'),
  row('feeding-competition',['G03'],'affected species','reported feeding exclusion','inspect and adjust candidate; use existing state','no inferred starvation','probe'),
  row('appetite-check',['G04'],'affected species','reported appetite drop','use existing state to prioritize review','no diagnosis or medicine','probe'),
  row('filter-running',['G05'],'equipment','confirmed installed filter or flow issue','inspect equipment status','no universal replacement cycle; source review pending','hold'),
  row('media-cleaning',['G06'],'identified media','planned maintenance','type-specific maintenance candidate','no blanket cleaning/replacement; source review pending','hold'),
  row('measure-temperature',['G08'],'tank','heater installed / actual temperature missing','request actual measurement','no assumed target equals actual','probe'),
  row('new-stock-observe',['G09'],'stocking batch','explicit stocking event','observe new arrival candidate','no assumed adaptation success','probe'),
  row('new-stock-water',['G10'],'tank','explicit stocking event','water recheck candidate','no preset treatment; source review pending','hold'),
  row('adaptation-reassess',['G11'],'stocking batch','new observation','use actual state, not elapsed days','no automatic adaptation certification','probe'),
  row('respiration',['G12'],'affected tank','reported respiratory distress','existing urgent state','no disease or dose','probe'),
  row('injury',['G13'],'affected tank','reported injury','existing state adjustment / urgent if severe','no diagnosis or dose','probe'),
  row('hiding',['G14'],'affected tank','reported hiding pressure','existing state observation','no diagnosis','probe'),
  row('deaths',['G16'],'affected tank','reported multiple deaths','existing urgent state','no routine-first or diagnosis','probe'),
] as const;
const disputedTemperature = new Set(['sp_0443','sp_0014','sp_0431','sp_0435','sp_0434']);
const temperatureProbe = (id: string, input: {target?: number; actual?: number; current: boolean}) => {
  if (!input.current || typeof input.actual !== 'number' || !Number.isFinite(input.actual)) return 'measurement_unknown';
  if (disputedTemperature.has(id)) return 'source_disputed';
  const v = field(id,'temperature')?.proposedValue as {min?: number;max?: number} | undefined;
  if (!v || !Number.isFinite(v.min) || !Number.isFinite(v.max) || v.min! > v.max!) return 'authority_missing';
  return input.actual < v.min! || input.actual > v.max! ? 'review_outside_reference' : 'within_reference_not_health';
};
const groupProbe = (id: string, qty: number) => {
  const v = field(id,'social_behavior')?.proposedValue as {minimumGroupSize?: number} | undefined;
  if (!Number.isInteger(qty) || qty < 1 || !v || !Number.isInteger(v.minimumGroupSize) || v.minimumGroupSize! < 1) return 'unknown';
  return qty < v.minimumGroupSize! ? 'review_group_conditions' : 'reference_met_not_add_permission';
};
const fryProbe = (id: string, confirmed: boolean) => {
  const v = knowledge(id)?.reproduction;
  return confirmed && verified(v) && !!v?.fryCare?.length ? 'reviewed_stage_reference' : 'no_stage_specific_task';
};
const NOW = '2026-12-22T12:00:00Z';
const state = (code: TankObservationCode, at=NOW) => evaluateTankState({now:NOW,observations:[{code,observedAt:at}]});
const scopedState = (tank: string, observations: Array<{aquariumId:string;code:TankObservationCode;observedAt:string}>) =>
  evaluateTankState({now:NOW,observations:observations.filter(o=>o.aquariumId===tank)});
const tests: [string,()=>void][] = [
  ['20 stable catalog ids',()=>{assert.equal(new Set(ids).size,20);assert.ok(ids.every(id=>fish(id)));}],
  ['28 origins represented once in 24 candidate families',()=>{const a=candidates.flatMap(x=>x.origins);assert.equal(candidates.length,24);assert.equal(a.length,28);assert.equal(new Set(a).size,28);assert.deepEqual([...a].sort(),[...Array.from({length:12},(_,i)=>'K'+String(i+1).padStart(2,'0')),...Array.from({length:16},(_,i)=>'G'+String(i+1).padStart(2,'0'))].sort());}],
  ['candidate fields and hold reasons nonempty',()=>{assert.ok(candidates.every(x=>x.subject&&x.trigger&&x.allowed&&x.forbidden));assert.equal(candidates.filter(x=>x.gate==='hold').length,5);}],
  ['Panda and bronze reviewed food sources',()=>{for(const id of ['sp_0443','sp_0014']){const f=reviewedFeeding(id);assert.ok(f?.recommendedFoods?.includes('沉底'));assert.equal(f?.feedingFrequency,undefined);assert.equal(f?.portionRule,undefined);}}],
  ['Otocinclus reviewed food, no asserted sufficiency',()=>{assert.ok(reviewedFeeding('sp_0013')?.recommendedFoods?.includes('藻'));}],
  ['molly plant diet',()=>{assert.ok(reviewedFeeding('sp_0437')?.recommendedFoods?.includes('植物'));}],
  ['only eligible exact fry references',()=>{for(const id of ['sp_0436','sp_0437','sp_0431','sp_0435','sp_0434','sp_0001']){assert.equal(fryProbe(id,true),'reviewed_stage_reference');assert.equal(fryProbe(id,false),'no_stage_specific_task');}}],
  ['no shrimp template / unknown identity / plant feeding promotion',()=>{for(const id of ['sp_0001','sp_0002','sp_0455','sp_0076','invented'])assert.equal(reviewedFeeding(id),null);assert.equal(fryProbe('sp_0002',true),'no_stage_specific_task');}],
  ['bounded inherited feeding excludes invented schedule',()=>{for(const id of ['sp_0258','sp_0063']){const f=reviewedFeeding(id);assert.equal(f?.mode,'inherited');assert.equal(f?.feedingFrequency,undefined);assert.equal(f?.portionRule,undefined);}}],
  ['group uses actual public field not missing display field',()=>{assert.equal(groupProbe('sp_0013',3),'review_group_conditions');assert.equal(groupProbe('sp_0013',6),'reference_met_not_add_permission');assert.equal(groupProbe('sp_0258',2),'unknown');}],
  ['group quantity missing or zero is unknown',()=>{assert.equal(groupProbe('sp_0443',0),'unknown');assert.equal(groupProbe('sp_0443',NaN),'unknown');}],
  ['target alone and stale actual are unknown',()=>{assert.equal(temperatureProbe('sp_0258',{target:26,current:true}),'measurement_unknown');assert.equal(temperatureProbe('sp_0258',{actual:26,current:false}),'measurement_unknown');}],
  ['actual temperature changes reference assessment',()=>{assert.equal(temperatureProbe('sp_0258',{actual:26,current:true}),'within_reference_not_health');assert.equal(temperatureProbe('sp_0258',{actual:20,current:true}),'review_outside_reference');}],
  ['all five disputed ranges remain held',()=>{for(const id of disputedTemperature)assert.equal(temperatureProbe(id,{actual:24,current:true}),'source_disputed');}],
  ['unapproved range remains unknown',()=>{assert.equal(temperatureProbe('sp_0063',{actual:24,current:true}),'authority_missing');assert.equal(temperatureProbe('sp_0002',{actual:24,current:true}),'authority_missing');}],
  ['angelfish reviewed growth and predation fields do not constitute pair approval',()=>{assert.ok(field('sp_0446','adult_size'));assert.deepEqual((field('sp_0446','predation')?.proposedValue as {targets:string[]}).targets,['small_fish']);}],
  ['potential nipping is not observed attack',()=>{for(const id of ['sp_0439','sp_0010']){const s=knowledge(id)?.socialBehavior;assert.ok(verified(s));assert.equal(s?.finNipping,'medium');}const x=evaluateTankState({now:NOW,priors:[{kind:'aggression',code:'nipping-prior',level:'medium'}]});assert.equal(x.state,'watch');assert.equal(x.primaryAction,'observe');}],
  ['actual feeding exclusion and appetite drop use existing state',()=>{for(const c of ['feeding_exclusion','appetite_drop'] as const)assert.equal(state(c).primaryAction,'observe');}],
  ['chasing and hiding do not auto-diagnose',()=>{for(const c of ['persistent_chasing','hiding_pressure'] as const)assert.equal(state(c).state,'watch');}],
  ['injury escalates and severe injury urgent',()=>{assert.equal(state('injury').state,'intervene');assert.equal(state('severe_injury').state,'urgent');}],
  ['respiratory distress and multiple deaths urgent',()=>{for(const c of ['respiratory_distress','multiple_deaths'] as const)assert.equal(state(c).primaryAction,'urgent_action');}],
  ['old and future observation cannot be current urgent',()=>{assert.notEqual(state('respiratory_distress','2026-11-01T00:00:00Z').state,'urgent');assert.notEqual(state('multiple_deaths','2026-12-23T00:00:00Z').state,'urgent');}],
  ['other tank observation cannot leak in scoped prototype',()=>{const obs=[{aquariumId:'B',code:'respiratory_distress' as const,observedAt:NOW}];assert.notEqual(scopedState('A',obs).state,'urgent');assert.equal(scopedState('B',obs).state,'urgent');}],
  ['time alone cannot establish adaptation',()=>{const x=evaluateTankState({now:NOW,cohabitationDays:180,priors:[{kind:'space',level:'medium',code:'space'}]});assert.equal(x.state,'watch');}],
  ['same species batches stay distinct and stage does not propagate',()=>{const a=normalizeSpeciesBatches({id:'r',fishId:'sp_0436',quantity:3,entryDate:'2026-12-01',batches:[{id:'old',quantity:2,entryDate:'2026-12-01',lifeStage:'adult',reproductiveState:'normal',stateUpdatedAt:NOW},{id:'new',quantity:1,entryDate:'2026-12-22',lifeStage:'fry',reproductiveState:'unknown',stateUpdatedAt:NOW}]} as AquariumFish);assert.equal(a.length,2);assert.equal(fryProbe('sp_0436',a[0].lifeStage==='fry'),'no_stage_specific_task');assert.equal(fryProbe('sp_0436',a[1].lifeStage==='fry'),'reviewed_stage_reference');}],
  ['same input deterministic',()=>{assert.deepEqual(state('feeding_exclusion'),state('feeding_exclusion'));}],
];
let passed=0;for(const [name,run] of tests){try{run();passed++;console.log('PASS '+name);}catch(e){console.error('FAIL '+name);console.error(e);process.exitCode=1;}}
console.log(JSON.stringify({kind:'offline-candidate-probe-only',species:ids.length,originCandidates:28,ruleFamilies:candidates.length,probeFamilies:candidates.filter(x=>x.gate==='probe').length,heldFamilies:candidates.filter(x=>x.gate==='hold').length,tests:tests.length,passed,failed:tests.length-passed,production:false,reviewerApproval:false}));
