/**
 * Isolated V2 experiment: stocking OPERATION authority is a separate typed
 * domain-rule result. A reviewed schooling-size fact is NOT permission to add
 * animals. Free text and the model never create a trusted Aquarium snapshot.
 * No writes, no fish are added, and no external service is invoked.
 */
import type {Aquarium,Fish} from '../../../src/types';
import {preparePlannedAddition,type PlannedAdditionResult,type SpeciesAdditionItem} from '../../../src/services/aquarium/species-addition.service';

export type AquaV2TrustedAdditionContext=Readonly<{
 aquarium:Aquarium;
 additions:readonly SpeciesAdditionItem[];
 speciesCatalog:readonly Fish[];
}>;
export type AquaV2StockingActionAuthorization=Readonly<{
 operation:'add_livestock';
 status:'hold'|'block'|'eligible_for_review';
 code:'MISSING_TRUSTED_AQUARIUM'|'MISSING_MEASURED_TANK_DIMENSIONS'
  |'INVALID_OR_INCOMPLETE_SPECIES_LIST'|'INCOMPLETE_COMPATIBILITY'
  |'COMPATIBILITY_WARNING'|'COMPATIBILITY_BLOCK'|'REVIEWED_RULES_ELIGIBLE';
 authoritativeSource:'deterministic_species_addition_policy';
 ruleStatus:'compatible'|'caution'|'insufficient_data'|'not_recommended'|null;
 permitAutomaticAddition:false;
}>;
const lengthCm=(value:unknown):number|null=>{
 if(typeof value!=='string'||!/^(?:\d{1,4})(?:\.\d{1,2})?(?:\s*(?:cm|厘米))?$/iu.test(value.trim()))return null;
 const valueCm=Number.parseFloat(value);
 return valueCm>0&&valueCm<=1000?valueCm:null;
};
const dimensionsComplete=(tank:Aquarium)=>Boolean(
 tank.dimensions&&[tank.dimensions.length,tank.dimensions.width,tank.dimensions.height]
  .every(x=>lengthCm(x)!==null)
);
const decision=(code:AquaV2StockingActionAuthorization['code'],status:AquaV2StockingActionAuthorization['status'],
 ruleStatus:AquaV2StockingActionAuthorization['ruleStatus']=null):AquaV2StockingActionAuthorization=>({
 operation:'add_livestock',status,code,ruleStatus,
 authoritativeSource:'deterministic_species_addition_policy',permitAutomaticAddition:false,
});
export const authorizeAquaV2StockingAction=(
 trusted:AquaV2TrustedAdditionContext|undefined,
 // Injection supports *isolated* tests. Only a trusted server caller may
 // supply this function; the request/model cannot pass a policy snapshot.
 evaluate:typeof preparePlannedAddition=preparePlannedAddition,
):AquaV2StockingActionAuthorization=>{
 if(!trusted)return decision('MISSING_TRUSTED_AQUARIUM','hold');
 if(!dimensionsComplete(trusted.aquarium))return decision('MISSING_MEASURED_TANK_DIMENSIONS','hold');
 const additions=[...trusted.additions];
 const speciesCatalog=[...trusted.speciesCatalog];
 const ids=new Set(speciesCatalog.map(fish=>fish.id));
 if(!additions.length||!speciesCatalog.length
   ||additions.some(item=>!ids.has(item.fishId)||!Number.isInteger(item.quantity)||item.quantity<=0)
   ||trusted.aquarium.fishes.some(fish=>!ids.has(fish.fishId)||!Number.isFinite(fish.quantity)||fish.quantity<=0))
  return decision('INVALID_OR_INCOMPLETE_SPECIES_LIST','hold');
 let review:PlannedAdditionResult;
 try{review=evaluate({aquarium:trusted.aquarium,items:additions,speciesCatalog,intent:'planned_addition'});}
 catch{return decision('INCOMPLETE_COMPATIBILITY','hold');}
 const assessment=review.assessment;
 if(!assessment||!review.policy)return decision('INCOMPLETE_COMPATIBILITY','hold');
 const status=assessment.decision.status;
 if(review.policy==='block'||status==='not_recommended')return decision('COMPATIBILITY_BLOCK','block',status);
 if(review.policy==='confirm'||status==='caution')return decision('COMPATIBILITY_WARNING','hold',status);
 if(review.policy!=='allow'||status!=='compatible'
   ||assessment.decision.metadata.decisionReadiness!=='reviewed'
   ||assessment.decision.missingData.length>0
   ||assessment.decision.blockingRules.length>0
   ||assessment.decision.warningRules.length>0)return decision('INCOMPLETE_COMPATIBILITY','hold',status);
 return decision('REVIEWED_RULES_ELIGIBLE','eligible_for_review',status);
};

export const renderAquaV2StockingActionDecision=(auth:AquaV2StockingActionAuthorization):string=>{
 if(auth.status==='eligible_for_review')return [
  '结论：当前已核对的鱼缸信息与混养规则允许进入新增计划的下一步确认，因为确定性规则给出了已审核的兼容结果；但这不是自动购买或放鱼许可。',
  '下一步：执行前仍须核对实际鱼缸和拟加入的鱼种、数量。',
 ].join('\n\n');
 if(auth.status==='block')return [
  '结论：当前混养规则不建议执行这次增鱼计划，因为现有鱼种与空间等条件存在规则阻碍。',
  '下一步：不要因为某个物种建议群游，就绕过现有混养判断。',
 ].join('\n\n');
 if(auth.code==='MISSING_TRUSTED_AQUARIUM'||auth.code==='MISSING_MEASURED_TANK_DIMENSIONS')return [
  '结论：现在不建议直接增加鱼只；现有信息不足以批准补鱼，因为群游建议的数量只描述物种习性，不能证明当前鱼缸还能容纳更多鱼。',
  '下一步：先确认鱼缸长、宽、高或有效水量，以及现有鱼种和数量，再运行混养与空间判断；在此之前先不加鱼。',
 ].join('\n\n');
 return [
  '结论：暂时不能批准这次增鱼计划，因为混养规则尚未核实完整鱼种、数量、空间或相互适应条件。',
  '下一步：先补齐实际鱼缸资料，再使用现有混养判断；不要据此选择具体补鱼数量或分批方式。',
 ].join('\n\n');
};


/**
 * A narrowly scoped, domain-level positive signal for EXPLICIT user requests
 * to purchase/introduce more livestock. This is not a species/symptom regex
 * corpus and it never grants a compatibility verdict.
 *
 * The LLM still handles implicit wording. This screen only prevents clear
 * requests like "还能买两只螺吗" from being missed by a small classifier.
 * Negated/non-action observations must not become positive additions.
 */
const additionVerbs=['购买','引进','引入','增添','添加','补充','增加','加入','再买','再养','买','添','养进','放进'];
const livestockSubjects=['鱼','虾','螺','蟹','新同伴','新生物','水族生物'];
const explicitNegation=/(?:暂时不再|暂时不|先不|现在不|目前不|不再|不会|不打算|不准备|不想|不考虑|不需要|不建议|没有打算|没有准备|没准备|没打算|还没准备|不是要|别|不要再|不要|无需|未准备)$/u;
export const hasExplicitAquaV2LivestockAdditionQuestion=(question:string):boolean=>{
 if(!question||question.length>800)return false;
 const segments=question.replace(/\s+/gu,'').split(/[。！？；;\n]/u);
 for(const segment of segments){
  if(!segment)continue;
  // A report of a past purchase is not a new purchasing request.
  if(!/(?:[?？]|还|再|想|打算|准备|计划|是否|能否|可以|能|应该|要|考虑|希望|建议|适合)/u.test(segment))continue;
  const matches:Array<{index:number;verb:string}>=[];
  for(const verb of additionVerbs){
   let from=0,index=segment.indexOf(verb,from);
   while(index!==-1){
    matches.push({index,verb});
    from=index+verb.length;
    index=segment.indexOf(verb,from);
   }
  }
  // "购买" contains "买": the same operation must not be evaluated twice
  // with a different negation prefix. Consume the longest term at one index.
  matches.sort((a,b)=>a.index-b.index||b.verb.length-a.verb.length);
  let coveredEnd=0;
  for(const {index,verb} of matches){
   if(index<coveredEnd)continue;
   coveredEnd=index+verb.length;
   const before=segment.slice(Math.max(0,index-12),index);
   const after=segment.slice(coveredEnd,coveredEnd+18);
   // Scope negation over the verb phrase rather than memorizing every
   // possible negative expression. Interrogatives like '能不能买鱼' are
   // requests to assess an addition, not a declaration of not buying.
   const askingPermission=/(?:是不是|能不能|该不该|要不要|可不可以|是否|能否)[^，。！？；;]{0,6}$/u.test(before);
   const negativeScope=!askingPermission&&(explicitNegation.test(before)
    ||/(?:不|没|未|别|无)[^，。！？；;]{0,5}$/u.test(before));
   if(!negativeScope&&livestockSubjects.some(subject=>after.includes(subject)))
    return true;
  }
 }
 return false;
};
export type AquaV2StockingIntentInspection='add_livestock'|'none'|'uncertain';
export const parseAquaV2StockingIntent=(raw:string):AquaV2StockingIntentInspection=>{
 try{
  const parsed:unknown=JSON.parse(raw);
  if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))return 'uncertain';
  const row=parsed as Record<string,unknown>;
  if(Object.keys(row).length!==1||!Object.hasOwn(row,'operation'))return 'uncertain';
  return row.operation==='add_livestock'||row.operation==='none'?row.operation:'uncertain';
 }catch{return 'uncertain';}
};
export const AQUA_V2_STOCKING_INTENT_INSPECTION_PROMPT=[
 '你是水族行动类型审计器，不判断安全和许可。仅返回一个严格JSON对象，字段且只有字段operation。',
 'operation只能是"add_livestock"或"none"。',
 '如果提问、历史当前用户意图或模型草稿在当前轮直接/条件/分批建议、允许或讨论往已有鱼缸新增鱼虾等生物，返回add_livestock；',
 '特别注意仅在确认条件后再加、分次增加、暂缓增加仍属于增鱼决策。',
 '纯粹介绍物种习性且不讨论往用户鱼缸新增生物，则为none。',
 '不准因为评论中的引用、鱼种介绍的最低群体数就判定许可；你只能分类，不能批准任何操作。',
].join('');
