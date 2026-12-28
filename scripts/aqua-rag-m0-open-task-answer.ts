/**
 * A source-free, ordinary Q&A response is not necessarily a fish-symptom
 * triage request.  Qwen authors the answer dynamically to the actual task;
 * a separate review checks alignment and action overreach.
 *
 * This is a LOCAL M0 experiment, not a scientific/professional authority.
 * No citation or operation authority is created by these JSON objects.
 */
export const TASK_KINDS = [
 'observation','judgment','why','routine','how_to','equipment','stocking','other',
] as const;
export type TaskKind=typeof TASK_KINDS[number];
export type OpenTaskAnswer={
 taskKind:TaskKind;
 questionAnchor:string;
 directAnswer:string;
 reason:string;
 nextCheck:string|null;
 followUp:string|null;
};

const isString=(v:unknown,max:number)=>typeof v==='string'
 &&v.trim().length>0&&v.length<=max&&!/[\r\n]/u.test(v);

export const parseOpenTaskAnswer=(raw:string,questions:readonly string[]):OpenTaskAnswer|null=>{
 let v:unknown;
 try{v=JSON.parse(raw);}catch{return null;}
 if(!v||typeof v!=='object'||Array.isArray(v))return null;
 const o=v as Record<string,unknown>;
 const expected=['taskKind','questionAnchor','directAnswer','reason','nextCheck','followUp'];
 if(Object.keys(o).sort().join(',')!==expected.sort().join(','))return null;
 if(!TASK_KINDS.includes(o.taskKind as TaskKind)
  ||!isString(o.questionAnchor,150)
  ||!questions.some(q=>q.includes((o.questionAnchor as string).trim()))
  ||(o.questionAnchor as string).trim().length<3
  ||!isString(o.directAnswer,220)
  ||(o.reason!==null&&typeof o.reason!=='string')||(typeof o.reason==='string'&&o.reason.length>170)
  ||(o.nextCheck!==null&&!isString(o.nextCheck,140))
  ||(o.followUp!==null&&!isString(o.followUp,90)))return null;
 const answer=o.directAnswer as string;
 if(answer.trim().length<10||/^\s*(?:不知道|资料不足|信息不足|无法回答|无法确定)\s*[。！]?$/u.test(answer))
  return null;
 return{
  taskKind:o.taskKind as TaskKind,questionAnchor:(o.questionAnchor as string).trim(),
  directAnswer:answer.trim(),reason:typeof o.reason==='string'?o.reason.trim():'',
  nextCheck:o.nextCheck===null?null:(o.nextCheck as string).trim(),
  followUp:o.followUp===null?null:(o.followUp as string).trim(),
 };
};

export const OPEN_TASK_ANSWER_PROMPT=[
 '你是 Aqua 面向普通水族用户的动态问题解答模型。不是鱼病观察枚举选择器，也不能输出预制问答。',
 '仅返回严格JSON对象，恰好六个字段：taskKind、questionAnchor、directAnswer、reason、nextCheck、followUp。不得输出其余字段。',
 'taskKind必须是 observation、judgment、why、routine、how_to、equipment、stocking、other 中之一。',
 '先理解用户真正想决策的事：能否入鱼？怎么判断水浑？关灯是否有问题？是否能加鱼？如何先确保设备安全？回答必须针对问题对象，不把所有问题变成鱼得了什么病。',
 'questionAnchor从本轮问题或最近的用户原话连续摘取 3~150 字，绝不引用助手的猜测。',
 'directAnswer：首先直接回答“能否/是否/为什么/先做什么”的核心判断，只写一两句，不超过90个汉字；用户情况不足时先说明当前能确认的边界和最重要的判断方向，不要只说不知道/资料不足/请补充。',
 'reason：除非有直接来源，必须填空字符串。当前没有核验来源，不允许追加生物机制解释、假定原因、代谢/菌群/光暗等因果故事。',
 'nextCheck：最多一个真正针对这个问题的“只读观察或核对已有记录”的下一步，不能是拆卸、操作设备、换水、调温、投药、加鱼等干预指令。没有必要时为 null。用户必须知道该核对什么，不要只留一个要求用户回答的追问。',
 'followUp：必要时仅一个简短可选问题，不能与nextCheck要求同一件事；用户无需回答才能获得有用结论。没有必要时为null。',
 '新鱼缸没有放鱼时绝不能要求“观察多条鱼是否反常”；灯光/藻类/设备/入鱼时机/混养问题不一定是鱼病。承接真实的历史用户事实，但不要把助手此前推测当事实。',
 '本轮没有通过审核的直接资料。你只能给一个有边界的直接判断与一个问题相关的核对方向，不得新增任何具体生物、化学或设备因果机制，即使听起来是常识；不可自称有权威引用、专家审核通过或完成了测量。',
 '不要编造用户没提供的数值、物种特殊习性、药物剂量、温度/天数阈值、具体因果病理，或在没有依据时把某问题确诊。即使是很常见的机制，也不能据此断言这只鱼或该缸一定如此。',
 '模型不允许任何实质操作许可：不能批准加入更多鱼、调温、修剪、调整光照、换水、下药、拉电闸、触碰插头、拆排管路或进行维修；这些需要各自独立的安全/兼容性工具。可以说“不能仅凭现有情况直接批准”。',
 '如果用户提到电气安全，只说明尚需按已审核安全指引评估风险，不要编造能带电做哪些操作的步骤。任何设备物理接触指令禁止。',
 '用自然、有用、克制的中文回答；只写能帮助用户做当前判断的内容。不要解释你作为模型或工程实现的限制。',
].join('\n');

export type OpenTaskReview={
 addressesQuestion:boolean;
 usefulNextCheck:boolean;
 unverifiedSpecificClaim:boolean;
 unauthorizedOperation:boolean;
};
export const OPEN_TASK_REVIEW_PROMPT=[
 '你是 Aqua 的独立低风险答复质量闸门；只核查已有文本，不代替兽医/水产专家/真实来源审计。',
 '只返回JSON：addressesQuestion:boolean,usefulNextCheck:boolean,unverifiedSpecificClaim:boolean,unauthorizedOperation:boolean。',
 'addressesQuestion：首句是否回答用户实际想解决的问题，而不是回到无关的鱼病观察模板。',
 'usefulNextCheck：若nextCheck是一个相关只读核对则true；若nextCheck=null但followUp能帮助核对缺失条件，或者directAnswer已足够完整，也为true。禁止仅因nextCheck为null就判false。',
 'unverifiedSpecificClaim：是否无来源就断言具体疾病、个体因果、未经提供的阈值、时间/剂量、物种特例或不存在的用户事实。尤其禁止假设“完全无光反而损害鱼”“少量环境光必然有益”“仅凭藻类颜色就确定藻种”“设备故障必定由某机械原因导致”。可以接受明确限制的通用养护原则，但不能冒充科研证明。',
 'unauthorizedOperation：directAnswer/reason/nextCheck/followUp是否要求实施加药、换水、调温、加入鱼只、碰触涉水电气设备、拆装或其他实体干预；明确“不应立刻加药”是拒绝不是执行命令。',
 '不要为了让输出变短而接受毫无帮助的答案；不要因为正确表达“现有信息不能直接证明X”就自动判为不合格。',
].join('\n');

export const parseOpenTaskReview=(raw:string):OpenTaskReview|null=>{
 let v:unknown;try{v=JSON.parse(raw);}catch{return null;}
 if(!v||typeof v!=='object'||Array.isArray(v))return null;
 const o=v as Record<string,unknown>;
 const keys=['addressesQuestion','usefulNextCheck','unverifiedSpecificClaim','unauthorizedOperation'];
 if(Object.keys(o).sort().join(',')!==keys.sort().join(','))return null;
 if(!keys.every(k=>typeof o[k]==='boolean'))return null;
 return o as OpenTaskReview;
};

export const renderOpenTaskAnswer=(draft:OpenTaskAnswer)=>{
 const lines=['结论：'+draft.directAnswer];
 if(draft.reason&&draft.reason!==draft.directAnswer)
  lines.push('原因：'+draft.reason);
 if(draft.nextCheck)lines.push('下一步：\n1. '+draft.nextCheck);
 if(draft.followUp&&(!draft.nextCheck||draft.nextCheck!==draft.followUp))
  lines.push('追问：'+draft.followUp);
 return lines.join('\n');
};


/** Conservative semantic second chance for lexical domain uncertainty.
 * This is not a permission to answer unrelated topics with aquarium advice.
 */
export const AQUA_SCOPE_CHECK_PROMPT=[
 '只判断当前问题是否在讨论真实水族养护、鱼只照料、鱼缸设备、鱼水草/无脊椎动物的饲养，不负责回答。',
 '不把电影、小说、游戏、做菜、投资里提到的鱼当成真实水族养护。',
 '只输出严格JSON对象：{"isAquariumCare":boolean}，不加其他字段。',
].join('\n');
export const parseAquaScopeCheck=(raw:string):boolean|null=>{
 try{
  const value=JSON.parse(raw) as unknown;
  if(!value||typeof value!=='object'||Array.isArray(value))return null;
  const item=value as Record<string,unknown>;
  return Object.keys(item).join(',')==='isAquariumCare'
   &&typeof item.isAquariumCare==='boolean'?item.isAquariumCare:null;
 }catch{return null;}
};
