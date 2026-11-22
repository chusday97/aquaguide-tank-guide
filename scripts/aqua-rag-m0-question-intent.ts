/**
 * Intent-first, source-before-answer experimental planning.
 * The model identifies the QUESTION, never approves evidence or a physical action.
 * Search terms are suggestions only: downstream source checks remain authoritative.
 */
export type AquaQuestionIntent={
  task:'observation'|'diagnosis'|'cause'|'routine'|'timing'|'equipment'|'stocking'|'fact'|'other';
  subjectQuote:string;
  target:string;
  searchTerms:string[];
};
export const QUESTION_INTENT_FIRST_PROMPT=[
  '你是水族问答的提问理解器，只负责识别用户要解决的任务以及检索对象，不回答问题、不给操作建议。',
  '只输出JSON对象，恰好task,subjectQuote,target,searchTerms四个字段。',
  'task必须先按本轮用户需要的答案区分：fact=客观物种常识、外观识别特征、辨别性别或行为习性；observation=已经观察到某现象后询问还要跟踪哪些变化或如何记录，并不是问物种的固有识别特征。',
  'diagnosis仅指询问具体患病可能性、疾病判定、病理因果；cause指普通环境变化等原因；stocking指能否放鱼加鱼混养。不要把普通物种知识归为观察，也不要把观察追问继承为上轮诊断。',
  'subjectQuote必须是当前用户问句内连续出现的原文，不能用前轮助手猜测代替用户事实。',  'target说明用户真正问的对象，例如长便是否异常、新缸入鱼时机、鱼的昼夜作息、过滤器异响、混养安全。',
  'searchTerms为1到4个短的水族知识检索概念，可加入同义词（如大便→粪便），但禁止凭空增添用户未提及的鱼种、疾病诊断、设备型号、已测量数值。',
  '搜索词不是事实、引用或已审核证据；不允许把所有问题改写成鱼病、浮头、看鱼状态。',
].join('\n');
export const parseQuestionIntentFirst=(raw:string,question:string):AquaQuestionIntent|null=>{
  let parsed:unknown;
  try{parsed=JSON.parse(raw);}catch{return null;}
  if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))return null;
  const r=parsed as Record<string,unknown>;
  if(Object.keys(r).sort().join(',')!=='searchTerms,subjectQuote,target,task')return null;
  if(!['observation','diagnosis','cause','routine','timing','equipment','stocking','fact','other']
    .includes(r.task as string))return null;
  if(typeof r.subjectQuote!=='string'||r.subjectQuote.length<2
    ||r.subjectQuote.length>110||!question.includes(r.subjectQuote))return null;
  if(typeof r.target!=='string'||r.target.trim().length<2||r.target.length>100)return null;
  if(!Array.isArray(r.searchTerms)||r.searchTerms.length<1||r.searchTerms.length>4
    ||r.searchTerms.some(x=>typeof x!=='string'||x.trim().length<2
      ||x.length>28||/[\n\r{}<>]/u.test(x)))return null;
  const searchTerms=[...new Set((r.searchTerms as string[]).map(x=>x.trim()))];
  return{task:r.task as AquaQuestionIntent['task'],subjectQuote:r.subjectQuote,
    target:r.target.trim(),searchTerms};
};
