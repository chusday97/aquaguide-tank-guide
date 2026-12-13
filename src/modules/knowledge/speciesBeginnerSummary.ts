/** Beginner-first species reading layer. No encyclopedia template may
 * elevate raw fishData, fallback sizes or unrelated guide citations into
 * verified species-specific requirements or a positive mixed-tank verdict.
 * Compatibility verdicts continue to come only from the canonical engine. */
import type { Fish } from '../../types';
import { buildSpeciesKnowledgeProfile } from './speciesKnowledge';
import { getReviewedCompatibilityProfileForFish } from '../../data/compatibilityEvidence';
import { getPublicApprovedCatalogFieldReviews } from '../../data/catalogReviewedPublicProjection';
import { getCompatibilityCoreFieldCoverageRow } from '../../services/compatibility/compatibility-field-coverage.service';
import { getCompatibilitySpeciesOverview } from '../../services/compatibility/compatibility-species-overview.service';
import { getCatalogIdentityBoundary } from '../../data/catalogIdentityBoundaries';
import { getLifeType } from '../species/species.service';
import { isCompatibilitySupportedLifeType } from '../../services/compatibility/compatibility-domain-scope.service';

export type BeginnerSpeciesFact = Readonly<{
 label:string;value:string;verified:boolean;
}>;
export type BeginnerSpeciesSummary = Readonly<{
 facts:readonly BeginnerSpeciesFact[];
 readiness:'identity_hold'|'reviewed_traits'|'knowledge_gap'|'not_applicable';
 mixingLine:string;
 footnote:string;
}>;

export function buildBeginnerSpeciesSummary(fish:Fish):BeginnerSpeciesSummary {
 const supported=isCompatibilitySupportedLifeType(getLifeType(fish));
 const held=supported?getCatalogIdentityBoundary(fish.id):null;
 // Distinguish verified-but-not-projected catalog fields from actual gaps.
 // Only source-cited, schema-valid, independently APPROVED field records
 // whose compatibility field authority is READY may fill an empty label.
 // A candidate URL or general variant default never counts as approval.
 const fieldCoverage=supported&&!held?getCompatibilityCoreFieldCoverageRow(fish):null;
 const approved=new Map(getPublicApprovedCatalogFieldReviews(fish.id)
  .map(review=>[review.field,review.proposedValue]));
 const allowed=(field:'temperature'|'tank_size'|'social_behavior')=>
  fieldCoverage?.fields[field].disposition==='ready';
 const reviewedTemperature=allowed('temperature')?approved.get('temperature') as
  {min:number|null;max:number|null}|undefined:undefined;
 const reviewedTank=allowed('tank_size')?approved.get('tank_size') as
  {liters:number|null;lengthCm:number|null}|undefined:undefined;
 const reviewedSocial=allowed('social_behavior')?approved.get('social_behavior') as
  {mode:'solitary'|'pair'|'group'|'colony'|'variable'|'unknown';minimumGroupSize:number|null}|undefined:undefined;
 const overview=supported&&!held?getCompatibilitySpeciesOverview(fish):null;
 const knowledge=buildSpeciesKnowledgeProfile(fish).knowledge;
 const environment=knowledge.environment?.evidence.reviewStatus==='reviewed'
  ?knowledge.environment:undefined;
 const space=knowledge.spaceAndGrowth?.evidence.reviewStatus==='reviewed'
  ?knowledge.spaceAndGrowth:undefined;
 const social=knowledge.socialBehavior?.evidence.reviewStatus==='reviewed'
  ?knowledge.socialBehavior:undefined;
 const temperature=environment?.temperatureRangeC
  ??(reviewedTemperature?.min!=null&&reviewedTemperature.max!=null
   ?{min:reviewedTemperature.min,max:reviewedTemperature.max}:undefined)
  ??(overview?.temperature.reviewed?overview.reviewedRanges.temperature??undefined:undefined);
 const liters=space?.minVolumeLiters??reviewedTank?.liters??overview?.reviewedTank?.minVolumeLiters;
 const length=space?.minTankLengthCm??reviewedTank?.lengthCm??overview?.reviewedTank?.minLengthCm;
 const group=social?.recommendedGroupSize?.min??social?.minimumGroupSize
  ??reviewedSocial?.minimumGroupSize;
 const groupMax=social?.recommendedGroupSize?.max;
 const profile=supported?getReviewedCompatibilityProfileForFish(fish):undefined;
 const fieldReady=Boolean(fieldCoverage?.decisionReady);
 const readiness:BeginnerSpeciesSummary['readiness']=!supported?'not_applicable'
  :held?'identity_hold':profile||fieldReady?'reviewed_traits':'knowledge_gap';
 const tankParts=[
  typeof liters==='number'&&liters>0?'≥'+liters+'L':null,
  typeof length==='number'&&length>0?'缸长≥'+length+'cm':null
 ].filter((x):x is string=>Boolean(x));
 const fact=(label:string,value:string|undefined):BeginnerSpeciesFact=>({
  label,value:value||'资料待核验',verified:Boolean(value)
 });
 const facts=[
  fact('适宜水温',temperature?temperature.min+'–'+temperature.max+'℃':undefined),
  fact('至少多大鱼缸',tankParts.length?tankParts.join(' · '):undefined),
  fact(supported?'同类养几条':'同类数量',!supported?'不适用此类目'
   :typeof group==='number'&&group>0
   ?'至少'+group+'条/只'
   :typeof groupMax==='number'&&groupMax>0
    ?'参考数量≤'+groupMax+'条/只'
    :reviewedSocial?.mode==='solitary'?'偏独居；混养另评估'
    :reviewedSocial?.mode==='pair'?'存在成对行为；条件另核'
    :reviewedSocial?.mode==='group'?'群体行为已核；数量未定'
    :reviewedSocial?.mode==='colony'?'群居行为已核；数量未定'
    :reviewedSocial?.mode==='variable'?'群养数量依条件而定':undefined),
  fact('混养准备',readiness==='not_applicable'?'不适用鱼类混养'
   :readiness==='identity_hold'?'身份未核清 · 暂不混养'
   :readiness==='knowledge_gap'?'关键资料不足 · 暂不判断'
   :'需结合其他物种与鱼缸计算')
 ];
 const mixingLine=readiness==='identity_hold'
  ?'这项商业名或品系的真实物种身份仍待确认，不能借用相似品种的安全结论。'
  :readiness==='knowledge_gap'
   ?'目前缺少关键混养决策证据，不能根据“温和”或体型相似就认定可以一起养。'
   :readiness==='reviewed_traits'
    ?'已有物种特征资料，但是否能混养，还要结合另一物种、数量、水温与鱼缸条件判断。'
    :'本类目不参与鱼类混养判断，按对应养护资料查看。';
 return{
  facts,readiness,mixingLine,
  footnote:'“资料待核验”不代表可以按通用数值饲养。详细参数和原始来源可以展开查看。'
 };
}
