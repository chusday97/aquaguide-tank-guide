/**
 * LOCAL 3135 only. Model-selected evidence facts may become read-only
 * distinctions; they never become independent execution permissions.
 * The review state is intentionally never "approved" in this pilot.
 */
import type {GeneralPublicFact} from './aqua-rag-m0-checked-general-facts';
import {findUnauthorizedOpenTaskActions,hasUnverifiedSourceFreeClinicalInference,
 hasUnverifiedSourceFreeMechanism} from './aqua-rag-m0-open-task-authority';

export type ConditionalObservationBranch={
 id:string;observation:string;sourceIds:string[];
 steps:Array<{kind:'read_only'|'hold';text:string}>;
 recheck:string;stopOrEscalate:string;
};
const unsafe=(value:string)=>
 findUnauthorizedOpenTaskActions(value).length>0
 ||hasUnverifiedSourceFreeMechanism(value)
 ||hasUnverifiedSourceFreeClinicalInference(value)
 ||/(?:加药|下药|投药|除藻剂|盐浴|剂量|洗滤材|拆机|通电|拔电|加鱼|混养|改变水温|改灯|换水|直接补肥)/u.test(value);

export const CONDITIONAL_ACTION_HOLD='具体处理动作尚未通过独立适用性与操作审批；暂不按本条事实自行实施加药、调灯、换水或拆装设备。';
export const CONDITIONAL_RECHECK='再次核对这一现象是否持续或出现变化，并与本次记录对照。';
export const CONDITIONAL_STOP='若出现鱼只急性异常、设备漏电或情况明显恶化，不应仅据此分支继续尝试处理，应寻求相应专业帮助。';
export const isVerifiedReadOnlyStep=(step:{kind:string;text:string})=>
 step.kind==='read_only'&&step.text.length<=260
 &&/^(?:先)?(?:核对|观察|查看|记录|检查|对照|比较|确认)/u.test(step.text)
 &&!unsafe(step.text);

/** Independent evidence admission, not a new LLM or sentence matching engine. */
export const projectVerifiedObservationBranches=(
 selectedFacts:readonly GeneralPublicFact[],
 admittedSourceIds:readonly string[],
 readOnlyCheck:string,
):ConditionalObservationBranch[]=>{
 if(!readOnlyCheck||readOnlyCheck.length>130||unsafe(readOnlyCheck)
  ||!/^(?:先)?(?:观察|核对|查看|检查|对照|比较|确认|区分)/u.test(readOnlyCheck))
  return [];
 const admitted=new Set(admittedSourceIds);
 return selectedFacts.filter(f=>f.observationWhen&&f.observationWhen.length>=8&&f.observationWhen.length<=110
   &&admitted.has(f.sourceId)&&!f.actionPermission&&!f.expertSigned
   &&!f.licenseReviewed&&/^[a-f0-9]{64}$/u.test(f.originalHtmlSha256)
   &&!unsafe(f.observationWhen))
   // Duplicate source-bound cause and appearance records must not create
   // repeated identical observation choices. Only the first distinct
   // original-source observation stays clickable, with no added permission.
   .filter((f,i,all)=>all.findIndex(x=>x.observationWhen===f.observationWhen)===i)
   .slice(0,3).map(f=>({
   id:f.id,observation:f.observationWhen!,sourceIds:[f.sourceId],
   steps:[
    {kind:'read_only' as const,text:'记录首次发现这一现象的时间、出现位置和影响范围，以便后续对照。'},
    {kind:'read_only' as const,text:readOnlyCheck.replace(/[。；;]+$/u,'')+'。'},
    {kind:'hold' as const,text:CONDITIONAL_ACTION_HOLD},
   ],
   recheck:CONDITIONAL_RECHECK,
   stopOrEscalate:['animal_visible_white_marks','new_fish_transition','shrimp_behavior','breeding_signs'].includes(f.topic)
    ?'若出现明显呼吸困难、无法保持正常平衡、多条鱼同时异常或症状迅速恶化，应尽快联系水生动物专业人员；不能仅凭外观自行用药。'
    :CONDITIONAL_STOP,
  }));
};
