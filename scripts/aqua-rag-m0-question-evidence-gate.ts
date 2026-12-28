/**
 * Question-specific knowledge admission before answer generation.
 *
 * A reviewed record about the right SPECIES is not necessarily evidence for
 * the user's actual question. Only verbatim candidate IDs can be selected;
 * nothing here approves treatment, stocking, or unsupported medical causes.
 *
 * LOCAL PILOT; independent expert scientific review is still missing.
 */
export type QuestionEvidencePlan={
 task:'cause'|'diagnosis'|'routine'|'timing'|'equipment'|'stocking'|'fact'|'other';
 target:string;
 directlySupportingIds:string[];
 missingEvidence:string;
};
export type QuestionEvidenceCandidate={
 id:string;title:string;excerpt:string;review:'reviewed'|'excerpt_checked'|'pending'|'unknown';};
export const QUESTION_EVIDENCE_GATE_PROMPT=[
 '你是水族RAG证据相关性审核器，不负责回答用户，也不能提供诊断或操作。',
 '只返回严格JSON对象，四个字段：task,target,directlySupportingIds,missingEvidence。',
 'task必须为 cause、diagnosis、routine、timing、equipment、stocking、fact、other 之一。',
 'target必须概括用户正在问的现象或决策对象，不能根据来源标题偏移。',
 'directlySupportingIds是数组，只能包含提供的reviewed候选的完整id；若没有直接回答此问题的事实，必须是[]。',
 '关键：物种名相同不代表证据相关。孔雀鱼的混养、性别、繁殖、社交、环境字段都不能自动支持粪便、肠道、寄生虫、消化不良的诊断。',
 '题目问拉长粪便时，必须找到直接讨论粪便/排便与对应判断的来源，不能因为引用了孔雀鱼资料就认可疾病推断。',
 '问题问新缸入鱼时，必须有直接讨论生物过滤成熟/入鱼判定的来源；鱼病或已入鱼观察不是证据。',
 '问题问关灯是否影响作息时，必须有直接讨论光暗/昼夜习性的来源；鱼病、供氧资料不是证据。',
 '问题问混养时，专门的兼容事实只可解释被核实的具体物种与条件，不能授权直接加鱼。',
 '只能根据候选excerpt原文判定是否“直接提供了用于回答用户此问题的事实”，不能推测没写出的因果，不能为让结果非空勉强通过。',
 'missingEvidence一句话描述缺的相关事实/审核来源，若已足够则填空字符串。',
].join('\n');

export const parseQuestionEvidencePlan=(
 raw:string,
 candidates:readonly QuestionEvidenceCandidate[],
):QuestionEvidencePlan|null=>{
 let obj:unknown;
 try{obj=JSON.parse(raw);}catch{return null;}
 if(!obj||typeof obj!=='object'||Array.isArray(obj))return null;
 const v=obj as Record<string,unknown>;
 if(Object.keys(v).sort().join(',')!==
  ['task','target','directlySupportingIds','missingEvidence'].sort().join(','))return null;
 if(!['cause','diagnosis','routine','timing','equipment','stocking','fact','other']
    .includes(v.task as string))return null;
 if(typeof v.target!=='string'||v.target.trim().length<2||v.target.length>100)return null;
 if(typeof v.missingEvidence!=='string'||v.missingEvidence.length>200)return null;
 if(!Array.isArray(v.directlySupportingIds)||v.directlySupportingIds.length>8
  ||v.directlySupportingIds.some(x=>typeof x!=='string'))return null;
 const allowed=new Set(candidates.filter(x=>x.review==='reviewed').map(x=>x.id));
 const ids=v.directlySupportingIds as string[];
 if(new Set(ids).size!==ids.length||ids.some(x=>!allowed.has(x)))return null;
 return{task:v.task as QuestionEvidencePlan['task'],
  target:v.target.trim(),directlySupportingIds:ids,
  missingEvidence:v.missingEvidence.trim()};
};
