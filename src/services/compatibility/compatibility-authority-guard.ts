/** Central safety boundary shared by calculator, quick preview and
 * actual stocking service. Lacking a runtime-reviewed species profile does
 * NOT become 'caution/add with conditions' through generic trait inference.
 * A reviewed explicit hard stop remains a hard stop. */
import type { Fish } from '../../types';
import type { CompatibilityEvidenceProvider, TankCompatibilityResult, TankCompatibilityRule } from './compatibility.service';
import { getCatalogIdentityBoundary } from '../../data/catalogIdentityBoundaries';
import { getReviewedCompatibilityProfileForFish } from '../../data/compatibilityEvidence';
import { getCompatibilityCoreFieldCoverageRow } from './compatibility-field-coverage.service';

export const enforceReviewedSpeciesBoundary=(
 result:TankCompatibilityResult, species:readonly Fish[],
 evidenceProvider?:CompatibilityEvidenceProvider
):TankCompatibilityResult=>{
 const absent=species.filter(fish=>Boolean(getCatalogIdentityBoundary(fish.id))
  ||!(evidenceProvider?.getProfile(fish.id)||getReviewedCompatibilityProfileForFish(fish)
    // A fully evidence-backed DOMAIN decision may be assembled from several
    // independently reviewed field claims, not only one compiled profile.
    // Preserve those when identity is independently resolved. An incomplete
    // or merely generic field record still fails closed.
    ||getCompatibilityCoreFieldCoverageRow(fish).decisionReady));
 if(!absent.length||result.status==='not_recommended')return result;
 const unique=[...new Map(absent.map(fish=>[fish.id,fish])).values()];
 const names=unique.map(fish=>fish.name);
 const missingRules:TankCompatibilityRule[]=unique.map(fish=>{
  const hold=getCatalogIdentityBoundary(fish.id);
  return{
   code:hold?'species_identity_unresolved':'species_runtime_profile_missing',
   title:hold?'物种身份尚未确认':'缺少该物种的混养审核档案',
   evidence:hold
    ?fish.name+'的身份或商业品系尚未核实，不能借用近似物种的混养许可。'
    :fish.name+'缺少当前可用的已审核混养档案；通用特征和警告不足以确认能加入。',
   severity:'medium',basis:'species_trait',confidence:'unknown',
   reviewStatus:'draft',affectedSpeciesIds:[fish.id],citations:[]
  };
 });
 const merged=new Map<string,TankCompatibilityRule>();
 for(const rule of [...result.missingData,...missingRules])
  merged.set(rule.code+'::'+rule.evidence,rule);
 return{
  ...result,status:'insufficient_data',riskLevel:'unknown',
  summary:names.join('、')+'缺少身份或专业混养审核资料，暂时不能批准添加。',
  missingData:[...merged.values()],
  passedRules:result.passedRules.filter(rule=>rule.code!=='compatibility_clear'),
  metadata:{...result.metadata,domainStatus:'insufficient_data',
   decisionReadiness:'unknown',
   domainRuleCodes:[...new Set([...result.metadata.domainRuleCodes,
    ...missingRules.map(rule=>rule.code)])]
  }
 };
};
